import type { PGlite } from "@electric-sql/pglite";
import { roundAverage } from "../../rating-aggregator/src/average.ts";
import { send, type RouteHandler } from "./router.ts";
import { getResource, listResources, type ResourceRow } from "./store.ts";

function toResource(row: ResourceRow) {
  return {
    id: row.id,
    name: row.name,
    rating:
      row.count === null ||
      row.count_by_score === null ||
      row.average_score === null
        ? null
        : {
            count: row.count,
            countByRating: row.count_by_score,
            averageRating: roundAverage(row.average_score),
          },
  };
}

export function listResourcesHandler(db: PGlite): RouteHandler {
  return async (_req, res) => {
    const rows = await listResources(db);
    send(res, 200, rows.map(toResource));
  };
}

export function getResourceHandler(db: PGlite): RouteHandler {
  return async (_req, res, params) => {
    const row = await getResource(db, params.id);
    if (!row) return send(res, 404, { error: "Resource not found" });
    send(res, 200, toResource(row));
  };
}
