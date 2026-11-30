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
