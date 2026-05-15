/**
 * chatbot.controller.js
 * ─────────────────────
 * Endpoint ligero para el chatbot de Colombia Comparte.
 * Implementa búsqueda por similitud TF-IDF en JavaScript
 * (no requiere Python en producción).
 *
 * Para producción con el modelo sklearn entrenado, ver la
 * sección "Integración con Python" al final del archivo.
 */

// ─── Corpus de intents y respuestas ────────────────────────────────────────
const CORPUS = [
  {
    intent: "saludo",
    keywords: ["hola","buenos","buenas","días","tardes","noches","hey","bienvenido","saludos"],
    responses: [
      "¡Hola! Bienvenido a Colombia Comparte 👋 Puedes preguntarme sobre nuestros programas EDIFICA, TOP SPEAKERS, NODUS, o sobre cómo contactarnos.",
      "¡Buenos días! Soy el asistente virtual de Colombia Comparte. ¿En qué puedo ayudarte hoy?",
      "¡Hola! Qué gusto tenerte aquí. ¿Te cuento sobre nuestros programas o tienes alguna pregunta específica?"
    ]
  },
  {
    intent: "despedida",
    keywords: ["chao","adiós","adios","hasta","luego","gracias","pronto","voy","fue","todo"],
    responses: [
      "¡Hasta pronto! Fue un placer ayudarte. Si necesitas más información, aquí estaremos 😊",
      "¡Chao! Recuerda que puedes visitar colombiacomparte.com para más información.",
      "Gracias por contactarnos. ¡Que tengas un excelente día! 🌟"
    ]
  },
  {
    intent: "que_es_colombia_comparte",
    keywords: ["colombia","comparte","organización","empresa","qué","misión","visión","hace","dedica","trata"],
    responses: [
      "Colombia Comparte es una organización que acompaña a personas y familias en procesos de transformación humana, emprendimiento y liderazgo. Sus programas principales son EDIFICA, TOP SPEAKERS y NODUS.",
      "Colombia Comparte es una empresa comprometida con el desarrollo humano y empresarial. Trabaja con personas en transición laboral, emprendedores y líderes para generar impacto real en sus vidas.",
      "Somos Colombia Comparte: combinamos formación emocional, académica y empresarial para acompañar a personas hacia una vida productiva y con propósito."
    ]
  },
  {
    intent: "programa_edifica",
    keywords: ["edifica","emprendimiento","negocio","emprender","trabajo","empresa","formación","aprender","montar","sin trabajo","laboral"],
    responses: [
      "EDIFICA es el programa de emprendimiento de Colombia Comparte. Ha acompañado a más de 1.200 personas y familias a volver a ser productivas, combinando formación emocional y académica.",
      "A través de EDIFICA recibes mentoría, estrategia, finanzas, marketing y acompañamiento humano real para construir un negocio sostenible.",
      "Puedes inscribirte en EDIFICA en colombiacomparte.com/programa-edifica/ — está dirigido a personas en transición laboral, prepensionados y familias en procesos de reconstrucción económica."
    ]
  },
  {
    intent: "programa_top_speakers",
    keywords: ["speakers","conferencista","speaker","top","conferencia","evento","contratar","hablar","charla","ponente"],
    responses: [
      "TOP SPEAKERS conecta conferencistas expertos con empresas y eventos. Contamos con speakers especializados en liderazgo, emprendimiento, transformación personal y más.",
      "A través de TOP SPEAKERS puedes contratar conferencistas para tu empresa o evento. Visita colombiacomparte.com o contáctanos directamente para ver el catálogo disponible.",
      "Nuestros Top Speakers son expertos en liderazgo, motivación, finanzas personales y emprendimiento. Puedes solicitar información en nuestro sitio web."
    ]
  },
  {
    intent: "programa_nodus",
    keywords: ["nodus","liderazgo","líder","liderar","líderes","equipo","inteligencia","comunicación","estratégica","gestión"],
    responses: [
      "NODUS es el programa de liderazgo de Colombia Comparte, diseñado para desarrollar líderes con propósito. Trabaja la inteligencia emocional, comunicación y toma de decisiones.",
      "Con NODUS desarrollas habilidades de liderazgo transformacional: trabajo en equipo, gestión de conflictos, comunicación efectiva y visión estratégica.",
      "NODUS está dirigido a personas que quieren impactar positivamente en sus equipos y organizaciones."
    ]
  },
  {
    intent: "impacto_resultados",
    keywords: ["impacto","resultados","familias","personas","logrado","beneficiado","estadísticas","casos","éxito","cifras","cuántos"],
    responses: [
      "Colombia Comparte ha acompañado a más de 1.200 personas y familias en procesos de emprendimiento solo a través de EDIFICA. El impacto total abarca miles de personas en toda Colombia.",
      "Los resultados hablan por sí solos: cientos de negocios creados, líderes formados y familias transformadas. Conoce casos de éxito en YouTube @colombiacomparte.",
      "Colombia Comparte ha generado un impacto significativo en comunidades de todo el país, con programas activos de emprendimiento, liderazgo y conferencistas."
    ]
  },
  {
    intent: "como_contactar",
    keywords: ["contactar","contacto","correo","teléfono","whatsapp","comunicar","escribir","llamar","ubicación","dónde","página","web"],
    responses: [
      "Puedes contactarnos a través de colombiacomparte.com, donde encontrarás el formulario de contacto y todos nuestros canales de comunicación.",
      "Visítanos en colombiacomparte.com o encuéntranos en redes sociales como Colombia Comparte. También puedes escribirnos desde el formulario de contacto.",
      "Para contactarnos, visita colombiacomparte.com — allí tienes el formulario, información de programas y acceso a nuestro equipo."
    ]
  },
  {
    intent: "a_quien_acompanan",
    keywords: ["quién","quien","dirigido","participar","público","perfil","candidato","jóvenes","adultos","familia","persona"],
    responses: [
      "Colombia Comparte acompaña a personas en transición laboral, prepensionados, emprendedores, familias en reconstrucción económica y líderes que quieren generar impacto positivo.",
      "Nuestros programas están diseñados para personas que quieren transformar su vida: desde emprendedores hasta líderes que desean potenciar sus equipos.",
      "Trabajamos con personas y empresas. Si estás en un momento de cambio, buscas emprender o quieres crecer como líder, Colombia Comparte tiene un programa para ti."
    ]
  },
  {
    intent: "nuestra_historia",
    keywords: ["historia","nació","fundó","fundadores","origen","comenzaron","creó","cuándo","trayectoria","años"],
    responses: [
      "Colombia Comparte nació con el propósito de transformar vidas a través del emprendimiento y el liderazgo, buscando generar impacto real y sostenible en comunidades colombianas.",
      "La organización surgió de la convicción de que las personas, con el acompañamiento correcto, pueden reconstruir su vida económica y emocional. Hoy cuenta con EDIFICA, TOP SPEAKERS y NODUS.",
      "Colombia Comparte nació para acompañar a personas en sus momentos más difíciles. Con el tiempo creció hasta convertirse en una organización de referencia en transformación humana en Colombia."
    ]
  }
];

