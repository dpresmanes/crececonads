// API privada del CRM. Clave en la variable de entorno CRM_CLAVE (la carga Damián en Vercel); se manda en el header x-crm-clave.
// GET: todos los contactos. POST: crear (o importar con {importar:[...]}). PATCH: actualizar {id, ...campos, nota}. Campos de texto largo: notas y mensaje (texto listo para enviar), asunto para mail.
// DELETE: borrar {id} (baja definitiva).
// Con CRM_CLAVE_NOTAS (agente de Instagram): solo GET y PATCH con {id, nota, proximo_paso, proximo_fecha}; lo demás se ignora; POST y DELETE dan 403.
// Para que dos escrituras a la vez no se pisen, el PATCH relee el contacto justo antes de guardar y une el historial.

const { crear, leer, guardar, borrar, todos, limpiar, leerCuerpo, txt, ahora } = require("./_crm");
const RECORRIDO = require("../assets/recorrido.js");
const { nivel } = require("./_clave");


// Paso de entrega sin mensaje (o con datos sin completar): si ya hay link de la radiografía, arma el mensaje solo.
function completarEntrega(c) {
  if (String(c.paso) !== "2" || !c.radiografia_url) return;
  if (c.mensaje && !RECORRIDO.falta(c.mensaje)) return;
  Object.assign(c, RECORRIDO.mensajeEntrega(c));
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (!process.env.CRM_CLAVE || !process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ ok: false, motivo: "sin_configurar" });
  const acceso = nivel(req);
  if (!acceso) return res.status(401).json({ ok: false, motivo: "clave" });
  try {
    if (req.method === "GET") {
      const lista = await todos();
      lista.sort((a, b) => String(b.actualizado).localeCompare(String(a.actualizado)));
      return res.status(200).json({ ok: true, contactos: lista });
    }
    let b = leerCuerpo(req);
    if (acceso === "notas") {
      if (req.method !== "PATCH") return res.status(403).json({ ok: false, motivo: "clave_limitada" });
      b = { id: b.id, nota: b.nota, ...("proximo_paso" in b ? { proximo_paso: b.proximo_paso } : {}), ...("proximo_fecha" in b ? { proximo_fecha: b.proximo_fecha } : {}) };
    }
    if (req.method === "POST") {
      if (Array.isArray(b.importar)) {
        // Dedupe por Instagram, LinkedIn o web: si cualquiera ya existe, se saltea.
        const claves = (c) => [c.instagram, c.linkedin, c.web].map((v) => txt(v).toLowerCase().replace(/\/+$/, "")).filter(Boolean);
        const existentes = new Set((await todos()).flatMap(claves));
        let n = 0;
        for (const d of b.importar.slice(0, 500)) {
          const ks = claves(d);
          if (ks.some((k) => existentes.has(k))) continue;
          await crear(d, d.origen || "prospeccion", txt(d.nota_inicial, 500) || "Importado del pipeline de prospección");
          ks.forEach((k) => existentes.add(k)); n++;
        }
        return res.status(200).json({ ok: true, importados: n });
      }
      const c = await crear(b, b.origen || "otro", txt(b.nota, 500) || "Cargado a mano");
      return res.status(200).json({ ok: true, contacto: c });
    }
    if (req.method === "PATCH") {
      const c = await leer(txt(b.id, 60));
      if (!c) return res.status(404).json({ ok: false });
      const antes = c.etapa, entradas = [];
      if ("etapa" in b && limpiar(b, c).etapa !== antes) entradas.push({ fecha: ahora(), texto: "Etapa: " + antes + " → " + limpiar(b, c).etapa });
      if (txt(b.nota)) entradas.push({ fecha: ahora(), texto: txt(b.nota, 4000) });
      // Releer justo antes de guardar: se aplican solo los campos de este pedido sobre la versión más nueva
      // y el historial se une (por fecha y texto), así no se pierde la nota de otro que escribió a la vez.
      // Después de guardar se verifica: si otro guardó encima y se perdió lo nuestro, se vuelve a unir (hasta 3 veces).
      const clave = (h) => h.fecha + "|" + h.texto;
      let nuevo;
      for (let intento = 0; intento < 3; intento++) {
        const ultimo = (await leer(c.id)) || c;
        nuevo = limpiar(b, ultimo);
        const vistos = new Set(), historial = [];
        for (const h of [...(ultimo.historial || []), ...(c.historial || []), ...entradas]) {
          if (!vistos.has(clave(h))) { vistos.add(clave(h)); historial.push(h); }
        }
        nuevo.historial = historial.sort((x, y) => String(x.fecha).localeCompare(String(y.fecha)));
        completarEntrega(nuevo);
        await guardar(nuevo);
        if (!entradas.length) break;
        await new Promise((r) => setTimeout(r, 150 + Math.random() * 250));
        const control = await leer(c.id);
        const tiene = new Set(((control && control.historial) || []).map(clave));
        if (entradas.every((h) => tiene.has(clave(h)))) break;
      }
      return res.status(200).json({ ok: true, contacto: nuevo });
    }
    if (req.method === "DELETE") {
      const c = await leer(txt(b.id, 60));
      if (!c) return res.status(404).json({ ok: false });
      await borrar(c.id);
      return res.status(200).json({ ok: true, borrado: c.id });
    }
    return res.status(405).json({ ok: false });
  } catch (e) {
    console.error("CRM:", e && e.message);
    return res.status(502).json({ ok: false });
  }
};
