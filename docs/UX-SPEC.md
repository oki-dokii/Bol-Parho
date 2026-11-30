# UX Specification: Bol-Parho

## 1. Principles
1. The child never needs to read instructions, type or find a button. The app speaks; the board shows the item.
2. The teacher stays in control: always show what was heard, and let any word be corrected with one tap.
3. Warm words only. Never say wrong, fail or bad. Levels are framed as the "next step".
4. Big, quiet, chalkboard-like. One memorable thing: the reading board.

## 2. Visual design tokens
| Token | Value | Use |
|---|---|---|
| Board | `#16323A` | Reading board, header, primary buttons |
| Chalk | `#F4F7F5` | Text on board, cards |
| Paper | `#E8EFEC` | Page background |
| Ink | `#10222A` | Text, borders |
| Marigold | `#F4B63B` | Mic button, level badge, "not yet" words |
| Good | `#2F9E6B` | Correct words |
| Type: UI | Atkinson Hyperlegible 400/700 | Interface text |
| Type: scripts | Noto Sans Devanagari, Noto Sans Kannada 500/700 | Reading items |
| Reading sizes | letter 120 px, word 44 px, sentence and story 30 px | Large on a phone |
| Radius | 14 px controls, 20 px board | |

Colour is never the only cue: correct words are also highlighted with a filled background; "not yet" words carry a marigold underline and fill.

## 3. Screens
1. **Start**: heading "Which language today?"; two large language buttons (हिंदी, ಕನ್ನಡ); microphone button; consent line; "Use typed demo" link. Consent dialog on first launch.
2. **Class**: "Who reads next?"; 2-column grid of children (names, level chip when done); microphone button for commands.
3. **Assessment**: header row (child, level chip, "Item 1 of 3"); the board with the item; "Hearing:" line while listening; feedback line; large mic with pulsing ring while listening; controls (Read again, Skip item, Teacher: say a command, Stop); typed-demo form and manual "Mark correct / Mark not yet" appear only when needed; "Save and next" appears after a teacher override.
4. **Result**: "[Name] reads words" with a level badge, one next-step sentence, practise words, buttons "Next child" and "Class view".
5. **Class view**: "Group A: Letters / Group B: Words ..." each with names and "Practise:" words; "Back to children"; "Clear results".

## 4. Voice script (what the app says)
| Moment | Says |
|---|---|
| Start | "Namaste! Which language today? Say Hindi or Kannada." |
| After language | "Hindi it is. Who reads next?" |
| Before child | "Aarav, are you ready? Say yes." |
| Prompt by level | "Say this letter for me." / "Read this word for me." / "Read this sentence for me." / "Read this little story for me." |
| All correct | "Wah, very good!" |
| Some missed (letter, word) | "Very good! Let's try this word once more." |
| Some missed (sentence, story) | "Thank you! You read well." |
| Noise | "It is a little noisy. Let us try again." |
| Silence | "Take your time. Try the first word." |
| Very quiet (meter on) | "Please read a little louder." |
| Wrong language | "Please read in Kannada, shall we try?" |
| Result | "Aarav reads words. Next: short sentences." |
Localised Hindi and Kannada prompts are the first post-hackathon task.

## 5. Teacher commands
| Say | Does |
|---|---|
| "Hindi" / "Kannada" (also हिंदी, कन्नड़, ಕನ್ನಡ) | Choose language |
| "Start Aarav" (also आरव शुरू) | Start that child |
| "Next child" / "agla" | Start the next unassessed child |
| "Repeat" / "dobara" | Replay the prompt and listen again (during a read, via the Teacher button) |
| "Skip" | Skip item (counts as not yet) |
| "Stop" | End and open the class view |
Commands during a read use the "Teacher: say a command" button, so a command is never mistaken for the child's reading (see ADR-005).

## 6. States and errors
| State | Behaviour |
|---|---|
| Microphone blocked | Toast "Allow the microphone, or tap instead", switch to typed demo |
| Noisy audio | Prompt, retry up to 2 times, then manual marking |
| Silence | Gentle prompt up to 3 times, then manual marking |
| Wrong language | Spoken prompt to read in the chosen language |
| Word misheard | Teacher taps the word to flip it; "Save and next" confirms |
| No speech support | Typed demo mode with a clear label |

## 7. Accessibility
Tap targets at least 48 px; focus ring on all controls; `aria-live` on status, feedback and toast; respects reduced motion; text meets contrast on the board and paper; sentence case and plain verbs.
