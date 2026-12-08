// Client-side mock "agent" — runs entirely in the browser, no server needed.
// Used by the PWA and the Capacitor iOS build.
(function () {
  "use strict";

  const GENERIC = [
    "¡Claro que sí! Déjame pensarlo un momento…\n\nLo que te sugiero es empezar por dividir el problema en partes más pequeñas. Así podemos abordar cada parte de forma ordenada y asegurarnos de no dejarnos nada.",
    "¡Buena pregunta! Por lo que sé, hay varios enfoques que podríamos tomar aquí:\n\n1. **Primer enfoque**: centrarnos en lo esencial y construir hacia afuera\n2. **Segundo enfoque**: empezar por la experiencia de usuario y trabajar hacia atrás\n3. **Tercer enfoque**: un método iterativo, probando sobre la marcha\n\n¿Cuál te encaja más?",
    "Lo he mirado y esto es lo que encontré:\n\nLa clave está en entender el patrón que hay por debajo. Una vez lo ves, la solución se vuelve mucho más sencilla.\n\n¿Quieres que profundice en algún aspecto concreto?",
    "¡Por supuesto! Aquí tienes un plan paso a paso:\n\n1. Reunir todos los requisitos y restricciones\n2. Crear un primer borrador o prototipo\n3. Pedir feedback cuanto antes\n4. Iterar y refinar\n5. Pulir y entregar\n\n¿Empezamos por el paso 1?",
    "Es una perspectiva interesante. Déjame construir sobre esa idea…\n\n¿Y si combinamos tu enfoque con un marco más estructurado? Así tendríamos lo mejor de ambos mundos: creatividad y fiabilidad.\n\nAsí quedaría en la práctica:",
  ];

  const BY_TOPIC = {
    saludo: "¡Hola! Soy Orbeo AI, tu agente personal. Puedo ayudarte a organizar tu día, redactar mensajes, buscar cosas y mucho más. ¿Por dónde empezamos?",
    email: "Claro, te ayudo con el email. Cuéntame:\n\n1. ¿A quién va dirigido?\n2. ¿Cuál es el tono (formal, cercano)?\n3. ¿Qué quieres transmitir?\n\nCon eso te preparo un borrador listo para enviar.",
    dia: "Vamos a organizar tu día. Un buen punto de partida:\n\n1. **Lo importante primero**: 2-3 tareas que de verdad muevan la aguja\n2. **Bloques de foco**: reserva tramos sin interrupciones\n3. **Margen**: deja huecos para imprevistos\n\n¿Me cuentas qué tienes pendiente hoy y lo ordenamos juntos?",
    plan: "Me encanta planificar. Dime el objetivo y el plazo, y te armo un plan por fases con hitos claros. ¿Cuál es la meta?",
    compra: "Puedo ayudarte a comprar. Dime qué buscas y un presupuesto aproximado, y te traigo opciones. Antes de pagar nada, siempre te pido que lo apruebes tú.",
    viaje: "¡Un viaje! Para empezar necesito:\n\n1. Destino y fechas\n2. Presupuesto\n3. Con quién viajas\n\nCon eso te preparo un itinerario y busco vuelos y alojamiento.",
  };

  let idx = 0;

  function pick(userText) {
    const t = (userText || "").toLowerCase();
    if (/\b(hola|buenas|hey|qué tal|que tal|saludos)\b/.test(t)) return BY_TOPIC.saludo;
    if (/\b(email|correo|mensaje|escrib|redact)/.test(t)) return BY_TOPIC.email;
    if (/\b(d[ií]a|agenda|organiz|tarea|rutina)/.test(t)) return BY_TOPIC.dia;
    if (/\b(plan|planific|proyecto|objetivo|meta)/.test(t)) return BY_TOPIC.plan;
    if (/\b(compr|comprar|pedido|tienda|producto|precio)/.test(t)) return BY_TOPIC.compra;
    if (/\b(viaj|vuelo|hotel|vacacion|destino)/.test(t)) return BY_TOPIC.viaje;
    const r = GENERIC[idx % GENERIC.length];
    idx++;
    return r;
  }

  // Streams the answer word-by-word via a callback, mimicking the real agent.
  // onDelta(accumulatedText), onDone(fullText). Returns a cancel function.
  function streamResponse(userText, onDelta, onDone) {
    const full = pick(userText);
    const words = full.split(" ");
    let i = 0;
    let acc = "";
    let cancelled = false;
    // small "thinking" delay before the first word
    const thinkMs = 450 + Math.random() * 400;
    let timer = setTimeout(function tick() {
      if (cancelled) return;
      acc += (acc ? " " : "") + words[i];
      i++;
      onDelta(acc);
      if (i < words.length) {
        timer = setTimeout(tick, 28 + Math.random() * 30);
      } else {
        onDone(acc);
      }
    }, thinkMs);
    return function cancel() {
      cancelled = true;
      clearTimeout(timer);
    };
  }

  window.OrbeoMock = { streamResponse, pick };
})();
