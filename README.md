# Twinkl reviews

A small event-driven system. A reviews service publishes review events. A rating aggregator calculates a rating aggregate for each resource and publishes it. A resource API stores the latest rating aggregate and serves it over HTTP.

```
reviews --reviews/*--> broker --> rating-aggregator --ratings/aggregated--> broker --> resource-api --> HTTP
```

## Before the call

1. Make a private copy of this repo on GitHub (see below).
2. Add the interviewers as collaborators: Settings > Collaborators > Add people. Use the GitHub usernames in your invitation email.
3. Reply to your invitation email with the URL of your copy.
4. Run the repo, and check the expected result (see below).
5. Learn how the repo works, so that you can explain it to us on the call. You can use AI tools to help you. It takes about 30 to 60 minutes.

### Private copy

Do not fork this repo. GitHub lists every fork, so other candidates could find it.

Your copy must be private, because we open a pull request in it for the call.

1. On GitHub, create a new repository. Set the visibility to **Private**.
2. Do not add a README, a `.gitignore` or a licence. The new repo must be empty.
3. Clone this repo, and push it to your new repo.

```sh
git clone git@github.com:twinkltech/twinkl-node-tech-test.git
cd twinkl-node-tech-test
git remote set-url origin <your new repo's URL>
git push -u origin main
```

Work in this clone.

Do not push changes to your copy before the call.

## Requirements

- Node 26 or later (see `.node-version`), npm and git. You need no other software: no Docker and no database.

## Run it

```sh
npm install
npm start
```

Then open http://localhost:3000/resources. Stop all services with Ctrl+C.

`npm start` deletes the data in `.data/`, then starts the services. The reviews service sends the files in `domains/reviews/scenario/` one time. When it finishes, it logs "Scenario complete".

## Expected result

After a clean `npm start`, when the reviews service logs "Scenario complete", the resource API returns these rating aggregates:

| Resource                   | Count | 1 / 2 / 3 / 4 / 5       | Average |
| -------------------------- | ----- | ----------------------- | ------- |
| Easter Egg Hunt            | 344   | 15 / 20 / 30 / 98 / 181 | 4.19    |
| Times Tables               | 333   | 34 / 37 / 85 / 93 / 84  | 3.47    |
| Handwriting Practise Sheet | 323   | 69 / 64 / 58 / 69 / 63  | 2.98    |

If your values are different, your setup does not work. Tell us before the call.

## Run again

To run again after a code change, stop with Ctrl+C and run `npm start`. Each `npm start` sends the same events onto empty data.

Watch mode is on. When you change a file in a service, that service restarts. When the reviews service restarts, it sends the scenario again onto the existing data, so the counts change. Run `npm start` again to start from empty data.

The data stays in `.data/` after a run, so you can inspect it.

## Commands

| Command             | What it does                                                    |
| ------------------- | --------------------------------------------------------------- |
| `npm start`         | Deletes `.data/`, then starts all services in watch mode.       |
| `npm test`          | Runs the tests.                                                 |
| `npm run lint`      | Runs ESLint.                                                    |
| `npm run format`    | Runs Prettier.                                                  |
| `npm run typecheck` | Runs the TypeScript compiler with no output. There is no build. |

## HTTP

| Request              | Response                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------- |
| `GET /resources`     | Every resource with its rating aggregate.                                                   |
| `GET /resources/:id` | `{ id, name, rating: { count, countByRating, averageRating } \| null }`, or 404 if unknown. |

## Events

| Topic                | Type               | `data`                                                          |
| -------------------- | ------------------ | --------------------------------------------------------------- |
| `reviews/created`    | `reviewCreated`    | `{ resourceId, resourceName, userId, rating }`                  |
| `reviews/updated`    | `reviewUpdated`    | `{ resourceId, resourceName, userId, rating: { old, new } }`    |
| `reviews/deleted`    | `reviewDeleted`    | `{ resourceId, resourceName, userId }`                          |
| `ratings/aggregated` | `ratingAggregated` | `{ resourceId, count, countByRating, averageRating, sequence }` |

Each event has the envelope `{ metadata: { id, time, type, attempts? }, data }`. A rating is a whole number from 1 to 5.

A consumer that fails to process an event publishes it again, up to 3 attempts. `metadata.attempts` counts the attempts.

## The call

The call lasts 75 minutes, in four parts:

1. **Walkthrough (15 minutes).** You explain to us how the repo works, and tell us about any issues you found in it.
2. **Review (20 minutes).** We open a pull request in your copy of the repo, and you review it with us. Do not use AI tools in this part.
3. **Pairing (30 minutes).** You change the repo together with an interviewer. AI tools are encouraged in this part. Use whatever tools you are comfortable with.
4. **Questions (10 minutes).** Time at the end for questions.
