// Scoring helpers. Listening/Reading use the widely published raw-score → band
// conversion (out of 40). Writing/Speaking free estimates are indicators built
// from measurable features; they are capped at 7.0 because grammar accuracy and
// pronunciation cannot be judged reliably without a human or an AI model.

const LISTENING = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [11, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 2]];
const READING_AC = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 2]];

export function rawToBand(raw, total, kind = 'listening') {
  if (!total) return null;
  const scaled = Math.round((raw / total) * 40);
  const table = kind === 'reading' ? READING_AC : LISTENING;
  for (const [min, band] of table) if (scaled >= min) return band;
  return 2;
}

export function scaledRaw(raw, total) { return Math.round((raw / total) * 40); }

// ---------- Answer checking ----------
export function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9£$%.' -]/g, ' ')
    .replace(/\b(the|a|an)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/(\d),(\d)/g, '$1$2')
    .trim()
    .replace(/\.$/, '');
}

export function isCorrect(q, given) {
  if (given === undefined || given === null || given === '') return false;
  if (q.type === 'gap' || q.type === 'short') {
    const answers = Array.isArray(q.answer) ? q.answer : [q.answer];
    const g = normalize(given);
    return answers.some((a) => normalize(a) === g);
  }
  return String(given).trim().toUpperCase() === String(q.answer).trim().toUpperCase();
}

export function displayAnswer(q) {
  if (Array.isArray(q.answer)) return q.answer[0];
  return q.answer;
}

// ---------- Text features ----------
const LINKERS = [
  'however', 'moreover', 'furthermore', 'in addition', 'additionally', 'therefore', 'consequently', 'as a result',
  'nevertheless', 'nonetheless', 'on the other hand', 'in contrast', 'by contrast', 'whereas', 'while', 'although',
  'even though', 'despite', 'in spite of', 'for example', 'for instance', 'such as', 'in particular', 'firstly',
  'secondly', 'finally', 'in conclusion', 'to conclude', 'to sum up', 'overall', 'in general', 'similarly',
  'likewise', 'meanwhile', 'subsequently', 'thus', 'hence', 'as well as', 'not only', 'because', 'since', 'so that',
  'in other words', 'that is to say', 'to illustrate', 'on balance', 'admittedly', 'undoubtedly', 'in fact',
  'as can be seen', 'it is clear that', 'by comparison', 'compared to', 'followed by', 'in terms of'
];
const COMPLEX = /\b(which|who|whom|whose|although|whereas|unless|if|even though|despite|provided that|so that|not only|having been|had it|were it|whether|in order to|as long as|by the time|once)\b/g;
const PASSIVE = /\b(is|are|was|were|be|been|being)\s+(\w+ly\s+)?(\w+ed|built|made|done|seen|given|taken|known|shown|grown|written|spent|paid|sold|held|kept|found|left|brought|thought|told|chosen|driven|eaten|fallen|forgotten|hidden|ridden|spoken|stolen|worn|won)\b/g;
const FILLERS = /\b(um+|uh+|erm+|er|hmm+|like|you know|i mean|kind of|sort of|basically|actually)\b/g;

