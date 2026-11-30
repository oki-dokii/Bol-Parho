import { LANGS, CONTENT, CONFIG, PROMPTS as P, parentMessage } from "/shared/content.js";
import { scoreItem, levelOutcome, newPlan, nextStep, buildGroups, tokenize } from "/shared/scoring.js";
import { parseCommand } from "/shared/commands.js";
import { CHILDREN } from "/shared/children.js";
import { listen, speak, stopSpeaking, startLevelMeter, speechSupported, hasVoiceFor } from "./speech.js";

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const params = new URLSearchParams(location.search);
const SCRIPT = { hi: /[\u0900-\u097F]/, kn: /[\u0C80-\u0CFF]/ };
const LABEL = { beginner: "Starting to learn letters", letter: "Letters", word: "Words", paragraph: "Sentences", story: "Stories" };
const NEXT = {
  beginner: "Next: practise letters with a helper.", letter: "Next: join letters into words.",
  word: "Next: short sentences.", paragraph: "Next: short stories.", story: "Reads stories. Next: longer stories and questions.",
};
// The class view's job is not to report levels, it is to tell the teacher what to do in the morning.
// Each group gets one timed, concrete action and the reason, so it can be run without preparation.
const PRACTISE = {
  beginner: { mins: 10, do: "Letter-sound cards, one child at a time", why: "They cannot yet name letters, so words will not come until sounds do." },
  letter: { mins: 10, do: "Blend two letters into words aloud, from the board", why: "They know letters but not how to join them." },
  word: { mins: 10, do: "Read 3–4 word sentences, finger under each word", why: "They read words one by one; pointing builds sentence flow." },
  paragraph: { mins: 15, do: "Read a 3-sentence story, then ask one 'who / what' question", why: "They can decode sentences; now meaning has to follow." },
  story: { mins: 15, do: "Partner reading, then retell the story in their own words", why: "They read fluently; stretch comprehension, not decoding." },
};

const state = { lang: "hi", demo: params.has("demo") || !speechSupported(), abort: false, action: null, paused: false, cancel: null, inputResolve: null, hold: false, nextResolve: null };
const load = () => { try { return JSON.parse(localStorage.getItem("bp.results") || "[]"); } catch { return []; } };
const results = load();
const persist = () => { try { localStorage.setItem("bp.results", JSON.stringify(results)); } catch {} };
const loadQueue = () => { try { return JSON.parse(localStorage.getItem("bp.queue") || "[]"); } catch { return []; } };
const saveQueue = (q) => { try { localStorage.setItem("bp.queue", JSON.stringify(q)); } catch {} };

async function postResult(rec) {
  const res = await fetch("/api/results", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rec) });
  if (!res.ok) throw new Error("HTTP " + res.status);
}

async function flushQueue() {
  const q = loadQueue();
  if (!q.length) return;
  const remaining = [];
  let synced = 0;
  for (const rec of q) {
    try { await postResult(rec); synced++; } catch { remaining.push(rec); }
  }
  saveQueue(remaining);
  if (synced) toast(`Synced ${synced} offline result${synced > 1 ? "s" : ""}.`);
}
window.addEventListener("online", flushQueue);
flushQueue();

function show(id) { document.querySelectorAll(".screen").forEach((s) => (s.hidden = s.id !== id)); window.scrollTo(0, 0); }
function toast(msg, ms = 3500) { const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), ms); }
// Screen text is always in the chosen language. Speech falls back to English only when the device has no
// Hindi/Kannada voice installed, because an English voice reading Devanagari aloud is worse than English words.
const p = () => P[state.lang] ?? P.en;
const spokenPack = () => (hasVoiceFor(LANGS[state.lang]?.code) ? P[state.lang] ?? P.en : P.en);
const say = (t, lang = LANGS[state.lang]?.code || "en-IN") => speak(t, lang);
function sayPrompt(key, ...args) {
  const pack = spokenPack();
  const v = pack[key] ?? P.en[key];
  const text = typeof v === "function" ? v(...args) : v;
  return speak(text, pack === P.en ? "en-IN" : LANGS[state.lang].code);
}
const setStatus = (t) => ($("status").textContent = t);
const micOn = (el, on) => el.classList.toggle("on", on);

