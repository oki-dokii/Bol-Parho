// Reading content, per language. Native-speaker review needed before real use.
export const LEVELS = ["letter", "word", "paragraph", "story"];

export const LANGS = {
  hi: { code: "hi-IN", name: "Hindi", native: "हिंदी" },
  kn: { code: "kn-IN", name: "Kannada", native: "ಕನ್ನಡ" },
};

export const CONTENT = {
  hi: {
    letter: ["क", "म", "र"],
    word: ["घर", "पानी", "किताब"],
    paragraph: ["राम के पास एक गेंद है।", "मीना स्कूल जाती है।", "आज बारिश हो रही है।"],
    story: [
      "सीता के पास एक छोटी बिल्ली है। वह दूध पीती है। बिल्ली सीता के साथ खेलती है।",
      "गोलू सुबह उठा। उसने मुँह धोया। फिर वह स्कूल गया।",
      "नदी में एक नाव थी। नाव में दो बच्चे थे। वे गीत गा रहे थे।",
    ],
  },
  kn: {
    letter: ["ಅ", "ಕ", "ಮ"],
    word: ["ಮನೆ", "ನೀರು", "ಹಣ್ಣು"],
    paragraph: ["ರಾಮನ ಬಳಿ ಒಂದು ಚೆಂಡು ಇದೆ.", "ಮೀನಾ ಶಾಲೆಗೆ ಹೋಗುತ್ತಾಳೆ.", "ಇಂದು ಮಳೆ ಬರುತ್ತಿದೆ."],
    story: [
      "ಸೀತಾಳ ಬಳಿ ಒಂದು ಬೆಕ್ಕು ಇದೆ. ಅದು ಹಾಲು ಕುಡಿಯುತ್ತದೆ. ಬೆಕ್ಕು ಸೀತಾಳ ಜೊತೆ ಆಡುತ್ತದೆ.",
      "ಗೋಲು ಬೆಳಿಗ್ಗೆ ಎದ್ದ. ಅವನು ಮುಖ ತೊಳೆದ. ನಂತರ ಶಾಲೆಗೆ ಹೋದ.",
      "ನದಿಯಲ್ಲಿ ಒಂದು ದೋಣಿ ಇತ್ತು. ದೋಣಿಯಲ್ಲಿ ಇಬ್ಬರು ಮಕ್ಕಳು ಇದ್ದರು. ಅವರು ಹಾಡು ಹಾಡುತ್ತಿದ್ದರು.",
    ],
  },
};

// What a child might say when shown a letter (letter name vs sound vs Latin spelling).
export const LETTER_ALIASES = {
  hi: { "क": ["का", "क", "ka", "kaa"], "म": ["मा", "म", "ma", "maa"], "र": ["रा", "र", "ra", "raa"] },
  kn: { "ಅ": ["ಅ", "ಆ", "a", "aa"], "ಕ": ["ಕ", "ಕಾ", "ka", "kaa"], "ಮ": ["ಮ", "ಮಾ", "ma", "maa"] },
};

export const CONFIG = {
  wordMatchThreshold: 0.8, // similarity needed to count a word as read correctly
  itemPassRatio: 0.8, // share of words correct to pass an item
  itemsToPassLevel: 2, // of 3 items
  minConfidence: 0.5, // ASR confidence below this (when reported) is treated as noise
  silenceMs: 1500, // silence after speech that ends an attempt
  noSpeechMs: 6000, // wait before the gentle "take your time" prompt
  maxListenMs: 20000,
  maxNoiseRetries: 2,
  startLevel: "word",
  maxAlternatives: 5, // N-best hypotheses requested from the recognizer
  useAlternatives: true, // rescue-only: an alternative may accept a word, never reject one (see ADR-011)
};

