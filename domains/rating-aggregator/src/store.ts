import type { Transaction } from "@electric-sql/pglite";
import type { Rating } from "@twinkltest/events";

export type Queryable = Pick<Transaction, "query" | "exec">;

export type ResourceRatingRow = {
  resource_id: string;
  count: number;
  score_1: number;
  score_2: number;
  score_3: number;
  score_4: number;
  score_5: number;
  average_score: number;
  sequence: number;
};

export async function migrate(db: Queryable) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS reviews (
      resource_id text NOT NULL,
      user_id text NOT NULL,
      score integer NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (resource_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS resource_ratings (
      resource_id text PRIMARY KEY,
      count integer NOT NULL DEFAULT 0,
      score_1 integer NOT NULL DEFAULT 0,
      score_2 integer NOT NULL DEFAULT 0,
      score_3 integer NOT NULL DEFAULT 0,
      score_4 integer NOT NULL DEFAULT 0,
      score_5 integer NOT NULL DEFAULT 0,
      average_score double precision NOT NULL DEFAULT 0,
      sequence integer NOT NULL DEFAULT 0
    );
  `);
}

export async function saveReview(
  db: Queryable,
  resourceId: string,
  userId: string,
  stars: Rating,
) {
  await db.query(`
    INSERT INTO reviews (resource_id, user_id, score)
    VALUES ('${resourceId}', '${userId}', ${stars})
    ON CONFLICT (resource_id, user_id) DO UPDATE SET score = EXCLUDED.score, updated_at = now()
  `);
}

export async function updateReview(
  db: Queryable,
  resourceId: string,
  userId: string,
  stars: Rating,
): Promise<boolean> {
  const result = await db.query(`
    UPDATE reviews SET score = ${stars}, updated_at = now()
    WHERE resource_id = '${resourceId}' AND user_id = '${userId}'
  `);
  return (result.affectedRows ?? 0) > 0;
}

export async function deleteReview(
  db: Queryable,
  resourceId: string,
  userId: string,
): Promise<Rating | undefined> {
  const result = await db.query<{ score: Rating }>(`
    DELETE FROM reviews
    WHERE resource_id = '${resourceId}' AND user_id = '${userId}'
    RETURNING score
  `);
  return result.rows[0]?.score;
}

export async function addScore(
  db: Queryable,
  resourceId: string,
  stars: Rating,
): Promise<ResourceRatingRow> {
  const result = await db.query<ResourceRatingRow>(`
    INSERT INTO resource_ratings (resource_id, count, score_${stars}, average_score, sequence)
    VALUES ('${resourceId}', 1, 1, ${stars}, 1)
    ON CONFLICT (resource_id) DO UPDATE SET
      average_score = resource_ratings.average_score
        + (${stars} - resource_ratings.average_score) / (resource_ratings.count + 1),
      count = resource_ratings.count + 1,
      score_${stars} = resource_ratings.score_${stars} + 1,
      sequence = resource_ratings.sequence + 1
    RETURNING *
  `);
  return result.rows[0];
}

export async function changeScore(
  db: Queryable,
  resourceId: string,
  oldStars: Rating,
  newStars: Rating,
): Promise<ResourceRatingRow> {
  const moveScore =
    oldStars === newStars
      ? ""
      : `score_${oldStars} = score_${oldStars} - 1,
      score_${newStars} = score_${newStars} + 1,`;
  const result = await db.query<ResourceRatingRow>(`
    UPDATE resource_ratings SET
      average_score = average_score + (${newStars} - ${oldStars})::float8 / count,
      ${moveScore}
      sequence = sequence + 1
    WHERE resource_id = '${resourceId}'
    RETURNING *
  `);
  return result.rows[0];
}

export async function removeScore(
  db: Queryable,
  resourceId: string,
  stars: Rating,
): Promise<ResourceRatingRow> {
  const result = await db.query<ResourceRatingRow>(`
    UPDATE resource_ratings SET
      average_score = (average_score * count - ${stars}) / (count - 1),
      count = count - 1,
      score_${stars} = score_${stars} - 1,
      sequence = sequence + 1
    WHERE resource_id = '${resourceId}'
    RETURNING *
  `);
  return result.rows[0];
}
