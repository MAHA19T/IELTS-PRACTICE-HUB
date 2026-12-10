# IELTS Practice Hub

**Practica gratis el IELTS Academic hasta lograr tu banda.** Listening, Reading, Writing y Speaking (con respuesta por voz), un plan diario y tu progreso en una sola pista.
**Free IELTS Academic practice until you reach your band.** Listening, Reading, Writing and Speaking (with voice answers), a daily plan and your progress on one track.

🌐 **App:** https://maha19t.github.io/IELTS-PRACTICE-HUB/
📱 Funciona en teléfono, tableta y computadora. Se puede instalar como app desde el navegador ("Agregar a pantalla de inicio").

---

## Español

### Qué incluye
- **Aprender:** 28 lecciones cortas en **español, inglés o ambos** (tú eliges) para Gramática, Listening, Reading, Writing, Speaking y Vocabulario: cómo se califica cada sección, estructuras y plantillas, errores comunes de hispanohablantes, ejemplos con audio y un mini quiz al final de cada lección.
- **Diagnóstico de 35 min** para conocer tu banda de partida en las cuatro habilidades.
- **Listening:** test completo de 40 preguntas en 4 partes, con voces británicas, australianas y estadounidenses (texto a voz del navegador). Modo práctica (pausar, repetir, velocidad) y modo examen (una sola reproducción).
- **Reading:** 3 pasajes académicos, 40 preguntas (True/False/Not Given, matching headings, completar oraciones, opción múltiple, respuesta corta) con cronómetro.
- **Writing:** Task 1 (gráficas de barras, líneas, pastel y tabla) y Task 2 (10 temas), contador de palabras, borrador automático, frases útiles y respuestas modelo.
- **Speaking:** Part 1, 2 y 3 respondiendo **por voz**: transcripción en vivo, palabras por minuto, pausas, muletillas y grabación para escucharte.
- **Calificación:** estimación gratuita con criterios IELTS + **IA opcional** con tu propia clave (Anthropic, OpenAI o Google) para una banda más precisa y correcciones.
- **Simulacro completo** con los tiempos reales.
- **Vocabulario académico** con repaso espaciado y quiz.
- **Progreso diario:** racha, XP, niveles, insignias, plan diario según tu tiempo y tu habilidad más baja, gráfica de bandas contra tu meta, calendario de constancia y cuenta regresiva a tu examen.
- **Bilingüe** (español / inglés) y **privado**: no hay cuentas; todo se guarda en tu navegador. Exporta un archivo para pasar tu avance a otro dispositivo.

### Navegadores
- La respuesta por voz (voz a texto) funciona en **Chrome, Edge y Safari**. En Firefox puedes practicar en voz alta y escribir lo que dijiste.
- El audio de Listening usa las voces instaladas en tu dispositivo; la calidad varía según el sistema.

### Importante
- Todo el contenido es **original**, escrito con el formato del examen. No contiene material oficial de IELTS/Cambridge.
- Las bandas son **estimaciones** para practicar, no resultados oficiales.
- No está afiliado a IELTS, British Council, IDP ni Cambridge University Press & Assessment.

---

## English

### Features
- **Learn:** 28 short lessons in **Spanish, English or both** (your choice) for Grammar, Listening, Reading, Writing, Speaking and Vocabulary: how each section is marked, structures and templates, common mistakes for Spanish speakers, examples with audio and a short quiz at the end of each lesson.
- **35-minute diagnostic** to find your starting band in all four skills.
- **Listening:** a full 40-question, 4-part test with UK, Australian and US voices (browser text-to-speech). Practice mode (pause, replay, speed) and exam mode (plays once).
- **Reading:** 3 academic passages, 40 questions of every common type, with a timer.
- **Writing:** Task 1 (bar, line, pie and table) and Task 2 (10 prompts), word counter, autosaved drafts, useful phrases and model answers.
- **Speaking:** Parts 1, 2 and 3 answered **by voice** with live transcript, words per minute, pauses, fillers and a recording to listen back.
- **Scoring:** free IELTS-criteria estimate + **optional AI** with your own API key (Anthropic, OpenAI or Google).
- **Full mock exam** with real timing, **academic vocabulary** with spaced repetition.
- **Daily progress:** streak, XP, levels, badges, a daily plan built from your time and weakest skill, band chart vs. your goal, consistency calendar and exam countdown.
- **Bilingual** (Spanish/English) and **private**: no accounts, everything stays in your browser, with JSON export/import.

---

## Run it locally / Ejecutar localmente

No build step. Any static server works:

```bash
git clone https://github.com/MAHA19T/ielts-practice-hub.git
cd ielts-practice-hub
python3 -m http.server 8000
# open http://localhost:8000
```

> Opening `index.html` directly with `file://` will not work because the app loads its content with `fetch`.

## Publish on GitHub Pages / Publicar

1. **Settings → Pages**
2. **Source:** Deploy from a branch → **Branch:** `main` / `(root)` → Save
3. In a minute the app is live at `https://<user>.github.io/ielts-practice-hub/`

## Project structure

```
index.html            App shell
css/styles.css        Design system (colours, type, components)
js/app.js             Router and top bar
js/store.js           Local progress, streak, XP, badges, export/import
js/scoring.js         Band conversion and Writing/Speaking analysis
js/speech.js          Text-to-speech, speech-to-text, recording, pause detection
js/ai.js              Optional AI grading with the learner's own key
js/plan.js            Daily plan
js/lessons.js         Learn section helpers (progress, next lesson)
js/i18n.js            Spanish / English strings
js/views/*.js         Screens
data/*.json           Practice content (add questions here)
data/lessons.json     Bilingual lessons for the Learn section
```

## Contributing / Contribuir

New questions, translations and fixes are very welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © MAHA19T and contributors.