// Spoken prompts. Warm tone: never say wrong, fail or bad.
export const PROMPTS = {
  en: {
    pickLang: "Namaste! Which language today? Say Hindi or Kannada.",
    ready: (n) => `${n}, are you ready? Say yes.`,
    readLetter: "Say this letter for me.",
    readWord: "Read this word for me.",
    readParagraph: "Read this sentence for me.",
    readStory: "Read this little story for me.",
    great: "Wah, very good!",
    retryWord: "Very good! Let's try this word once more.",
    thanks: "Thank you! You read well.",
    noisy: "It is a little noisy. Let us try again.",
    silence: "Take your time. Try the first word.",
    louder: "Please read a little louder.",
    wrongLang: (l) => `Please read in ${l}, shall we try?`,
    placed: (n, lvl) => `${n} reads ${lvl}. Next, we practise the next step.`,
  },
  hi: {
    pickLang: "नमस्ते! आज कौन-सी भाषा? हिंदी या कन्नड़ बोलिए।",
    ready: (n) => `${n}, क्या आप तैयार हैं? हाँ बोलिए।`,
    readLetter: "यह अक्षर पढ़कर सुनाइए।",
    readWord: "यह शब्द पढ़कर सुनाइए।",
    readParagraph: "यह वाक्य पढ़कर सुनाइए।",
    readStory: "यह छोटी कहानी पढ़कर सुनाइए।",
    great: "वाह, बहुत बढ़िया!",
    retryWord: "शाबाश! आइए इसे एक बार फिर पढ़ें।",
    thanks: "धन्यवाद! आपने बहुत अच्छा पढ़ा।",
    noisy: "थोड़ा शोर है। आइए फिर से कोशिश करें।",
    silence: "आराम से। पहला शब्द पढ़िए।",
    louder: "कृपया थोड़ा ज़ोर से पढ़िए।",
    wrongLang: () => "कृपया हिंदी में पढ़िए, ठीक है?",
    placed: (n) => `${n} का स्तर तैयार है।`,
  },
  kn: {
    pickLang: "ನಮಸ್ಕಾರ! ಇಂದು ಯಾವ ಭಾಷೆ? ಹಿಂದಿ ಅಥವಾ ಕನ್ನಡ ಹೇಳಿ.",
    ready: (n) => `${n}, ನೀವು ಸಿದ್ಧರಿದ್ದೀರಾ? ಹೌದು ಎಂದು ಹೇಳಿ.`,
    readLetter: "ಈ ಅಕ್ಷರವನ್ನು ಓದಿ ಹೇಳಿ.",
    readWord: "ಈ ಪದವನ್ನು ಓದಿ ಹೇಳಿ.",
    readParagraph: "ಈ ವಾಕ್ಯವನ್ನು ಓದಿ ಹೇಳಿ.",
    readStory: "ಈ ಚಿಕ್ಕ ಕಥೆಯನ್ನು ಓದಿ ಹೇಳಿ.",
    great: "ಭೇಷ್, ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!",
    retryWord: "ಒಳ್ಳೆಯದು! ಇದನ್ನು ಇನ್ನೊಮ್ಮೆ ಓದೋಣ.",
    thanks: "ಧನ್ಯವಾದಗಳು! ನೀವು ಚೆನ್ನಾಗಿ ಓದಿದಿರಿ.",
    noisy: "ಸ್ವಲ್ಪ ಶಬ್ದ ಇದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸೋಣ.",
    silence: "ನಿಧಾನವಾಗಿ. ಮೊದಲ ಪದವನ್ನು ಓದಿ.",
    louder: "ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಜೋರಾಗಿ ಓದಿ.",
    wrongLang: () => "ದಯವಿಟ್ಟು ಕನ್ನಡದಲ್ಲಿ ಓದಿ, ಸರಿನಾ?",
    placed: (n) => `${n} ಅವರ ಹಂತ ಸಿದ್ಧವಾಗಿದೆ.`,
  },
};

