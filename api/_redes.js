// Sector "Redes" del CRM: cola de piezas de la web (guía, recurso, novedad) con un bloque por red (Threads, X, LinkedIn).
// Guardado aparte de los contactos: Vercel Blob (mismo store privado), un archivo por pieza en redes/piezas/<id>.json.
// Nada de esto toca crm/contactos ni el contrato de api/crm.js.
const { put, get, list } = require("@vercel/blob");
const crypto = require("crypto");

const PREFIJO = "redes/piezas/";
const REDES = ["threads", "x", "linkedin"];
const ESTADOS = ["pendiente", "publicado", "error", "no_va"];
const TIPOS = ["Guía", "Recurso", "Novedad Meta", "Novedad IA"];

const txt = (v, max = 400) => String(v == null ? "" : v).trim().slice(0, max);
const ahora = () => new Date().toISOString();
const nuevoId = () => Date.now().toString(36) + "-" + crypto.randomBytes(3).toString("hex");
const urlLimpia = (u) => txt(u, 400).replace(/[?#].*$/, "").replace(/\/+$/, "");

function estadoValido(e) {
  e = String(e || "").toLowerCase().trim().replace(/\s+/g, "_");
  if (e === "no_va" || e === "nova") return "no_va";
  return ESTADOS.includes(e) ? e : "";
}

// Aplica sobre la red `r` de la pieza `p` los campos que vengan en `d` (texto, estado, fecha, link, motivo, comentario).
function aplicarRed(p, r, d) {
  const b = { ...(p.redes[r] || { texto: "", estado: "pendiente", fecha: "", link: "", motivo: "" }) };
  if ("texto" in d) b.texto = txt(d.texto, 6000);
  if ("estado" in d && estadoValido(d.estado)) b.estado = estadoValido(d.estado);
  if ("fecha" in d) b.fecha = txt(d.fecha, 40);
  if ("link" in d) b.link = txt(d.link, 400);
  if ("motivo" in d) b.motivo = txt(d.motivo, 400);
  if (r === "linkedin" && "comentario" in d) b.comentario = txt(d.comentario, 1000);
  if (b.estado !== "error") b.motivo = "";
  p.redes[r] = b;
  return p;
}

function nueva(d, orden) {
  const p = {
    id: nuevoId(), creado: ahora(), orden: d.orden != null && d.orden !== "" && Number.isFinite(Number(d.orden)) ? Number(d.orden) : orden,
    tipo: TIPOS.includes(d.tipo) ? d.tipo : txt(d.tipo, 40), fecha_web: txt(d.fecha_web, 10), titulo: txt(d.titulo, 300), url: urlLimpia(d.url),
    redes: {}, historial: [],
  };
  for (const r of REDES) aplicarRed(p, r, (d.redes && d.redes[r]) || {});
  return p;
}

async function guardar(p) {
  p.actualizado = ahora();
  await put(PREFIJO + p.id + ".json", JSON.stringify(p), {
    access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json",
  });
  return p;
}

async function leer(id) {
  const r = await get(PREFIJO + String(id).replace(/[^a-z0-9-]/g, "") + ".json", { access: "private", useCache: false });
  if (!r) return null;
  return JSON.parse(await new Response(r.stream).text());
}

async function todas() {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix: PREFIJO, cursor, limit: 1000 });
    cursor = r.hasMore ? r.cursor : undefined;
    for (let i = 0; i < r.blobs.length; i += 20) {
      const parte = await Promise.all(r.blobs.slice(i, i + 20).map(async (b) => {
        const g = await get(b.pathname, { access: "private", useCache: false });
        return g ? JSON.parse(await new Response(g.stream).text()) : null;
      }));
      out.push(...parte.filter(Boolean));
    }
  } while (cursor);
  return out.sort((a, b) => a.orden - b.orden);
}

// La próxima pieza para una red: estado pendiente, con texto, la de menor "orden" (igual que la planilla).
function proxima(piezas, r) {
  return piezas.filter((p) => p.redes[r] && p.redes[r].estado === "pendiente" && String(p.redes[r].texto || "").trim())
    .sort((a, b) => a.orden - b.orden)[0] || null;
}

module.exports = { REDES, ESTADOS, TIPOS, txt, ahora, urlLimpia, estadoValido, aplicarRed, nueva, guardar, leer, todas, proxima };
