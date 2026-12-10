# Contributing / Cómo contribuir

¡Gracias por ayudar! Thank you for helping other learners.

## Rules for content / Reglas para el contenido

- **Write original material only.** Do not copy questions, passages or audio scripts from official IELTS books, Cambridge tests, websites or apps. Copyrighted material will be removed.
- Escribe solo material **original**. No copies preguntas ni textos de libros oficiales, sitios web o apps.
- Follow the real IELTS Academic format and difficulty (aim for band 6–8 level).
- Check every answer key twice. For gap-fill answers, list the accepted variants (e.g. `["14", "14th", "fourteenth"]`).

## Adding questions / Agregar preguntas

All practice content lives in `data/`. No code changes are needed.

### Listening (`data/listening.json`)
Add a part to a test's `parts` array (or a new test with 4 parts):

```json
{
  "id": "L2-P1",
  "part": 1,
  "title": "Short title",
  "context": "One-line description shown to the learner.",
  "speakers": { "A": { "name": "Anna", "gender": "f", "accent": "en-GB" }, "B": { "name": "Ben", "gender": "m", "accent": "en-AU" } },
  "script": [{ "s": "A", "t": "What speaker A says." }, { "s": "B", "t": "What speaker B says." }],
  "groups": [
    {
      "title": "Questions 1–5",
      "instructions": "Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.",
      "box": "Optional heading\nOptional second line",
      "questions": [{ "n": 1, "type": "gap", "prompt": "Name: ______", "answer": ["Smith"] }]
    }
  ]
}
```

Write numbers in the script as words when they should be spoken naturally ("two hundred and sixty").

### Reading (`data/reading.json`)
Each passage has `paragraphs` (array of strings), `labelled` (`true` to show A, B, C… for matching tasks), `minutes` and `groups`.

### Question types
| type | Use | answer |
|---|---|---|
| `gap` | Form/note/sentence/summary completion | array of accepted strings |
| `short` | Short-answer questions | array of accepted strings |
| `mcq` | Multiple choice; `options` like `"A  text"` | `"A"` |
| `tfng` | True / False / Not Given | `"TRUE"`, `"FALSE"` or `"NOT GIVEN"` |
| `ynng` | Yes / No / Not Given | `"YES"`, `"NO"` or `"NOT GIVEN"` |
| `match` | Matching; put the list in the group `box` and the choices in the group `options` | one option, e.g. `"iii"` |

### Writing (`data/writing.json`)
- `task1`: `chart.type` can be `bar` (`categories`, `series`), `line` (`x`, `series`), `pie` (`pies`) or `table` (`columns`, `rows`).
- `task2`: `kind` (question type) and `prompt`.
- Model answers go in `models`, referenced by `"model": "<id>"`.

### Speaking (`data/speaking.json`)
`part1` topics with 4 questions; `part2` cue cards with `bullets`, `final` and 4 linked `part3` questions.

### Vocabulary (`data/vocab.json`)
`{ "id", "w", "pos", "es", "def", "ex" }`. Keep definitions short and example sentences natural.

### Lessons (`data/lessons.json`)
Lessons are grouped in `modules` (`grammar`, `listening`, `reading`, `writing`, `speaking`, `vocabulary`). Every text a learner reads as explanation is a pair `{ "es": "...", "en": "..." }` so the Spanish / English / both switch works; English examples stay in English.

A lesson is `{ "id", "title": {es, en}, "minutes", "blocks": [...], "check": [...] }`. Block types (`"t"`):

| `t` | Fields |
|---|---|
| `p` | `es`, `en`: a paragraph |
| `points` | `es`, `en`: two lists of the same length |
| `box` | `title` {es, en}, `es`, `en`: a key idea |
| `table` | `head` {es: [...], en: [...]}, `rows`: cells are a string or {es, en} |
| `examples` | `items`: `{ "en", "es" }` (translation) or `{ "en", "note": {es, en} }` (explanation) |
| `mistakes` | `items`: `{ "wrong", "right", "es", "en" }` |
| `template` | `title` {es, en}, `lines`: English lines; `[placeholders]` are highlighted |

`check` holds at least two questions: `{ "q": {es, en}, "options": [string or {es, en}], "answer": index, "why": {es, en} }`. Explain in plain language and check every rule against an official IELTS source.

## Translations / Traducciones
Interface strings are in `js/i18n.js`. To add a language, copy the `en` block, translate the values and add a button in Settings.

## Testing
Run a local server (`python3 -m http.server 8000`) and check your new content on a phone-sized window and a laptop-sized window. Make sure the browser console shows no errors.

## Pull requests
1. Fork the repo and create a branch.
2. Keep one topic per pull request (e.g. "Add Listening Test 2").
3. Describe what you added and confirm it is original.
