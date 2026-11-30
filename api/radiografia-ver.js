// Página pública (noindex) de una radiografía guardada: /radiografia/<slug> llega acá por la regla de vercel.json
// cuando no hay una página fija con ese nombre. Las imágenes se sirven desde ?img= (solo con el slug, que no se adivina).
const { radiografiaHtml } = require("./_radiografia");
const R = require("./_radiografias");

module.exports = async (req, res) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  const slug = String(req.query.slug || "").toLowerCase();
  try {
    if (req.query.img) {
      const im = await R.leerImagen(slug, String(req.query.img));
      if (!im) return res.status(404).send("No encontrada");
      res.setHeader("Content-Type", im.tipo);
      res.setHeader("Cache-Control", "private, max-age=86400");
      return res.status(200).send(im.buffer);
    }
    const d = await R.leerDatos(slug);
    if (!d) {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.status(404).send('<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>No encontrada</title><p style="font-family:sans-serif;padding:40px">Esta radiografía no existe o el link está incompleto. Escribile a Damián por WhatsApp.</p>');
    }
    const src = (u) => (/^(https?:)?\//.test(u) ? u : `/api/radiografia-ver?slug=${encodeURIComponent(slug)}&img=${encodeURIComponent(u)}`);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(radiografiaHtml(d, { src }));
  } catch (e) {
    console.error("radiografia-ver:", e && e.message);
    return res.status(500).send("Error");
  }
};
