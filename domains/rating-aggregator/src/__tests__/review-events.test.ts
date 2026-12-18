import { PGlite } from "@electric-sql/pglite";
import type { RatingAggregated } from "@twinkltest/events";
import { beforeEach, describe, expect, it } from "vitest";
import { handleReviewCreated } from "../review-created.ts";
import { handleReviewDeleted } from "../review-deleted.ts";
import { handleReviewUpdated } from "../review-updated.ts";
import { migrate } from "../store.ts";
import {
  OTHER_USER_ID,
  RESOURCE_ID,
  USER_ID,
  reviewCreated,
  reviewDeleted,
  reviewUpdated,
} from "./_fixtures.ts";

let db: PGlite;
let published: RatingAggregated[];
const publish = (event: RatingAggregated) => {
  published.push(event);
};

beforeEach(async () => {
  db = new PGlite();
  await migrate(db);
  published = [];
});

describe("handleReviewCreated", () => {
  it("stores the review and counts it", async () => {
    await handleReviewCreated(db, reviewCreated({ rating: 4 }), publish);

    const reviews = await db.query(
      "SELECT resource_id, user_id, score FROM reviews",
    );
    expect(reviews.rows).toEqual([
      { resource_id: RESOURCE_ID, user_id: USER_ID, score: 4 },
    ]);

    const ratings = await db.query("SELECT * FROM resource_ratings");
    expect(ratings.rows).toEqual([
      {
        resource_id: RESOURCE_ID,
        count: 1,
        score_1: 0,
        score_2: 0,
        score_3: 0,
        score_4: 1,
        score_5: 0,
        average_score: 4,
        sequence: 1,
      },
    ]);
    expect(published).toHaveLength(1);
  });

  it("adds a second review to the average", async () => {
    await handleReviewCreated(db, reviewCreated({ rating: 4 }), publish);
    await handleReviewCreated(
      db,
      reviewCreated({ userId: OTHER_USER_ID, rating: 1 }),
      publish,
    );

    const ratings = await db.query("SELECT * FROM resource_ratings");
    expect(ratings.rows).toMatchObject([
      { count: 2, score_1: 1, score_4: 1, average_score: 2.5, sequence: 2 },
    ]);
  });
});

describe("handleReviewUpdated", () => {
  it("moves the review to the new rating", async () => {
    await handleReviewCreated(db, reviewCreated({ rating: 4 }), publish);
    await handleReviewUpdated(
      db,
      reviewUpdated({ rating: { old: 4, new: 2 } }),
      publish,
    );

    const reviews = await db.query("SELECT score FROM reviews");
    expect(reviews.rows).toEqual([{ score: 2 }]);

    const ratings = await db.query("SELECT * FROM resource_ratings");
    expect(ratings.rows).toMatchObject([
      { count: 1, score_2: 1, score_4: 0, average_score: 2, sequence: 2 },
    ]);
  });
});

describe("handleReviewDeleted", () => {
  it("removes the review from the counts", async () => {
    await handleReviewCreated(db, reviewCreated({ rating: 4 }), publish);
    await handleReviewCreated(
      db,
      reviewCreated({ userId: OTHER_USER_ID, rating: 1 }),
      publish,
    );
    await handleReviewDeleted(
      db,
      reviewDeleted({ userId: OTHER_USER_ID }),
      publish,
    );

    const reviews = await db.query("SELECT user_id FROM reviews");
    expect(reviews.rows).toEqual([{ user_id: USER_ID }]);

    const ratings = await db.query("SELECT * FROM resource_ratings");
    expect(ratings.rows).toMatchObject([
      { count: 1, score_1: 0, score_4: 1, average_score: 4, sequence: 3 },
    ]);
  });
});
