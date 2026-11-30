// Thin wrappers over the browser Web Speech API. See docs/TRD.md for the fallback plan (server STT proxy).
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const speechSupported = () => Boolean(SR);

// listen() returns { result: Promise<{reason,text,confidence}>, cancel() }
// reason: ok | silence | denied | error | unsupported | action
export function listen({ lang, onInterim, silenceMs = 1500, noSpeechMs = 6000, maxMs = 20000 }) {
  let cancel = () => {};
  const result = new Promise((resolve) => {
    if (!SR) return resolve({ reason: "unsupported", text: "", confidence: null });
    const r = new SR();
    r.lang = lang; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    let finalText = "", interim = "", confs = [], done = false, tSilence, tNo, tMax;
    const finish = (reason) => {
      if (done) return; done = true;
      clearTimeout(tSilence); clearTimeout(tNo); clearTimeout(tMax);
      try { r.stop(); } catch {}
      const text = (finalText + " " + interim).trim();
      const confidence = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : null;
      resolve({ reason: reason === "ok" && !text ? "silence" : reason, text, confidence });
    };
    cancel = () => finish("action");
    r.onresult = (e) => {
      clearTimeout(tNo); clearTimeout(tSilence); interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) { finalText += " " + res[0].transcript; if (res[0].confidence) confs.push(res[0].confidence); }
        else interim += res[0].transcript;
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

export function speak(text, lang = "en-IN") {
  return new Promise((resolve) => {
    if (!text || !("speechSynthesis" in window)) return resolve();
    stopSpeaking();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = 0.9;
    const voices = speechSynthesis.getVoices();
    const v = voices.find((x) => x.lang === lang) || voices.find((x) => x.lang.startsWith(lang.slice(0, 2)));
    if (v) u.voice = v;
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
