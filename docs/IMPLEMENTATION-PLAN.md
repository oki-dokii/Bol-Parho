# Implementation Plan

Last updated 30 Nov 2026.

## Status

| Area | State |
|---|---|
| Shared logic, ladder, commands, 25 tests (incl. end-to-end flow) | Done and passing |
| N-best accept-only rescue for mis-decoded reads | Done, benchmarked, ADR-011 |
| 77-case labelled set + per-condition benchmark | Done |
| Localised Hindi/Kannada spoken prompts with voice fallback | Done |
| "Tomorrow's teaching plan" class view | Done, ADR-012 |
| Message for home (home language, playable, shareable) | Done, ADR-012 |
| Backend API, JSON store, offline queue, STT proxy stub | Done and smoke-tested |
| Deploy config (Render blueprint, Dockerfile, fly.toml) | Done — **not yet deployed** |
| Docs: PRD, TRD, UX, flows, API, 12 ADRs, evidence, judge Q&A, demo script | Done |
| **End-to-end run on a real phone** | **Not done — this is the blocker** |
| Native-speaker review of the reading items | Not done |
| Real-voice accuracy with children | Not done, and out of reach before the deadline |

## What is left, in priority order

Everything below is ordered by how much it changes a judge's mind per hour spent.

### 1. Deploy and run it on a phone — do this first, nothing else comes close
- [ ] `git push`, then the Render blueprint steps in `docs/DEPLOY.md` (about five minutes)
- [ ] Confirm `https://<url>/api/health` returns `{"ok":true,...}`
- [ ] Work the phone checklist in `docs/DEPLOY.md` on the cheapest Android phone you can find
- [ ] Record the **false-"not yet" rate on correct reads** — read all 3 Hindi words and all 3 sentences
      yourself and count how many correct reads were marked "not yet". Put the number in
      `EVIDENCE-AND-PITCH.md` §1. This is the single most valuable number you do not yet have
- [ ] Fix whatever breaks first. Expect, in this order: speech autoplay blocked until the first tap,
      microphone permission, the voice list being empty on first load, retry timing feeling too fast

### 2. Record the backup video
- [ ] Follow the four shots in `docs/DEMO-SCRIPT.md` §1, 75 seconds, on the demo phone
- [ ] Keep the file **on the phone**, not in the cloud
- [ ] Make sure the two must-have frames are in it: the "Heard:" line keeping a wrong word, and the plan card

### 3. Get one piece of outside evidence
- [ ] 10 WhatsApp voice notes from friends or family reading the same passages, different rooms and phones.
      Add each as a row in `tests/labelled_set.json` with its real condition, rerun `npm run bench`, and
      report precision and recall per condition. Delete the recordings afterwards
- [ ] Ask one teacher or tutor to label 10 clips for level and missed words; quote the agreement number
- [ ] Ask that teacher one question and quote the answer verbatim: *"Would you use this on Monday morning?"*

### 4. Content review
- [ ] One Hindi speaker and one Kannada speaker, ideally teachers, check the items in `shared/content.js`
      for wording and grade-level difficulty — and the `tonight` lines in `PARENT`, which a parent will read
- [ ] Record who reviewed it and what they changed. "Reviewed by a Class 2 teacher" is itself evidence

### 5. Optional, only if the above is done
- [ ] Get a Sarvam key, enable `POST /api/stt`, and run the Day-1 clips through both engines. Pick whichever
      gets more *correct reads* right, and report the comparison. The route is written but has never run
- [ ] Kannada recognition check — right now we have zero Kannada audio evidence, and judges will ask
- [ ] Progress over time: assess the same child twice and show the movement

## Rehearsal
- [ ] Read `docs/JUDGE-QA.md` §1 until the five answers are automatic
- [ ] Run the live demo script in `docs/DEMO-SCRIPT.md` §2 three times, with the reader who will do it
- [ ] Clear results before the real run

## Post-hackathon backlog
1. Real-child accuracy study; server-side STT tuned for child speech
2. Accounts, roles and consent records; SQLite or Postgres
3. Localised teacher-facing UI, not just prompts
4. School and district dashboards; export to the ASER-style ladder
5. Comprehension questions and phoneme-level feedback
