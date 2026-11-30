# Test Plan

## 1. Automated (run now)
`npm test` runs 25 unit tests: perfect read, skipped word, wrong word keeps the heard text, accent folding,
English words ignored, restart, letters, Kannada match, level outcome, ladder cases, grouping, teacher
commands, and four pinning the N-best accept-only rule (rescue works, a genuine skip can never be rescued,
a correct word is never downgraded, letters rescue too).
`tests/flow.test.js` drives the whole assessment loop (`scoreItem` → `levelOutcome` → `nextStep` →
`buildGroups` → `parentMessage`) in the same order as `web/app.js`, for a perfect reader, a silent child, a
word-level reader, Kannada, and a correct reader whose every word the recognizer mis-decoded. It does not
touch the DOM, so it is not a substitute for the phone run in `docs/DEPLOY.md`.

Add a test whenever you change `FOLD`, thresholds, the ladder or the rescue rule.

`npm run bench` scores 77 labelled cases in `tests/labelled_set.json` and reports item accuracy, missed-word
precision and recall per condition, per language and per level, in both modes (top-1 only, and with the
N-best rescue), plus every item decision still wrong by name. `npm run bench -- --csv` emits the same rows
machine-readably.

**How the labelled set is scored.** Ground truth is what the *child* read, not what the recognizer returned.
A correct read that the engine mis-decoded is a case we are expected to pass, and flagging it counts as a
false positive. This makes the numbers harsher than transcript accuracy, deliberately: recognition error
hurting a correct reader is the failure that matters in a classroom.

## 2. Self-made labelled set (no school visits)
1. For each of 4 levels and each language, record yourself reading in four ways: perfect, 2 words skipped, 2 words replaced with similar sounds, slow and stumbling. Three to five takes each gives 50 or more clips. You know the ground truth.
2. Collect 5 to 10 WhatsApp voice notes from friends and family reading the same passages; ask for different rooms and phones. Delete them after testing.
3. Record the same clip through a speaker into a second phone, and with a fan or traffic noise added.
4. Optional: send 10 clips to one teacher to label level and missed words; compute agreement.

## 3. What to measure
| Test | How | Report |
|---|---|---|
| Missed-word detection | Compare flagged words to known errors | Precision, recall |
| Level placement | App level vs. your or the teacher's label | Exact match %, within one level % |
| Auto-correct trap | Mispronounce 10 words deliberately | Does the heard text keep the mistake? |
| Noise | Quiet vs. noisy copies | Accuracy drop |
| Speed | Stopwatch from start to result | Seconds per child |
| Teacher flow | Someone new completes 3 children with no help | Where they hesitate |

## 4. Break-it list
Very slow reader, syllable-by-syllable reading, restarts, whispering, a long pause then fast reading, another child talking, English words mixed in, reading the wrong language, shy child who stops, cheap phone microphone, microphone permission denied, no network.

## 5. Manual UI checklist
- [ ] Consent dialog shows once; "I understand" closes it
- [ ] Language by voice and by tap
- [ ] "Start Aarav" by voice and by tap
- [ ] Word-level colours and the "Heard:" line
- [ ] Tap a word to override; "Save and next" appears and works
- [ ] Noise, silence and wrong-language prompts; manual marking appears after repeats
- [ ] Skip, repeat, stop; Teacher command button
- [ ] Result card, next child, class view groups, clear results
- [ ] `?demo=1` completes a full child using typing only
- [ ] Works at 360 px width; focus visible with a keyboard

## 6. Honest reporting
Say what you tested (voices, rooms, languages, number of clips) and what you did not (real children in classrooms). A simulated test set is evidence of the method, not of classroom accuracy.
