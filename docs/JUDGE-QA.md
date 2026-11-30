# Answers to the questions judges will ask

Learn the five in §1. The rule for all of them: **lead with the limitation, then the mitigation, then the
measurement.** A team that volunteers its weak number is believed about its strong ones.

Never say "it just works", never quote a number you cannot reproduce on the laptop in front of you, and
never answer a question about children's voices with a benchmark about text.

## 1. The five

**"Does it work on children's voices?"**
> Not tested in a classroom yet — and children's voices are the hardest case, higher pitch and more
> disfluency than anything we measured. What we did instead: 77 labelled cases and 10 synthesised clips,
> scored against what the child read rather than what the engine heard. Raw recognition came back 4 of 10,
> which is why every word is teacher-overridable. Real children's voices are the first thing we would do
> with a pilot.

**"What about Kannada?"**
> Be precise: we have **no Kannada audio evidence at all**. The Kannada passages, letter aliases and the
> ಶ/ಷ→ಸ, ಳ→ಲ folding are implemented and covered by 30 text cases, and the app runs in Kannada end to end.
> But we have not put a single Kannada recording through a recognizer, so we quote no Kannada accuracy
> number. Hindi is where our audio evidence is.

**"Privacy — you are recording children."**
> No audio is recorded or stored, anywhere, by us. We keep a first name, a level, missed words and a
> duration. There is a consent screen on first launch, and the app tells the teacher that voice is used for
> the lesson only. The honest gap: the browser's speech API streams audio to the browser vendor's cloud,
> which is why `POST /api/stt` is wired for a server-side Indian-language model as the next step. For a
> real pilot we would need parental consent and to verify current DPDP Act requirements first.

**"Why would a teacher actually use this?"**
> Because it replaces days with two minutes per child, and because the output is not a score — it is
> tomorrow's lesson. The class view says "Group B, 10 minutes, read 3–4 word sentences with a finger under
> each word", and the teacher can send a parent a WhatsApp message in the home language with one thing to
> do tonight. A teacher does not need another dashboard; they need to know what to do in the morning.

**"How is this different from existing reading apps?"**
> Most are tutors: a child practises on a phone. This is the teacher's side of the problem — assessment and
> grouping for one adult with forty children, in Indian languages, on the phone they already own. We also
> deliberately do the opposite of a dictation app: we **never auto-correct**. A dictation engine silently
> fixes a mispronunciation, which destroys exactly the signal we need. We keep the literal heard word and
> show it to the teacher.

## 2. Technical follow-ups

**"Isn't using the recognizer's alternative guesses just making the result look better?"**
> It would be, if it could go both ways. It cannot: the rule is accept-only. An alternative can clear a
> word the top guess got wrong; it can never flag a word the top guess got right. Three unit tests pin
> that, including one proving a genuinely skipped word can never be rescued. Measured effect: false alarms
> 16 → 11, and recall stayed at 100% — no real error was traded away. It is written down as ADR-011.

**"What's your accuracy?"**
> Ask back which failure they mean, because the two matter differently. Then: 90.9% of item decisions
> across 77 labelled cases, 100% missed-word recall, 85.5% precision, 8 of 8 deliberate errors preserved.
> And the honest companion number: raw speech recognition on our own clips was 4 of 10.

**"Why a web app and not native?"**
> Days, not weeks, and a judge can open it from a link. The cost is that we depend on Chrome's speech
> support. Native Android is the post-pilot route, mainly for offline recognition (ADR-001).

**"What happens with no network?"**
> The interface and all scoring work offline — scoring is pure functions in the browser. Results queue in
> `localStorage` and sync when the phone reconnects. Browser speech recognition itself needs a connection,
> which is a real limitation and another argument for a server-side or on-device model.

**"Does it scale past a demo?"**
> Not as built, and we say so in the ADRs: a JSON file store with no concurrent writers and no accounts.
> For a pilot it needs SQLite or Postgres, teacher and school accounts, role checks and consent records.
> Those are known, written down, and deliberately not done in a hackathon week.

**"Why 80% similarity, why 2 of 3 items?"**
> Chosen so a regional accent does not get marked as a reading failure, and tuned against the labelled set.
> The folding table and thresholds live in one place (`shared/content.js` `CONFIG`, `shared/scoring.js`
> `FOLD`) and are meant to be edited with a teacher, not fixed by us.

**"Where does Wispr Flow fit?"**
> Two honest answers. In the product: Bol-Parho's teacher side is the same bet Wispr Flow makes — that for
> someone whose hands and attention are busy, voice is faster than a keyboard. A teacher holding a book in a
> room of forty children is a stronger case for dictation than someone at a desk. In our workflow: the
> teacher-facing docs and item wording were drafted by voice, which is why the prompts read like someone
> talking rather than UI copy. Do not overclaim an integration we did not build.

## 3. Questions we should admit we cannot answer yet

Say "we don't know" and then say what you would measure. This is stronger than a guess.

- How accurate is it on an actual six-year-old in an actual classroom?
- What is the agreement with a teacher's own judgement of a child's level? (Target: 85% within one level.)
- Would a teacher still be using it in week four?
- Does Kannada recognition hold up on real voices?
- How badly does a cheap phone's microphone hurt accuracy?
