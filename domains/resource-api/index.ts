import { PGlite } from "@electric-sql/pglite";
import { connect, ready } from "@twinkltest/events";
import { createEventHandler } from "./src/event-handler.ts";
import { createHttpServer } from "./src/http.ts";
import { migrate } from "./src/store.ts";

const port = Number(process.env.HTTP_PORT ?? 3000);

const db = new PGlite(".data/resource-api");
await migrate(db);

const client = connect("resource-api");

client.handleMessage = createEventHandler(db, client);

const server = createHttpServer(db);

client.once("connect", async () => {
  await client.subscribeAsync("ratings/aggregated", { qos: 1 });
  server.listen(port, () => {
    console.log(`Resource API listening on http://localhost:${port}`);
    void ready(client, "resource-api");
  });
});

async function shutdown() {
  server.close();
  await client.endAsync();
  await db.close();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
