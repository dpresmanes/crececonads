// Clave del CRM (header x-crm-clave contra CRM_CLAVE), compartida por las entradas privadas.
const crypto = require("crypto");
function autorizado(req) {
  const clave = String(process.env.CRM_CLAVE || "");
  const dada = String(req.headers["x-crm-clave"] || "");
  if (clave.length < 8 || dada.length !== clave.length) return false;
  return crypto.timingSafeEqual(Buffer.from(dada), Buffer.from(clave));
}
module.exports = { autorizado };
