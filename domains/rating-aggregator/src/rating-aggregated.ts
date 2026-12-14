import { randomUUID } from "node:crypto";
import type { RatingAggregated } from "@twinkltest/events";
import { roundAverage } from "./average.ts";
import type { ResourceRatingRow } from "./store.ts";

export type Publish = (event: RatingAggregated) => void;

export function toRatingAggregated(row: ResourceRatingRow): RatingAggregated {
  console.log(
    `Rating aggregated: ${row.resource_id} count ${row.count} average ${roundAverage(row.average_score)}`,
  );
  return {
    metadata: {
      id: randomUUID(),
      time: new Date().toISOString(),
      type: "ratingAggregated",
    },
    data: {
      resourceId: row.resource_id,
      count: row.count,
      countByRating: {
        1: row.score_1,
        2: row.score_2,
        3: row.score_3,
        4: row.score_4,
        5: row.score_5,
      },
      averageRating: row.average_score,
      sequence: row.sequence,
    },
  };
}
