// Interface strings in Spanish and English. Practice content stays in English,
// as in the real exam. Add a language by copying the `en` block.
import { getState, update } from './store.js';

const dict = {
  es: {
    'level.none': 'Termina una práctica para ver tu nivel.', 'level.overallBand': 'Banda general estimada', 'level.partialBand': 'Banda general estimada (parcial)',
    'level.cefr': 'Nivel MCER {lvl}', 'level.cefrChip': 'Nivel MCER: {lvl}', 'level.progress': 'Avance hacia tu meta de {target}',
    'level.gap': 'Te faltan {gap} bandas para llegar a {target}.', 'level.reached': '¡Ya estás en tu meta o arriba!',
    'level.missing': 'Estimación con las secciones que tienes. Falta medir: {skills}.', 'level.missingShort': '(estimación parcial; falta {skills})',
    'home.overallPartial': 'Banda estimada (parcial)', 'flow.partialLine': 'Banda estimada con las secciones que completaste. Haz las que faltan para tu banda completa.',
    'speak.fallback': 'No se pudo transcribir tu voz. Escribe lo que dijiste para que esta respuesta cuente:',
    'speak.sttDenied': 'El reconocimiento de voz está desactivado. En iPhone, activa Siri y Dictado en la configuración y vuelve a intentarlo.',
    'speak.micError': 'No se pudo usar el micrófono. Cierra otras apps que lo estén usando e inténtalo de nuevo.',
    'speak.sttLang': 'Tu navegador no reconoce este acento. Cambia el acento en Ajustes.',
    'nav.home': 'Inicio', 'nav.practice': 'Practicar', 'nav.progress': 'Progreso', 'nav.settings': 'Ajustes',
    'top.streak': 'Racha de días', 'top.lang': 'Cambiar idioma a inglés',
    'common.back': 'Atrás', 'common.next': 'Siguiente', 'common.cancel': 'Cancelar', 'common.done': 'Hecho', 'common.new': 'Nuevo',
    'common.home': 'Ir al inicio', 'common.more': 'Practicar otro', 'common.questions': 'preguntas', 'common.notFound': 'No encontramos esta página.',
    'common.loadError': 'No se pudo cargar el contenido. Revisa tu conexión.', 'common.retry': 'Reintentar', 'common.timeLeft': 'Tiempo restante',

    'home.hello': 'Hola 👋', 'home.helloName': 'Hola, {name} 👋', 'home.title': 'Tu camino a {target}',
    'home.daysLeft': 'Faltan {n} días para tu examen.', 'home.examPast': 'La fecha de tu examen ya pasó: actualízala en Ajustes.',
    'home.deadlineLeft': 'Tu solicitud vence en {n} días.', 'home.setDate': 'Agrega la fecha de tu examen en Ajustes para ver la cuenta regresiva.',
    'home.noData': 'Sin datos aún', 'home.goal': 'Meta', 'home.overall': 'Banda general estimada', 'home.streakDays': 'Días de racha', 'home.today': 'hoy', 'home.minToday': 'Minutos hoy',
    'home.diagTitle': 'Empieza por tu diagnóstico', 'home.diagBody': 'En unos 35 minutos medimos tu banda de partida en las cuatro habilidades y armamos tu plan diario.',
    'home.diagCta': 'Hacer diagnóstico', 'home.planTitle': 'Plan de hoy', 'home.planSub': 'Tu meta diaria: {min} minutos.',
    'home.goalDone': '¡Meta diaria cumplida! Todo lo extra suma.', 'home.goalLeft': 'Te faltan {n} min para la meta de hoy.',
    'home.levelTitle': 'Nivel {n}', 'home.xpToNext': '{xp} XP · siguiente nivel en {next} XP',

    'practice.title': 'Practicar', 'practice.sub': 'Elige una habilidad. Todo el contenido sigue el formato del IELTS Academic.',
    'practice.l': '4 partes con voces de Reino Unido, Australia y EE. UU.', 'practice.r': 'Pasajes académicos con tiempo, como en el examen.',
    'practice.w': 'Task 1 con gráficas y Task 2 de ensayo, con calificación.', 'practice.s': 'Responde con tu voz: transcripción y métricas de fluidez.',
    'practice.v': 'Tarjetas y quiz de vocabulario académico.', 'practice.m': 'Las 4 secciones seguidas y con tiempo real.',
    'practice.d': 'Mide tu banda de partida en 35 min.', 'practice.dAgain': 'Repítelo para medir cuánto has avanzado.',

    'quiz.choose': 'Elige…', 'quiz.correct': '¡Correcto!', 'quiz.answer': 'Respuesta', 'quiz.check': 'Revisar respuestas',

    'listen.intro': 'El audio lo leen las voces de tu navegador. En el examen real escuchas cada parte una sola vez.',
    'listen.noTts': 'Tu navegador no tiene voces de texto a voz. Prueba con Chrome, Edge o Safari, o lee la transcripción.',
    'listen.fullTest': 'Hacer el test completo (40 preguntas)', 'listen.testIntro': 'Modo examen: cada parte se escucha una vez. Responde mientras escuchas.',
    'listen.scaled': 'Banda estimada, escalada a 40 preguntas.', 'listen.official': 'Banda según la tabla de conversión de 40 preguntas.',
    'listen.examOnce': 'Modo examen: solo se reproduce una vez.', 'listen.pressPlay': 'Lee las preguntas y presiona reproducir.',
    'listen.play': 'Reproducir', 'listen.pause': 'Pausar', 'listen.playing': 'Reproduciendo…', 'listen.paused': 'En pausa', 'listen.restart': 'Desde el inicio',
    'listen.speed': 'Velocidad', 'listen.ended': 'Audio terminado. Revisa tus respuestas.', 'listen.examEnded': 'Audio terminado.',
    'listen.nextPart': 'Siguiente parte', 'listen.transcript': 'Ver transcripción', 'listen.readInstead': 'Leer la transcripción en lugar del audio',

    'read.intro': 'Lee y responde dentro del tiempo. En el examen tienes 60 minutos para 3 pasajes y 40 preguntas.',
    'read.fullTest': 'Hacer el test completo (60 min)', 'read.timeHint': 'Tiempo sugerido: {min} minutos.', 'read.timeUp': '¡Se acabó el tiempo!',
    'read.answered': 'respondidas', 'read.text': 'Texto', 'read.questions': 'Preguntas',

    'write.intro': 'Escribe con tiempo y recibe retroalimentación. Tu borrador se guarda solo.',
    'write.t1info': 'Describe una gráfica, tabla o diagrama en al menos 150 palabras (20 min).',
    'write.t2info': 'Ensayo de opinión o discusión en al menos 250 palabras (40 min). Vale el doble que Task 1.',
    'write.t1time': 'Dedica unos 20 minutos. Escribe al menos 150 palabras.', 'write.t2time': 'Dedica unos 40 minutos. Escribe al menos 250 palabras.',
    'write.placeholder': 'Escribe tu respuesta en inglés aquí…', 'write.yourAnswer': 'Tu respuesta', 'write.phrases': 'Frases útiles',
    'write.model': 'Ver respuesta modelo (banda 8)', 'write.modelNote': 'Intenta escribir la tuya primero y compárala después.',
    'write.autosave': 'Borrador guardado automáticamente', 'write.submit': 'Entregar y calificar', 'write.timeUp': 'Se acabó el tiempo. Termina tu idea y entrega.',
    'write.shortTitle': '¿Entregar tan pronto?', 'write.shortBody': 'Tu texto es muy corto. La calificación será baja.', 'write.submitAnyway': 'Entregar así', 'write.keepWriting': 'Seguir escribiendo',
    'write.submitted': '¡Entregado!', 'write.freeLine': 'Estimación sin IA. Activa la IA en Ajustes para una banda más precisa.',

    'speak.intro': 'Contesta en voz alta: la app transcribe lo que dices, mide tu fluidez y te da sugerencias. Usa audífonos con micrófono si puedes.',
    'speak.noStt': 'Tu navegador no transcribe voz (funciona en Chrome, Edge y Safari). Puedes practicar en voz alta y escribir lo que dijiste.',
    'speak.fullTitle': 'Speaking completo', 'speak.fullDesc': 'Part 1, 2 y 3 seguidas, como en el examen (11–14 min).', 'speak.startFull': 'Empezar Speaking completo',
    'speak.p1info': 'Preguntas cortas sobre ti. Responde en 2–4 oraciones.', 'speak.p2info': '1 minuto para preparar y hasta 2 minutos hablando, luego preguntas de discusión.',
    'speak.phrases': 'Frases útiles para hablar', 'speak.question': 'Pregunta', 'speak.youShouldSay': 'You should say:',
    'speak.repeatQ': 'Escuchar la pregunta otra vez', 'speak.voiceOn': 'Voz del examinador: sí', 'speak.voiceOff': 'Voz del examinador: no',
    'speak.notes': 'Notas (palabras clave)…', 'speak.prep': 'Tiempo para preparar', 'speak.startNow': 'Ya estoy listo, empezar a hablar',
    'speak.prepSay': 'You have one minute to prepare. You can make some notes if you wish.',
    'speak.startSay': 'All right. Remember you have one to two minutes for this. Please start speaking now.',
    'speak.yourNotes': 'Tus notas', 'speak.typedMode': 'Habla en voz alta y luego escribe lo que dijiste', 'speak.typeHere': 'Escribe lo que dijiste…',
    'speak.tapToStart': 'Toca para empezar a hablar', 'speak.tapToStop': 'Toca para terminar', 'speak.recording': 'Grabando… toca para terminar',
    'speak.processing': 'Procesando…', 'speak.recorded': 'Respuesta guardada', 'speak.transcriptHere': 'Aquí aparecerá lo que digas.',
    'speak.nothingHeard': 'No se detectó voz. Revisa el permiso del micrófono e inténtalo de nuevo.',
    'speak.retry': 'Repetir respuesta', 'speak.next': 'Siguiente pregunta', 'speak.finish': 'Terminar y ver resultados',
    'speak.micDenied': 'Sin acceso al micrófono. Permítelo en la configuración del navegador.', 'speak.noMic': 'Tu navegador no permite usar el micrófono aquí.',
    'speak.sttNetwork': 'La transcripción necesita internet en este navegador.', 'speak.done': '¡Speaking terminado!',
    'speak.freeLine': 'Estimación sin IA basada en fluidez, vocabulario y estructuras. La pronunciación necesita IA o un profesor.',
    'speak.yourAnswers': 'Tus respuestas', 'speak.insufficient': 'No se reconoció suficiente voz para estimar una banda. Revisa tu micrófono e inténtalo otra vez.', 'speak.empty': '(sin transcripción)',

    'fb.title': 'Retroalimentación', 'fb.freeTitle': 'Estimación gratuita', 'fb.freeNote': 'Basada en medidas del texto. Se limita a 7.0 porque la precisión gramatical y la pronunciación solo las puede juzgar una IA o un profesor.',
    'fb.criteria': 'Criterios IELTS', 'fb.measures': 'Medidas', 'fb.toImprove': 'Para mejorar', 'fb.strengths': 'Fortalezas', 'fb.corrections': 'Correcciones', 'fb.upgrade': 'Versión mejorada (banda 8+)',
    'fb.words': 'Palabras', 'fb.wordsUnit': 'palabras', 'fb.paragraphs': 'Párrafos', 'fb.avgSentence': 'Largo promedio de oración', 'fb.diversity': 'Variedad de vocabulario',
    'fb.linkers': 'Conectores distintos', 'fb.complex': 'Estructuras complejas', 'fb.academic': 'Palabras académicas', 'fb.linkersUsed': 'Conectores usados',
    'fb.wpm': 'Palabras por minuto', 'fb.longPauses': 'Pausas largas (2 s o más)', 'fb.fillers': 'Muletillas', 'fb.avgAnswer': 'Largo promedio de respuesta', 'fb.clarity': 'Claridad (reconocimiento)', 'fb.na': 'n/d',
    'fb.aiTitle': 'Calificación con IA', 'fb.aiOff': 'Para una banda más precisa con correcciones, conecta tu propia clave de IA.', 'fb.aiSetup': 'Configurar en Ajustes',
    'fb.aiButton': 'Calificar con IA', 'fb.aiLoading': 'Calificando…', 'fb.aiRetry': 'Intentar de nuevo', 'fb.aiError': 'Error de IA', 'fb.aiCost': 'Usa tu clave; cuesta unos centavos.', 'fb.aiSaved': 'Banda de IA guardada en tu progreso.',
    'crit.ta': 'Task Achievement / Response', 'crit.cc': 'Coherence & Cohesion', 'crit.lr': 'Lexical Resource', 'crit.gra': 'Grammatical Range & Accuracy', 'crit.fc': 'Fluency & Coherence', 'crit.pr': 'Pronunciation',

    'finish.goal': '¡Meta diaria cumplida! +50 XP', 'finish.newBadge': 'Nueva insignia',

    'vocab.title': 'Vocabulario', 'vocab.intro': 'Repaso espaciado: las palabras que ya sabes vuelven cada vez más espaciadas.',
    'vocab.learned': 'Aprendidas', 'vocab.due': 'Para hoy', 'vocab.new': 'Nuevas', 'vocab.total': 'Total', 'vocab.cards': 'Tarjetas', 'vocab.quiz': 'Quiz',
    'vocab.flip': 'Voltear tarjeta', 'vocab.tapFlip': 'Toca para ver el significado', 'vocab.listen': 'Escuchar', 'vocab.again': 'Repasar', 'vocab.knew': 'La sabía',
    'vocab.sessionDone': '¡Sesión terminada!', 'vocab.sessionLine': 'Sabías {k} de {n}. Las demás volverán pronto.', 'vocab.quizLine': 'Sigue así: el vocabulario sube tu Lexical Resource en Writing y Speaking.',
    'vocab.whatMeans': '¿Qué significa?', 'vocab.allDone': 'Nada pendiente por hoy', 'vocab.allDoneBody': 'Ya repasaste todo. Prueba el quiz o vuelve mañana.',

    'diag.title': 'Examen diagnóstico', 'diag.intro1': 'Una versión corta de las cuatro secciones para estimar tu banda de partida (unos 35 minutos):',
    'diag.l': 'Listening: un anuncio, 5 preguntas (unos 4 min)', 'diag.r': 'Reading: un pasaje corto, 6 preguntas (10 min)',
    'diag.w': 'Writing: un ensayo corto de 180+ palabras (25 min)', 'diag.s': 'Speaking: 3 preguntas de Part 1 (unos 4 min)',
    'diag.intro2': 'Writing y Speaking se pueden saltar. Con pocas preguntas la banda es aproximada: el simulacro completo es más preciso.',
    'diag.ldesc': 'Escucha una vez y completa las notas', 'diag.rdesc': '10 minutos', 'diag.wdesc': '25 minutos, mínimo 180 palabras', 'diag.sdesc': '3 preguntas',
    'mock.title': 'Simulacro completo', 'mock.intro1': 'Las cuatro secciones seguidas, con los tiempos reales del IELTS Academic (unas 2 h 45 min):',
    'mock.l': 'Listening: 4 partes, 40 preguntas, audio una sola vez (unos 30 min)', 'mock.r': 'Reading: 3 pasajes, 40 preguntas (60 min)',
    'mock.w': 'Writing: Task 1 + Task 2 (60 min)', 'mock.s': 'Speaking: Part 1, 2 y 3 (11–14 min)',
    'mock.warn': 'Haz el simulacro de una sola vez: si sales de la página, se pierde el avance de esta sesión. Puedes descansar entre secciones.',
    'flow.start': 'Empezar', 'flow.skip': 'Saltar esta sección', 'flow.estimated': 'banda estimada', 'flow.continue': 'Continuar con', 'flow.seeResults': 'Ver resultados',
    'flow.diagDone': '¡Diagnóstico listo!', 'flow.mockDone': '¡Simulacro terminado!', 'flow.partial': 'Completa las 4 secciones para calcular tu banda general.',
    'flow.overallLine': 'Banda general estimada. Tu meta: {target}.', 'flow.onTarget': 'En tu meta o arriba', 'flow.below': 'Te faltan {n} para tu meta por sección', 'flow.skipped': 'Sección saltada',
    'flow.focus': 'Enfoca tu plan en {skill}: es tu habilidad más baja. El plan diario ya le da prioridad.', 'flow.seePlan': 'Ver mi plan de hoy', 'flow.measure': 'Aún falta medir: {skills}. Tu plan diario empieza por ahí.', 'flow.allOnTarget': '¡Todas tus secciones están en tu meta! Haz el simulacro completo para confirmarlo.',

    'plan.vocabMeta': '10 tarjetas de repaso', 'plan.diagMeta': 'Tu punto de partida',

    'progress.title': 'Tu progreso', 'progress.sub': 'Todo se guarda en este dispositivo. Exporta un archivo para pasarlo a otro.',
    'progress.streak': 'Días de racha', 'progress.hours': 'Horas de práctica', 'progress.days': 'Días activos', 'progress.lvl': 'Nivel',
    'progress.chart': 'Bandas por habilidad', 'progress.noChart': 'Termina tu primera práctica para ver tu gráfica.',
    'progress.calendar': 'Constancia (últimas 12 semanas)', 'progress.calendarSub': 'Más oscuro = más cerca de tu meta de {min} min.',
    'progress.badges': 'Insignias', 'progress.history': 'Historial', 'progress.date': 'Fecha', 'progress.activity': 'Actividad', 'progress.result': 'Resultado', 'progress.noHistory': 'Aún no hay actividades.',

    'data.title': 'Tus datos', 'data.sub': 'Para pasar tu avance del teléfono a la laptop: exporta aquí e importa el archivo en el otro dispositivo. Tu clave de IA no se exporta.',
    'data.export': 'Exportar progreso', 'data.import': 'Importar progreso', 'data.importHere': 'Importar (en Progreso)',
    'data.importTitle': '¿Reemplazar tu progreso?', 'data.importBody': 'El progreso de este dispositivo se sustituirá por el del archivo.', 'data.imported': 'Progreso importado.', 'data.importError': 'Ese archivo no es un respaldo válido.',
    'data.reset': 'Borrar todo', 'data.resetTitle': '¿Borrar todo tu progreso?', 'data.resetBody': 'Se eliminan tus resultados, racha e insignias de este dispositivo. No se puede deshacer.',

    'set.title': 'Ajustes', 'set.language': 'Idioma de la app', 'set.goal': 'Tu meta', 'set.name': 'Nombre (opcional)', 'set.daily': 'Minutos al día',
    'set.targetOverall': 'Banda general objetivo', 'set.targetSection': 'Banda mínima por sección',
    'set.targetSectionHelp': 'Muchas universidades piden un mínimo por sección, por ejemplo 7 en tres secciones y 6 en la cuarta.',
    'set.examDate': 'Fecha del examen', 'set.deadline': 'Fecha límite de tu solicitud (opcional)', 'set.deadlineHelp': 'Si tu programa tiene fecha límite, la verás en el inicio.',
    'set.voice': 'Voz y micrófono', 'set.accent': 'Acento', 'set.accentHelp': 'Se usa para el examinador de Speaking y para reconocer tu voz.',
    'set.voiceStatus': 'Voz a texto del navegador: {stt} · Texto a voz: {tts} · Voces en inglés disponibles: {n}', 'set.tryVoice': 'Probar voz',
    'set.ai': 'Calificación con IA (opcional)', 'set.aiIntro': 'Pega tu propia clave de API para recibir una banda estimada y correcciones en Writing y Speaking. La clave se guarda solo en este navegador y se envía únicamente al proveedor que elijas. Cada calificación cuesta unos centavos en tu cuenta.',
    'set.aiNone': 'Sin IA (gratis)', 'set.provider': 'Proveedor', 'set.key': 'Clave de API', 'set.keyHelp': 'No compartas tu clave.', 'set.getKey': 'Obtener una clave',
    'set.model': 'Modelo', 'set.modelHelp': 'Déjalo vacío para usar {model}.', 'set.test': 'Probar conexión', 'set.testing': 'Probando…', 'set.testOk': 'Conexión correcta.',
    'set.about': 'Acerca de', 'set.aboutBody': 'IELTS Practice Hub es un proyecto gratuito y de código abierto (licencia MIT). Cualquiera puede usarlo y contribuir con preguntas nuevas.',
    'set.disclaimer': 'No está afiliado a IELTS, British Council, IDP ni Cambridge. Todo el contenido es original y las bandas son estimaciones, no resultados oficiales.',

    'onb.welcome': 'Practica hasta lograr tu banda', 'onb.welcomeSub': 'Listening, Reading, Writing y Speaking con formato IELTS Academic, un plan diario y tu avance en una sola pista.',
    'onb.lang': '¿En qué idioma quieres la app?', 'onb.goalTitle': '¿Qué banda necesitas?', 'onb.goalSub': 'Revisa el requisito exacto de tu universidad o trámite.',
    'onb.timeTitle': '¿Cuánto tiempo tienes?', 'onb.examHelp': 'Si aún no tienes fecha, déjalo vacío y agrégalo después.',
    'onb.nameTitle': '¿Cómo te llamamos?', 'onb.nameHelp': 'Solo se usa para saludarte.', 'onb.privacy': 'Tus datos se quedan en este dispositivo: no hay cuentas ni servidores.', 'onb.finish': 'Empezar a practicar',

    'badge.first.n': 'Primer paso', 'badge.first.d': 'Termina tu primera actividad',
    'badge.diagnostic.n': 'Punto de partida', 'badge.diagnostic.d': 'Completa el diagnóstico',
    'badge.streak3.n': 'Racha de 3', 'badge.streak3.d': 'Practica 3 días seguidos',
    'badge.streak7.n': 'Semana completa', 'badge.streak7.d': 'Practica 7 días seguidos',
    'badge.streak30.n': 'Imparable', 'badge.streak30.d': 'Practica 30 días seguidos',
    'badge.listener.n': 'Buen oído', 'badge.listener.d': '5 prácticas de Listening',
    'badge.reader.n': 'Lector veloz', 'badge.reader.d': '5 prácticas de Reading',
    'badge.writer.n': 'Pluma firme', 'badge.writer.d': '5 tareas de Writing',
    'badge.speaker.n': 'Voz segura', 'badge.speaker.d': '10 sesiones de Speaking',
    'badge.vocab50.n': 'Diccionario', 'badge.vocab50.d': 'Repasa 50 tarjetas',
    'badge.band7.n': 'Banda 7', 'badge.band7.d': 'Logra 7.0 en alguna sección',
    'badge.target.n': '¡Meta alcanzada!', 'badge.target.d': 'Tu banda general llega a tu meta',
    'badge.mock.n': 'Prueba de fuego', 'badge.mock.d': 'Termina un simulacro completo',
    'nav.learn': 'Aprender',
    'learn.title': 'Aprender', 'learn.sub': 'Lecciones cortas en español e inglés: gramática, estructura y estrategias para cada sección del examen.',
    'learn.progress': '{done} de {total} lecciones completadas', 'learn.lessons': '{n} lecciones', 'learn.min': '{n} min',
    'learn.next': 'Tu siguiente lección', 'learn.nextWhy': 'Elegida según tu sección más baja.', 'learn.start': 'Empezar', 'learn.continue': 'Continuar',
    'learn.allDone': '¡Completaste todas las lecciones! Repásalas cuando quieras antes del examen.',
    'learn.langLabel': 'Idioma de la lección', 'learn.langBoth': 'Ambos',
    'learn.check': 'Comprueba lo que aprendiste', 'learn.checkSub': 'Responde para terminar la lección.',
    'learn.correct': '¡Correcto!', 'learn.wrong': 'No exactamente.', 'learn.answerAll': 'Responde todas las preguntas para terminar.',
    'learn.finish': 'Terminar lección', 'learn.again': 'Repasar otra vez', 'learn.done': 'Lección completada',
    'learn.score': '{score} de {total} correctas', 'learn.reviewed': 'Repaso registrado: el tiempo cuenta para tu meta del día.',
    'learn.nextLesson': 'Siguiente lección', 'learn.backModule': 'Volver al módulo', 'learn.practice': 'Practicar {skill}',
    'learn.moduleDone': 'Módulo completo', 'learn.lessonN': 'Lección {n}', 'learn.listen': 'Escuchar en inglés',
    'learn.wrongLabel': 'Incorrecto', 'learn.rightLabel': 'Correcto', 'learn.template': 'Plantilla',
    'learn.banner': 'Aprende la estructura y las estrategias de {skill} antes de practicar.', 'learn.bannerCta': 'Ver lecciones',
    'learn.practiceBanner': '¿Primera vez con el IELTS? Aprende cómo funciona cada sección y la gramática que más se califica.',
    'plan.lessonMeta': 'Lección: {title}',
    'badge.scholar.n': 'Estudioso', 'badge.scholar.d': 'Completa 10 lecciones'
  },
  en: {
    'level.none': 'Finish a practice to see your level.', 'level.overallBand': 'Estimated overall band', 'level.partialBand': 'Estimated overall band (partial)',
    'level.cefr': 'CEFR level {lvl}', 'level.cefrChip': 'CEFR level: {lvl}', 'level.progress': 'Progress towards your {target} goal',
    'level.gap': '{gap} bands to go to reach {target}.', 'level.reached': 'You are at or above your goal!',
    'level.missing': 'Estimate from the sections you have. Still to measure: {skills}.', 'level.missingShort': '(partial estimate; missing {skills})',
    'home.overallPartial': 'Estimated band (partial)', 'flow.partialLine': 'Band estimated from the sections you completed. Do the rest for your full band.',
    'speak.fallback': 'Your voice could not be transcribed. Type what you said so this answer counts:',
    'speak.sttDenied': 'Speech recognition is turned off. On iPhone, turn on Siri and Dictation in Settings and try again.',
    'speak.micError': 'The microphone could not be used. Close other apps using it and try again.',
    'speak.sttLang': 'Your browser does not recognise this accent. Change the accent in Settings.',
    'nav.home': 'Home', 'nav.practice': 'Practice', 'nav.progress': 'Progress', 'nav.settings': 'Settings',
    'top.streak': 'Day streak', 'top.lang': 'Switch language to Spanish',
    'common.back': 'Back', 'common.next': 'Next', 'common.cancel': 'Cancel', 'common.done': 'Done', 'common.new': 'New',
    'common.home': 'Go home', 'common.more': 'Practise another', 'common.questions': 'questions', 'common.notFound': 'We could not find this page.',
    'common.loadError': 'The content could not be loaded. Check your connection.', 'common.retry': 'Retry', 'common.timeLeft': 'Time left',

    'home.hello': 'Hi 👋', 'home.helloName': 'Hi, {name} 👋', 'home.title': 'Your track to {target}',
    'home.daysLeft': '{n} days until your exam.', 'home.examPast': 'Your exam date has passed: update it in Settings.',
    'home.deadlineLeft': 'Your application is due in {n} days.', 'home.setDate': 'Add your exam date in Settings to see a countdown.',
    'home.noData': 'No data yet', 'home.goal': 'Goal', 'home.overall': 'Estimated overall band', 'home.streakDays': 'Day streak', 'home.today': 'today', 'home.minToday': 'Minutes today',
    'home.diagTitle': 'Start with your diagnostic', 'home.diagBody': 'In about 35 minutes we measure your starting band in all four skills and build your daily plan.',
    'home.diagCta': 'Take the diagnostic', 'home.planTitle': "Today's plan", 'home.planSub': 'Your daily goal: {min} minutes.',
    'home.goalDone': 'Daily goal reached! Anything extra still counts.', 'home.goalLeft': '{n} min left for today\'s goal.',
    'home.levelTitle': 'Level {n}', 'home.xpToNext': '{xp} XP · next level at {next} XP',

    'practice.title': 'Practice', 'practice.sub': 'Choose a skill. All content follows the IELTS Academic format.',
    'practice.l': '4 parts with UK, Australian and US voices.', 'practice.r': 'Timed academic passages, just like the exam.',
    'practice.w': 'Task 1 charts and Task 2 essays, with scoring.', 'practice.s': 'Answer with your voice: transcript and fluency measures.',
    'practice.v': 'Academic vocabulary flashcards and quiz.', 'practice.m': 'All 4 sections back to back, with real timing.',
    'practice.d': 'Measure your starting band in 35 min.', 'practice.dAgain': 'Retake it to measure your progress.',

    'quiz.choose': 'Choose…', 'quiz.correct': 'Correct!', 'quiz.answer': 'Answer', 'quiz.check': 'Check answers',

    'listen.intro': 'Your browser\'s voices read the audio. In the real exam you hear each part only once.',
    'listen.noTts': 'Your browser has no text-to-speech voices. Try Chrome, Edge or Safari, or read the transcript.',
    'listen.fullTest': 'Take the full test (40 questions)', 'listen.testIntro': 'Exam mode: each part plays once. Answer as you listen.',
    'listen.scaled': 'Estimated band, scaled to 40 questions.', 'listen.official': 'Band from the 40-question conversion table.',
    'listen.examOnce': 'Exam mode: plays only once.', 'listen.pressPlay': 'Read the questions, then press play.',
    'listen.play': 'Play', 'listen.pause': 'Pause', 'listen.playing': 'Playing…', 'listen.paused': 'Paused', 'listen.restart': 'From the start',
    'listen.speed': 'Speed', 'listen.ended': 'Audio finished. Check your answers.', 'listen.examEnded': 'Audio finished.',
    'listen.nextPart': 'Next part', 'listen.transcript': 'Show transcript', 'listen.readInstead': 'Read the transcript instead of the audio',

    'read.intro': 'Read and answer within the time. In the exam you have 60 minutes for 3 passages and 40 questions.',
    'read.fullTest': 'Take the full test (60 min)', 'read.timeHint': 'Suggested time: {min} minutes.', 'read.timeUp': 'Time is up!',
    'read.answered': 'answered', 'read.text': 'Text', 'read.questions': 'Questions',

    'write.intro': 'Write against the clock and get feedback. Your draft saves automatically.',
    'write.t1info': 'Describe a chart, table or diagram in at least 150 words (20 min).',
    'write.t2info': 'Opinion or discussion essay of at least 250 words (40 min). Worth twice as much as Task 1.',
    'write.t1time': 'Spend about 20 minutes. Write at least 150 words.', 'write.t2time': 'Spend about 40 minutes. Write at least 250 words.',
    'write.placeholder': 'Write your answer here…', 'write.yourAnswer': 'Your answer', 'write.phrases': 'Useful phrases',
    'write.model': 'Show model answer (band 8)', 'write.modelNote': 'Try writing your own first, then compare.',
    'write.autosave': 'Draft saved automatically', 'write.submit': 'Submit and score', 'write.timeUp': 'Time is up. Finish your idea and submit.',
    'write.shortTitle': 'Submit already?', 'write.shortBody': 'Your text is very short, so the score will be low.', 'write.submitAnyway': 'Submit anyway', 'write.keepWriting': 'Keep writing',
    'write.submitted': 'Submitted!', 'write.freeLine': 'Estimate without AI. Turn on AI in Settings for a more accurate band.',

    'speak.intro': 'Answer out loud: the app transcribes what you say, measures your fluency and gives tips. Use a headset with a microphone if you can.',
    'speak.noStt': 'Your browser cannot transcribe speech (it works in Chrome, Edge and Safari). You can still practise aloud and type what you said.',
    'speak.fullTitle': 'Full Speaking test', 'speak.fullDesc': 'Parts 1, 2 and 3 in a row, as in the exam (11–14 min).', 'speak.startFull': 'Start full Speaking test',
    'speak.p1info': 'Short questions about you. Answer in 2–4 sentences.', 'speak.p2info': '1 minute to prepare and up to 2 minutes talking, then discussion questions.',
    'speak.phrases': 'Useful speaking phrases', 'speak.question': 'Question', 'speak.youShouldSay': 'You should say:',
    'speak.repeatQ': 'Hear the question again', 'speak.voiceOn': 'Examiner voice: on', 'speak.voiceOff': 'Examiner voice: off',
    'speak.notes': 'Notes (key words)…', 'speak.prep': 'Preparation time', 'speak.startNow': "I'm ready, start speaking",
    'speak.prepSay': 'You have one minute to prepare. You can make some notes if you wish.',
    'speak.startSay': 'All right. Remember you have one to two minutes for this. Please start speaking now.',
    'speak.yourNotes': 'Your notes', 'speak.typedMode': 'Speak aloud, then type what you said', 'speak.typeHere': 'Type what you said…',
    'speak.tapToStart': 'Tap to start speaking', 'speak.tapToStop': 'Tap to finish', 'speak.recording': 'Recording… tap to finish',
    'speak.processing': 'Processing…', 'speak.recorded': 'Answer saved', 'speak.transcriptHere': 'What you say will appear here.',
    'speak.nothingHeard': 'No speech detected. Check the microphone permission and try again.',
    'speak.retry': 'Redo answer', 'speak.next': 'Next question', 'speak.finish': 'Finish and see results',
    'speak.micDenied': 'No microphone access. Allow it in your browser settings.', 'speak.noMic': 'Your browser does not allow the microphone here.',
    'speak.sttNetwork': 'Transcription needs an internet connection in this browser.', 'speak.done': 'Speaking finished!',
    'speak.freeLine': 'Estimate without AI, based on fluency, vocabulary and structures. Pronunciation needs AI or a teacher.',
    'speak.yourAnswers': 'Your answers', 'speak.insufficient': 'Not enough speech was recognised to estimate a band. Check your microphone and try again.', 'speak.empty': '(no transcript)',

    'fb.title': 'Feedback', 'fb.freeTitle': 'Free estimate', 'fb.freeNote': 'Based on measurable features. Capped at 7.0 because grammar accuracy and pronunciation can only be judged by AI or a teacher.',
    'fb.criteria': 'IELTS criteria', 'fb.measures': 'Measures', 'fb.toImprove': 'To improve', 'fb.strengths': 'Strengths', 'fb.corrections': 'Corrections', 'fb.upgrade': 'Upgraded version (band 8+)',
    'fb.words': 'Words', 'fb.wordsUnit': 'words', 'fb.paragraphs': 'Paragraphs', 'fb.avgSentence': 'Average sentence length', 'fb.diversity': 'Vocabulary range',
    'fb.linkers': 'Different linking words', 'fb.complex': 'Complex structures', 'fb.academic': 'Academic words', 'fb.linkersUsed': 'Linking words used',
    'fb.wpm': 'Words per minute', 'fb.longPauses': 'Long pauses (2 s+)', 'fb.fillers': 'Fillers', 'fb.avgAnswer': 'Average answer length', 'fb.clarity': 'Clarity (recognition)', 'fb.na': 'n/a',
    'fb.aiTitle': 'AI score', 'fb.aiOff': 'For a more accurate band with corrections, connect your own AI key.', 'fb.aiSetup': 'Set up in Settings',
    'fb.aiButton': 'Score with AI', 'fb.aiLoading': 'Scoring…', 'fb.aiRetry': 'Try again', 'fb.aiError': 'AI error', 'fb.aiCost': 'Uses your key; costs a few cents.', 'fb.aiSaved': 'AI band saved to your progress.',
    'crit.ta': 'Task Achievement / Response', 'crit.cc': 'Coherence & Cohesion', 'crit.lr': 'Lexical Resource', 'crit.gra': 'Grammatical Range & Accuracy', 'crit.fc': 'Fluency & Coherence', 'crit.pr': 'Pronunciation',

    'finish.goal': 'Daily goal reached! +50 XP', 'finish.newBadge': 'New badge',

    'vocab.title': 'Vocabulary', 'vocab.intro': 'Spaced repetition: words you know come back at longer and longer intervals.',
    'vocab.learned': 'Learned', 'vocab.due': 'Due today', 'vocab.new': 'New', 'vocab.total': 'Total', 'vocab.cards': 'Flashcards', 'vocab.quiz': 'Quiz',
    'vocab.flip': 'Flip card', 'vocab.tapFlip': 'Tap to see the meaning', 'vocab.listen': 'Listen', 'vocab.again': 'Again', 'vocab.knew': 'I knew it',
    'vocab.sessionDone': 'Session complete!', 'vocab.sessionLine': 'You knew {k} of {n}. The rest will come back soon.', 'vocab.quizLine': 'Keep going: vocabulary raises your Lexical Resource in Writing and Speaking.',
    'vocab.whatMeans': 'What does it mean?', 'vocab.allDone': 'Nothing due today', 'vocab.allDoneBody': 'You have reviewed everything. Try the quiz or come back tomorrow.',

    'diag.title': 'Diagnostic test', 'diag.intro1': 'A short version of all four sections to estimate your starting band (about 35 minutes):',
    'diag.l': 'Listening: one announcement, 5 questions (about 4 min)', 'diag.r': 'Reading: one short passage, 6 questions (10 min)',
    'diag.w': 'Writing: a short essay of 180+ words (25 min)', 'diag.s': 'Speaking: 3 Part 1 questions (about 4 min)',
    'diag.intro2': 'You can skip Writing and Speaking. With few questions the band is approximate: the full mock exam is more accurate.',
    'diag.ldesc': 'Listen once and complete the notes', 'diag.rdesc': '10 minutes', 'diag.wdesc': '25 minutes, at least 180 words', 'diag.sdesc': '3 questions',
    'mock.title': 'Full mock exam', 'mock.intro1': 'All four sections back to back, with real IELTS Academic timing (about 2 h 45 min):',
    'mock.l': 'Listening: 4 parts, 40 questions, audio plays once (about 30 min)', 'mock.r': 'Reading: 3 passages, 40 questions (60 min)',
    'mock.w': 'Writing: Task 1 + Task 2 (60 min)', 'mock.s': 'Speaking: Parts 1, 2 and 3 (11–14 min)',
    'mock.warn': 'Do the mock in one sitting: if you leave the page, this session\'s progress is lost. You can rest between sections.',
    'flow.start': 'Start', 'flow.skip': 'Skip this section', 'flow.estimated': 'estimated band', 'flow.continue': 'Continue to', 'flow.seeResults': 'See results',
    'flow.diagDone': 'Diagnostic complete!', 'flow.mockDone': 'Mock exam complete!', 'flow.partial': 'Complete all 4 sections to calculate your overall band.',
    'flow.overallLine': 'Estimated overall band. Your goal: {target}.', 'flow.onTarget': 'At or above your goal', 'flow.below': '{n} below your section goal', 'flow.skipped': 'Section skipped',
    'flow.focus': 'Focus your plan on {skill}: it is your lowest skill. The daily plan already prioritises it.', 'flow.seePlan': "See today's plan", 'flow.measure': 'Still to measure: {skills}. Your daily plan starts there.', 'flow.allOnTarget': 'All your sections are on target! Take the full mock exam to confirm it.',

    'plan.vocabMeta': '10 review cards', 'plan.diagMeta': 'Your starting point',

    'progress.title': 'Your progress', 'progress.sub': 'Everything is saved on this device. Export a file to move it to another one.',
    'progress.streak': 'Day streak', 'progress.hours': 'Hours practised', 'progress.days': 'Active days', 'progress.lvl': 'Level',
    'progress.chart': 'Bands by skill', 'progress.noChart': 'Finish your first practice to see your chart.',
    'progress.calendar': 'Consistency (last 12 weeks)', 'progress.calendarSub': 'Darker = closer to your {min}-minute goal.',
    'progress.badges': 'Badges', 'progress.history': 'History', 'progress.date': 'Date', 'progress.activity': 'Activity', 'progress.result': 'Result', 'progress.noHistory': 'No activities yet.',

    'data.title': 'Your data', 'data.sub': 'To move your progress from phone to laptop: export here and import the file on the other device. Your AI key is never exported.',
    'data.export': 'Export progress', 'data.import': 'Import progress', 'data.importHere': 'Import (in Progress)',
    'data.importTitle': 'Replace your progress?', 'data.importBody': 'The progress on this device will be replaced by the file.', 'data.imported': 'Progress imported.', 'data.importError': 'That file is not a valid backup.',
    'data.reset': 'Delete everything', 'data.resetTitle': 'Delete all your progress?', 'data.resetBody': 'Your results, streak and badges on this device will be deleted. This cannot be undone.',

    'set.title': 'Settings', 'set.language': 'App language', 'set.goal': 'Your goal', 'set.name': 'Name (optional)', 'set.daily': 'Minutes per day',
    'set.targetOverall': 'Target overall band', 'set.targetSection': 'Minimum band per section',
    'set.targetSectionHelp': 'Many universities set a minimum per section, for example 7 in three sections and 6 in the fourth.',
    'set.examDate': 'Exam date', 'set.deadline': 'Application deadline (optional)', 'set.deadlineHelp': 'If your programme has a deadline, you will see it on the home screen.',
    'set.voice': 'Voice and microphone', 'set.accent': 'Accent', 'set.accentHelp': 'Used for the Speaking examiner and to recognise your voice.',
    'set.voiceStatus': 'Browser speech-to-text: {stt} · Text-to-speech: {tts} · English voices available: {n}', 'set.tryVoice': 'Try voice',
    'set.ai': 'AI scoring (optional)', 'set.aiIntro': 'Paste your own API key to get an estimated band and corrections for Writing and Speaking. The key is stored only in this browser and sent only to the provider you choose. Each score costs a few cents on your account.',
    'set.aiNone': 'No AI (free)', 'set.provider': 'Provider', 'set.key': 'API key', 'set.keyHelp': 'Do not share your key.', 'set.getKey': 'Get a key',
    'set.model': 'Model', 'set.modelHelp': 'Leave empty to use {model}.', 'set.test': 'Test connection', 'set.testing': 'Testing…', 'set.testOk': 'Connection works.',
    'set.about': 'About', 'set.aboutBody': 'IELTS Practice Hub is a free, open-source project (MIT licence). Anyone can use it and contribute new questions.',
    'set.disclaimer': 'Not affiliated with IELTS, the British Council, IDP or Cambridge. All content is original and bands are estimates, not official results.',

    'onb.welcome': 'Practise until you reach your band', 'onb.welcomeSub': 'IELTS Academic Listening, Reading, Writing and Speaking, a daily plan and your progress on one track.',
    'onb.lang': 'Which language do you want for the app?', 'onb.goalTitle': 'Which band do you need?', 'onb.goalSub': 'Check the exact requirement of your university or application.',
    'onb.timeTitle': 'How much time do you have?', 'onb.examHelp': 'No date yet? Leave it empty and add it later.',
    'onb.nameTitle': 'What should we call you?', 'onb.nameHelp': 'Only used to greet you.', 'onb.privacy': 'Your data stays on this device: no accounts, no servers.', 'onb.finish': 'Start practising',

    'badge.first.n': 'First step', 'badge.first.d': 'Finish your first activity',
    'badge.diagnostic.n': 'Starting point', 'badge.diagnostic.d': 'Complete the diagnostic',
    'badge.streak3.n': '3-day streak', 'badge.streak3.d': 'Practise 3 days in a row',
    'badge.streak7.n': 'Full week', 'badge.streak7.d': 'Practise 7 days in a row',
    'badge.streak30.n': 'Unstoppable', 'badge.streak30.d': 'Practise 30 days in a row',
    'badge.listener.n': 'Sharp ears', 'badge.listener.d': '5 Listening practices',
    'badge.reader.n': 'Speed reader', 'badge.reader.d': '5 Reading practices',
    'badge.writer.n': 'Steady pen', 'badge.writer.d': '5 Writing tasks',
    'badge.speaker.n': 'Confident voice', 'badge.speaker.d': '10 Speaking sessions',
    'badge.vocab50.n': 'Word bank', 'badge.vocab50.d': 'Review 50 cards',
    'badge.band7.n': 'Band 7', 'badge.band7.d': 'Reach 7.0 in any section',
    'badge.target.n': 'Goal reached!', 'badge.target.d': 'Your overall band reaches your goal',
    'badge.mock.n': 'Trial by fire', 'badge.mock.d': 'Finish a full mock exam',
    'nav.learn': 'Learn',
    'learn.title': 'Learn', 'learn.sub': 'Short lessons in Spanish and English: grammar, structure and strategies for every part of the exam.',
    'learn.progress': '{done} of {total} lessons completed', 'learn.lessons': '{n} lessons', 'learn.min': '{n} min',
    'learn.next': 'Your next lesson', 'learn.nextWhy': 'Picked from your lowest section.', 'learn.start': 'Start', 'learn.continue': 'Continue',
    'learn.allDone': 'You have completed every lesson! Review them any time before the exam.',
    'learn.langLabel': 'Lesson language', 'learn.langBoth': 'Both',
    'learn.check': 'Check what you learned', 'learn.checkSub': 'Answer to finish the lesson.',
    'learn.correct': 'Correct!', 'learn.wrong': 'Not quite.', 'learn.answerAll': 'Answer every question to finish.',
    'learn.finish': 'Finish lesson', 'learn.again': 'Review again', 'learn.done': 'Lesson complete',
    'learn.score': '{score} of {total} correct', 'learn.reviewed': 'Review recorded: the time counts towards your daily goal.',
    'learn.nextLesson': 'Next lesson', 'learn.backModule': 'Back to module', 'learn.practice': 'Practise {skill}',
    'learn.moduleDone': 'Module complete', 'learn.lessonN': 'Lesson {n}', 'learn.listen': 'Listen in English',
    'learn.wrongLabel': 'Wrong', 'learn.rightLabel': 'Right', 'learn.template': 'Template',
    'learn.banner': 'Learn the structure and strategies for {skill} before you practise.', 'learn.bannerCta': 'See lessons',
    'learn.practiceBanner': 'New to IELTS? Learn how each section works and the grammar that is marked most.',
    'plan.lessonMeta': 'Lesson: {title}',
    'badge.scholar.n': 'Scholar', 'badge.scholar.d': 'Complete 10 lessons'
  }
};

const listeners = new Set();

export function lang() {
  const l = getState().profile.lang;
  return dict[l] ? l : 'en';
}

export function t(key, vars = {}) {
  const s = (dict[lang()] && dict[lang()][key]) ?? dict.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`));
}

export function setLang(code, notify = true) {
  update((s) => { s.profile.lang = code; });
  applyStatic();
  if (notify) listeners.forEach((fn) => fn(code));
}

export function onLangChange(fn) { listeners.add(fn); }

export function applyStatic() {
  document.documentElement.lang = lang();
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  const skip = document.querySelector('.skip');
  if (skip) skip.textContent = lang() === 'es' ? 'Saltar al contenido' : 'Skip to content';
}

export const KEYS = dict;
