import { PGlite } from "@electric-sql/pglite";
import { connect, ready } from "@twinkltest/events";
import { createEventHandler } from "./src/event-handler.ts";
import type { Publish } from "./src/rating-aggregated.ts";
import { migrate } from "./src/store.ts";

const db = new PGlite(".data/rating-aggregator");
await migrate(db);

const client = connect("rating-aggregator");

const publish: Publish = (event) => {
  client.publish("ratings/aggregated", JSON.stringify(event), { qos: 1 });
};

client.handleMessage = createEventHandler(db, publish, client);

client.once("connect", async () => {
  await client.subscribeAsync(
    ["reviews/created", "reviews/updated", "reviews/deleted"],
    {
      qos: 1,
    },
  );
  console.log("Rating aggregator subscribed");
  await ready(client, "rating-aggregator");
});

async function shutdown() {
  await client.endAsync();
  await db.close();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
