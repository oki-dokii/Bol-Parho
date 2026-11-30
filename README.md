# Bol-Parho

Voice-first early-grade reading assessment. A child reads aloud; the app listens, places them on a reading
level (letter, word, sentence, story) in about two minutes, and turns the class into tomorrow's teaching plan.

Built for the Scaler x Wispr Flow "India Runs on Voice" hackathon. Theme: inclusive education.

## Run it

```bash
npm install
npm test            # 25 unit tests: scoring, ladder, commands, N-best rule, full-flow placement
npm run bench       # precision/recall over 77 labelled Hindi/Kannada cases, by condition
npm start           # http://localhost:3000
```

Open on **Chrome for Android** (best Web Speech API support) or desktop Chrome. The microphone needs
`localhost` or HTTPS — see `docs/DEPLOY.md` for the five-minute HTTPS deploy and the phone test checklist.

No microphone? Add `?demo=1` to the URL (or tap "Use typed demo") and type what the child says.

## The problem it solves

ASER 2024: 23.4% of Class 3 children in government schools can read a Class 2 text. A teacher with forty
children cannot find out who is stuck, because finding out means sitting with each child and listening —
days of work, so it never happens. Voice is not a feature here, it is the only possible input: the user is
six years old and cannot read the interface.

## What makes the scoring different

**It never auto-corrects.** A dictation engine silently fixes a mispronunciation, which destroys exactly the
signal this app exists to find. We align the literal heard words against the target, keep the heard word in
the result, and show the teacher a "Heard:" line.

**It is generous about accents and strict about skipped words.** Confusable sounds are folded (श/ष→स, ण→न,
vowel length, ಶ/ಷ→ಸ, ಳ→ಲ) before an 80% similarity match, so a regional accent is not a reading failure.
A skipped word is always a miss.

**It accepts reads the recognizer mis-heard, without hiding errors.** Our own recognition test came back
4 of 10: the scorer was right and the engine was wrong. So the scorer looks at the recognizer's alternative
hypotheses and may accept a word the top guess got wrong — but may never flag a word the top guess got
right (ADR-011). Measured over 77 cases: false alarms 16 → 11, recall unchanged at 100%. Accepted words are
dotted on the board and the teacher can tap them back.

## What works today

- Hindi and Kannada, 4 levels x 3 items each, placement ladder (start at Word, up on pass, down on fail)
- Word-by-word scoring with accent folding, code-mixed English ignored, restarts handled, N-best rescue
- Noise, silence, wrong-language and empty-transcript handling with spoken prompts, then teacher marking
- Spoken prompts localised in Hindi and Kannada, falling back to English only when the phone has no voice
- Teacher voice commands (language, start a child, repeat, skip, stop) and tap-to-override on any word
- "Tomorrow's teaching plan": groups with one timed action each, words to revisit, shareable as text
- A message for home in the home language, playable aloud and shareable on WhatsApp
- Express backend (results, class summary), offline result queue, optional cloud speech-to-text proxy (off)

## Known gaps — be honest in the pitch

- **No real children.** All evidence is synthesised TTS or constructed cases. This measures the method, not
  classroom accuracy.
- **No Kannada audio evidence at all.** Kannada is implemented and covered by text cases; not one Kannada
  recording has been through a recognizer.
- **Not yet run end to end on a phone.** `docs/DEPLOY.md` has the checklist; do this first.
- Short items are weakest: isolated letters score 76.9%, and a sub-half-second clip often returns nothing.
- Reading items need review by a native-speaking Hindi and Kannada teacher.
- Browser speech sends audio to the browser vendor's cloud; `/api/stt` is the planned alternative and is
  unverified — we have no key and have never run a request through it.
- No accounts: anyone with the URL can read the class summary. Fine for a demo, not for a pilot.

## Evidence at a glance

| Metric | Result |
|---|---|
| Unit tests | 25/25 passing |
| Item pass/fail accuracy (77 labelled cases) | 90.9% — up from 85.7% without N-best rescue |
| Missed-word recall / precision | 100.0% / 85.5% |
| Deliberate errors preserved (no auto-correct) | 8/8 |
| Raw speech recognition, our own 10 Hindi clips | 4/10 — the weakness we designed around |

Full tables, per-condition breakdown and the seven cases we still fail: `docs/EVIDENCE-AND-PITCH.md`.

## Docs

| File | What it is |
|---|---|
| `docs/PRD.md` | Product requirements, users, scope, success metrics |
| `docs/TRD.md` | Architecture, data model, scoring algorithm, privacy |
| `docs/UX-SPEC.md` | Screens, design tokens, voice prompts, accessibility |
| `docs/FLOWS.md` | Mermaid flow diagrams |
| `docs/API.md` | Backend endpoints |
| `docs/DECISIONS.md` | 12 architecture decision records |
| `docs/DEPLOY.md` | HTTPS deploy in five minutes, and the phone test checklist |
| `docs/TEST-PLAN.md` | How to test without visiting schools |
| `docs/EVIDENCE-AND-PITCH.md` | Metrics, limitations, the 3-minute pitch |
| `docs/JUDGE-QA.md` | One-sentence answers to the questions judges ask |
| `docs/DEMO-SCRIPT.md` | Backup video shot list and the live demo script |
| `docs/IMPLEMENTATION-PLAN.md` | Day-by-day plan and what is left |

## Layout

```
shared/   pure logic used by browser, server and tests (content, scoring, commands, parent message, class)
web/      static app: index.html, styles.css, app.js (flow controller), speech.js (Web Speech wrappers)
server/   Express API + JSON store
tests/    node:test unit tests, 77-case labelled set, benchmark, Day-1 clips
docs/     product and technical documents
```
