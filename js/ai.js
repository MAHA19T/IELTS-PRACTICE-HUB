// Optional AI grading with the learner's own API key. The key stays in this
// browser (localStorage) and is sent only to the provider the learner chose.

import { getState } from './store.js';

export const PROVIDERS = {
  anthropic: { label: 'Anthropic (Claude)', defaultModel: 'claude-haiku-5-5', keyHint: 'sk-ant-…', url: 'https://console.anthropic.com/' },
  openai: { label: 'OpenAI (GPT)', defaultModel: 'gpt-6-luna', keyHint: 'sk-…', url: 'https://platform.openai.com/api-keys' },
  gemini: { label: 'Google (Gemini)', defaultModel: 'gemini-3.6-flash', keyHint: 'AIza…', url: 'https://aistudio.google.com/apikey' }
};

export function aiReady() {
  const { ai } = getState();
  return ai.provider !== 'none' && !!ai.key;
}

async function callModel(system, user) {
  const { ai } = getState();
  const p = PROVIDERS[ai.provider];
  if (!p || !ai.key) throw new Error('no-key');
  const model = ai.model || p.defaultModel;

  if (ai.provider === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': ai.key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({ model, max_tokens: 1800, system, messages: [{ role: 'user', content: user }] })
    });
    const data = await r.json();
    if (!r.ok) throw new Error((data.error && data.error.message) || `HTTP ${r.status}`);
    return data.content.map((c) => c.text || '').join('');
  }

  if (ai.provider === 'openai') {
    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${ai.key}` },
      body: JSON.stringify({ model, messages: [{ role: 'system', content: system }, { role: 'user', content: user }], response_format: { type: 'json_object' } })
    });
    const data = await r.json();
    if (!r.ok) throw new Error((data.error && data.error.message) || `HTTP ${r.status}`);
    return data.choices[0].message.content;
  }

  if (ai.provider === 'gemini') {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(ai.key)}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    const data = await r.json();
    if (!r.ok) throw new Error((data.error && data.error.message) || `HTTP ${r.status}`);
    return data.candidates[0].content.parts.map((p2) => p2.text || '').join('');
  }
  throw new Error('unknown-provider');
}

function parseJSON(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < 0) throw new Error('bad-json');
  return JSON.parse(text.slice(start, end + 1));
}

const feedbackLang = () => (getState().profile.lang === 'es' ? 'Spanish' : 'English');

export async function gradeWriting({ task, prompt, chartSummary, text }) {
  const crit = task === 1 ? 'Task Achievement' : 'Task Response';
  const system = `You are a strict, experienced IELTS Academic Writing examiner. Grade using the four public IELTS Writing criteria: ${crit}, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy. Use half bands (e.g. 6.5). Be honest; do not inflate. Write all explanations in ${feedbackLang()}, but keep corrected sentences in English. Reply with JSON only.`;
  const user = `Task ${task} prompt:\n${prompt}\n${chartSummary ? `\nData shown in the visual:\n${chartSummary}\n` : ''}\nCandidate response (${text.trim().split(/\s+/).length} words):\n"""${text}"""\n\nReturn exactly this JSON shape:\n{"band": number, "criteria": {"ta": number, "cc": number, "lr": number, "gra": number}, "summary": "2-3 sentences", "strengths": ["..."], "improvements": ["specific, actionable"], "corrections": [{"original": "sentence from the text", "better": "corrected/upgraded version", "why": "short reason"}], "upgrade": "one paragraph of the response rewritten at band 8+"}\nGive 3-6 corrections.`;
  return parseJSON(await callModel(system, user));
}

export async function gradeSpeaking({ part, questions, answers, metrics }) {
  const system = `You are an experienced IELTS Speaking examiner. You receive automatic transcripts of a candidate's spoken answers plus fluency measurements (words per minute, long pauses, fillers). Grade Fluency and Coherence, Lexical Resource, and Grammatical Range and Accuracy from the transcript and metrics. Pronunciation cannot be heard: estimate it conservatively from recognition confidence if given, and say so. Transcripts may contain speech-recognition errors; do not punish obvious recognition mistakes. Use half bands. Write explanations in ${feedbackLang()}, keep improved answers in English. Reply with JSON only.`;
  const qa = questions.map((q, i) => `Q${i + 1}: ${q}\nA${i + 1}: ${answers[i] || '(no answer)'}`).join('\n\n');
  const user = `IELTS Speaking Part ${part}.\n\n${qa}\n\nMetrics: ${JSON.stringify(metrics)}\n\nReturn exactly this JSON shape:\n{"band": number, "criteria": {"fc": number, "lr": number, "gra": number, "pr": number}, "summary": "2-3 sentences", "strengths": ["..."], "improvements": ["specific, actionable"], "corrections": [{"original": "phrase the candidate said", "better": "more natural / accurate version", "why": "short reason"}], "upgrade": "a band 8+ model answer to Q1"}`;
  return parseJSON(await callModel(system, user));
}

export async function testConnection() {
  const out = await callModel('Reply with JSON only.', 'Return {"ok": true}');
  return parseJSON(out).ok === true;
}
