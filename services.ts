import { concurrently } from "concurrently";

concurrently(
  [
    {
      name: "broker",
      command: "node --watch domains/broker/index.ts",
    },
    {
      name: "rating-aggregator",
      command: "node --watch domains/rating-aggregator/index.ts",
      env: { WAIT_FOR: "resource-api" },
    },
    {
      name: "resource-api",
      command: "node --watch domains/resource-api/index.ts",
    },
    {
      name: "reviews",
      command: "node --watch domains/reviews/index.ts",
      env: { WAIT_FOR: "rating-aggregator" },
    },
  ],
  { prefixColors: "auto" },
);
