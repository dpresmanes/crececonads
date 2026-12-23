// Recorrido de los leads de la radiografía: plantillas y pasos en UN solo lugar.
// Lo usan el servidor (api/lead.js y api/crm.js, con require) y el CRM en el navegador (window.RECORRIDO).
// Para cambiar un texto, se edita acá. [corchetes] = dato que se completa solo. Sin precios ni promesas de resultados.
(function (raiz, f) {
  if (typeof module !== "undefined" && module.exports) module.exports = f();
  else raiz.RECORRIDO = f();
})(typeof self !== "undefined" ? self : this, function () {
  var PLANTILLAS = {
    A1: "Hola [nombre], soy Damián de CreceConAds. Recibí tu pedido de radiografía para [web]. El [día] te mando las 3 fugas por acá. ¿Hay algo en particular que te preocupe de tus anuncios?",
    A2: "[nombre], acá va tu radiografía 👇 [link]. La fuga [número] es la que yo atacaría primero. ¿Te hace sentido lo que encontré?",
    A3: "[nombre], ¿pudiste ver la radiografía? Si querés, la fuga [número] la vemos en 15 minutos y te muestro cómo se arregla: https://crececonads.site/agendar",
    A5: "[nombre], ¿estarías en contra de que lo veamos 15 minutos esta semana? Te propongo [día] o [día].",
    A6: "[nombre], no quiero llenarte de mensajes. ¿Lo retomamos más adelante o preferís que lo deje acá? Las dos están perfectas.",
    B1: "Hola [nombre], soy Damián de CreceConAds. Recibí tu pedido de radiografía para [web]. El [día] te mando por acá las fugas que encuentre mirando tu tienda, tu Instagram y tus anuncios. ¿Hoy los anuncios los manejás vos o alguien más?",
    B2: "[nombre], acá va lo que encontré en [marca] 👇 [link]. Es lo primero que yo arreglaría. ¿Te hace sentido?",
    B3: "[nombre], ¿pudiste verlo? Si te sirve, te cuento cómo lo resolvería yo.",
  };

  // Pasos de cada recorrido. "dias": días después de la entrega (los pasos 1 y 2 usan otras fechas).
  // "etapa": etapa del CRM una vez que se marca "Enviado" en ese paso.
  var PASOS = {
    A: [
      { n: 1, nombre: "Confirmación", plantilla: "A1", etapa: "Contactado" },
      { n: 2, nombre: "Entrega", plantilla: "A2", etapa: "Ideas enviadas" },
      { n: 3, nombre: "Seguimiento 1", plantilla: "A3", dias: 2, etapa: "Ideas enviadas" },
      { n: 4, nombre: "Seguimiento 2", plantilla: "", dias: 4, etapa: "Ideas enviadas", sin_plantilla: "Seguimiento 2: escribir una observación nueva (la prepara el CEO)" },
      { n: 5, nombre: "Seguimiento 3", plantilla: "A5", dias: 7, etapa: "Ideas enviadas" },
      // Al mandar el cierre no se pierde todavía: se espera 5 días la respuesta (ver siguiente y cerrarSinRespuesta).
      { n: 6, nombre: "Cierre amable", plantilla: "A6", dias: 14, etapa: "Ideas enviadas" },
    ],
    B: [
      { n: 1, nombre: "Confirmación", plantilla: "B1", etapa: "Contactado" },
      { n: 2, nombre: "Entrega", plantilla: "B2", etapa: "Ideas enviadas" },
      { n: 3, nombre: "Seguimiento", plantilla: "B3", dias: 4, etapa: "Ideas enviadas" },
    ],
  };

  // Feriados nacionales de Argentina. Fijos (mes-día) y los que cambian de fecha cada año (fecha completa).
  var FERIADOS = ["01-01", "03-24", "04-02", "05-01", "05-25", "06-20", "07-09", "12-08", "12-25"];
  var FERIADOS_MOVILES = [
    // 2026 (calendario oficial, Resolución 164/2025): Carnaval, Viernes Santo y trasladables ya movidos.
    "2026-02-16", "2026-02-17", "2026-04-03", "2026-06-15", "2026-08-17", "2026-10-12", "2026-11-23",
    // 2027: Carnaval y Viernes Santo por la fecha de Pascua (28/3); trasladables según la ley 27.399
    // (martes y miércoles al lunes anterior; jueves y viernes al lunes siguiente). Revisar cuando salga el decreto 2027.
    "2027-02-08", "2027-02-09", "2027-03-26", "2027-06-21", "2027-08-16", "2027-10-11",
  ];
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

  function hoy() { return new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10); } // fecha de Argentina
  function sumar(f, n) { var d = new Date(f + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function habil(f) { var d = new Date(f + "T12:00:00Z").getUTCDay(); return d !== 0 && d !== 6 && FERIADOS.indexOf(f.slice(5)) < 0 && FERIADOS_MOVILES.indexOf(f) < 0; }
  function sumarHabiles(f, n) { var x = f; while (n > 0) { x = sumar(x, 1); if (habil(x)) n--; } return x; }
  function diaTexto(f) { return "el " + DIAS[new Date(f + "T12:00:00Z").getUTCDay()]; }
  function nombreCorto(c) { return String(c.nombre || c.marca || "").trim().split(/\s+/)[0] || ""; }
  function webCorta(c) { return String(c.web || "").trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, ""); }

  // Completa una plantilla. Lo que falta queda entre corchetes y el CRM no deja copiarlo hasta completarlo.
  function armar(clave, c, extra) {
    extra = extra || {};
    var t = PLANTILLAS[clave] || "";
    var dias = extra.dias || [];
    var i = 0;
    t = t.replace(/\[día\]/g, function (m) { var d = dias[i++]; return d ? d : m; });
    // "El [día]" al principio de una oración ya trae la palabra: "El martes".
    t = t.replace(/El el /g, "El ");
    var rep = { "[nombre]": nombreCorto(c), "[web]": webCorta(c), "[marca]": String(c.marca || "").trim(), "[link]": String(c.radiografia_url || "").trim(), "[número]": String(c.fuga_primero || "").trim() };
    Object.keys(rep).forEach(function (k) { if (rep[k]) t = t.split(k).join(rep[k]); });
    return t;
  }
  // Primer mensaje: si no sabemos de dónde vino (no es pauta, IA ni prospección), se pregunta.
  var PREGUNTA_ORIGEN = " Y una pregunta rápida: ¿cómo nos conociste?";
  function origenDesconocido(c) { return ["", "web", "otro"].indexOf(String(c.origen || "")) !== -1; }
  function falta(texto) { return /\[(nombre|web|marca|link|número|día)\]/.test(String(texto || "")); }

  function paso(c) {
    var r = PASOS[c.recorrido]; var n = Number(c.paso) || 0;
    return r && n ? r[n - 1] : null;
  }
  function textoPaso(c) {
    var p = paso(c); if (!p) return "";
    return "Paso " + p.n + " de " + PASOS[c.recorrido].length + " · " + p.nombre + (c.espera === "cierre" ? ", esperando respuesta" : "") + " (recorrido " + (c.recorrido === "A" ? "A · califica" : "B · no califica") + ")";
  }

  // Estado inicial de un lead nuevo (al entrar por el formulario).
  function inicio(c, calificado) {
    var r = calificado ? "A" : "B", f = hoy();
    var entrega = sumarHabiles(f, 2);
    var base = { recorrido: r, paso: "1", entrega_prevista: entrega, calificado: calificado ? "si" : "no" };
    return Object.assign(base, {
      proximo_paso: "Enviar confirmación", proximo_fecha: f,
      mensaje: armar(r + "1", c, { dias: [diaTexto(entrega)] }) + (origenDesconocido(c) ? PREGUNTA_ORIGEN : ""),
    });
  }

  // Mensaje del paso de entrega: solo si ya hay link de la radiografía.
  function mensajeEntrega(c) {
    if (!c.radiografia_url) return { mensaje: "", proximo_paso: "Falta cargar la radiografía" };
    return { mensaje: armar(c.recorrido + "2", c), proximo_paso: "Mandar la radiografía" };
  }

  // Qué cambia al tocar "Enviado" en un contacto con recorrido activo. Devuelve los cambios para el PATCH.
  function siguiente(c) {
    var r = PASOS[c.recorrido], n = Number(c.paso) || 0, p = paso(c);
    if (!r || !p) return null;
    var f = hoy(), cambios = { mensaje: "", asunto: "" };
    // Esperando respuesta al cierre: avanzar = cerrar sin respuesta.
    if (c.espera === "cierre") return cerrarSinRespuesta(c);
    if (p.etapa && ["Ganado", "Perdido"].indexOf(c.etapa) < 0) cambios.etapa = p.etapa;
    if (n === 2) cambios.entregada = f;
    var entregada = n === 2 ? f : (c.entregada || f);
    var sig = r[n]; // paso siguiente (índice n = paso n+1)
    if (n === 1) {
      var e = mensajeEntrega(c);
      return Object.assign(cambios, { paso: "2", proximo_fecha: c.entrega_prevista && c.entrega_prevista > f ? c.entrega_prevista : f }, e);
    }
    if (!sig) {
      // Fin del recorrido. A: después del cierre amable se esperan 5 días la respuesta, sin pasar a Perdido todavía.
      if (c.recorrido === "A") return Object.assign(cambios, { etapa: "Ideas enviadas", espera: "cierre", proximo_paso: "Esperar respuesta al cierre", proximo_fecha: sumar(f, 5) });
      return Object.assign(cambios, { paso: "", etapa: "Contactado", proximo_paso: "Volver a escribir", proximo_fecha: sumar(f, 90) });
    }
    var fecha = sumar(entregada, sig.dias || 0);
    if (fecha < f) fecha = f;
    var extra = {};
    if (sig.plantilla === "A5") { var d1 = sumarHabiles(fecha, 1), d2 = sumarHabiles(d1, 1); extra.dias = [diaTexto(d1), diaTexto(d2)]; }
    return Object.assign(cambios, {
      paso: String(sig.n), proximo_fecha: fecha,
      proximo_paso: sig.plantilla ? sig.nombre + ": mandar el mensaje" : sig.sin_plantilla,
      mensaje: sig.plantilla ? armar(sig.plantilla, Object.assign({}, c, cambios), extra) : "",
    });
  }

  // Pasaron los 5 días después del cierre y no respondió: Perdido por "sin respuesta" y volver a escribir en 90 días.
  function cerrarSinRespuesta(c) {
    return { paso: "", espera: "", mensaje: "", etapa: "Perdido", motivo_perdida: "sin respuesta", proximo_paso: "Volver a escribir", proximo_fecha: sumar(hoy(), 90) };
  }

  return { PREGUNTA_ORIGEN: PREGUNTA_ORIGEN, origenDesconocido: origenDesconocido, cerrarSinRespuesta: cerrarSinRespuesta, PLANTILLAS: PLANTILLAS, PASOS: PASOS, armar: armar, falta: falta, paso: paso, textoPaso: textoPaso, inicio: inicio, mensajeEntrega: mensajeEntrega, siguiente: siguiente, sumarHabiles: sumarHabiles, diaTexto: diaTexto, hoy: hoy };
});