// ---------- Start and class screens ----------
function renderClass() {
  const ul = $("class-list"); ul.innerHTML = "";
  for (const c of CHILDREN) {
    const r = results.find((x) => x.childId === c.id);
    const li = document.createElement("li"), b = document.createElement("button");
    b.className = r ? "done" : ""; b.innerHTML = `<span>${c.name}</span>${r ? `<span class="chip">${LABEL[r.placement]}</span>` : ""}`;
    b.onclick = () => startChild(c); li.append(b); ul.append(li);
  }
}
async function pickLang(l) {
  state.lang = l; setStatus(`${LANGS[l].name}${state.demo ? " (typed demo)" : ""}`);
  renderClass(); show("s-class");
  if (!hasVoiceFor(LANGS[l].code)) toast(`This phone has no ${LANGS[l].name} voice, so prompts are spoken in English. Reading text stays in ${LANGS[l].name}.`, 5000);
  await say(`${LANGS[l].name} it is. Who reads next?`, "en-IN");
}
async function oneCommand(btn, lang, children) {
  micOn(btn, true);
  const h = listen({ lang, silenceMs: 1000, noSpeechMs: 5000 }); state.cancel = h.cancel;
  const r = await h.result; micOn(btn, false);
  if (r.reason === "denied") { toast("Allow the microphone, or tap instead."); return null; }
  if (r.reason === "unsupported") { toast("No speech support in this browser. Tap instead."); return null; }
  return parseCommand(r.text, children);
}
$("btn-mic-lang").onclick = async () => {
  await say(P.en.pickLang, "en-IN");
  const c = await oneCommand($("btn-mic-lang"), "hi-IN", CHILDREN);
  c?.type === "lang" ? pickLang(c.lang) : toast("Say Hindi or Kannada, or tap a language.");
};
$("btn-mic-class").onclick = async () => {
  const c = await oneCommand($("btn-mic-class"), "hi-IN", CHILDREN);
  if (c?.type === "start") startChild(CHILDREN.find((x) => x.id === c.childId));
  else if (c?.type === "nextChild") nextChild();
  else if (c?.type === "lang") pickLang(c.lang);
  else toast("Try “start Aarav” or “next child”.");
};
document.querySelectorAll(".lang").forEach((b) => (b.onclick = () => pickLang(b.dataset.lang)));
$("btn-demo").onclick = () => { state.demo = true; setStatus("Typed demo"); toast("Typed demo on. Type what the child says."); };
function nextChild() { const c = CHILDREN.find((x) => !results.some((r) => r.childId === x.id)); c ? startChild(c) : (toast("Everyone has read today."), showGroups()); }

// ---------- Assessment ----------
function renderBoard(level, text) {
  const b = $("board"); b.className = `board ${level} ${state.lang}`; b.innerHTML = "";
  for (const w of level === "letter" ? [text] : text.split(/\s+/)) { const s = document.createElement("span"); s.className = "w"; s.textContent = w; b.append(s); }
}
function paint(scored, editable) {
  const spans = [...$("board").children];
  const toggle = (w) => {
    w.status = w.status === "correct" ? "missed" : "correct";
    state.hold = true;
    $("btn-next").hidden = false;
    recompute(scored);
    $("feedback").textContent = `Marked: ${scored.correct} of ${scored.total}`;
    paint(scored, true);
  };
  spans.forEach((s, i) => {
    const w = scored.words[i];
    const base = w ? (w.status === "correct" ? (w.via === "alt" ? "correct via-alt" : "correct") : "missed") : "";
    s.className = "w " + base + (w && editable ? " tap" : "");
    if (w?.via === "alt") s.title = "Accepted from the recognizer's second guess. Tap if the child did not read it.";
    else s.removeAttribute("title");
    s.tabIndex = editable && w ? 0 : -1;
    s.setAttribute("role", editable && w ? "button" : "text");
    s.onclick = editable && w ? () => toggle(w) : null;
    s.onkeydown = editable && w ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(w); } } : null;
  });
}
function recompute(s) { s.correct = s.words.filter((w) => w.status === "correct").length; s.ratio = s.total ? s.correct / s.total : 0; s.passed = s.ratio >= CONFIG.itemPassRatio; s.overridden = true; }
const cancelCurrent = () => { state.cancel?.(); state.inputResolve?.({ reason: "action" }); state.nextResolve?.(); stopSpeaking(); };
const waitInput = () => new Promise((res) => (state.inputResolve = res));

