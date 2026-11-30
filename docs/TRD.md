# Technical Requirements: Bol-Parho

## 1. Architecture
```
Browser (Chrome on Android)                         Server (Node 20+, Express)
┌───────────────────────────────┐                   ┌──────────────────────────┐
│ web/app.js  flow controller   │  POST /api/results│ server/server.js  API     │
│ web/speech.js  Web Speech API │ ────────────────▶ │ server/store.js  JSON file│
│ shared/*  scoring, ladder,    │                   │ shared/*  same scoring    │
│           commands, content   │ ◀──────────────── │ /api/stt  optional proxy  │
│ localStorage: results,consent │   GET summary     │   └─▶ cloud STT (off)     │
└───────────────────────────────┘                   └──────────────────────────┘
```
The browser is fully functional without the server. The server stores results for a teacher or coordinator view and hosts the optional speech-to-text proxy.

## 2. Components
| Module | Responsibility |
|---|---|
| `shared/content.js` | Levels, reading items (Hindi, Kannada), letter aliases, thresholds (`CONFIG`), spoken prompts, `parentMessage` for the message home |
| `shared/scoring.js` | `fold`, `similarity`, `alignWords`, `scoreItem`, `levelOutcome`, `newPlan`/`nextStep`, `buildGroups`. Pure functions, no DOM |
| `shared/commands.js` | `parseCommand` for teacher voice commands in Hindi, Kannada, English and Hinglish |
| `shared/children.js` | Mock class of 8 children with spelling aliases |
| `web/speech.js` | `listen()` with silence and max-duration timers and `cancel()`, `speak()`, optional loudness meter |
| `web/app.js` | Screen switching, assessment loop, error handling, review and override, class view |
| `server/server.js`, `store.js` | REST API, validation, JSON persistence |

## 3. Scoring algorithm
1. **Normalise**: Unicode NFD, remove zero-width characters and the nukta, lowercase, strip punctuation (including the danda).
2. **Fold** confusable sounds so ASR noise and accents are not punished: श/ष→स, ण→न, long vowel signs→short, Kannada ಶ/ಷ→ಸ, ಣ→ನ, ಳ→ಲ, ಱ→ರ. The table lives in `FOLD` and is meant to be edited with a teacher.
3. **Similarity** = 1 minus Levenshtein distance over code points divided by the longer length. A word is correct at 0.80 or higher.
4. **Align** target words to heard words by dynamic programming: match cost 0, substitution 1, skipped target word 1, extra heard word 0.25 (so fillers and noise are ignored cheaply). The result is per-target status: `correct`, `wrong` (keeps the heard word) or `missed`. Nothing is rewritten to the target.
5. **Mixed language**: Latin-script tokens are dropped when the target is Devanagari or Kannada.
6. **Restarts**: also score every suffix that begins with a repeat of the first target word and keep the best (later suffix wins ties).
7. **Letters**: accept the letter, its name, or a Latin spelling from `LETTER_ALIASES`.
8. **N-best rescue** (ADR-011): the recognizer is asked for up to `CONFIG.maxAlternatives` hypotheses. Each is aligned as a whole hypothesis with the same aligner. A target word still marked wrong or missed is accepted if any hypothesis for the same audio read it correctly. Accept-only: an alternative can clear a word, never flag one. Rescued words carry `via: "alt"` and are shown dotted so the teacher can tap them back. Toggle with `CONFIG.useAlternatives`.
9. **Item pass** at 80% of words; **level decided** when 2 items pass or 2 fail; **ladder** per `nextStep`.

## 4. Speech layer
- Browser `SpeechRecognition` with `lang` = `hi-IN` or `kn-IN`, `continuous` and `interimResults` on, and `maxAlternatives` = `CONFIG.maxAlternatives` (5). Per-segment alternatives are recombined into whole-utterance hypotheses by rank, for the rescue rule above.
- Attempt ends after 1.5 s of silence following speech, 6 s with no speech, or 20 s maximum. Confidence below 0.5 (when reported) counts as noise; confidence of 0 or missing is treated as unknown, because Chrome often does not report it.
- Text-to-speech via `speechSynthesis`. Voices are ranked by exact locale, then a known-good cloud voice (`Google`, `Microsoft`, neural), then the language family. Prompts are spoken from the localised Hindi/Kannada pack when the device has any voice for that language, and fall back to the English pack when it does not — an English voice reading Devanagari aloud is worse than English words. On-screen text stays in the chosen language either way, and the teacher is told once, by toast, when the fallback is in effect.
- Fallback chain: Web Speech → typed demo / teacher manual marking → (planned) `POST /api/stt` with recorded audio.

## 5. Data model
Browser `localStorage`:
- `bp.results`: array of `Result`
- `bp.consent`: `"1"` after consent

```ts
Result = {
  childId: string, childName: string,        // first name only
  lang: "hi" | "kn",
  placement: "beginner" | "letter" | "word" | "paragraph" | "story",
  missed: string[],                           // target words missed, max 50
  durationSec: number | null,
  at: string                                  // ISO time
}
```
Latest result per child replaces the previous one. No audio is stored anywhere.

## 6. Non-functional requirements
| Area | Requirement |
|---|---|
| Devices | Android 9+ with Chrome, 2 GB RAM; layouts from 360 px wide |
| Performance | Scoring under 20 ms per attempt; first load under 3 s on 4G with no build step |
| Offline | UI and scoring work offline once loaded; Web Speech in Chrome needs a connection; results queue locally |
| Accessibility | Tap targets 48 px or larger, visible focus, colour is never the only signal (words also carry underline), reduced-motion respected |
| Privacy | No audio persisted; first name and level only; consent shown on first run; browser speech service disclosed |
| Security | JSON body limit 100 kB, input validation on `/api/results`, no secrets in the client, `SARVAM_API_KEY` server-side only |

## 7. Known technical risks
1. Web Speech support and accuracy vary by browser, language and child voice. Mitigation: measure; switch to server STT with `language_code` and domain prompting.
2. Chrome may not allow microphone access on plain HTTP outside localhost. Mitigation: HTTPS tunnel or deployed HTTPS host.
3. Running a meter and speech recognition at once can conflict on some phones, so the meter is off by default.
4. The server STT request fields are unverified. Check the current provider documentation before enabling.

## 8. Future work
Localised prompts, phoneme-level scoring, authentication and school roles, SQLite or Postgres, PWA install and offline queue, server STT with child-voice tuning, analytics for the pilot metrics.
