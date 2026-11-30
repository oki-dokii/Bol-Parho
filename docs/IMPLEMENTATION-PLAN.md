# Implementation Plan

Today is Monday 30 Nov 2026. Activity 1 was due 27 Nov; check the portal for the next activity's deadline. This plan is a template that runs six working days from the day you start. Adjust the dates.

## Status
| Area | State |
|---|---|
| Shared logic, ladder, commands, 14 tests | Done and passing |
| Backend API, JSON store, STT proxy stub | Done and smoke-tested |
| Web UI, speech wrappers, assessment flow | Written and syntax-checked; needs a run on a real phone |
| Docs | Done |
| Real-voice accuracy, teacher review of content, localised prompts | Not started |

## Day 0: first run (1 to 2 hours)
- [ ] `npm install && npm test && npm start`
- [ ] Open `?demo=1` on a laptop and complete one child end to end by typing
- [ ] Open on Chrome for Android over an HTTPS tunnel; try the microphone for Hindi
- [ ] Fix whatever breaks first (expect: autoplay of speech, microphone permission, voice list)

## Day 1: make the mic loop reliable
- [ ] Record 10 clips reading each Hindi level; check the transcript vs. what was said (keep a sheet)
- [ ] Verify Kannada recognition; if poor, enable `/api/stt` with a cloud model and compare
- [ ] Tune `silenceMs`, `noSpeechMs`; confirm the "once more" retry feels natural

## Day 2: accuracy and content
- [ ] Send items to a Hindi and a Kannada reader to review wording and difficulty
- [ ] Build the labelled test set (see TEST-PLAN.md) and run precision and recall
- [ ] Adjust `FOLD` and letter aliases from observed errors

## Day 3: polish the teacher side
- [ ] Teacher commands in a noisy room; check name matching with aliases
- [ ] Tap-to-override flow and "Save and next"
- [ ] Class view wording; add "Practise" text that teachers can act on tomorrow

## Day 4: the child's experience
- [ ] Localised Hindi and Kannada prompts (record or use better TTS voices)
- [ ] Test on two or three phones; a cheap phone is the priority
- [ ] Add offline result queue if time allows

## Day 5: demo and evidence
- [ ] Record a backup demo video (one child, one noisy retry, one teacher override)
- [ ] Metrics table from TEST-PLAN.md; limitations slide
- [ ] Deploy on an HTTPS host and write a three-minute pitch

## Day 6: buffer and submit
- [ ] Final run-through on the demo phone; clear results before recording
- [ ] Submit early; keep a fix window

## Post-hackathon backlog
1. Localised prompts and voices
2. Real-child accuracy study; server STT tuned for child speech
3. Accounts, roles and consent records; SQLite or Postgres
4. School and district dashboards; export to the ASER-style ladder
5. Comprehension questions and phoneme-level feedback
