import type { PGlite } from "@electric-sql/pglite";
import type { ReviewDeleted } from "@twinkltest/events";
import { toRatingAggregated, type Publish } from "./rating-aggregated.ts";
import { deleteReview, removeScore } from "./store.ts";

export async function handleReviewDeleted(
  db: PGlite,
  event: ReviewDeleted,
  publish: Publish,
) {
  const { resourceId, userId } = event.data;
  const row = await db.transaction(async (transaction) => {
    const stars = await deleteReview(transaction, resourceId, userId);
    if (stars === undefined) return undefined;
    return removeScore(transaction, resourceId, stars);
  });
  if (row) publish(toRatingAggregated(row));
}