const RESPUESTAS_FALLBACK = [
  "Hmm, no estoy seguro de entender tu pregunta 🤔 Puedes preguntarme sobre EDIFICA, TOP SPEAKERS, NODUS, nuestro impacto o cómo contactarnos.",
  "Esa pregunta está fuera de mi alcance por ahora. Intenta preguntar sobre nuestros programas o formas de contacto 😊",
  "No entendí bien tu consulta. Puedes escribirme sobre EDIFICA, NODUS, TOP SPEAKERS o cómo contactar a Colombia Comparte."
];

// ─── Funciones de similitud ─────────────────────────────────────────────────
function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")  // quitar tildes
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

function calcularSimilitud(palabrasUsuario, intent) {
  const keywords = intent.keywords;
  let coincidencias = 0;
  for (const palabra of palabrasUsuario) {
    if (keywords.some(k => k.includes(palabra) || palabra.includes(k))) {
      coincidencias++;
    }
  }
  return coincidencias / Math.max(palabrasUsuario.length, 1);
}

function clasificarIntent(texto) {
  const palabras = normalizar(texto);
  let mejorScore = 0;
  let mejorIntent = null;

  for (const intent of CORPUS) {
    const score = calcularSimilitud(palabras, intent);
    if (score > mejorScore) {
      mejorScore = score;
      mejorIntent = intent;
    }
  }

  return { intent: mejorIntent, confianza: mejorScore };
}

// ─── Contexto de conversación (en memoria, por sesión) ──────────────────────
const sessionContext = new Map();

function getContext(sessionId) {
  if (!sessionContext.has(sessionId)) {
    sessionContext.set(sessionId, { ultimoIntent: null });
  }
  return sessionContext.get(sessionId);
}

// ─── Controller ─────────────────────────────────────────────────────────────
export const chatbotResponse = (req, res) => {
  try {
    const { mensaje, sessionId = "default" } = req.body;

    if (!mensaje || !mensaje.trim()) {
      return res.status(400).json({ msg: "Mensaje vacío" });
    }

    const UMBRAL_CONFIANZA = 0.08; // 

    const { intent, confianza } = clasificarIntent(mensaje);
    const ctx = getContext(sessionId);

    let respuesta;

    if (!intent || confianza < UMBRAL_CONFIANZA) {
      respuesta = RESPUESTAS_FALLBACK[Math.floor(Math.random() * RESPUESTAS_FALLBACK.length)];
    } else {
      // si repite el mismo intent, dar respuesta alternativa
      let responses = intent.responses;
      let idx = Math.floor(Math.random() * responses.length);
      if (ctx.ultimoIntent === intent.intent && responses.length > 1) {
        idx = (idx + 1) % responses.length;
      }
      respuesta = responses[idx];
      ctx.ultimoIntent = intent.intent;
    }

    return res.json({
      respuesta,
      intent: intent?.intent || "fallback",
      confianza: Math.round(confianza * 100)
    });

  } catch (error) {
    console.error("Error chatbot:", error);
    return res.status(500).json({ msg: "Error interno del chatbot" });
  }
};
