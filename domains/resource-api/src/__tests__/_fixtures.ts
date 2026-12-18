import type { RatingAggregated } from "@twinkltest/events";

export const RESOURCE_ID = "13c2b5da-05d6-46d2-ba16-fd5e540e6b89";

export function ratingAggregated(
  data: Partial<RatingAggregated["data"]> = {},
  metadata: Partial<RatingAggregated["metadata"]> = {},
): RatingAggregated {
  return {
    metadata: {
      id: "c0d4f7a2-6b1e-4f3a-9d2c-1e5b8a7f6c30",
      time: "2025-08-15T16:30:47.000Z",
      type: "ratingAggregated",
      ...metadata,
    },
    data: {
      resourceId: RESOURCE_ID,
      count: 3,
      countByRating: { 1: 0, 2: 1, 3: 0, 4: 1, 5: 1 },
      averageRating: 3.6666666666666665,
      sequence: 3,
      ...data,
    },
  };
}
