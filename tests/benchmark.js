import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scoreItem, tokenize } from "../shared/scoring.js";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const dataset = JSON.parse(fs.readFileSync(path.join(DIR, "labelled_set.json"), "utf8"));

let tp = 0, fp = 0, fn = 0, itemOk = 0, trapTotal = 0, trapOk = 0;

for (const row of dataset) {
  const res = scoreItem({ target: row.target, heardText: row.heard, lang: row.lang, level: row.level });
  if (res.passed === row.expectedPass) itemOk++;
  if (row.trap) {
    trapTotal++;
    const flagged = res.words.some((w) => w.status !== "correct");
    if (flagged) trapOk++;
  }
  const predMissed = new Set(res.words.filter((w) => w.status !== "correct").map((w) => w.target));
  const trueMissed = new Set(row.expectedMissed);
  const allTargets = tokenize(row.target);
  for (const w of allTargets) {
    const p = predMissed.has(w), t = trueMissed.has(w);
    if (p && t) tp++;
    else if (p && !t) fp++;
    else if (!p && t) fn++;
  }
}

const precision = tp + fp ? tp / (tp + fp) : 1;
const recall = tp + fn ? tp / (tp + fn) : 1;
const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;

console.log("=== Day 2 Labelled Set Benchmark ===");
console.log(`Items:              ${itemOk}/${dataset.length} (${((itemOk / dataset.length) * 100).toFixed(1)}%)`);
console.log(`Word precision:     ${(precision * 100).toFixed(1)}% (tp=${tp}, fp=${fp})`);
console.log(`Word recall:        ${(recall * 100).toFixed(1)}% (tp=${tp}, fn=${fn})`);
console.log(`Word F1:            ${(f1 * 100).toFixed(1)}%`);
console.log(`Auto-correct trap:  ${trapOk}/${trapTotal} deliberate errors preserved`);
