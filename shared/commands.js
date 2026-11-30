// Teacher voice commands (Hindi, Kannada, English, Hinglish). Pure function, easy to test.
import { fold } from "./scoring.js";

const WORDS = {
  repeat: ["repeat", "again", "dobara", "phir se", "फिर से", "दोबारा", "ಮತ್ತೆ"],
  skip: ["skip", "chhod", "छोड़", "छोड", "ಬಿಡು"],
  nextChild: ["next child", "next", "agla", "अगला", "ಮುಂದಿನ"],
  stop: ["stop", "ruko", "band", "रुको", "बंद", "ನಿಲ್ಲಿಸು"],
  yes: ["yes", "haan", "ha", "han", "हाँ", "हां", "हा", "ಹೌದು", "ಹೂಂ"],
  hindi: ["hindi", "हिंदी", "हिन्दी"],
  kannada: ["kannada", "कन्नड़", "कन्नड", "ಕನ್ನಡ"],
};

export function parseCommand(text = "", children = []) {
  const t = text.toLowerCase().trim();
  if (!t) return null;
  const has = (k) => WORDS[k].some((w) => t.includes(w.toLowerCase()));
  if (/\b(start|shuru|शुरू|सुरू|ಶುರು)\b|शुरू/.test(t)) {
    for (const c of children) {
      const names = [c.name, ...(c.aliases ?? [])];
      if (names.some((n) => fold(t).includes(fold(n)))) return { type: "start", childId: c.id };
    }
  }
  if (has("nextChild")) return { type: "nextChild" };
  if (has("hindi")) return { type: "lang", lang: "hi" };
  if (has("kannada")) return { type: "lang", lang: "kn" };
  if (has("repeat")) return { type: "repeat" };
  if (has("skip")) return { type: "skip" };
  if (has("stop")) return { type: "stop" };
  if (has("yes")) return { type: "yes" };
  return null;
}
