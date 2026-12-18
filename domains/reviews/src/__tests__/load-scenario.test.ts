import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { loadScenario } from "../load-scenario.ts";
import { reviewCreated } from "./_fixtures.ts";

let path: string;
let folder: URL;

beforeEach(async () => {
  path = await mkdtemp(join(tmpdir(), "scenario-"));
  folder = pathToFileURL(`${path}/`);
});

afterEach(async () => {
  await rm(path, { recursive: true, force: true });
});

function write(name: string, content: unknown) {
  return writeFile(join(path, name), JSON.stringify(content));
}

describe("loadScenario", () => {
  it("reads every .json file in time order", async () => {
    const morning = [reviewCreated("2025-08-15T09:00:00.000Z")];
    const evening = [reviewCreated("2025-08-15T18:00:00.000Z")];
    await write("a.json", evening);
    await write("b.json", morning);

    expect(await loadScenario(folder)).toEqual([...morning, ...evening]);
  });

  it("reads only .json files", async () => {
    const created = [reviewCreated("2025-08-15T16:00:00.000Z")];
    await write("reviews.json", created);
    await writeFile(join(path, "notes.txt"), "not a scenario");

    expect(await loadScenario(folder)).toEqual(created);
  });

  it("names a file that is not valid JSON", async () => {
    await writeFile(join(path, "broken.json"), "[{");

    await expect(loadScenario(folder)).rejects.toThrow(
      "Scenario file broken.json is not valid JSON",
    );
  });
});
