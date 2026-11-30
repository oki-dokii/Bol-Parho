# Architecture Decision Records

Each record: context, decision, consequences. Revisit these when a pilot gives real data.

## ADR-001: Web app, not native
**Context.** Teachers have basic Android phones; we have days, not weeks.
**Decision.** Mobile-first web app in plain ES modules, no build step; installable as a PWA later.
**Consequences.** Instant demo from a URL, no app store. Speech support depends on Chrome. Native Android (Kotlin) is the post-pilot option for offline speech.

## ADR-002: Browser Web Speech API first, server STT as fallback
**Context.** We need Hindi and Kannada recognition now, with no infrastructure.
**Decision.** Use `SpeechRecognition` (`hi-IN`, `kn-IN`) in the browser. Keep an optional `/api/stt` proxy for a controlled cloud model (Indian-language speech-to-text with code-mixing).
**Consequences.** Zero setup, but accuracy on children's voices and Kannada is unknown, audio goes to the browser vendor, and Chrome is required. We measure accuracy before claiming anything.

## ADR-003: Score on the client with shared pure functions
**Context.** Scoring must be testable, fast and usable offline.
**Decision.** Put content, scoring, ladder and command parsing in `shared/` as pure ES modules imported by browser, server and tests.
**Consequences.** One source of truth, 14 unit tests, no network on the hot path. The server can re-score later without changes.

## ADR-004: JSON file storage in the prototype
**Context.** The demo needs persistence but not scale.
**Decision.** A tiny JSON store behind a `store` interface. Latest result per child wins.
**Consequences.** No native dependencies, trivial to run. Not safe for concurrent writers; move to SQLite or Postgres for any pilot.

## ADR-005: Teacher commands during a read go through a button
**Context.** While a child reads, the microphone is hot. A spoken "skip" from the teacher would be scored as the child's reading.
**Decision.** Voice commands are free between items (language, start, next child). During a read, the teacher taps "Teacher: say a command", which pauses the child's listening and listens for one command.
**Consequences.** Safe and simple. It is one tap, not fully hands-free. Speaker separation could remove the tap later.

## ADR-006: No accounts in the prototype
**Context.** Hackathon scope; the data is first names and levels.
**Decision.** No login. Mock class of 8 children; results in `localStorage` with a server copy.
**Consequences.** Anyone with the URL could read the class summary. Not acceptable for a pilot; add teacher and school accounts, role checks and consent records first.

## ADR-007: Never auto-correct what the child said
**Context.** Many speech engines silently fix mispronunciations, hiding the errors the app must catch.
**Decision.** Compare literal heard words with the target by similarity; keep the heard word in the result; show "Heard:" to the teacher.
**Consequences.** More honest results; more sensitivity to ASR errors, which is why the teacher can override any word.

## ADR-008: Generous matching for accents, strict on skipped words
**Context.** Regional pronunciation and ASR noise should not mark a correct reader as stuck.
**Decision.** 80% similarity after folding known confusable sounds; skipped words are always counted as missed.
**Consequences.** Fewer false "not yet" marks; a risk of false "correct" on near-miss words. Tune `FOLD` and the threshold with teacher-labelled clips.

## ADR-009: English-only spoken prompts for v1
**Context.** Free browser TTS voices for Hindi and Kannada vary by device.
**Decision.** Speak short English prompts in an Indian English voice and show the same text on screen; localise later.
**Consequences.** Fast to ship; weaker for children who do not know English. Top post-hackathon fix.

## ADR-010: Store no audio
**Context.** Children's voices are sensitive data.
**Decision.** Audio is never recorded or stored by the app. Only first name, level, missed words and duration are saved.
**Consequences.** Safer and simpler consent. We cannot replay or re-score a recording, so pilots that need audit samples need a separate, consented process.

## ADR-011: N-best alternatives may accept a word, never reject one
**Context.** Our Day-1 clips showed the scorer was right and the speech engine was wrong: a clean read of
`घर` came back as `खड़`, `पानी` as `बानी`. Marking a child "not yet" because the engine mis-decoded clean
speech is the worst failure this app can make — it sends a reading child to the letter group. But the
obvious fix, loosening the match, would also hide the real errors we exist to find.

**Decision.** Ask the recognizer for N-best hypotheses (`maxAlternatives`, default 5) and rebuild
whole-utterance candidates from the per-segment alternatives. Score the top hypothesis as before. Then, for
each target word still marked wrong or missed, if the *same aligner* scores that word as correct under any
other hypothesis for the same audio, accept it.

The rule is one-directional and that is the whole point:
- An alternative **may** clear a word the top guess got wrong.
- An alternative **may never** flag a word the top guess got right.
- A word cleared this way is tagged `via: "alt"`, drawn with a dotted border rather than a solid one, noted
  under "Heard:", and the teacher can tap it back.

Alternatives are aligned as full hypotheses, not matched token by token, so word order still matters and one
stray token cannot rescue several targets.

**Consequences.** Measured on 77 labelled cases: item accuracy 85.7% → 90.9%, false positives 16 → 11,
recall unchanged at 100%, all 8 auto-correct traps preserved. We gained precision without trading away a
single real error. The risk is a false accept when the engine offers the printed word as a hypothesis for
audio where the child said something else — which is why rescued words are visible and reversible rather
than silent. `CONFIG.useAlternatives = false` turns it off, and `npm run bench` reports both modes side by
side so the trade-off stays measurable.

This does not weaken ADR-007. We still never rewrite a heard word into the target; we only reconsider
whether a word was read, using evidence the engine itself produced.

## ADR-012: A level is not a deliverable; a teaching action is
**Context.** The class view reported levels and missed words. A teacher with forty children and no
preparation time cannot act on "Group B: Words" at 8 a.m.

**Decision.** The class view leads with one timed, concrete instruction per group ("10 min — Read 3–4 word
sentences, finger under each word") and the reason for it, with the level and names as supporting detail.
The screen is titled "Tomorrow's teaching plan". The whole plan is shareable as text. Separately, each child
gets a message for home, built in the home language and playable aloud, because a parent with low literacy
can still act on something they hear.

**Consequences.** The output of an assessment is now a lesson and a parent nudge rather than a label, which
is the only reason a teacher would open this twice. The practise text is our own judgement and needs the
same native-teacher review as the reading items. Parent messages are text and voice only — we send nothing
on anyone's behalf, the teacher taps share.
