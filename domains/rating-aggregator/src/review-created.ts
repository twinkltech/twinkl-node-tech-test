import type { PGlite } from "@electric-sql/pglite";
import type { ReviewCreated } from "@twinkltest/events";
import { toRatingAggregated, type Publish } from "./rating-aggregated.ts";
import { addScore, saveReview } from "./store.ts";

export async function handleReviewCreated(
  db: PGlite,
  event: ReviewCreated,
  publish: Publish,
) {
  const { resourceId, userId, rating: stars } = event.data;
  const row = await db.transaction(async (transaction) => {
    await saveReview(transaction, resourceId, userId, stars);
    return addScore(transaction, resourceId, stars);
  });
  publish(toRatingAggregated(row));
}
