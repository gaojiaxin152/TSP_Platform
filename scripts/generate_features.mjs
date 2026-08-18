import fs from "node:fs/promises";

const values = JSON.parse(await fs.readFile(new URL("../../2026-08-18/ban-2/work/workbook-preview/values.json", import.meta.url), "utf8"));
const rows = values.slice(467, 919);
const carried = Array(8).fill("");
const features = rows.map((row, offset) => {
  for (let col = 0; col < 8; col += 1) {
    if (row[col] !== null && row[col] !== "") carried[col] = String(row[col]);
  }
  return {
    sourceRow: offset + 468,
    system: carried[0],
    subsystem: carried[1],
    level1: carried[3],
    category: carried[4],
    group: carried[5],
    feature: carried[7] || carried[6],
  };
}).filter((item) => item.feature);

await fs.mkdir(new URL("../public/", import.meta.url), { recursive: true });
await fs.writeFile(new URL("../public/platform-features.json", import.meta.url), JSON.stringify(features, null, 2));
console.log(`Generated ${features.length} platform features`);
