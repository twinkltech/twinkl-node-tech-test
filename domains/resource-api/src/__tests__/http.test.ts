import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { PGlite } from "@electric-sql/pglite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createHttpServer } from "../http.ts";
import { migrate, saveRatingAggregate } from "../store.ts";
import { RESOURCE_ID, ratingAggregated } from "./_fixtures.ts";

let db: PGlite;
let server: Server;
let baseUrl: string;

beforeEach(async () => {
  db = new PGlite();
  await migrate(db);
  server = createHttpServer(db).listen(0);
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;
});

afterEach(() => {
  server.close();
});

describe("GET /resources/:id", () => {
  it("returns the latest rating aggregate, rounded", async () => {
    await saveRatingAggregate(db, ratingAggregated({ sequence: 3 }));
    await saveRatingAggregate(db, ratingAggregated({ sequence: 2, count: 2 }));

    const response = await fetch(`${baseUrl}/resources/${RESOURCE_ID}`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      id: RESOURCE_ID,
      name: "Easter Egg Hunt",
      rating: {
        count: 3,
        countByRating: { 1: 0, 2: 1, 3: 0, 4: 1, 5: 1 },
        averageRating: 3.67,
      },
    });
  });

  it("returns 404 for an unknown resource", async () => {
    const response = await fetch(`${baseUrl}/resources/unknown`);
    expect(response.status).toBe(404);
  });
});
