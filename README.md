# Bol-Parho

Voice-first early-grade reading assessment. A child reads aloud; the app listens, places them on a reading level
(letter, word, sentence, story) in about two minutes, and shows the teacher a class view with suggested groups.

Built for the Scaler x Wispr Flow "India Runs on Voice" hackathon. Theme: Inclusive education.

## Run it

```bash
npm install
npm test            # 14 unit tests for scoring, ladder and teacher commands
npm run bench       # precision/recall benchmark on 16 labelled Hindi/Kannada cases
npm start           # http://localhost:3000
```

Open on **Chrome for Android** (best Web Speech API support) or desktop Chrome. The microphone needs `localhost` or HTTPS.
For a phone on the same Wi-Fi, use an HTTPS tunnel (for example `npx localtunnel --port 3000`).

No microphone? Add `?demo=1` to the URL (or tap "Use typed demo") and type what the child says.

## What works today

- Hindi and Kannada, 4 levels x 3 items each, placement ladder (start at Word, up on pass, down on fail)
- Word-by-word scoring that does not auto-correct, tolerates common accent confusions, ignores English words mixed in
- Noise, silence and wrong-language handling with spoken prompts; teacher manual fallback
- Teacher voice commands (language, start a child, repeat, skip, stop) and tap-to-override on any word
- Class view with groups and most-missed words; results saved locally and to the server
- Express backend (results, class summary) and an optional cloud speech-to-text proxy (off by default)

## Known gaps (be honest in the pitch)

- The scoring logic is unit-tested, but the browser UI has not been run end to end on a phone yet
- Not yet tested with real children's voices; Web Speech accuracy on young children and Kannada needs measuring
- Spoken prompts are English only; localise them next
- Hindi and Kannada reading items need review by a native-speaking teacher
- The browser speech engine sends audio to the browser vendor's cloud; the server STT proxy is the planned alternative

## Docs

| File | What it is |
|---|---|
| `docs/PRD.md` | Product requirements, users, scope, success metrics |
| `docs/TRD.md` | Architecture, data model, scoring algorithm, privacy |
| `docs/UX-SPEC.md` | Screens, design tokens, voice prompts, accessibility |
| `docs/FLOWS.md` | Mermaid flow diagrams |
| `docs/API.md` | Backend endpoints |
| `docs/DECISIONS.md` | Architecture decision records |
| `docs/IMPLEMENTATION-PLAN.md` | Day-by-day plan to the deadline |
| `docs/TEST-PLAN.md` | How to test without visiting schools |
| `docs/EVIDENCE-AND-PITCH.md` | Metrics table, limitations, demo shot list, 3-min pitch |

## Layout

```
shared/   pure logic used by browser, server and tests (content, scoring, commands, mock class)
web/      static app: index.html, styles.css, app.js (flow controller), speech.js (Web Speech wrappers)
server/   Express API + JSON store
tests/    node:test unit tests
docs/     product and technical documents
```
