import { readdir, readFile } from "node:fs/promises";
import type {
  ReviewCreated,
  ReviewDeleted,
  ReviewUpdated,
} from "@twinkltest/events";

export type ReviewEvent = ReviewCreated | ReviewDeleted | ReviewUpdated;

export async function loadScenario(folder: URL): Promise<ReviewEvent[]> {
  const names = (await readdir(folder))
    .filter((name) => name.endsWith(".json"))
    .sort();

  const files = await Promise.all(
    names.map(async (name) => {
      const text = await readFile(new URL(name, folder), "utf8");
      try {
        return JSON.parse(text) as ReviewEvent[];
      } catch (error) {
        throw new Error(`Scenario file ${name} is not valid JSON`, {
          cause: error,
        });
      }
    }),
  );

  const firstTime = (events: ReviewEvent[]) =>
    Date.parse(events[0]?.metadata.time ?? "");

  return files.sort((a, b) => firstTime(a) - firstTime(b)).flat();
}
