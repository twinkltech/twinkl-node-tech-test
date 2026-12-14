import type { PGlite } from "@electric-sql/pglite";
import {
  parseRatingAggregated,
  retryOrDrop,
  type RatingAggregated,
} from "@twinkltest/events";
import type { MqttClient } from "mqtt";
import { saveRatingAggregate } from "./store.ts";

export function createEventHandler(
  db: PGlite,
  client: Pick<MqttClient, "publish">,
): MqttClient["handleMessage"] {
  return async (packet, callback) => {
    let event: RatingAggregated;
    try {
      event = parseRatingAggregated(packet.payload.toString());
    } catch (e) {
      console.warn(
        JSON.stringify({
          level: "warn",
          message: "Dropped invalid event",
          topic: packet.topic,
          error: String(e),
        }),
      );
      return callback();
    }

    try {
      await saveRatingAggregate(db, event);
      callback();
    } catch (e) {
      retryOrDrop(client, packet, e);
      callback();
    }
  };
}
