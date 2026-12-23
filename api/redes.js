// API del sector "Redes" del CRM (separada de api/crm.js: otros datos, otro archivo, mismo store privado de Blob).
//
// Claves (se mandan en un header; nunca van en la web ni en el repo):
// - x-crm-clave = CRM_CLAVE  → acceso total (el CRM de la web).
// - x-redes-clave = REDES_CLAVE → solo para los publicadores (tareas de Threads, X y LinkedIn): leer y marcar.
//   REDES_CLAVE es opcional: la crea y la carga Damián en Vercel y donde corra cada publicador.
//
// Rutas:
// - GET  /api/redes                       → { ok, piezas: [...] } ordenadas por "orden" (la cola, como la planilla).
// - GET  /api/redes?red=x&proxima=1       → { ok, red, pieza } la próxima pendiente con texto de esa red (o null).
// - PATCH /api/redes { id, red, estado, fecha, link, motivo }   → marcar ("publicado" con fecha y link, o "error" con motivo).
//   Con CRM_CLAVE también: texto, comentario (solo LinkedIn), y los datos de la pieza (tipo, titulo, url, fecha_web, orden).
// - POST /api/redes { tipo, titulo, url, fecha_web, redes: { threads: {texto}, x: {texto}, linkedin: {texto, comentario} } }
//   → agrega una pieza nueva arriba de lo pendiente; si la URL ya existe, actualiza los textos que vengan. Solo CRM_CLAVE.
//   { importar: [...] } carga varias de una vez (mismo formato), salteando URLs que ya están.
// Pieza: { id, orden, tipo, fecha_web, titulo, url, redes: { threads|x|linkedin: { texto, estado, fecha, link, motivo, comentario? } }, historial }
// Estados: pendiente | publicado | error | no_va. La primera vez que se abre (sin piezas) se carga la Cola migrada de la planilla.

const crypto = require("crypto");
const R = require("./_redes");

function igual(dada, clave) {
  dada = String(dada || ""); clave = String(clave || "");
  if (clave.length < 8 || dada.length !== clave.length) return false;
  return crypto.timingSafeEqual(Buffer.from(dada), Buffer.from(clave));
}
function acceso(req) {
  if (igual(req.headers["x-crm-clave"], process.env.CRM_CLAVE)) return "total";
  if (igual(req.headers["x-redes-clave"], process.env.REDES_CLAVE)) return "publicador";
  return null;
}
function cuerpo(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try { return JSON.parse(req.body || "{}"); } catch (e) { return {}; }
}

async function sembrar() {
  let semilla = [];
  try { semilla = require("./_redes-semilla.json"); } catch (e) { return []; }
  const out = [];
  for (const d of semilla) out.push(await R.guardar(Object.assign(R.nueva(d, d.orden), { historial: [{ fecha: R.ahora(), texto: "Migrada de la planilla Redes · CreceConAds" }] })));
  return out.sort((a, b) => a.orden - b.orden);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (!process.env.CRM_CLAVE || !process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ ok: false, motivo: "sin_configurar" });
  const nivel = acceso(req);
  if (!nivel) return res.status(401).json({ ok: false, motivo: "clave" });
  try {
    if (req.method === "GET") {
      let piezas = await R.todas();
      if (!piezas.length && nivel === "total") piezas = await sembrar();
      const red = String(req.query && req.query.red || "").toLowerCase();
      if (req.query && req.query.proxima) {
        if (!R.REDES.includes(red)) return res.status(400).json({ ok: false, motivo: "red" });
        return res.status(200).json({ ok: true, red, pieza: R.proxima(piezas, red) });
      }
      return res.status(200).json({ ok: true, piezas });
    }

    const b = cuerpo(req);
    if (req.method === "POST") {
      if (nivel !== "total") return res.status(403).json({ ok: false, motivo: "clave_limitada" });
      const piezas = await R.todas();
      const porUrl = new Map(piezas.map((p) => [p.url, p]));
      // Lo nuevo va arriba de lo pendiente: un "orden" menor que el de cualquier pieza con algo pendiente.
      const pend = piezas.filter((p) => R.REDES.some((r) => p.redes[r] && p.redes[r].estado === "pendiente"));
      let tope = pend.length ? Math.min(...pend.map((p) => p.orden)) : (piezas.length ? Math.max(...piezas.map((p) => p.orden)) + 1 : 1);
      const lista = Array.isArray(b.importar) ? b.importar.slice(0, 300) : [b];
      const hechas = [];
      for (const d of lista) {
        const url = R.urlLimpia(d.url);
        if (!url || !R.txt(d.titulo)) continue;
        const ya = porUrl.get(url);
        if (ya) {
          if (Array.isArray(b.importar)) continue;
          for (const r of R.REDES) if (d.redes && d.redes[r]) R.aplicarRed(ya, r, Object.fromEntries(Object.entries(d.redes[r]).filter(([k]) => k === "texto" || k === "comentario")));
          ya.historial.push({ fecha: R.ahora(), texto: "Textos actualizados" });
          hechas.push(await R.guardar(ya));
          continue;
        }
        tope -= 1;
        const p = R.nueva(d, tope);
        p.historial.push({ fecha: R.ahora(), texto: "Agregada a la cola" });
        porUrl.set(url, p);
        hechas.push(await R.guardar(p));
      }
      return res.status(200).json({ ok: true, piezas: hechas });
    }

    if (req.method === "PATCH") {
      const p = await R.leer(R.txt(b.id, 60));
      if (!p) return res.status(404).json({ ok: false });
      const red = String(b.red || "").toLowerCase();
      if (b.red && !R.REDES.includes(red)) return res.status(400).json({ ok: false, motivo: "red" });
      if (nivel === "publicador") {
        if (!red || !["publicado", "error"].includes(R.estadoValido(b.estado))) return res.status(403).json({ ok: false, motivo: "clave_limitada" });
        R.aplicarRed(p, red, { estado: b.estado, fecha: b.fecha || R.ahora(), link: b.link || "", motivo: b.motivo || "" });
      } else {
        if (red) R.aplicarRed(p, red, Object.fromEntries(["texto", "estado", "fecha", "link", "motivo", "comentario"].filter((k) => k in b).map((k) => [k, b[k]])));
        if ("tipo" in b) p.tipo = R.txt(b.tipo, 40);
        if ("titulo" in b) p.titulo = R.txt(b.titulo, 300);
        if ("url" in b) p.url = R.urlLimpia(b.url);
        if ("fecha_web" in b) p.fecha_web = R.txt(b.fecha_web, 10);
        if ("orden" in b && b.orden !== "" && Number.isFinite(Number(b.orden))) p.orden = Number(b.orden);
      }
      if (red && "estado" in b) {
        const e = p.redes[red];
        p.historial.push({ fecha: R.ahora(), texto: red + ": " + e.estado.replace("_", " ") + (e.motivo ? " (" + e.motivo + ")" : "") + (e.link ? " " + e.link : "") });
      }
      return res.status(200).json({ ok: true, pieza: await R.guardar(p) });
    }
    return res.status(405).json({ ok: false });
  } catch (e) {
    console.error("Redes:", e && e.message);
    return res.status(500).json({ ok: false, motivo: "error" });
  }
};