export function words(text) {
  return (String(text).toLowerCase().match(/[a-z][a-z'-]*/g) || []);
}

export function countWords(text) {
  return (String(text).trim().match(/\S+/g) || []).length;
}

function sentences(text) {
  return String(text).split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 1);
}

function mattr(ws, win = 50) {
  // Moving-average type-token ratio: robust to text length.
  const w = ws.filter((x) => x.length > 2);
  if (w.length < 10) return w.length ? new Set(w).size / w.length : 0;
  if (w.length <= win) return new Set(w).size / w.length;
  let sum = 0; let n = 0;
  for (let i = 0; i + win <= w.length; i += 5) { sum += new Set(w.slice(i, i + win)).size / win; n++; }
  return sum / n;
}

function linkersUsed(lower) {
  return LINKERS.filter((l) => new RegExp(`\\b${l}\\b`).test(lower));
}

function stdev(arr) {
  if (arr.length < 2) return 0;
  const m = arr.reduce((a, b) => a + b, 0) / arr.length;
  return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length);
}

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const half = (x) => Math.round(x * 2) / 2;

/**
 * Analyse a writing response. task: 1 or 2. academicWords: Set of advanced words.
 * Returns { metrics, criteria:{ta,cc,lr,gra}, band, tips:[{es,en}] }.
 */
export function analyseWriting(text, task, academicWords = new Set(), minOverride = null) {
  const lower = String(text).toLowerCase();
  const ws = words(text);
  const total = countWords(text);
  const sents = sentences(text);
  const paras = String(text).split(/\n\s*\n|\n/).map((p) => p.trim()).filter((p) => p.split(/\s+/).length > 8);
  const sentLens = sents.map((s) => countWords(s));
  const avgLen = sentLens.length ? sentLens.reduce((a, b) => a + b, 0) / sentLens.length : 0;
  const diversity = mattr(ws);
  const links = linkersUsed(lower);
  const complex = (lower.match(COMPLEX) || []).length;
  const passive = (lower.match(PASSIVE) || []).length;
  const acad = [...new Set(ws.filter((w) => academicWords.has(w)))];
  const numbers = (String(text).match(/\d+(\.\d+)?%?/g) || []).length;
  const min = minOverride || (task === 1 ? 150 : 250);
  const hasOverview = /\b(overall|in general|it is clear|generally|the most striking|it can be seen)\b/.test(lower);
  const hasPosition = /\b(i (strongly )?(believe|think|agree|disagree|would argue)|in my (view|opinion)|this essay (will )?(argue|argues|discuss)|i am convinced)\b/.test(lower);
  const hasConclusion = /\b(in conclusion|to conclude|to sum up|in summary|on balance)\b/.test(lower);
  const counts = {};
  ws.filter((w) => w.length > 4).forEach((w) => { counts[w] = (counts[w] || 0) + 1; });
  const repeated = Object.entries(counts).filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) => w);

  let ta = 5;
  if (total >= min) ta += 1; else if (total < min * 0.8) ta -= 1;
  if (task === 1) { if (hasOverview) ta += 0.5; if (numbers >= 6) ta += 0.5; if (paras.length >= 3) ta += 0.5; }
  else { if (hasPosition) ta += 0.5; if (hasConclusion) ta += 0.5; if (paras.length >= 4) ta += 0.5; }

  let cc = 5;
  if (links.length >= 5) cc += 0.5;
  if (links.length >= 8) cc += 0.5;
  if (paras.length >= (task === 1 ? 3 : 4)) cc += 0.5;
  if (avgLen >= 12 && avgLen <= 26) cc += 0.5;
  if (paras.length <= 1 && total > 120) cc -= 1;

  let lr = 5;
  if (diversity >= 0.72) lr += 0.5;
  if (diversity >= 0.78) lr += 0.5;
  if (acad.length >= 4) lr += 0.5;
  if (acad.length >= 8) lr += 0.5;
  if (repeated.length >= 2) lr -= 0.5;

  let gra = 5;
  if (complex >= 3) gra += 0.5;
  if (complex >= 6) gra += 0.5;
  if (passive >= 1) gra += 0.5;
  if (stdev(sentLens) >= 5) gra += 0.5;
  if (avgLen > 34) gra -= 0.5;

  const criteria = {
    ta: half(clamp(ta, 3.5, 7)), cc: half(clamp(cc, 3.5, 7)),
    lr: half(clamp(lr, 3.5, 7)), gra: half(clamp(gra, 3.5, 7))
  };
  const band = half((criteria.ta + criteria.cc + criteria.lr + criteria.gra) / 4);

  const tips = [];
  if (total < min) tips.push({ es: `Escribe al menos ${min} palabras: tienes ${total}. Por debajo del mínimo pierdes puntos en Task ${task === 1 ? 'Achievement' : 'Response'}.`, en: `Write at least ${min} words: you have ${total}. Going under the minimum costs Task ${task === 1 ? 'Achievement' : 'Response'} points.` });
  if (task === 1 && !hasOverview) tips.push({ es: 'Agrega un resumen general ("Overall, ...") con las tendencias principales. Sin overview es difícil pasar de 5.', en: 'Add an overview ("Overall, ...") with the main trends. Without one it is hard to score above 5.' });
  if (task === 1 && numbers < 6) tips.push({ es: 'Respalda las comparaciones con datos concretos del gráfico (cifras, porcentajes, años).', en: 'Support comparisons with specific data from the chart (figures, percentages, years).' });
  if (task === 2 && !hasPosition) tips.push({ es: 'Deja clara tu postura desde la introducción y mantenla hasta el final.', en: 'State your position clearly in the introduction and keep it to the end.' });
  if (task === 2 && !hasConclusion) tips.push({ es: 'Cierra con una conclusión que resuma tu postura ("In conclusion, ...").', en: 'Finish with a conclusion that sums up your position ("In conclusion, ...").' });
  if (paras.length < (task === 1 ? 3 : 4)) tips.push({ es: `Organiza el texto en ${task === 1 ? '3–4' : '4–5'} párrafos separados por una línea en blanco.`, en: `Organise the text into ${task === 1 ? '3–4' : '4–5'} paragraphs separated by a blank line.` });
  if (links.length < 5) tips.push({ es: 'Usa más conectores variados (however, consequently, in contrast, for instance).', en: 'Use a wider range of linking words (however, consequently, in contrast, for instance).' });
  if (repeated.length) tips.push({ es: `Repites mucho: ${repeated.join(', ')}. Busca sinónimos.`, en: `You repeat these a lot: ${repeated.join(', ')}. Use synonyms.` });
  if (complex < 4) tips.push({ es: 'Combina oraciones con estructuras complejas: relativas (which, who), concesivas (although, whereas) y condicionales.', en: 'Combine sentences with complex structures: relative clauses (which, who), concession (although, whereas) and conditionals.' });
  if (acad.length < 4) tips.push({ es: 'Incluye vocabulario académico preciso. Repasa la sección de vocabulario.', en: 'Include precise academic vocabulary. Review the vocabulary section.' });

  return {
    metrics: { total, min, paras: paras.length, sentences: sents.length, avgLen: Math.round(avgLen), diversity: Math.round(diversity * 100), links, complex, passive, acad, numbers, repeated },
    criteria, band, tips, insufficient: false
  };
}

