# AGENTS.md

## Commands

| Command             | What it does                                                                                                                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm install`       | Installs dependencies and links `shared/events` as `@twinkltest/events`.                                                                                                                                                                                     |
| `npm start`         | Deletes `.data/`, then starts all services from `services.ts` with `concurrently`. Each service waits for the services in its `WAIT_FOR` before it is ready. Watch mode is on. The reviews service then sends files in `domains/reviews/scenario/` one time. |
| `npm test`          | Runs the Vitest tests in each `__tests__/` folder.                                                                                                                                                                                                           |
| `npm run lint`      | Runs ESLint.                                                                                                                                                                                                                                                 |
| `npm run format`    | Runs Prettier.                                                                                                                                                                                                                                               |
| `npm run typecheck` | Runs `tsc --noEmit`. There is no build step.                                                                                                                                                                                                                 |

## Runtime facts

- Node runs the `.ts` files directly with native type stripping. Use erasable syntax only: no `enum`, no value namespaces, no parameter properties.
- Relative imports use the `.ts` extension. Type-only imports use `import type`.
- Each service in `domains/` runs with `node --watch`, which restarts it when a file that it imports changes. A new service needs an entry in `services.ts`. It calls `ready(client, clientId)` from `@twinkltest/events` after it subscribes.
- `WAIT_FOR` in a service's `env` in `services.ts` lists the services it waits for, separated by commas. A new consumer of review events must be added to the reviews service's `WAIT_FOR`.
- A consumer that fails to process an event publishes it again, up to 3 attempts, with `retryOrDrop` from `@twinkltest/events`. `metadata.attempts` counts the attempts.
- The MQTT broker listens on port 4883. The resource API listens on port 3000.
- The rating aggregator and the resource API keep their PGlite data in `.data/<service>/`. The reviews service and the broker keep no data.
