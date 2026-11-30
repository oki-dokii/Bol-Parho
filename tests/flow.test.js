// End-to-end tests of the assessment loop, driving the same shared functions in the same order as
// web/app.js: runItem -> levelOutcome -> nextStep -> finish -> buildGroups -> parentMessage.
// This does not exercise the DOM, but it does catch a broken ladder, a wrong placement or a parent
// message that names the wrong level — the failures that would ruin a live demo.
import test from "node:test";
import assert from "node:assert/strict";
import { CONTENT, LEVELS, parentMessage } from "../shared/content.js";
import { scoreItem, levelOutcome, newPlan, nextStep, buildGroups } from "../shared/scoring.js";

// Simulate one child. `reader(level, item)` returns what the recognizer reported for that item.
function assess(lang, reader) {
  const plan = newPlan();
  const missed = new Set();
  const transcript = [];
  let guard = 0;
  for (;;) {
    assert.ok(++guard < 10, "the ladder must terminate");
    const items = CONTENT[lang][plan.level];
    const done = [];
    for (let i = 0; i < items.length; i++) {
      const { heard, alternatives } = reader(plan.level, items[i], i);
      const r = scoreItem({ target: items[i], heardText: heard, lang, level: plan.level, alternatives });
      done.push(r);
      transcript.push({ level: plan.level, item: items[i], passed: r.passed, rescued: r.rescued });
      r.words.filter((w) => w.status !== "correct").forEach((w) => missed.add(w.target));
      if (levelOutcome(done).decided) break;
    }
    const step = nextStep(plan, levelOutcome(done).passed);
    if (step.done) return { placement: step.placement, missed: [...missed], transcript };
  }
}

const perfect = (_l, item) => ({ heard: item });
const silent = () => ({ heard: "" });

test("flow: a child who reads everything is placed at the top level", () => {
  const out = assess("hi", perfect);
  assert.equal(out.placement, "story");
  // Word -> paragraph -> story, 2 items each to decide.
  assert.deepEqual([...new Set(out.transcript.map((t) => t.level))], ["word", "paragraph", "story"]);
  assert.deepEqual(out.missed, []);
});

test("flow: a child who reads nothing is placed at beginner and never loops", () => {
  const out = assess("hi", silent);
  assert.equal(out.placement, "beginner");
  assert.deepEqual([...new Set(out.transcript.map((t) => t.level))], ["word", "letter"]);
});

test("flow: a child who reads words but not sentences is placed at word", () => {
  const out = assess("hi", (level, item) => (level === "word" ? { heard: item } : { heard: "" }));
  assert.equal(out.placement, "word");
  assert.ok(out.missed.length > 0, "the failed sentence words become practise words");
});

test("flow: Kannada runs the same ladder", () => {
  assert.equal(assess("kn", perfect).placement, "story");
  assert.equal(assess("kn", silent).placement, "beginner");
});

test("flow: a correct reader is not demoted by recognition errors the N-best catches", () => {
  // Every word comes back mis-decoded, but the engine's second hypothesis is right.
  const mangle = (s) => s.replace(/./gu, (c) => (/\s/.test(c) ? c : "ख"));
  const out = assess("hi", (_l, item) => ({ heard: mangle(item), alternatives: [mangle(item), item] }));
  assert.equal(out.placement, "story", "the rescue must hold across a whole assessment, not just one item");
  assert.ok(out.transcript.every((t) => t.passed));
});

test("flow: placement feeds the class view and the message home", () => {
  const results = [
    { childId: "c1", childName: "Aarav", lang: "hi", placement: "word", missed: ["किताब"] },
    { childId: "c2", childName: "Meena", lang: "hi", placement: "word", missed: ["किताब", "पानी"] },
    { childId: "c3", childName: "Divya", lang: "hi", placement: "story", missed: [] },
  ];
  const groups = buildGroups(results);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].children, ["Aarav", "Meena"]);
  assert.equal(groups[0].topMissed[0], "किताब", "the most-missed word leads the revisit list");

  const msg = parentMessage({ name: "Aarav", placement: "word", lang: "hi", extra: ["किताब"] });
  assert.ok(msg.includes("Aarav"));
  assert.ok(/[ऀ-ॿ]/.test(msg), "a Hindi family gets a Hindi message");
  assert.ok(!/[ಀ-೿]/.test(msg), "and no Kannada leaks into it");
  assert.ok(parentMessage({ name: "Divya", placement: "story", lang: "kn" }).match(/[ಀ-೿]/));
});

test("flow: every level and placement has a parent message in both languages", () => {
  for (const lang of ["hi", "kn"])
    for (const placement of ["beginner", ...LEVELS]) {
      const m = parentMessage({ name: "Kiran", placement, lang });
      assert.ok(m && m.length > 30, `${lang}/${placement} must produce a real message`);
      assert.ok(!m.includes("undefined"), `${lang}/${placement} has a gap in the pack`);
    }
});
