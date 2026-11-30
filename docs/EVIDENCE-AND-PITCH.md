# Bol-Parho — Evidence, Limitations and the Pitch

Reproduce every number here with `npm test` and `npm run bench`.

## 1. What we measured

### 1.1 The number that matters

A reading assessment fails a child in two different ways, and they are not equally bad:

- **A missed error** — the child skipped a word and we did not notice. The teacher is told the child is fine.
- **A false alarm** — the child read correctly and we marked them "not yet", because the *recognizer*
  mis-heard clean speech. The teacher is told a reader is struggling.

Our Day-1 clips showed the second one is our real problem: the scorer was right and the speech engine was
wrong. So our labelled set is scored against **what the child actually read**, not against the transcript.
A correct read that the engine mangled is a case we are *expected to pass*, and when we flag it, it counts
against us. The headline numbers are therefore deliberately harsher than a transcript-accuracy score.

### 1.2 Scoring benchmark — 77 labelled cases

`npm run bench` over `tests/labelled_set.json`: 47 Hindi, 30 Kannada, 22 conditions, 4 reading levels.

| Metric | Top-1 transcript only | **With N-best rescue (shipping)** |
|---|---|---|
| Item pass/fail accuracy | 66/77 (85.7%) | **70/77 (90.9%)** |
| Missed-word precision | 80.2% (fp = 16) | **85.5% (fp = 11)** |
| Missed-word recall | 100.0% (fn = 0) | **100.0% (fn = 0)** |
| Missed-word F1 | 89.0% | **92.2%** |
| Auto-correct traps preserved | 8/8 | **8/8** |

Reading that table: letting the scorer accept a word when any of the recognizer's alternative hypotheses
read it correctly **removed 5 of the 16 false alarms and fixed 4 item decisions, while recall stayed at
100% — we did not lose a single real error to get there.** That is the point of the accept-only rule
(ADR-011): an alternative may clear a word, never flag one.

**By language**

| Language | n | Item accuracy | Precision | Recall |
|---|---|---|---|---|
| Hindi | 47 | 89.4% | 81.3% | 100.0% |
| Kannada | 30 | 93.3% | 92.9% | 100.0% |

Kannada scoring looks slightly better only because its cases are cleaner constructions; we have **no
Kannada audio evidence at all** (see §2). Do not quote Kannada as a validated result.

**By level** — short items are the hard ones, exactly as expected:

| Level | n | Item accuracy | Precision |
|---|---|---|---|
| Paragraph | 31 | 100.0% | 100.0% |
| Word | 19 | 89.5% | 60.0% |
| Story | 14 | 85.7% | 80.6% |
| Letter | 13 | 76.9% | 50.0% |

A single letter gives the aligner one token and no context, so one bad decode is a 100% error on that item.
This is why the letter and word levels get an automatic "once more" retry before any mark is shown. Sentences
are the opposite case and score 100%: six words of context absorb one bad decode, which is also why the
placement ladder starts at Word rather than Letter.

Every figure above is printed by `npm run bench`. If a number here and the tool disagree, the tool is right.

### 1.3 The 7 cases we still get wrong

`npm run bench` prints these by name. Every one is a **recognition** failure, not a scoring failure:

| Cases | Condition | What happens | What the app does about it |
|---|---|---|---|
| 5 | `asr_dropout` | A short isolated letter or a whisper-quiet word returns an empty transcript | Counts as silence: gentle prompt, up to 3 tries, then 1-tap teacher marking |
| 1 | `asr_substitution` | A perfect story read where the engine mangled 3 words (`बिल्ली`→`भिले`, `वह दूध`→`वग्डूद`) | Teacher sees "Heard:" and taps the words back; N-best would catch it if the engine offered an alternative |
| 1 | `skipped_2_asr_noise` | A real 2-word skip *and* heavy engine noise on the same read | Scored "not yet" for the right reason but the wrong words; teacher override |

**So our honest claim is: the scoring is strong (recall 100%, 8/8 traps, 90.9% of item decisions), and our
remaining failures are the speech engine's, which is why a teacher can override every single word.**

### 1.4 Raw speech-recognition check (Day 1)

10 Hindi clips synthesised with the `Lekha (hi_IN)` voice, transcribed with `faster-whisper small`
(`tests/clips/day1/sheet.csv`):

- **3/3 paragraphs** transcribed accurately enough to score correctly.
- **0/2 isolated letters** — both returned an empty transcript. Clips under about half a second fall below
  the voice-activity threshold.
