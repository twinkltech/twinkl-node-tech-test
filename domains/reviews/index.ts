import { connect, ready } from "@twinkltest/events";
import { loadScenario } from "./src/load-scenario.ts";
import { simulateReviews } from "./src/simulate-reviews.ts";

const events = await loadScenario(new URL("./scenario/", import.meta.url));
const client = connect("reviews");

client.once("connect", async () => {
  await ready(client, "reviews");
  await simulateReviews(client, events);
});

async function shutdown() {
  await client.endAsync();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
