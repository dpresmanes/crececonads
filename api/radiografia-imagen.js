// Subida de capturas de una radiografía (privada, clave del CRM). POST { slug, archivo: "fuga-1.png", base64 }.
// Responde la URL relativa que se usa en "imagenes[].url" (solo el nombre del archivo).
const { autorizado } = require("./_clave");
const { leerCuerpo, txt } = require("./_crm");
const R = require("./_radiografias");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!process.env.CRM_CLAVE || !process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ ok: false, motivo: "sin_configurar" });
  if (!autorizado(req)) return res.status(401).json({ ok: false, motivo: "clave" });
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  const b = leerCuerpo(req);
  const slug = txt(b.slug, 80), archivo = txt(b.archivo, 90).toLowerCase();
  if (!R.slugOk(slug) || !R.archivoOk(archivo)) return res.status(400).json({ ok: false, motivo: "slug o archivo inválido" });
  const buffer = Buffer.from(String(b.base64 || "").replace(/^data:[^,]+,/, ""), "base64");
  if (buffer.length < 100 || buffer.length > 3.5 * 1024 * 1024) return res.status(400).json({ ok: false, motivo: "imagen vacía o de más de 3,5 MB" });
  try {
    if (!(await R.leerDatos(slug))) return res.status(404).json({ ok: false, motivo: "no existe la radiografía" });
    await R.guardarImagen(slug, archivo, buffer);
    return res.status(200).json({ ok: true, url: archivo });
  } catch (e) {
    console.error("radiografia-imagen:", e && e.message);
    return res.status(500).json({ ok: false });
  }
};
