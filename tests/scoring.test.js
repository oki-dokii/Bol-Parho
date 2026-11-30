import test from "node:test";
import assert from "node:assert/strict";
import { scoreItem, levelOutcome, newPlan, nextStep, similarity, buildGroups } from "../shared/scoring.js";
import { parseCommand } from "../shared/commands.js";
import { CHILDREN } from "../shared/children.js";

const hi = (target, heardText, level = "paragraph") => scoreItem({ target, heardText, lang: "hi", level });

test("perfect read passes", () => {
  const r = hi("राम के पास एक गेंद है।", "राम के पास एक गेंद है");
  assert.equal(r.correct, 6); assert.ok(r.passed);
});
test("skipped word is missed, not auto-corrected", () => {
  const r = hi("राम के पास एक गेंद है।", "राम के पास गेंद है");
  assert.equal(r.words.filter((w) => w.status === "missed").length, 1);
});
test("wrong word keeps what was heard", () => {
  const r = hi("मीना स्कूल जाती है।", "मीना स्कूल खाती है");
  const w = r.words.find((x) => x.status === "wrong");
  assert.equal(w.target, "जाती"); assert.equal(w.heard, "खाती");
});
test("sibilant and vowel-length confusions are tolerated", () => {
  assert.ok(similarity("किताब", "कीताब") >= 0.8);
  assert.ok(similarity("शाला", "साला") >= 0.8);
  assert.ok(similarity("कैसा", "केसा") >= 0.8);
  assert.ok(similarity("ಮೇಲೆ", "ಮೆಲೆ") >= 0.8);
});
test("English words mixed in are ignored", () => {
  const r = hi("राम के पास एक गेंद है।", "राम के okay पास एक गेंद है");
  assert.equal(r.correct, 6); assert.deepEqual(r.mixedIn, ["okay"]);
});
test("restart: last complete attempt is used", () => {
  const r = hi("राम के पास एक गेंद है।", "राम के राम के पास एक गेंद है");
  assert.equal(r.correct, 6);
});
test("letter accepts letter name or sound", () => {
  assert.ok(scoreItem({ target: "क", heardText: "का", lang: "hi", level: "letter" }).passed);
  assert.ok(!scoreItem({ target: "क", heardText: "", lang: "hi", level: "letter" }).passed);
});
test("kannada word match", () => {
  assert.ok(scoreItem({ target: "ಮನೆ", heardText: "ಮನೆ", lang: "kn", level: "word" }).passed);
});
test("N-best rescue: an alternative can accept a word the top guess got wrong", () => {
  // Child read घर correctly; the engine's top guess was खड़ (observed in clip 03) and rank 2 was right.
  const bare = scoreItem({ target: "घर", heardText: "खड़", lang: "hi", level: "word" });
  assert.ok(!bare.passed, "top-1 alone should not pass");
  const rescued = scoreItem({ target: "घर", heardText: "खड़", lang: "hi", level: "word", alternatives: ["खड़", "घर"] });
  assert.ok(rescued.passed);
  assert.equal(rescued.rescued, 1);
  assert.equal(rescued.words[0].via, "alt", "a rescued word is tagged so the teacher can see and undo it");
});
test("N-best rescue is accept-only: it never hides a genuine error (ADR-011)", () => {
  // The child genuinely skipped पास. No alternative, however helpful-looking, may clear it.
  const r = scoreItem({
    target: "राम के पास एक गेंद है।", heardText: "राम के एक गेंद है", lang: "hi", level: "paragraph",
    alternatives: ["राम के एक गेंद है"],
  });
  assert.equal(r.words.find((w) => w.target === "पास").status, "missed");
  assert.equal(r.rescued, 0);
});
test("N-best rescue never downgrades a word the top guess got right", () => {
  const target = "मीना स्कूल जाती है।";
  const r = scoreItem({ target, heardText: "मीना स्कूल जाती है", lang: "hi", level: "paragraph",
    alternatives: ["कुछ भी नहीं", ""] });
  assert.equal(r.correct, 4);
  assert.equal(r.rescued, 0);
});
test("N-best rescue works for letters too", () => {
  const r = scoreItem({ target: "म", heardText: "न", lang: "hi", level: "letter", alternatives: ["न", "म"] });
  assert.ok(r.passed); assert.equal(r.rescued, 1);
});
test("level decided at 2 of 3", () => {
  assert.deepEqual(levelOutcome([{ passed: true }, { passed: true }]), { decided: true, passed: true });
  assert.deepEqual(levelOutcome([{ passed: false }, { passed: false }]), { decided: true, passed: false });
  assert.equal(levelOutcome([{ passed: true }, { passed: false }]).decided, false);
});
test("ladder: pass word, pass paragraph, fail story => paragraph", () => {
  const p = newPlan();
  assert.deepEqual(nextStep(p, true), { done: false, next: "paragraph" });
  assert.deepEqual(nextStep(p, true), { done: false, next: "story" });
  assert.deepEqual(nextStep(p, false), { done: true, placement: "paragraph" });
});
test("ladder: fail word, pass letter => letter; fail letter => beginner", () => {
  let p = newPlan();
  assert.deepEqual(nextStep(p, false), { done: false, next: "letter" });
  assert.deepEqual(nextStep(p, true), { done: true, placement: "letter" });
  p = newPlan(); nextStep(p, false);
  assert.deepEqual(nextStep(p, false), { done: true, placement: "beginner" });
});
test("ladder: pass word then fail paragraph => word", () => {
  const p = newPlan(); nextStep(p, true);
  assert.deepEqual(nextStep(p, false), { done: true, placement: "word" });
});
test("groups", () => {
  const g = buildGroups([{ childName: "A", placement: "word", missed: ["घर"] }, { childName: "B", placement: "word", missed: ["घर", "पानी"] }]);
  assert.deepEqual(g[0].children, ["A", "B"]); assert.equal(g[0].topMissed[0], "घर");
});
test("teacher commands", () => {
  assert.deepEqual(parseCommand("start Aarav", CHILDREN), { type: "start", childId: "c1" });
  assert.deepEqual(parseCommand("आरव शुरू", CHILDREN), { type: "start", childId: "c1" });
  assert.deepEqual(parseCommand("ಶುರು ಮೀನಾ", CHILDREN), { type: "start", childId: "c2" });
  assert.deepEqual(parseCommand("start Laxmi", CHILDREN), { type: "start", childId: "c6" });
  assert.equal(parseCommand("hindi").lang, "hi");
  assert.equal(parseCommand("कन्नड़").lang, "kn");
  assert.equal(parseCommand("haan").type, "yes");
  assert.equal(parseCommand("kaha"), null);
  assert.equal(parseCommand("next child").type, "nextChild");
});
