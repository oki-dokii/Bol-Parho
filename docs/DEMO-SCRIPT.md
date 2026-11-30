# Demo script

Two things to prepare: a **backup video** (recorded, cannot fail) and a **live run** (rehearsed, with a
fixed script). Record the video first. A demo that depends on a microphone working in a noisy judging hall
in front of strangers will go wrong, and the video is what saves the pitch when it does.

## 0. Before you present

- [ ] Open the live URL **two minutes before** going on, so Render's free plan is awake (`docs/DEPLOY.md`)
- [ ] `localStorage` cleared, or press **Clear results**, so the class starts empty
- [ ] Phone on **Do Not Disturb**, brightness up, screen rotation locked
- [ ] Decide who speaks and who reads. The reader is not the presenter
- [ ] Backup video downloaded **on the phone itself**, not streaming from the cloud
- [ ] One sentence rehearsed for when recognition fails live: *"That is the failure we measured — watch, this
      is the teacher override, and it is one tap."* Then tap the word. A recovered failure is a better demo
      than a clean run, because it shows the safety net is real.

## 1. Backup video — 75 seconds

Record in portrait on the demo phone, screen recording with audio. Four shots, no editing needed.

| Time | Shot | What must be visible |
|---|---|---|
| 0:00–0:10 | Open the URL, consent dialog, tap **I understand**, tap **हिंदी** | It is a web link on a normal phone; consent comes first |
| 0:10–0:20 | Class screen, say **"start Aarav"** out loud | The teacher's hands never touch the screen |
| 0:20–0:45 | Read `घर` cleanly. Then on `पानी`, mumble so it misfires → the spoken "once more" retry → read it cleanly | The retry is warm, not a failure message |
| 0:45–1:00 | On a sentence, let one word come back wrong. **Tap that word** on the board to flip it → **Save and next** | "Heard:" keeps the mistake; the teacher is in control |
| 1:00–1:15 | Result card → **Play aloud** on the home message → **Tomorrow's teaching plan** | A level turned into a parent message and a teaching action |

Say nothing in the recording. You will narrate it live, so a silent video does not fight your voice.

**The must-have frames**, if you cut it shorter: the `Heard:` line keeping a wrong word, and the teaching
plan card. Those two are the whole product argument — we do not auto-correct, and we output a lesson.

## 2. Live demo — 40 seconds inside the pitch

Fixed script. Do not improvise, and do not let a judge pick the words.

1. **Language by voice.** Tap the microphone, say "Hindi". *"The teacher's hands are busy. Everything here
   can be done by voice."*
2. **Start a child by voice.** "start Aarav". *"Eight children in the class; speech matches the name even
   with the spelling the engine guesses."*
3. **One clean read.** `घर`. *"Word level. It starts here and moves up or down — a child is never made to
   fail three levels in a row."*
4. **One deliberate error.** Read `कलम` where the board says `किताब`. *"Look at the Heard line. It kept what
   was actually said. A dictation app would have silently corrected that, and the teacher would never know."*
5. **Override.** Tap the word to flip it. *"And when we are wrong, the teacher is one tap from fixing it."*
6. **The payoff.** Go to the plan. *"Not a score. Group B, ten minutes, read 3–4 word sentences with a
   finger under each word. And this —"* tap **Play aloud** *"— goes to a parent on WhatsApp, in the home
   language, so a parent who reads little still knows one thing to do tonight."*

End on the plan screen, not the result screen. The plan is the product.

## 3. Pitch structure

Full script in `docs/EVIDENCE-AND-PITCH.md` §4. The shape:

1. **ASER number** — 23.4% of Class 3 children in government schools can read a Class 2 text
2. **Why only voice** — the user is six and cannot read the interface
3. **Live demo** — the six steps above
4. **What we measured, weak number first** — raw recognition 4 of 10, what we built in response, and the
   measured effect: false alarms 16 → 11 with recall still 100%
5. **What we have not proved** — no real children, no Kannada audio — and what we would do next

## 4. Rules for the room

- **Lead with the weak number.** "Our raw recognition came back 4 of 10" buys more credibility than any
  percentage you could claim, and it makes the 90.9% believable.
- **Never say "100%".** It reads as a team that has not tested properly. We removed those claims.
- **If recognition fails live, do not apologise twice.** One sentence, tap the override, move on. You
  measured this failure; act like it.
- **Keep the messy tests on the metrics slide**, not in the live demo.
- **If asked something you cannot answer**, say "we don't know yet" and say what you would measure.
  `docs/JUDGE-QA.md` §3 has the list.
