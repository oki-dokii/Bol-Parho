// Pure scoring + placement logic. No DOM, no network. Used by web, server and tests.
import { LEVELS, CONFIG, LETTER_ALIASES } from "./content.js";

const ZW = /[\u200b-\u200d\u2060\ufeff]/g;
const PUNCT = /[।॥.,!?;:'"“”‘’()\[\]\-–—…|]/g;

// Folding table: sounds ASR and young readers commonly confuse. Edit freely.
const FOLD = {
  "श": "स", "ष": "स", "ण": "न", "ी": "ि", "ू": "ु", "ै": "े", "ौ": "ो", "ँ": "ं", "ॉ": "ा", "ॅ": "",
  "ಶ": "ಸ", "ಷ": "ಸ", "ಣ": "ನ", "ಳ": "ಲ", "ಱ": "ರ", "ೀ": "ಿ", "ೂ": "ು", "ೇ": "ೆ", "ೋ": "ೊ", "ೕ": "",
};

export function fold(word) {
  const s = word.normalize("NFD").replace(ZW, "").replace(/\u093c/g, "").toLowerCase();
  let out = "";
  for (const ch of s) out += FOLD[ch] ?? ch;
  return out.normalize("NFC");
}

export function tokenize(text = "") {
  return text.replace(PUNCT, " ").split(/\s+/).filter(Boolean);
}

const isLatin = (t) => /^[A-Za-z0-9]+$/.test(t);

function lev(a, b) {
  const A = [...a], B = [...b];
  const d = Array.from({ length: A.length + 1 }, (_, i) => [i, ...Array(B.length).fill(0)]);
  for (let j = 1; j <= B.length; j++) d[0][j] = j;
  for (let i = 1; i <= A.length; i++)
    for (let j = 1; j <= B.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
  return d[A.length][B.length];
}

export function similarity(a, b) {
  const x = fold(a), y = fold(b);
  const m = Math.max([...x].length, [...y].length);
  return m === 0 ? 1 : 1 - lev(x, y) / m;
}

// Align target words to heard words. Extra heard words are cheap to ignore (fillers, noise).
export function alignWords(target, heard, threshold = CONFIG.wordMatchThreshold) {
  const n = target.length, m = heard.length, EXTRA = 0.25;
  const ok = (i, j) => similarity(target[i], heard[j]) >= threshold;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let j = 1; j <= m; j++) dp[0][j] = j * EXTRA;
  for (let i = 1; i <= n; i++) dp[i][0] = i;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = Math.min(dp[i - 1][j - 1] + (ok(i - 1, j - 1) ? 0 : 1), dp[i - 1][j] + 1, dp[i][j - 1] + EXTRA);
  const out = Array(n);
  let i = n, j = m;
  while (i > 0) {
    if (j > 0 && dp[i][j] === dp[i - 1][j - 1] + (ok(i - 1, j - 1) ? 0 : 1)) {
      out[i - 1] = ok(i - 1, j - 1)
        ? { target: target[i - 1], heard: heard[j - 1], status: "correct" }
        : { target: target[i - 1], heard: heard[j - 1], status: "wrong" };
      i--; j--;
    } else if (dp[i][j] === dp[i - 1][j] + 1) {
      out[i - 1] = { target: target[i - 1], heard: "", status: "missed" };
      i--;
    } else j--;
  }
  return out;
}

function scoreLetter(target, heardTokens, lang) {
  const aliases = (LETTER_ALIASES[lang]?.[target] ?? [target]).map(fold);
  const hit = heardTokens.find((t) => aliases.includes(fold(t)) || fold(t) === fold(target));
  return [{ target, heard: hit ?? heardTokens[0] ?? "", status: hit ? "correct" : heardTokens.length ? "wrong" : "missed" }];
}

// Score one attempt. Ignores Latin-script tokens when the target is not Latin (child mixing in English).
// If the child restarts, scores the best suffix that begins at a repeat of the first word.
//
// `alternatives` are the recognizer's other hypotheses for the SAME audio (N-best). They are used under a
// strict rescue-only rule (ADR-011): an alternative may accept a word the top hypothesis got wrong, and may
// never reject a word the top hypothesis got right. A word accepted this way is tagged `via: "alt"` so the
// teacher can see it on the board and tap it back. Rationale: when the engine itself offers the target word
// as a hypothesis for this audio, the evidence that the child said it is stronger than one mis-decode.
export function scoreItem({ target, heardText, lang, level, threshold = CONFIG.wordMatchThreshold, alternatives = [] }) {
  const targetWords = tokenize(target);
  const clean = (text) => {
    const t = tokenize(text);
    return targetWords.every(isLatin) ? t : t.filter((x) => !isLatin(x) || level === "letter");
  };
  let heard = tokenize(heardText);
  const targetIsLatin = targetWords.every(isLatin);
  const mixedIn = targetIsLatin ? [] : heard.filter(isLatin);
  heard = clean(heardText);
  const run = (h) => (level === "letter" ? scoreLetter(target, h, lang) : alignWords(targetWords, h, threshold));
  const count = (w) => w.filter((x) => x.status === "correct").length;
  // Best scoring of one hypothesis, allowing for a restart part-way through.
  const scoreHypothesis = (tokens) => {
    let out = run(tokens);
    for (let k = 1; k < tokens.length; k++) {
      if (level !== "letter" && similarity(tokens[k], targetWords[0]) >= threshold) {
        const alt = run(tokens.slice(k));
        if (count(alt) >= count(out)) out = alt;
      }
    }
    return out;
  };
  const best = scoreHypothesis(heard);

  // Rescue-only pass over the N-best alternatives.
  let rescued = 0;
  const usedAlternatives = [];
  if (CONFIG.useAlternatives) {
    for (const altText of alternatives) {
      if (!altText || altText === heardText) continue;
      if (!best.some((w) => w.status !== "correct")) break; // nothing left to rescue
      const altWords = scoreHypothesis(clean(altText));
      let usedThis = false;
      for (let i = 0; i < best.length; i++) {
        if (best[i].status === "correct" || altWords[i]?.status !== "correct") continue;
        best[i] = { ...altWords[i], status: "correct", via: "alt", altText };
        rescued++; usedThis = true;
      }
      if (usedThis) usedAlternatives.push(altText);
    }
  }

  const total = best.length, correct = count(best);
  const ratio = total ? correct / total : 0;
  return {
    words: best, correct, total, ratio, passed: ratio >= CONFIG.itemPassRatio,
    mixedIn, heardText, rescued, usedAlternatives,
  };
}

// A level is decided as soon as 2 items passed or 2 failed (out of 3).
export function levelOutcome(itemResults, need = CONFIG.itemsToPassLevel) {
  const p = itemResults.filter((r) => r.passed).length;
  const f = itemResults.length - p;
  if (p >= need) return { decided: true, passed: true };
  if (f >= need) return { decided: true, passed: false };
  return { decided: false, passed: false };
}

// Ladder logic: start at Word, move up on pass, down on fail, stop when bracketed.
export function newPlan(start = CONFIG.startLevel) {
  return { level: start, highestPassed: null, lowestFailed: null };
}

export function nextStep(plan, passed) {
  const i = LEVELS.indexOf(plan.level);
  if (passed) plan.highestPassed = plan.level;
  else plan.lowestFailed = plan.level;
  const up = LEVELS[i + 1], down = LEVELS[i - 1];
  let next = null;
  if (passed && up && plan.lowestFailed !== up) next = up;
  if (!passed && down && plan.highestPassed !== down) next = down;
  if (next) { plan.level = next; return { done: false, next }; }
  return { done: true, placement: plan.highestPassed ?? "beginner" };
}

// Group children by placement and list the most-missed words per group.
export function buildGroups(results) {
  const groups = {};
  for (const r of results) {
    const g = (groups[r.placement] ??= { placement: r.placement, children: [], missed: {} });
    g.children.push(r.childName ?? r.childId);
    for (const w of r.missed ?? []) g.missed[w] = (g.missed[w] ?? 0) + 1;
  }
  return ["beginner", ...LEVELS].filter((p) => groups[p]).map((p) => ({
    placement: p,
    children: groups[p].children,
    topMissed: Object.entries(groups[p].missed).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w]) => w),
  }));
}
