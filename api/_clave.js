// Claves del CRM (header x-crm-clave):
// - CRM_CLAVE: acceso total (el CRM de la web y el script de la compu).
// - CRM_CLAVE_NOTAS: solo para el agente de Instagram: leer la lista y agregar notas / próximo paso (ver api/crm.js).
const crypto = require("crypto");
function igual(dada, clave) {
  clave = String(clave || "");
  if (clave.length < 8 || dada.length !== clave.length) return false;
  return crypto.timingSafeEqual(Buffer.from(dada), Buffer.from(clave));
}
function nivel(req) {
  const dada = String(req.headers["x-crm-clave"] || "");
  if (igual(dada, process.env.CRM_CLAVE)) return "total";
  if (igual(dada, process.env.CRM_CLAVE_NOTAS)) return "notas";
  return null;
}
const autorizado = (req) => nivel(req) === "total";
module.exports = { autorizado, nivel };
