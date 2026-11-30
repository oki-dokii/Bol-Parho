import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { store } from "./store.js";
import { buildGroups } from "../shared/scoring.js";
import { LEVELS } from "../shared/content.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const app = express();
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true, sttProxy: Boolean(process.env.SARVAM_API_KEY) }));
app.get("/api/children", (_req, res) => res.json(store.children()));

// Save one child's assessment result. Names + levels + missed words only. No audio.
app.post("/api/results", (req, res) => {
  const { childId, childName, lang, placement, missed = [], durationSec } = req.body ?? {};
  const validPlacement = placement === "beginner" || LEVELS.includes(placement);
  if (!childId || !["hi", "kn"].includes(lang) || !validPlacement || !Array.isArray(missed))
    return res.status(400).json({ error: "Need childId, lang (hi|kn), placement, and missed[]" });
  const saved = store.addResult({
    childId, childName, lang, placement,
    missed: missed.slice(0, 50).map(String),
    durationSec: Number(durationSec) || null,
    at: new Date().toISOString(),
  });
  res.status(201).json(saved);
});

app.get("/api/class/summary", (_req, res) => {
  const results = store.results();
  res.json({ total: store.children().length, assessed: results.length, groups: buildGroups(results), results });
});

app.delete("/api/results", (_req, res) => { store.reset(); res.status(204).end(); });

// Optional cloud speech-to-text fallback for browsers without SpeechRecognition.
// Disabled unless SARVAM_API_KEY is set. Verify the request fields against docs.sarvam.ai before relying on it.
app.post("/api/stt", express.raw({ type: "audio/*", limit: "2mb" }), async (req, res) => {
  const key = process.env.SARVAM_API_KEY;
  if (!key) return res.status(501).json({ error: "STT proxy not configured. Set SARVAM_API_KEY." });
  try {
    const form = new FormData();
    form.append("file", new Blob([req.body], { type: req.headers["content-type"] }), "clip.webm");
    form.append("model", process.env.SARVAM_STT_MODEL || "saaras:v3");
    form.append("language_code", req.query.lang === "kn" ? "kn-IN" : "hi-IN");
    const r = await fetch("https://api.sarvam.ai/speech-to-text", { method: "POST", headers: { "api-subscription-key": key }, body: form });
    res.status(r.status).json(await r.json());
  } catch (e) { res.status(502).json({ error: "STT upstream failed" }); }
});

app.use("/shared", express.static(path.join(ROOT, "shared")));
app.use(express.static(path.join(ROOT, "web")));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Bol-Parho running at http://localhost:${port}`));