async function getAttempt() {
  $("heard").textContent = "";
  if (state.demo) {
    $("demo-form").hidden = false; $("demo-text").value = ""; $("demo-text").focus();
    const r = await waitInput(); $("demo-form").hidden = true; return r;
  }
  micOn($("btn-listen"), true);
  const meter = params.has("meter") ? await startLevelMeter() : { stop: () => null };
  const h = listen({ lang: LANGS[state.lang].code, silenceMs: CONFIG.silenceMs, noSpeechMs: CONFIG.noSpeechMs, maxMs: CONFIG.maxListenMs, maxAlternatives: CONFIG.maxAlternatives, onInterim: (t) => ($("heard").textContent = "Hearing: " + t) });
  state.cancel = h.cancel;
  const r = await h.result; micOn($("btn-listen"), false);
  return { ...r, volume: meter.stop() };
}
// Heard text comes from speech or typed input, so build it with textContent, never innerHTML.
function showHeard(heardText, scored) {
  const el = $("heard"); el.textContent = "";
  const lead = document.createElement("span"); lead.textContent = "Heard: ";
  const said = document.createElement("b"); said.textContent = heardText;
  el.append(lead, said);
  if (scored?.rescued) {
    const note = document.createElement("span");
    note.className = "alt-note";
    note.textContent = ` — ${scored.rescued} word${scored.rescued > 1 ? "s" : ""} accepted from the second guess (dotted). Tap to undo.`;
    el.append(note);
  }
}
async function manualFallback() {
  $("manual").hidden = false; toast("Teacher: please mark this one.");
  const r = await waitInput(); $("manual").hidden = true; return r;
}
const skipped = () => ({ words: [], total: 0, correct: 0, ratio: 0, passed: false, skipped: true });
// A teacher marking "not yet" tells us the item was not read, not which words were missed. Only single-word
// items (letter, word) name a word we can honestly add to the practise list; sentences and stories add none.
const manualResult = (passed, text, level) => ({
  words: !passed && (level === "letter" || level === "word") ? [{ target: text, heard: "", status: "missed" }] : [],
  total: 1, correct: passed ? 1 : 0, ratio: passed ? 1 : 0, passed, manual: true,
});

async function runItem(level, text, idx) {
  renderBoard(level, text); $("feedback").textContent = ""; $("btn-next").hidden = true;
  $("a-step").textContent = `Item ${idx + 1} of 3`;
  const promptKey = { letter: "readLetter", word: "readWord", paragraph: "readParagraph", story: "readStory" }[level];
  await sayPrompt(promptKey);
  let best = null, attempts = 0, noisy = 0, quiet = 0, loud = 0;
  while (!state.abort) {
    const a = await getAttempt();
    if (state.abort) return null;
    if (a.reason === "action") {
      while (state.paused) await sleep(100);
      if (state.action === "skip") return skipped();
      if (state.action === "repeat") { state.action = null; await sayPrompt(promptKey); }
      continue;
    }
    if (a.reason === "manual") return manualResult(a.passed, text, level);
    if (["denied", "error", "unsupported"].includes(a.reason)) { state.demo = true; toast("Microphone not available. Using typed demo."); continue; }
    const heardText = (a.text || "").trim();
    if (a.reason === "silence" || !heardText) {
      if (++quiet >= 3) { const m = await manualFallback(); return manualResult(m.passed ?? false, text, level); }
      const tooQuiet = a.volume != null && a.volume < 0.02 && ++loud >= 1;
      $("feedback").textContent = tooQuiet ? p().louder : p().silence;
      await sayPrompt(tooQuiet ? "louder" : "silence"); continue;
    }
    if (a.confidence != null && a.confidence < CONFIG.minConfidence) {
      if (++noisy > CONFIG.maxNoiseRetries) { const m = await manualFallback(); return manualResult(m.passed ?? false, text, level); }
      $("feedback").textContent = p().noisy; await sayPrompt("noisy"); continue;
    }
    const toks = tokenize(heardText);
    if (level !== "letter" && toks.length && !toks.some((t) => SCRIPT[state.lang].test(t))) {
      $("feedback").textContent = p().wrongLang(LANGS[state.lang].name);
      await sayPrompt("wrongLang", LANGS[state.lang].name); continue;
    }
    const scored = scoreItem({ target: text, heardText, lang: state.lang, level, alternatives: a.alternatives ?? [] });
    attempts++; if (!best || scored.ratio >= best.ratio) best = scored;
    showHeard(heardText, scored);
    const retry = !scored.passed && attempts < 2 && (level === "letter" || level === "word");
    paint(best, !retry);
    const fbKey = scored.correct === scored.total ? "great" : retry ? "retryWord" : "thanks";
    $("feedback").textContent = p()[fbKey] ?? P.en[fbKey];
    await sayPrompt(fbKey);
    if (retry) continue;
    return await review(best);
  }
  return null;
}

