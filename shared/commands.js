// Teacher voice commands (Hindi, Kannada, English, Hinglish). Pure function, easy to test.
import { fold, similarity, tokenize } from "./scoring.js";

const WORDS = {
  repeat: ["repeat", "again", "dobara", "phir se", "फिर से", "दोबारा", "ಮತ್ತೆ"],
  skip: ["skip", "chhod", "छोड़", "छोड", "ಬಿಡು"],
  nextChild: ["next child", "next", "agla", "अगला", "ಮುಂದಿನ"],
  stop: ["stop", "ruko", "band", "रुको", "बंद", "ನಿಲ್ಲಿಸು"],
  yes: ["yes", "haan", "han", "हाँ", "हां", "ಹೌದು", "ಹೂಂ"],
  hindi: ["hindi", "हिंदी", "हिन्दी"],
  kannada: ["kannada", "कन्नड़", "कन्नड", "ಕನ್ನಡ"],
};

const START_TRIGGERS = ["start", "shuru", "शुरू", "सुरू", "ಶುರು"];

export function parseCommand(text = "", children = []) {
  const t = text.toLowerCase().trim();
  if (!t) return null;
  const tokens = tokenize(t);
  const has = (k) => WORDS[k].some((w) => t.includes(w.toLowerCase()));
  if (START_TRIGGERS.some((w) => t.includes(w))) {
    const foldedT = fold(t);
    for (const c of children) {
      const names = [c.name, ...(c.aliases ?? [])];
      if (names.some((n) => foldedT.includes(fold(n)))) return { type: "start", childId: c.id };
    }
    for (const c of children) {
      const names = [c.name, ...(c.aliases ?? [])];
      if (tokens.some((tok) => names.some((n) => similarity(tok, n) >= 0.78))) return { type: "start", childId: c.id };
    }
  }
  if (has("nextChild")) return { type: "nextChild" };
  if (has("hindi")) return { type: "lang", lang: "hi" };
  if (has("kannada")) return { type: "lang", lang: "kn" };
  if (has("repeat")) return { type: "repeat" };
  if (has("skip")) return { type: "skip" };
  if (has("stop")) return { type: "stop" };
  if (has("yes") || tokens.includes("ha") || tokens.includes("हा")) return { type: "yes" };
  return null;
}
