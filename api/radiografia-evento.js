// Medición de la radiografía por lead: la página avisa cuando se abre y cuando tocan "Agendar".
// Se anota en el historial del contacto del CRM (una vez por día y por tipo). Las visitas con la cookie interna no cuentan.
const { todos, guardar, leerCuerpo, txt, ahora } = require("./_crm");
const RECORRIDO = require("../assets/recorrido.js");

const TEXTO = { abrio: "Abrió la radiografía", agendar: "Tocó agendar en la radiografía" };
const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  if (/(?:^|;\s*)cca_interno=1/.test(String(req.headers.cookie || ""))) return res.status(200).json({ ok: true, interno: true });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(200).json({ ok: true });
  const b = leerCuerpo(req);
  const slug = txt(b.slug, 80).toLowerCase();
  const evento = TEXTO[b.evento] ? b.evento : "";
  if (!/^[a-z0-9-]+-[a-z0-9]{4}$/.test(slug) || !evento) return res.status(400).json({ ok: false });
  try {
    const url = "https://crececonads.site/radiografia/" + slug;
    const lista = await todos();
    let c = lista.find((x) => String(x.radiografia_url || "").replace(/\/+$/, "") === url);
    if (!c) {
      // Primera vez: se vincula sola con el contacto de la misma marca (el slug es la marca + un código).
      const marca = norm(slug.replace(/-[a-z0-9]{4}$/, ""));
      const cand = lista.filter((x) => !x.radiografia_url && marca.length >= 4 && (norm(x.marca).includes(marca) || norm(x.web).includes(marca) || norm(x.instagram).includes(marca)));
      if (cand.length !== 1) return res.status(200).json({ ok: true, vinculado: false });
      c = cand[0]; c.radiografia_url = url;
      if (String(c.paso) === "2" && (!c.mensaje || RECORRIDO.falta(c.mensaje))) Object.assign(c, RECORRIDO.mensajeEntrega(c));
    }
    c.historial = Array.isArray(c.historial) ? c.historial : [];
    const hoy = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
    const ya = c.historial.some((h) => h.texto === TEXTO[evento] && new Date(new Date(h.fecha).getTime() - 3 * 3600e3).toISOString().slice(0, 10) === hoy);
    if (!ya) c.historial.push({ fecha: ahora(), texto: TEXTO[evento] });
    await guardar(c);
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(200).json({ ok: false });
  }
};
