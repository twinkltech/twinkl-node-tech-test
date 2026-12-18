import type { PGlite } from "@electric-sql/pglite";
import {
  retryOrDrop,
  type ReviewCreated,
  type ReviewDeleted,
  type ReviewUpdated,
} from "@twinkltest/events";
import type { MqttClient } from "mqtt";
import type { Publish } from "./rating-aggregated.ts";
import { handleReviewCreated } from "./review-created.ts";
import { handleReviewDeleted } from "./review-deleted.ts";
import { handleReviewUpdated } from "./review-updated.ts";

export function createEventHandler(
  db: PGlite,
  publish: Publish,
  client: Pick<MqttClient, "publish">,
): MqttClient["handleMessage"] {
  return async (packet, callback) => {
    try {
      const payload = packet.payload.toString();
      switch (packet.topic) {
        case "reviews/created":
          await handleReviewCreated(
            db,
            JSON.parse(payload) as ReviewCreated,
            publish,
          );
          break;
        case "reviews/updated":
          await handleReviewUpdated(
            db,
            JSON.parse(payload) as ReviewUpdated,
            publish,
          );
          break;
        case "reviews/deleted":
          await handleReviewDeleted(
            db,
            JSON.parse(payload) as ReviewDeleted,
            publish,
          );
          break;
      }
      callback();
    } catch (e) {
      retryOrDrop(client, packet, e);
      callback();
    }
  };
}
