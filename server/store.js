// Tiny JSON-file store. Swap for SQLite/Postgres later (see docs/DECISIONS.md ADR-004).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHILDREN } from "../shared/children.js";

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "data", "db.json");

function load() {
  try { return JSON.parse(fs.readFileSync(FILE, "utf8")); }
  catch { return { children: CHILDREN, results: [] }; }
}
let db = load();
const save = () => { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db, null, 2)); };

export const store = {
  children: () => db.children,
  results: () => db.results,
  // Latest result per child wins; audio is never stored.
  addResult(r) {
    db.results = db.results.filter((x) => x.childId !== r.childId);
    db.results.push(r);
    save();
    return r;
  },
  reset() { db = { children: CHILDREN, results: [] }; save(); },
};
