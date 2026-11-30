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
};
