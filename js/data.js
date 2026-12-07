// Content loader. Practice content lives in /data/*.json so contributors can
// add questions without touching the code (see CONTRIBUTING.md).
const cache = {};

export function load(name) {
  if (!cache[name]) {
    cache[name] = fetch(`data/${name}.json`).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${name}.json`);
      return r.json();
    });
  }
  return cache[name];
}

let acadSet = null;
export async function academicWords() {
  if (acadSet) return acadSet;
  const v = await load('vocab');
  acadSet = new Set([...v.words.map((w) => w.w.toLowerCase()), ...v.extraAcademic.map((w) => w.toLowerCase())]);
  return acadSet;
}

export async function findListeningPart(id) {
  const d = await load('listening');
  if (id === d.diagnostic.id) return d.diagnostic;
  for (const t of d.tests) for (const p of t.parts) if (p.id === id) return p;
  return null;
}

export async function findPassage(id) {
  const d = await load('reading');
  if (id === d.diagnostic.id) return d.diagnostic;
  for (const t of d.tests) for (const p of t.passages) if (p.id === id) return p;
  return null;
}