/**
 * Analyse spoken answers. answers: [{ transcript, seconds, pauses, confidence }], part: 1|2|3|'mix'.
 */
export function analyseSpeaking(answers, academicWords = new Set()) {
  const text = answers.map((a) => a.transcript).join(' ');
  const lower = text.toLowerCase();
  const ws = words(text);
  const seconds = answers.reduce((n, a) => n + (a.seconds || 0), 0) || 1;
  const wpm = Math.round(ws.length / (seconds / 60));
  const longPauses = answers.reduce((n, a) => n + (a.pauses || 0), 0);
  const pausesPerMin = longPauses / (seconds / 60);
  const fillers = (lower.match(FILLERS) || []).length;
  const fillersPerMin = fillers / (seconds / 60);
  const diversity = mattr(ws);
  const links = linkersUsed(lower);
  const complex = (lower.match(COMPLEX) || []).length;
  const acad = [...new Set(ws.filter((w) => academicWords.has(w)))];
  const confs = answers.map((a) => a.confidence).filter((c) => typeof c === 'number' && c > 0);
  const conf = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : null;
  const avgWords = ws.length / Math.max(1, answers.length);

  let fc = 5;
  if (wpm >= 95) fc += 0.5;
  if (wpm >= 115 && wpm <= 175) fc += 0.5;
  if (pausesPerMin < 2) fc += 0.5;
  if (pausesPerMin < 1) fc += 0.5;
  if (fillersPerMin > 6) fc -= 0.5;
  if (links.length >= 4) fc += 0.5;
  if (avgWords < 20) fc -= 1;

  let lr = 5;
  if (diversity >= 0.68) lr += 0.5;
  if (diversity >= 0.75) lr += 0.5;
  if (acad.length >= 3) lr += 0.5;
  if (acad.length >= 6) lr += 0.5;

  let gra = 5;
  if (complex >= 2) gra += 0.5;
  if (complex >= 5) gra += 0.5;
  if (avgWords >= 35) gra += 0.5;

  let pr = 5.5;
  if (conf !== null) { if (conf >= 0.8) pr += 0.5; if (conf >= 0.9) pr += 0.5; if (conf < 0.6) pr -= 1; }

  const insufficient = ws.length < 15;
  const criteria = insufficient ? { fc: null, lr: null, gra: null, pr: null } : {
    fc: half(clamp(fc, 3.5, 7)), lr: half(clamp(lr, 3.5, 7)),
    gra: half(clamp(gra, 3.5, 7)), pr: half(clamp(pr, 4, 7))
  };
  const band = insufficient ? null : half((criteria.fc + criteria.lr + criteria.gra + criteria.pr) / 4);

  const tips = [];
  if (insufficient) tips.push({ es: 'No se reconoció suficiente voz para calificar (menos de 15 palabras). Revisa el permiso del micrófono, habla cerca del teléfono y usa Chrome, Edge o Safari.', en: 'Not enough speech was recognised to score (fewer than 15 words). Check the microphone permission, speak close to the device and use Chrome, Edge or Safari.' });
  if (wpm < 95) tips.push({ es: `Hablas a ${wpm} palabras por minuto. Un ritmo de 120–160 suena fluido: practica respuestas más largas sin detenerte a buscar la palabra perfecta.`, en: `You speak at ${wpm} words per minute. 120–160 sounds fluent: practise longer answers without stopping to find the perfect word.` });
  if (wpm > 185) tips.push({ es: 'Vas muy rápido. Baja un poco el ritmo para pronunciar con claridad.', en: 'You are speaking very fast. Slow down a little to pronounce clearly.' });
  if (pausesPerMin >= 2) tips.push({ es: 'Tienes pausas largas. Usa frases puente como "That\'s an interesting question..." o "Let me think about that for a second".', en: 'You have long pauses. Use bridge phrases like "That\'s an interesting question..." or "Let me think about that for a second".' });
  if (fillersPerMin > 6) tips.push({ es: 'Reduce muletillas (um, like, you know). Una pausa breve en silencio suena mejor.', en: 'Cut fillers (um, like, you know). A short silent pause sounds better.' });
  if (avgWords < 30) tips.push({ es: 'Extiende tus respuestas: da una razón, un ejemplo y un detalle personal (fórmula A-R-E: Answer, Reason, Example).', en: 'Extend your answers: give a reason, an example and a personal detail (A-R-E: Answer, Reason, Example).' });
  if (complex < 3) tips.push({ es: 'Usa estructuras complejas al hablar: "If I had more time, I would...", "What I like most is...", "Although...".', en: 'Use complex structures when speaking: "If I had more time, I would...", "What I like most is...", "Although...".' });
  if (acad.length < 3) tips.push({ es: 'Incluye vocabulario menos común y expresiones idiomáticas naturales.', en: 'Include less common vocabulary and natural idiomatic expressions.' });

  return {
    metrics: { words: ws.length, seconds: Math.round(seconds), wpm, longPauses, fillers, diversity: Math.round(diversity * 100), links, complex, acad, conf: conf === null ? null : Math.round(conf * 100), avgWords: Math.round(avgWords) },
    criteria, band, tips, insufficient
  };
}
