// Benchmark the scorer against tests/labelled_set.json.
//
// Ground truth is what the CHILD did, not what the recognizer returned. So a case where the child read
// correctly but the engine mis-decoded the audio is a case we are expected to PASS: if we flag a word there,
// that is a false positive and it counts against us. This is deliberate — recognition error hurting a correct
// reader is the failure mode that matters most in a classroom, and we want the number to show it.
//
// Run: npm run bench          (both modes, full tables)
//      npm run bench -- --csv (machine-readable rows for the evidence doc)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scoreItem, tokenize } from "../shared/scoring.js";
import { CONFIG } from "../shared/content.js";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const dataset = JSON.parse(fs.readFileSync(path.join(DIR, "labelled_set.json"), "utf8"));
const asCsv = process.argv.includes("--csv");

const blank = () => ({ n: 0, itemOk: 0, tp: 0, fp: 0, fn: 0, tn: 0, trapTotal: 0, trapOk: 0, rescued: 0 });
const prf = (m) => {
  const precision = m.tp + m.fp ? m.tp / (m.tp + m.fp) : null;
  const recall = m.tp + m.fn ? m.tp / (m.tp + m.fn) : null;
  const f1 = precision && recall && precision + recall ? (2 * precision * recall) / (precision + recall) : null;
  return { precision, recall, f1 };
};
const pct = (x) => (x == null ? "  n/a" : `${(x * 100).toFixed(1)}%`.padStart(6));

function run(useAlternatives) {
  CONFIG.useAlternatives = useAlternatives;
  const all = blank();
  const by = { condition: {}, lang: {}, level: {} };
  const misses = [];
  for (const row of dataset) {
    const res = scoreItem({
      target: row.target, heardText: row.heard, lang: row.lang, level: row.level,
      alternatives: row.alternatives ?? [],
    });
    const buckets = [all,
      (by.condition[row.condition] ??= blank()),
      (by.lang[row.lang] ??= blank()),
      (by.level[row.level] ??= blank())];

    const itemOk = res.passed === row.expectedPass;
    const predMissed = new Set(res.words.filter((w) => w.status !== "correct").map((w) => w.target));
    const trueMissed = new Set(row.expectedMissed);
    const targets = [...new Set(tokenize(row.target))];
    const flaggedAnything = res.words.some((w) => w.status !== "correct");

    for (const b of buckets) {
      b.n++;
      if (itemOk) b.itemOk++;
      b.rescued += res.rescued ?? 0;
      if (row.trap) { b.trapTotal++; if (flaggedAnything) b.trapOk++; }
      for (const w of targets) {
        const p = predMissed.has(w), t = trueMissed.has(w);
        if (p && t) b.tp++; else if (p && !t) b.fp++; else if (!p && t) b.fn++; else b.tn++;
      }
    }
    if (!itemOk) {
      misses.push({ id: row.id, condition: row.condition, expected: row.expectedPass,
        got: res.passed, ratio: res.ratio, flagged: [...predMissed].join(" ") || "-" });
    }
  }
  CONFIG.useAlternatives = true;
  return { all, by, misses };
}

function table(title, buckets) {
  const rows = Object.entries(buckets).sort((a, b) => b[1].n - a[1].n);
  console.log(`\n--- ${title} ---`);
  console.log("  " + "bucket".padEnd(24) + "  n   item-acc  prec    recall  F1      fp  fn");
  for (const [name, m] of rows) {
    const { precision, recall, f1 } = prf(m);
    console.log("  " + name.padEnd(24) + String(m.n).padStart(3) +
      `  ${pct(m.itemOk / m.n)}  ${pct(precision)}  ${pct(recall)}  ${pct(f1)}  ` +
      `${String(m.fp).padStart(3)} ${String(m.fn).padStart(3)}`);
  }
  console.log("  n/a = the bucket has no missed words in ground truth (nothing to recall).");
}

const top1 = run(false);
const nbest = run(true);

if (asCsv) {
  console.log("mode,bucket_kind,bucket,n,item_accuracy,precision,recall,f1");
  for (const [mode, out] of [["top1", top1], ["nbest", nbest]])
    for (const kind of ["condition", "lang", "level"])
      for (const [name, m] of Object.entries(out.by)[0] ? Object.entries(out.by[kind]) : []) {
        const { precision, recall, f1 } = prf(m);
        console.log([mode, kind, name, m.n, (m.itemOk / m.n).toFixed(4),
          precision?.toFixed(4) ?? "", recall?.toFixed(4) ?? "", f1?.toFixed(4) ?? ""].join(","));
      }
  process.exit(0);
}

console.log("=== Bol-Parho scoring benchmark ===");
console.log(`Labelled cases: ${dataset.length}  (Hindi ${dataset.filter((d) => d.lang === "hi").length}, Kannada ${dataset.filter((d) => d.lang === "kn").length})`);
console.log("Ground truth = what the child read. Recognition error on a correct read counts against us.\n");

for (const [label, out] of [["TOP-1 ONLY (no N-best rescue)", top1], ["WITH N-BEST RESCUE (shipping default)", nbest]]) {
  const m = out.all, { precision, recall, f1 } = prf(m);
  console.log(`${label}`);
  console.log(`  Item pass/fail accuracy : ${m.itemOk}/${m.n} (${((m.itemOk / m.n) * 100).toFixed(1)}%)`);
  console.log(`  Missed-word precision   : ${pct(precision).trim()}  (tp=${m.tp} fp=${m.fp})`);
  console.log(`  Missed-word recall      : ${pct(recall).trim()}  (tp=${m.tp} fn=${m.fn})`);
  console.log(`  Missed-word F1          : ${pct(f1).trim()}`);
  console.log(`  Auto-correct traps kept : ${m.trapOk}/${m.trapTotal}`);
  console.log(`  Words rescued by N-best : ${m.rescued}\n`);
}

const d = nbest.all.itemOk - top1.all.itemOk;
console.log(`N-best rescue effect: ${d >= 0 ? "+" : ""}${d} item decisions, ` +
  `false positives ${top1.all.fp} -> ${nbest.all.fp}, recall ${pct(prf(top1.all).recall).trim()} -> ${pct(prf(nbest.all).recall).trim()}`);
console.log("Rescue is accept-only, so recall can fall but must never be traded for a hidden error (ADR-011).");

table("By condition (shipping default)", nbest.by.condition);
table("By language (shipping default)", nbest.by.lang);
table("By level (shipping default)", nbest.by.level);

console.log(`\n--- Item decisions we still get wrong (${nbest.misses.length}) ---`);
if (!nbest.misses.length) console.log("  none");
for (const m of nbest.misses)
  console.log(`  ${m.id.padEnd(12)} ${m.condition.padEnd(22)} expected ${String(m.expected).padEnd(5)} got ${String(m.got).padEnd(5)} ratio ${m.ratio.toFixed(2)}  flagged: ${m.flagged}`);
