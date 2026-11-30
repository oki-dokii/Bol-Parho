# Deploy and phone test

The microphone needs `localhost` or HTTPS. Until there is an HTTPS link, nobody can try this on a phone —
so this is the first thing to do, before any further polish.

## Fastest path: Render (free, ~5 minutes)

The repo already contains `render.yaml`, so Render configures itself.

1. Push whatever is local: `git push origin main`.
2. Go to <https://dashboard.render.com/blueprints> and sign in with GitHub.
3. **New Blueprint Instance** → pick `oki-dokii/Bol-Parho` → **Apply**.
4. Wait for the first build (about two minutes). You get a URL like `https://bol-parho.onrender.com`.
5. Check it: open `https://<your-url>/api/health` — it should return `{"ok":true,"sttProxy":false}`.

Nothing else to set. `SARVAM_API_KEY` is optional and only enables `POST /api/stt`.

### The one thing that can ruin the demo
Render's free plan **suspends the service after about 15 minutes of no traffic**, and the next request takes
roughly 50 seconds to wake it. Before you present:

- Open the URL **two minutes before** you go on, and keep the tab open.
- Have a teammate load it from their phone at the same time.
- Keep the backup video ready (`docs/DEMO-SCRIPT.md`).

If you want to remove that risk entirely, Fly.io's `auto_stop_machines = "suspend"` wakes in a few hundred
milliseconds — `fly launch --no-deploy && fly deploy` with the included `fly.toml`.

## Alternatives

| Host | Command | Notes |
|---|---|---|
| Fly.io | `fly launch --no-deploy` then `fly deploy` | Mumbai region, fast wake, uses `Dockerfile` |
| Railway | New project → deploy from GitHub | Detects `Dockerfile`; set no variables |
| Cloud Run | `gcloud run deploy --source .` | Scales to zero, needs a GCP project |

**Not Vercel or Netlify.** This is a long-lived Express server; their serverless model would need the API
rewritten as functions, and the JSON store would not persist. Not worth it before the deadline.

## Local test on a phone, without deploying

```bash
npm start
npx localtunnel --port 3000      # prints an https:// URL
```
Open the printed HTTPS URL on Chrome for Android. Tunnels are fine for testing and too flaky for a live demo.

## Phone test checklist

Work through this on the cheapest Android phone you can find, and write the result next to each line.
This is the evidence that the thing actually runs, and it is what `docs/EVIDENCE-AND-PITCH.md` is missing.

**Setup**
- [ ] The page loads over 4G in under 3 seconds
- [ ] Fonts render: Devanagari and Kannada both show real glyphs, not boxes
- [ ] Consent dialog appears once, and "I understand" closes it for good
- [ ] Layout holds at 360 px wide with no sideways scrolling

**Permissions and voice**
- [ ] Chrome asks for the microphone, and "Allow" works
- [ ] Denying the microphone shows the toast and switches to typed demo (does not dead-end)
- [ ] Prompts are audible. Note whether the phone has a Hindi/Kannada voice: if the toast says prompts will
      be in English, that is the fallback working, and it is worth recording which phones lack the voice
- [ ] Tapping "Hindi" starts the spoken greeting without a tap-to-play block

**The read loop — the number that matters**
- [ ] Read all 3 Hindi words correctly. How many were marked "not yet"? ___ / 3
- [ ] Read all 3 Hindi sentences correctly. How many words were wrongly flagged? ___
- [ ] Repeat both for Kannada. ___ / 3 and ___
- [ ] Count how often a dotted (second-guess) word appears, and whether it was right to accept it
- [ ] Deliberately skip one word. Is it flagged? (It must be.)
- [ ] Deliberately read a different word. Does "Heard:" keep your mistake rather than the target?

> Record the false-"not yet" rate on correct reads. That single number is the honest headline for the pitch,
> and it is the one judges will ask for. Put it in `docs/EVIDENCE-AND-PITCH.md` §1.

**Room conditions**
- [ ] Quiet room, normal voice
- [ ] Fan or traffic noise: does the "a little noisy" retry fire, and does manual marking appear after 2 retries?
- [ ] Very quiet, whispered read: does it prompt, and does it reach manual marking after 3 tries?
- [ ] Another person talking nearby

**Teacher controls**
- [ ] "start Aarav" by voice from the class screen
- [ ] "Teacher: say a command" mid-read, then "skip" and "repeat"
- [ ] Tap a word on the board to flip it; "Save and next" appears and works
- [ ] Stop ends the child and opens the plan

**The end of the flow**
- [ ] Result card reads naturally; the home message is in the right language
- [ ] "Play aloud" speaks the home message; "Send on WhatsApp" opens WhatsApp with the text filled in
- [ ] "Tomorrow's teaching plan" groups the children, and "Share plan" produces sensible text
- [ ] Turn on airplane mode mid-assessment: the result still saves, and "Saved offline" appears
- [ ] Turn the network back on: the "Synced N offline results" toast appears
