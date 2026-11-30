// Radiografías guardadas en el almacenamiento privado (mismo store que el CRM):
// crm/radiografias/<slug>.json (contenido) y crm/radiografias/img/<slug>/<archivo> (capturas).
const { put, get } = require("@vercel/blob");
const crypto = require("crypto");

const PREFIJO = "crm/radiografias/";
const TIPOS = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };
const slugOk = (s) => /^[a-z0-9-]+-[a-z0-9]{4}$/.test(String(s || ""));
const archivoOk = (s) => /^[a-z0-9][a-z0-9._-]{0,80}\.(png|jpe?g|webp)$/i.test(String(s || ""));

function nuevoSlug(marca) {
  const base = String(marca || "radiografia").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "radiografia";
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  const cod = Array.from(crypto.randomBytes(4), (b) => abc[b % abc.length]).join("");
  return base + "-" + cod;
}

async function guardarDatos(slug, d) {
  await put(PREFIJO + slug + ".json", JSON.stringify(d), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
}
async function leerDatos(slug) {
  if (!slugOk(slug)) return null;
  const r = await get(PREFIJO + slug + ".json", { access: "private", useCache: false });
  return r ? JSON.parse(await new Response(r.stream).text()) : null;
}
async function guardarImagen(slug, archivo, buffer) {
  const ext = archivo.split(".").pop().toLowerCase();
  await put(PREFIJO + "img/" + slug + "/" + archivo, buffer, { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: TIPOS[ext] });
}
async function leerImagen(slug, archivo) {
  if (!slugOk(slug) || !archivoOk(archivo)) return null;
  const r = await get(PREFIJO + "img/" + slug + "/" + archivo, { access: "private" });
  if (!r) return null;
  return { buffer: Buffer.from(await new Response(r.stream).arrayBuffer()), tipo: TIPOS[archivo.split(".").pop().toLowerCase()] };
}

module.exports = { nuevoSlug, guardarDatos, leerDatos, guardarImagen, leerImagen, slugOk, archivoOk };