// Show the result, let the teacher tap words to correct it, then continue.
async function review(scored) {
  state.hold = false; paint(scored, true);
  const waitNext = new Promise((r) => (state.nextResolve = r));
  await Promise.race([sleep(3000), waitNext]);
  if (state.hold) await waitNext;
  $("btn-next").hidden = true; return scored;
}
$("btn-next").onclick = () => state.nextResolve?.();
$("demo-form").onsubmit = (e) => { e.preventDefault(); state.inputResolve?.({ reason: "ok", text: $("demo-text").value, confidence: null }); };
$("btn-mark-ok").onclick = () => state.inputResolve?.({ reason: "manual", passed: true });
$("btn-mark-no").onclick = () => state.inputResolve?.({ reason: "manual", passed: false });
$("btn-repeat").onclick = () => { state.action = "repeat"; cancelCurrent(); };
$("btn-skip").onclick = () => { state.action = "skip"; cancelCurrent(); };
$("btn-stop").onclick = () => { state.abort = true; state.nextResolve?.(); cancelCurrent(); showGroups(); };
$("btn-teacher").onclick = async () => {
  state.paused = true; cancelCurrent(); await sleep(150);
  const c = await oneCommand($("btn-teacher"), "hi-IN", CHILDREN);
  state.action = c?.type === "repeat" ? "repeat" : c?.type === "skip" ? "skip" : null;
  if (c?.type === "stop") { state.abort = true; showGroups(); }
  if (!c) toast("Say repeat, skip or stop.");
  state.paused = false;
};

async function startChild(child) {
  state.abort = false; state.action = null; show("s-assess");
  $("a-child").textContent = child.name; $("a-level").textContent = "";
  $("board").className = "board"; $("board").textContent = ""; $("feedback").textContent = "";
  await sayPrompt("ready", child.name);
  if (!state.demo && speechSupported()) { const h = listen({ lang: "hi-IN", silenceMs: 800, noSpeechMs: 4000 }); state.cancel = h.cancel; await h.result; }
  const plan = newPlan(), missed = new Set(), t0 = Date.now();
  while (!state.abort) {
    $("a-level").textContent = LABEL[plan.level];
    const items = CONTENT[state.lang][plan.level], done = [];
    for (let i = 0; i < items.length && !state.abort; i++) {
      const r = await runItem(plan.level, items[i], i);
      if (!r) break;
      done.push(r); r.words.filter((w) => w.status !== "correct").forEach((w) => missed.add(w.target));
      if (levelOutcome(done).decided) break;
    }
    if (state.abort) return;
    const step = nextStep(plan, levelOutcome(done).passed);
    if (step.done) return finish(child, step.placement, [...missed], Math.round((Date.now() - t0) / 1000));
  }
}

function finish(child, placement, missed, durationSec) {
  const rec = { childId: child.id, childName: child.name, lang: state.lang, placement, missed, durationSec, at: new Date().toISOString() };
  const i = results.findIndex((r) => r.childId === child.id); i >= 0 ? (results[i] = rec) : results.push(rec); persist();
  postResult(rec).then(flushQueue).catch(() => {
    const q = loadQueue().filter((x) => x.childId !== rec.childId);
    q.push(rec); saveQueue(q);
    toast("Saved offline. Will sync when online.");
  });
  $("r-title").textContent = `${child.name} reads ${LABEL[placement].toLowerCase()}`;
  $("r-level").textContent = LABEL[placement]; $("r-next").textContent = NEXT[placement];
  $("r-missed").innerHTML = missed.slice(0, 6).map((w) => `<span class="${state.lang}">${w}</span>`).join("");
  state.parentMsg = parentMessage({ name: child.name, placement, lang: state.lang, extra: missed });
  $("r-parent").textContent = state.parentMsg;
  $("r-parent").className = `parent-text ${state.lang}`;
  show("s-result"); sayPrompt("placed", child.name, LABEL[placement]);
}
// ---------- Message for home ----------
// Spoken in the home language so a parent with low literacy can still act on it; shared as text so the
// teacher can forward it from the phone they already use.
$("btn-parent-play").onclick = () => { stopSpeaking(); speak(state.parentMsg || "", LANGS[state.lang].code); };
$("btn-parent-send").onclick = async () => {
  const text = state.parentMsg || "";
  if (navigator.share) { try { await navigator.share({ text }); return; } catch { /* cancelled */ } }
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
};
$("btn-parent-copy").onclick = async () => {
  try { await navigator.clipboard.writeText(state.parentMsg || ""); toast("Message copied."); }
  catch { toast("Could not copy. Press and hold the message to select it."); }
};
$("btn-next-child").onclick = nextChild;
$("btn-view-class").onclick = showGroups;

