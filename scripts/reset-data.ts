import { mkdirSync, rmSync } from "node:fs";

const data = new URL("../.data", import.meta.url);
rmSync(data, { recursive: true, force: true });
mkdirSync(data);
console.log("Reset .data/");
