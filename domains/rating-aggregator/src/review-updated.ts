import type { PGlite } from "@electric-sql/pglite";
import type { ReviewUpdated } from "@twinkltest/events";
import { toRatingAggregated, type Publish } from "./rating-aggregated.ts";
import { changeScore, updateReview } from "./store.ts";

export async function handleReviewUpdated(
  db: PGlite,
  event: ReviewUpdated,
  publish: Publish,
) {
  const { resourceId, userId } = event.data;
  const { old: oldStars, new: newStars } = event.data.rating;
  const row = await db.transaction(async (transaction) => {
    const found = await updateReview(transaction, resourceId, userId, newStars);
    if (!found) return undefined;
    return changeScore(transaction, resourceId, oldStars, newStars);
  });
  if (row) publish(toRatingAggregated(row));
}
