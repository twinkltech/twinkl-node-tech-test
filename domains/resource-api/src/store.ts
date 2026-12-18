import type { PGlite } from "@electric-sql/pglite";
import type { CountByRating, RatingAggregated } from "@twinkltest/events";

export type ResourceRow = {
  id: string;
  name: string;
  count: number | null;
  count_by_score: CountByRating | null;
  average_score: number | null;
};

const CATALOGUE = [
  ["13c2b5da-05d6-46d2-ba16-fd5e540e6b89", "Easter Egg Hunt"],
  ["d12c95b8-3652-4067-bed1-753329f8fc2d", "Times Tables"],
  ["ab30fcfa-ff1a-4c87-b68c-10d666d22136", "Handwriting Practise Sheet"],
];

export async function migrate(db: PGlite) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS resources (
      id text PRIMARY KEY,
      name text NOT NULL
    );

    CREATE TABLE IF NOT EXISTS resource_ratings (
      resource_id text PRIMARY KEY REFERENCES resources (id),
      count integer NOT NULL,
      count_by_score jsonb NOT NULL,
      average_score double precision NOT NULL,
      sequence integer NOT NULL
    );
  `);
  for (const [id, name] of CATALOGUE) {
    await db.query(
      "INSERT INTO resources (id, name) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [id, name],
    );
  }
}

export async function saveRatingAggregate(db: PGlite, event: RatingAggregated) {
  const { resourceId, count, countByRating, averageRating, sequence } =
    event.data;
  await db.query(`
    INSERT INTO resource_ratings (resource_id, count, count_by_score, average_score, sequence)
    VALUES ('${resourceId}', ${count}, '${JSON.stringify(countByRating)}', ${averageRating}, ${sequence})
    ON CONFLICT (resource_id) DO UPDATE SET
      count = EXCLUDED.count,
      count_by_score = EXCLUDED.count_by_score,
      average_score = EXCLUDED.average_score,
      sequence = EXCLUDED.sequence
    WHERE resource_ratings.sequence < EXCLUDED.sequence
  `);
}

const SELECT_RESOURCES = `
  SELECT r.id, r.name, rr.count, rr.count_by_score, rr.average_score
  FROM resources r
  LEFT JOIN resource_ratings rr ON rr.resource_id = r.id
`;

export async function listResources(db: PGlite): Promise<ResourceRow[]> {
  const result = await db.query<ResourceRow>(
    `${SELECT_RESOURCES} ORDER BY r.name`,
  );
  return result.rows;
}

export async function getResource(
  db: PGlite,
  id: string,
): Promise<ResourceRow | undefined> {
  const result = await db.query<ResourceRow>(
    `${SELECT_RESOURCES} WHERE r.id = $1`,
    [id],
  );
  return result.rows[0];
}