// ---------------------------------------------------------------------------
// Parent message. A reading level means nothing to a family until it becomes
// one thing to do tonight. The message is written in the home language, and
// the teacher can also play it aloud, because a parent who reads little can
// still act on something they hear. Names are first names only.
// ---------------------------------------------------------------------------
export const PARENT = {
  hi: {
    level: {
      beginner: "अक्षर पहचानना शुरू कर रहे हैं",
      letter: "अक्षर पढ़ लेते हैं",
      word: "शब्द पढ़ लेते हैं",
      paragraph: "छोटे वाक्य पढ़ लेते हैं",
      story: "छोटी कहानी पढ़ लेते हैं",
    },
    tonight: {
      beginner: "रोज़ 5 मिनट क, म, र अक्षर दिखाइए और साथ बोलिए।",
      letter: "रोज़ 5 मिनट अक्षर जोड़कर छोटे शब्द बोलिए, जैसे घर, पानी।",
      word: "रोज़ 5 मिनट ये शब्द पढ़वाइए: घर, पानी, किताब।",
      paragraph: "रोज़ 5 मिनट एक छोटा वाक्य उँगली रखकर पढ़वाइए।",
      story: "रोज़ 5 मिनट एक छोटी कहानी पढ़वाइए और पूछिए कि क्या हुआ।",
    },
    build: (name, level, tonight) =>
      `नमस्ते! ${name} आज ${level}। ${tonight} गलती पर टोकिए नहीं, शाबाशी दीजिए। — शिक्षक, Bol-Parho`,
  },
  kn: {
    level: {
      beginner: "ಅಕ್ಷರ ಗುರುತಿಸಲು ಕಲಿಯುತ್ತಿದ್ದಾರೆ",
      letter: "ಅಕ್ಷರ ಓದುತ್ತಾರೆ",
      word: "ಪದ ಓದುತ್ತಾರೆ",
      paragraph: "ಚಿಕ್ಕ ವಾಕ್ಯ ಓದುತ್ತಾರೆ",
      story: "ಚಿಕ್ಕ ಕಥೆ ಓದುತ್ತಾರೆ",
    },
    tonight: {
      beginner: "ದಿನ 5 ನಿಮಿಷ ಅ, ಕ, ಮ ಅಕ್ಷರ ತೋರಿಸಿ ಜೊತೆಗೆ ಹೇಳಿ.",
      letter: "ದಿನ 5 ನಿಮಿಷ ಅಕ್ಷರ ಜೋಡಿಸಿ ಚಿಕ್ಕ ಪದ ಹೇಳಿಸಿ, ಉದಾ: ಮನೆ, ನೀರು.",
      word: "ದಿನ 5 ನಿಮಿಷ ಈ ಪದಗಳನ್ನು ಓದಿಸಿ: ಮನೆ, ನೀರು, ಹಣ್ಣು.",
      paragraph: "ದಿನ 5 ನಿಮಿಷ ಒಂದು ಚಿಕ್ಕ ವಾಕ್ಯವನ್ನು ಬೆರಳಿಟ್ಟು ಓದಿಸಿ.",
      story: "ದಿನ 5 ನಿಮಿಷ ಒಂದು ಚಿಕ್ಕ ಕಥೆ ಓದಿಸಿ, ಏನಾಯಿತು ಎಂದು ಕೇಳಿ.",
    },
    build: (name, level, tonight) =>
      `ನಮಸ್ಕಾರ! ${name} ಇಂದು ${level}. ${tonight} ತಪ್ಪಿಗೆ ಗದರಿಸಬೇಡಿ, ಪ್ರೋತ್ಸಾಹಿಸಿ. — ಶಿಕ್ಷಕ, Bol-Parho`,
  },
};

// Build the message a teacher sends home. `extra` lists up to 3 words to revisit.
export function parentMessage({ name, placement, lang, extra = [] }) {
  const pack = PARENT[lang] ?? PARENT.hi;
  const base = pack.build(name, pack.level[placement] ?? pack.level.word, pack.tonight[placement] ?? pack.tonight.word);
  if (!extra.length) return base;
  const words = extra.slice(0, 3).join(", ");
  return lang === "kn" ? `${base}\n\nಈ ಪದಗಳನ್ನು ಜೊತೆಗೆ ಓದಿ: ${words}` : `${base}\n\nये शब्द साथ पढ़िए: ${words}`;
}
