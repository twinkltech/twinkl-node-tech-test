import { createServer } from "node:http";
import type { PGlite } from "@electric-sql/pglite";
import { getResourceHandler, listResourcesHandler } from "./resources.ts";
import { createRouter } from "./router.ts";

export function createHttpServer(db: PGlite) {
  return createServer(
    createRouter([
      { method: "GET", path: "/resources", handler: listResourcesHandler(db) },
      {
        method: "GET",
        path: "/resources/:id",
        handler: getResourceHandler(db),
      },
    ]),
  );
}
