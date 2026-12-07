// Browser speech: text-to-speech for Listening/examiner, speech-to-text +
// recording + pause detection for Speaking. No server, no cost.

// ---------- Text to speech ----------
let voicesCache = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return [];
  voicesCache = speechSynthesis.getVoices();
  return voicesCache;
}
if ('speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

export const ttsSupported = () => 'speechSynthesis' in window;

export function englishVoices() {
  return (voicesCache.length ? voicesCache : loadVoices()).filter((v) => /^en[-_]/i.test(v.lang) || v.lang === 'en');
}

const FEMALE_HINT = /female|woman|samantha|karen|moira|tessa|serena|kate|susan|zira|hazel|libby|sonia|natasha|aria|jenny|fiona|victoria|allison|ava|emma|olivia|amy|google uk english female|google us english/i;
const MALE_HINT = /male|daniel|oliver|arthur|george|ryan|guy|david|mark|james|thomas|alex|fred|lee|rishi|google uk english male/i;

/** Pick a voice for a speaker: { gender: 'f'|'m', accent: 'en-GB'|'en-AU'|'en-US'... } */
export function pickVoice({ gender = 'f', accent = 'en-GB' } = {}, avoid = []) {
  const all = englishVoices();
  if (!all.length) return null;
  const byAccent = all.filter((v) => v.lang.replace('_', '-').toLowerCase() === accent.toLowerCase());
  const pool = (byAccent.length ? byAccent : all).filter((v) => !avoid.includes(v.name));
  const hint = gender === 'm' ? MALE_HINT : FEMALE_HINT;
  const other = gender === 'm' ? FEMALE_HINT : MALE_HINT;
  return pool.find((v) => hint.test(v.name) && !(gender === 'm' && /female/i.test(v.name)))
    || pool.find((v) => !other.test(v.name))
    || pool[0] || all[0];
}

/**
 * Speak a script: lines = [{ s: 'A', t: 'text' }], speakers = { A: { gender, accent } }.
 * Returns a controller { play, pause, resume, stop, onLine, onEnd }.
 */
export function createNarrator(lines, speakers = {}, { rate = 0.95 } = {}) {
  const chunks = [];
  lines.forEach((ln, li) => {
    // Chrome cuts very long utterances: speak sentence by sentence.
    const parts = String(ln.t).match(/[^.!?]+[.!?]+["')]*|[^.!?]+$/g) || [ln.t];
    parts.forEach((p) => chunks.push({ text: p.trim(), s: ln.s, li }));
  });
  const used = [];
  const voiceFor = {};
  Object.entries(speakers).forEach(([k, sp]) => {
    const v = pickVoice(sp, used);
    voiceFor[k] = v;
    if (v) used.push(v.name);
  });

  const ctl = {
    index: 0, playing: false, paused: false, onLine: null, onEnd: null, onProgress: null, rate,
    play() {
      if (!ttsSupported()) return;
      speechSynthesis.cancel();
      ctl.playing = true; ctl.paused = false;
      speakNext();
    },
    pause() { if (ctl.playing) { speechSynthesis.cancel(); ctl.paused = true; ctl.playing = false; } },
    resume() { if (ctl.paused) { ctl.paused = false; ctl.playing = true; speakNext(); } },
    stop() { ctl.playing = false; ctl.paused = false; ctl.index = 0; speechSynthesis.cancel(); },
    restart() { ctl.stop(); ctl.play(); },
    total: chunks.length
  };

  function speakNext() {
    if (!ctl.playing) return;
    if (ctl.index >= chunks.length) { ctl.playing = false; ctl.index = 0; ctl.onEnd && ctl.onEnd(); return; }
    const c = chunks[ctl.index];
    const u = new SpeechSynthesisUtterance(c.text);
    const sp = speakers[c.s] || {};
    const v = voiceFor[c.s];
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = sp.accent || 'en-GB';
    u.rate = ctl.rate * (sp.rate || 1);
    u.pitch = sp.pitch || (sp.gender === 'm' ? 0.9 : 1.05);
    u.onend = () => {
      if (!ctl.playing) return;
      ctl.index += 1;
      ctl.onProgress && ctl.onProgress(ctl.index / chunks.length);
      const nextLi = chunks[ctl.index] && chunks[ctl.index].li;
      setTimeout(speakNext, nextLi !== c.li ? 380 : 90);
    };
    u.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      ctl.index += 1; setTimeout(speakNext, 50);
    };
    ctl.onLine && ctl.onLine(c.li);
    speechSynthesis.speak(u);
  }
  return ctl;
}

export function sayOnce(text, { accent = 'en-GB', gender = 'f', rate = 0.95 } = {}) {
  if (!ttsSupported()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = pickVoice({ gender, accent });
  if (v) { u.voice = v; u.lang = v.lang; }
  u.rate = rate;
  speechSynthesis.speak(u);
}

export function stopSpeaking() { if (ttsSupported()) speechSynthesis.cancel(); }

// ---------- Speech to text + recording ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const sttSupported = () => !!SR;
export const recordSupported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);

export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/**
 * Start a speaking capture. Call it straight from a tap: speech recognition is
 * started before anything else, because Safari only allows it inside the gesture.
 * opts: { lang, onText(finalText, interimText), onLevel(0..1), onError(code) }
 * Returns a promise of a session with stop() -> Promise<{ transcript, seconds, pauses, confidence, audioUrl }>.
 */
export async function startCapture({ lang = 'en-GB', onText, onLevel, onError } = {}) {
  const t0 = Date.now();
  let finalText = '';
  let interim = '';
  const confidences = [];
  let recognition = null;
  let stopped = false;
  let restarts = 0;
  // Pause detection from recognition timing (used when no audio analyser is available).
  let lastResultAt = null; let srPauses = 0;

  // 1) Live transcription first, synchronously inside the user's tap.
  if (SR) {
    recognition = new SR();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onresult = (e) => {
      const now = Date.now();
      if (lastResultAt && now - lastResultAt > 2500) srPauses += 1;
      lastResultAt = now;
      interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) {
          finalText += (finalText ? ' ' : '') + r[0].transcript.trim();
          if (typeof r[0].confidence === 'number') confidences.push(r[0].confidence);
        } else interim += r[0].transcript;
      }
      onText && onText(finalText, interim);
    };
    recognition.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      const map = { 'not-allowed': 'mic-denied', 'service-not-allowed': 'stt-denied', 'audio-capture': 'mic-error', network: 'stt-network', 'language-not-supported': 'stt-lang' };
      onError && onError(map[e.error] || `stt-${e.error}`);
    };
    recognition.onend = () => {
      // Recognition stops after silence: restart while the learner is still recording.
      if (!stopped && restarts < 30) { restarts += 1; try { recognition.start(); } catch (err) { /* already running */ } }
    };
    try { recognition.start(); } catch (e) { onError && onError('stt-start'); }
  }

  // 2) Recording + silence detection. Skipped on iPhone/iPad when transcription runs,
  //    because iOS gives the microphone to only one of them.
  let stream = null; let recorder = null; const chunks = []; let audioCtx = null; let raf = null;
  let pauses = 0; let silentSince = null; let spoke = false; let countedThisSilence = false; let analysed = false;
  if (recordSupported() && !(SR && isIOS())) {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      try {
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        recorder.start();
      } catch (e) { recorder = null; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        audioCtx = new AC();
        analysed = true;
        const src = audioCtx.createMediaStreamSource(stream);
        const an = audioCtx.createAnalyser();
        an.fftSize = 1024;
        src.connect(an);
        const buf = new Uint8Array(an.fftSize);
        const loop = () => {
          an.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
          const rms = Math.sqrt(sum / buf.length);
          onLevel && onLevel(Math.min(1, rms * 6));
          const now = Date.now();
          if (rms > 0.035) { spoke = true; silentSince = null; countedThisSilence = false; }
          else if (spoke) {
            if (!silentSince) silentSince = now;
            else if (!countedThisSilence && now - silentSince > 2000) { pauses += 1; countedThisSilence = true; }
          }
          raf = requestAnimationFrame(loop);
        };
        loop();
      }
    } catch (e) {
      if (!SR) onError && onError(e && e.name === 'NotAllowedError' ? 'mic-denied' : 'mic-error');
      stream = null;
    }
  }

  return {
    stop() {
      stopped = true;
      return new Promise((resolve) => {
        const finish = () => {
          if (raf) cancelAnimationFrame(raf);
          if (audioCtx) audioCtx.close().catch(() => {});
          if (stream) stream.getTracks().forEach((t) => t.stop());
          const audioUrl = chunks.length ? URL.createObjectURL(new Blob(chunks, { type: (recorder && recorder.mimeType) || 'audio/webm' })) : null;
          const transcript = (finalText + (interim ? ' ' + interim : '')).trim();
          const conf = confidences.length ? confidences.reduce((a, b) => a + b, 0) / confidences.length : null;
          resolve({ transcript, seconds: (Date.now() - t0) / 1000, pauses: analysed ? pauses : srPauses, confidence: conf, audioUrl });
        };
        if (recognition) { try { recognition.stop(); } catch (e) { /* noop */ } }
        // Give the recogniser a moment to deliver its last final result.
        setTimeout(() => {
          if (recorder && recorder.state !== 'inactive') { recorder.onstop = finish; recorder.stop(); }
          else finish();
        }, 600);
      });
    }
  };
}