// ---------- Class view ----------
function groupCard(g, i) {
  const plan = PRACTISE[g.placement] ?? PRACTISE.word;
  // Use the language the children in this group were actually assessed in, not the currently selected one.
  const lang = results.find((r) => r.placement === g.placement)?.lang ?? state.lang;
  const d = document.createElement("div");
  d.className = "group";
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text) x.textContent = text; return x; };

  const tag = el("p", "group-tag");
  tag.append(el("span", "chip", `${plan.mins} min`),
             el("span", null, ` Group ${String.fromCharCode(65 + i)} · ${LABEL[g.placement]} · ${g.children.length} child${g.children.length > 1 ? "ren" : ""}`));
  d.append(tag, el("h3", "group-do", plan.do), el("p", "group-why", plan.why),
           el("p", "group-kids", g.children.join(", ")));
  if (g.topMissed.length) {
    const m = el("p", "group-missed");
    m.append(el("span", null, "Words to revisit: "));
    for (const w of g.topMissed) m.append(el("span", `missed-word ${lang}`, w));
    d.append(m);
  }
  return d;
}

// A plain-text version of the plan, so the teacher can keep it or send it to a head teacher.
function planText(groups) {
  const lines = [`Bol-Parho — tomorrow's reading plan (${results.length} of ${CHILDREN.length} children assessed)`, ""];
  groups.forEach((g, i) => {
    const plan = PRACTISE[g.placement] ?? PRACTISE.word;
    lines.push(`Group ${String.fromCharCode(65 + i)} · ${LABEL[g.placement]} · ${plan.mins} min`);
    lines.push(`  Do: ${plan.do}`);
    lines.push(`  Children: ${g.children.join(", ")}`);
    if (g.topMissed.length) lines.push(`  Words to revisit: ${g.topMissed.join(", ")}`);
    lines.push("");
  });
  return lines.join("\n").trim();
}

function showGroups() {
  const groups = buildGroups(results), box = $("g-list");
  box.textContent = "";
  const totalMins = groups.reduce((n, g) => n + (PRACTISE[g.placement]?.mins ?? 0), 0);
  $("g-count").textContent = groups.length
    ? `${results.length} of ${CHILDREN.length} children assessed · ${groups.length} group${groups.length > 1 ? "s" : ""} · about ${totalMins} minutes of teaching.`
    : `${results.length} of ${CHILDREN.length} children assessed.`;
  groups.forEach((g, i) => box.append(groupCard(g, i)));
  if (!groups.length) {
    const p0 = document.createElement("p");
    p0.textContent = "No results yet. Assess a child to see tomorrow's plan here.";
    box.append(p0);
  }
  $("btn-plan-share").hidden = !groups.length;
  state.planText = planText(groups);
  show("s-groups");
}
$("btn-plan-share").onclick = async () => {
  const text = state.planText || "";
  if (navigator.share) { try { await navigator.share({ text }); return; } catch { /* cancelled */ } }
  try { await navigator.clipboard.writeText(text); toast("Plan copied."); }
  catch { window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener"); }
};
$("btn-groups").onclick = showGroups;
$("btn-back-class").onclick = () => { renderClass(); show("s-class"); };
$("btn-reset").onclick = () => { results.length = 0; persist(); fetch("/api/results", { method: "DELETE" }).catch(() => {}); showGroups(); };
$("btn-home").onclick = () => { state.abort = true; state.nextResolve?.(); cancelCurrent(); show("s-home"); };

// ---------- Consent ----------
const dlg = $("consent");
if (!localStorage.getItem("bp.consent")) dlg.showModal();
$("btn-consent").onclick = () => { try { localStorage.setItem("bp.consent", "1"); } catch {} dlg.close(); };
if (state.demo) setStatus("Typed demo");
window.__bp = { state, results }; // handy for debugging in the console
