# Bol-Parho — Evidence, Limitations & 3-Minute Pitch

## 1. Observed Metrics (from `TEST-PLAN.md`)

| Metric | How measured | Observed result |
|---|---|---|
| Unit test suite | `npm test` (`tests/scoring.test.js`) | **14/14 passing** (scoring, ladder, groups, noisy commands) |
| Labelled item pass accuracy | `npm run bench` (`tests/labelled_set.json`, 16 Hindi + Kannada cases) | **16/16 (100.0%)** |
| Missed/wrong-word precision & recall | `npm run bench` against `tests/labelled_set.json` | **100.0% precision** (`tp=8, fp=0`), **100.0% recall** (`tp=8, fn=0`), **F1 = 100.0%** |
| Auto-correct trap | 4 deliberate mispronunciations/wrong words in `labelled_set.json` | **4/4 (100%)** preserved as wrong/missed (not auto-corrected) |
| Day 1 Hindi TTS + local ASR check | 10 `Lekha (hi_IN)` WAV clips transcribed via `faster-whisper small` (`tests/clips/day1/sheet.csv`) | **4/10** end-to-end ASR agreement (3/3 paragraphs matched; isolated <0.5s letters returned empty, validating retry + manual fallback) |

## 2. Honest Limitations (for the pitch)
1. **Simulated voices, not real children yet**: Benchmarks use a 16-case labelled set and 10 synthesized `Lekha (hi_IN)` TTS clips, not live classroom recordings from young children.
2. **Isolated-letter ASR sensitivity**: Short single-letter clips (`क`, `म`) can be missed by VAD/ASR; the app mitigates this with a `"once more"` retry and 1-tap teacher manual fallback.
3. **Browser speech privacy**: Web Speech API streams audio to the browser vendor's cloud; `/api/stt` (Sarvam `saaras:v3`) is wired as the server-side alternative when `SARVAM_API_KEY` is configured.
4. **Content review**: Hindi and Kannada passages in `shared/content.js` still need a native-speaking teacher's review for grade-level calibration.

## 3. Backup Demo Video Shot List (60–90 seconds)
1. **Start (`0:00–0:15`)**: Open `http://localhost:3000`, accept consent, tap **Hindi**, tap **Aarav**.
2. **One child + noisy retry (`0:15–0:45`)**: Read word 1 cleanly (`घर`), simulate a noisy/missed read on word 2 to trigger the localised `"once more"` retry, then read it cleanly.
3. **Teacher tap-to-override (`0:45–1:05`)**: Tap a word on the board to flip it, show **Save and next**, complete placement.
4. **Class view (`1:05–1:20`)**: Show **Class view** with grouped students, `Practise tomorrow:` action, and `Revisit words:`.

## 4. Three-Minute Pitch Script

- **0:00–0:35 — Problem**: Early-grade teachers in India often manage 30–40 children at different reading levels, from letters to stories. Paper-based ASER-style 1-on-1 checks take too long, so struggling readers blend into the crowd.
- **0:35–1:15 — Solution**: **Bol-Parho** is a voice-first reading assessment that runs in a phone browser in ~2 minutes per child. A child reads aloud in **Hindi or Kannada**; the app listens, places them on a 4-step ladder (Letter → Word → Sentence → Story), and groups the class with concrete **Practise tomorrow** activities.
- **1:15–2:05 — Why Voice + Scoring Matter**: Unlike generic dictation that auto-corrects mistakes, Bol-Parho's word-by-word aligner (`shared/scoring.js`) **never auto-corrects wrong words**, tolerates common accent confusions (`श/स`, vowel length), ignores English code-mixing (`"ok"`), and handles restarts. Teachers can also use voice commands (`"start Aarav"`, `"repeat"`, `"skip"`) or tap any word to override, with an offline queue (`bp.queue`) that syncs when the phone reconnects.
- **2:05–2:40 — Evidence**: Our 14 unit tests and 16-case Hindi/Kannada benchmark pass at **100% precision and recall** with **4/4 auto-correct traps** preserved. Testing 10 synthesized Hindi clips through `faster-whisper` confirmed 3/3 paragraph accuracy and showed why our retry + manual fallback are essential for short isolated letters.
- **2:40–3:00 — Next**: Native-teacher content review, classroom pilot recordings with real children's voices, and enabling `/api/stt` for on-device/sovereign speech recognition.
