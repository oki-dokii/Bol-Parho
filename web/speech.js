// Thin wrappers over the browser Web Speech API. See docs/TRD.md for the fallback plan (server STT proxy).
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const speechSupported = () => Boolean(SR);

// listen() returns { result: Promise<{reason,text,confidence,alternatives}>, cancel() }
// `alternatives` are whole-utterance N-best hypotheses rebuilt from the engine's per-segment alternatives.
// reason: ok | silence | denied | error | unsupported | action
export function listen({ lang, onInterim, silenceMs = 1500, noSpeechMs = 6000, maxMs = 20000, maxAlternatives = 1 }) {
  let cancel = () => {};
  const result = new Promise((resolve) => {
    if (!SR) return resolve({ reason: "unsupported", text: "", confidence: null, alternatives: [] });
    const r = new SR();
    r.lang = lang; r.continuous = true; r.interimResults = true;
    r.maxAlternatives = Math.max(1, maxAlternatives);
    // segments[] holds the N-best list for each final segment, so we can rebuild whole-utterance hypotheses.
    let finalText = "", interim = "", confs = [], segments = [], done = false, tSilence, tNo, tMax;
    const finish = (reason) => {
      if (done) return; done = true;
      clearTimeout(tSilence); clearTimeout(tNo); clearTimeout(tMax);
      try { r.stop(); } catch {}
      const text = (finalText + " " + interim).trim();
      const confidence = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : null;
      resolve({ reason: reason === "ok" && !text ? "silence" : reason, text, confidence, alternatives: hypotheses() });
    };
    cancel = () => finish("action");
    // Rebuild whole-utterance hypotheses: rank 0 of every segment, then rank 1 of every segment, and so on.
    // Cheap, order-preserving, and enough for the rescue-only rule in shared/scoring.js.
    const hypotheses = () => {
      if (!segments.length) return [];
      const depth = Math.min(r.maxAlternatives, Math.max(...segments.map((s) => s.length)));
      const out = [];
      for (let rank = 0; rank < depth; rank++) {
        const text = segments.map((s) => s[Math.min(rank, s.length - 1)]).join(" ").trim();
        if (text && !out.includes(text)) out.push(text);
      }
      return out;
    };
    r.onresult = (e) => {
      clearTimeout(tNo); clearTimeout(tSilence); interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          finalText += " " + res[0].transcript;
          if (res[0].confidence) confs.push(res[0].confidence);
          const ranks = [];
          for (let k = 0; k < res.length; k++) if (res[k]?.transcript) ranks.push(res[k].transcript.trim());
          segments.push(ranks.length ? ranks : [res[0].transcript.trim()]);
        } else interim += res[0].transcript;
      }
      onInterim?.((finalText + " " + interim).trim());
      tSilence = setTimeout(() => finish("ok"), silenceMs);
    };
    r.onerror = (e) => finish(e.error === "no-speech" ? "silence" : e.error === "not-allowed" || e.error === "service-not-allowed" ? "denied" : "error");
    r.onend = () => finish("ok");
    tNo = setTimeout(() => finish("silence"), noSpeechMs);
    tMax = setTimeout(() => finish("ok"), maxMs);
    try { r.start(); } catch { finish("error"); }
  });
  return { result, cancel: () => cancel() };
}

// Optional loudness meter to tell "whispering" from "silence". Off by default (?meter=1) because some
// Android browsers do not allow two microphone users at once.
export async function startLevelMeter() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx = new AudioContext(), an = ctx.createAnalyser(), buf = new Float32Array(1024);
    an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an);
    let max = 0;
    const id = setInterval(() => { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; max = Math.max(max, Math.sqrt(s / buf.length)); }, 100);
    return { stop() { clearInterval(id); stream.getTracks().forEach((t) => t.stop()); ctx.close(); return max; } };
  } catch { return { stop: () => null }; }
}

let activeSpeakResolve = null;

if ("speechSynthesis" in window) {
  speechSynthesis.getVoices();
  speechSynthesis.addEventListener?.("voiceschanged", () => speechSynthesis.getVoices());
}

// Rank the device's voices for a language: exact locale first, then a known-good cloud voice, then the family.
// Android phones often expose "Google हिन्दी"; cheap phones may expose no Indian-language voice at all.
function pickVoice(lang) {
  if (!("speechSynthesis" in window)) return null;
  const voices = speechSynthesis.getVoices();
  if (!voices.length) return null;
  const fam = lang.slice(0, 2).toLowerCase();
  const score = (v) => {
    const l = (v.lang || "").replace("_", "-").toLowerCase();
    if (!l.startsWith(fam)) return -1;
    let n = 1;
    if (l === lang.toLowerCase()) n += 4;
    if (/google|microsoft|natural|neural|enhanced|premium/i.test(v.name || "")) n += 2;
    if (!v.localService) n += 1; // cloud voices are usually the better-sounding ones
    return n;
  };
  return voices.map((v) => [score(v), v]).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0])[0]?.[1] ?? null;
}

// Does this device have any voice for the language? Used to decide whether to speak prompts in
// Hindi/Kannada or fall back to English (see web/app.js spokenPack).
export const hasVoiceFor = (lang) => Boolean(lang && pickVoice(lang));

export function speak(text, lang = "en-IN") {
  return new Promise((resolve) => {
    if (!text || !("speechSynthesis" in window)) return resolve();
    stopSpeaking();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = 0.9;
    const v = pickVoice(lang);
    if (v) { u.voice = v; u.lang = v.lang; }
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      clearTimeout(t);
      if (activeSpeakResolve === finish) activeSpeakResolve = null;
      resolve();
    };
    activeSpeakResolve = finish;
    const t = setTimeout(finish, 2500 + text.length * 90);
    u.onend = u.onerror = finish;
    speechSynthesis.speak(u);
  });
}
export const stopSpeaking = () => {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  activeSpeakResolve?.();
};