- **2 of 3 single words** came back as a different word (`घर`→`खड़`, `पानी`→`बानी`) despite clean audio.
- Stories came back heavily mangled but still scoreable after folding.

**4 of 10 end-to-end agreement on raw recognition.** We did not hide this number — we built the retry,
the N-best rescue and the one-tap override around it, and §1.2 measures how much each one buys.

### 1.5 Automated suite

`npm test` — **25/25 passing**: word scoring, accent folding, code-mixing, restarts, letters, Kannada,
the placement ladder, grouping, noisy teacher commands, 4 tests pinning the N-best accept-only rule
(including one proving a genuine skip can never be rescued), and 7 end-to-end flow tests that drive a whole
simulated child through the ladder in both languages and check the placement, the class grouping and the
message home.

## 2. Limitations — say these out loud before a judge asks

1. **No real children, anywhere in this evidence.** Every clip is synthesised TTS or a constructed case.
   Children's voices have a higher pitch, shorter vowels and more disfluency than any voice we tested.
   This measures our *method*, not classroom accuracy.
2. **No Kannada audio at all.** Kannada numbers come from constructed text cases only. We have not put a
   single Kannada recording through any recognizer.
3. **Short items are our weakest point.** Letters score 76.9%; 5 of our 7 failures are a short clip
   returning nothing.
4. **Browser speech sends audio to the browser vendor's cloud.** `POST /api/stt` is wired for a
   server-side Indian-language model (Sarvam `saaras:v3`) but is **off and unverified** — we have no key,
   so we have never run a single request through it.
5. **Content is not teacher-reviewed.** The Hindi and Kannada passages still need a native-speaking
   teacher to check grade-level wording. Our own judgement is not evidence.
6. **The labelled set is ours.** We constructed it from error patterns we observed, so it is honest about
   *what* goes wrong but cannot be independent proof of *how often*.
7. **No accounts.** Anyone with the URL can read the class summary (ADR-006). Fine for a demo, not for a pilot.

## 3. What would turn this into real evidence

In priority order, and all of it doable without visiting a school:

1. The phone checklist in `docs/DEPLOY.md` — read every item aloud yourself and record the
   **false-"not yet" rate on correct reads**. One afternoon's work, and it is the number judges want.
2. 10 WhatsApp voice notes from friends and family reading the same passages in different rooms and
   phones; delete them after testing. Report precision and recall per condition.
3. One teacher or tutor labelling 10 clips for level and missed words, so we can quote an agreement number.
4. One sentence from one teacher: *"Would you use this on Monday morning?"* A real quote beats a metric.

## 4. The pitch (3 minutes)

**0:00–0:30 — The problem, with a number.**
ASER 2024: **23.4% of Class 3 children in government schools can read a Class 2 text.** A teacher with 40
children cannot find out who is stuck, because finding out means sitting with each child and listening.
That takes days, so it never happens, and a child who cannot read words sits through a story lesson all year.

**0:30–1:10 — What it is.**
Bol-Parho is a voice-first reading assessment that runs in a phone browser. A child reads aloud in Hindi or
Kannada; the app places them on a four-step ladder — letter, word, sentence, story — in about two minutes,
with no typing and nothing for the child to navigate. Voice is not a feature here, it is the only possible
input: the user is six years old and cannot read the interface.

**1:10–1:50 — Live demo.**
Language by voice → "start Aarav" → one clean read → one noisy retry → tap a word to override → placement →
the message home → tomorrow's teaching plan. The output is not a score. It is *"Group B, 10 minutes,
read 3–4 word sentences with a finger under each word"*, and a WhatsApp message in the home language
telling a parent one thing to do tonight.

**1:50–2:30 — What we measured, including the bad number.**
Our own recognition test came back **4 of 10**. We did not average it away. We found that the scorer was
right and the *engine* was wrong, so we made three fixes and measured each: the scorer never auto-corrects
(8/8 deliberate errors preserved), it accepts a word when any of the engine's alternative hypotheses read it
correctly — accept-only, so **we removed 5 of 16 false alarms without losing a single real error** — and a
teacher can tap any word to override. That is **90.9% of item decisions with 100% recall across 77 labelled
cases**, and the 7 we still get wrong are all the engine's, which is exactly why the override exists.

**2:30–3:00 — Honest next steps.**
Real children's voices in a classroom; a native-teacher review of the passages; and turning on the
server-side Indian-language speech model so audio stops leaving for a browser vendor's cloud. We know what
we have not proved, and we have written it down.

## 5. One-line answers to the questions you will be asked

See `docs/JUDGE-QA.md`. Learn those five.
