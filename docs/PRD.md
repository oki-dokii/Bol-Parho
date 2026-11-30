# Product Requirements: Bol-Parho

## 1. Problem
Most early-grade children in government schools cannot read fluently, and teachers have no practical way to find out who is stuck.
ASER 2024: 23.4% of Class 3 children in government schools could read a Class 2 text (about 27% across rural schools; about 16% in Karnataka).
Assessing a child means listening to them read, which takes days for a class and rarely happens.

## 2. Users
| User | Context | Needs |
|---|---|---|
| Child, 6 to 9 | Classes 1 to 4, Hindi or Kannada speaker, soft voice, regional accent, cannot type or navigate menus | Be asked simply, be heard, be encouraged |
| Teacher | Government or low-fee school, 30 to 50 children, basic Android phone, Hinglish speaker, hands busy | A fast level for each child, groups to teach, control to correct the app |
| Headteacher or NGO coordinator (later) | Oversees many classes | School-level view (out of scope for v1) |

## 3. Goals and non-goals
Goals (v1 prototype):
1. Place a child on a reading level in about 2 minutes, with voice as the only input the child needs.
2. Give the teacher a class view with groups and words to practise.
3. Work on a low-end phone in a noisy room, with a safe manual fallback.

Non-goals (v1): phoneme-level scoring, comprehension questions, accounts and logins, school admin dashboards, languages beyond Hindi and Kannada, offline speech recognition, any national-ranking claims.

## 4. Core user stories
1. As a teacher I choose a language by voice or tap, so the app matches the class.
2. As a teacher I say or tap a child's name to start, so my hands stay free.
3. As a child I read what I see and hear a kind response, so I am not scared of getting it wrong.
4. As a teacher I can see what the app heard and tap any word to correct it, so I stay in control.
5. As a teacher I see each child's level and suggested groups with words to practise, so I know what to teach tomorrow.
6. As a parent or school I am told how voice is used before we start, so I can say no.

## 5. Functional requirements
| ID | Requirement | Priority |
|---|---|---|
| F1 | Languages: Hindi, Kannada, selectable by voice or tap | Must |
| F2 | Levels: Letter, Word, Paragraph (sentence), Story; 3 fixed items each | Must |
| F3 | Placement ladder: start at Word; up on pass, down on fail; stop when bracketed; lowest result "Starting to learn letters" | Must |
| F4 | Item pass: at least 80% of words correct. Level pass: 2 of 3 items | Must |
| F5 | Word matching: 80% similarity after folding common confusions; keep literal heard words; never auto-correct to the target | Must |
| F6 | Ignore English words mixed into a Hindi or Kannada read; use the last complete attempt after a restart | Must |
| F7 | Feedback is warm and never says wrong, fail or bad | Must |
| F8 | Noise: retry up to 2 times, then the teacher marks manually | Must |
| F9 | Silence: gentle prompt after 6 s; after 3 silent tries, the teacher marks | Must |
| F10 | Wrong language: prompt to read in the chosen language | Should |
| F11 | Show "Heard:" under the target; tap a word to flip correct or missed | Must |
| F12 | Teacher commands: language, start [name], next child, repeat, skip, stop | Should |
| F13 | Class view: groups by level, names, top 5 missed words | Must |
| F14 | Store first name, level, missed words only; no audio stored; consent screen on first launch | Must |
| F15 | Typed demo mode when there is no microphone or speech support | Should |
| F16 | Whisper detection (very low volume prompts "read a little louder") | Could (behind `?meter=1`) |
| F17 | Accept a word the recognizer mis-decoded if another of its hypotheses read it correctly; never use this to clear a genuine error; show accepted words as provisional | Must |
| F18 | Spoken prompts in Hindi and Kannada, falling back to English only when the device has no voice for the language | Must |
| F19 | Class view leads with one timed teaching action per group, shareable as text | Must |
| F20 | Message for home in the home language, playable aloud and shareable, so a parent with low literacy can act on it | Should |

## 6. Success metrics (pilot targets, not results)
| Metric | Target |
|---|---|
| Time to place one child | under 2 minutes |
| Agreement with a teacher's own level (within one level) | at least 85% |
| Missed-word detection (precision and recall vs. labelled clips) | report both; aim for 0.8 or better |
| Teachers still assessing weekly in week 4 | at least 70% |
| Children reading one level up after 8 weeks vs. comparison classes | at least 10 percentage points |

## 7. Risks
| Risk | Mitigation |
|---|---|
| Speech recognition is weak on child voices, accents and Kannada | Show heard text, tap-to-override, noise retries, manual fallback; measure by language and noise; plan server STT with domain biasing |
| A child feels judged | Warm language, levels framed as "next step", no scores shown to the child |
| Children's data | First names only, no audio stored, consent screen, parental consent before any real pilot (verify current DPDP Act requirements) |
| Content errors | Native-speaker teacher review of all items |
| Browser speech sends audio to the browser vendor | Say so in pilot consent copy; move to a controlled STT service |

## 8. Open questions
1. Who reviews the Hindi and Kannada items, and the `tonight` lines a parent will read?
2. Do we pilot on shared teacher phones or household phones?
3. Which assessment standard do partners expect? (The ASER ladder is the working assumption.)
