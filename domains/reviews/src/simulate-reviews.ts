import { setTimeout as sleep } from "node:timers/promises";
import { Topics } from "@twinkltest/events";
import type { MqttClient } from "mqtt";
import type { ReviewEvent } from "./load-scenario.ts";

const BURST_SIZE = 20;
const PAUSE_MS = 50;

export async function simulateReviews(
  client: MqttClient,
  events: ReviewEvent[],
) {
  for (let start = 0; start < events.length; start += BURST_SIZE) {
    const burst = events.slice(start, start + BURST_SIZE);
    await Promise.all(
      burst.map((event) =>
        client.publishAsync(
          Topics[event.metadata.type],
          JSON.stringify(event),
          { qos: 1 },
        ),
      ),
    );
    await sleep(PAUSE_MS);
  }
  console.log(`Scenario complete: ${events.length} events sent`);
}
