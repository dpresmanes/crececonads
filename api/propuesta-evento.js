// Medición de la propuesta comercial por lead (/propuesta/<marca>-<código>): anota en el historial del contacto
// "Abrió la propuesta", "Tocó agendar en la propuesta" o "Tocó WhatsApp en la propuesta" (una vez por día y tipo)
// y la PRIMERA vez que se abre manda un mail a la casilla de la variable AVISO_A (la carga Damián en Vercel).
// Las visitas con la cookie interna no cuentan. El contacto se encuentra por propuesta_url o, la primera vez,
// por la radiografía de la misma marca (o por la marca).
const { todos, guardar, leerCuerpo, txt, ahora } = require("./_crm");

const TEXTO = { abrio: "Abrió la propuesta", agendar: "Tocó agendar en la propuesta", whatsapp: "Tocó WhatsApp en la propuesta" };
const norm = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const diaAR = (f) => new Date(new Date(f).getTime() - 3 * 3600e3).toISOString().slice(0, 10);

async function avisar(asunto, html) {
  const usuario = process.env.GMAIL_USUARIO, clave = process.env.GMAIL_APP_PASSWORD, para = process.env.AVISO_A;
  if (!usuario || !clave) return "no se mandó: faltan GMAIL_USUARIO o GMAIL_APP_PASSWORD";
  if (!para) return "no se mandó: falta la variable AVISO_A en Vercel";
  const nodemailer = require("nodemailer");
  const t = nodemailer.createTransport({ service: "gmail", auth: { user: usuario, pass: String(clave).replace(/\s/g, "") } });
  await t.sendMail({ from: `CreceConAds <${usuario}>`, to: para, subject: asunto, html });
  return "enviado";
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  if (/(?:^|;\s*)cca_interno=1/.test(String(req.headers.cookie || ""))) return res.status(200).json({ ok: true, interno: true });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(200).json({ ok: true });
  const b = leerCuerpo(req);
  const slug = txt(b.slug, 80).toLowerCase(), evento = TEXTO[b.evento] ? b.evento : "";
  if (!/^[a-z0-9-]+-[a-z0-9]{4}$/.test(slug) || !evento) return res.status(400).json({ ok: false });
  try {
    const url = "https://crececonads.site/propuesta/" + slug, base = slug.replace(/-[a-z0-9]{4}$/, "");
    const lista = await todos();
    let c = lista.find((x) => String(x.propuesta_url || "").replace(/\/+$/, "") === url);
    if (!c) {
      let cand = lista.filter((x) => !x.propuesta_url && String(x.radiografia_url || "").includes("/radiografia/" + base + "-"));
      if (!cand.length) { const m = norm(base); cand = lista.filter((x) => !x.propuesta_url && m.length >= 4 && (norm(x.marca).includes(m) || norm(x.web).includes(m) || norm(x.instagram).includes(m))); }
      if (cand.length !== 1) return res.status(200).json({ ok: true, vinculado: false });
      c = cand[0]; c.propuesta_url = url;
    }
    c.historial = Array.isArray(c.historial) ? c.historial : [];
    const primeraVez = evento === "abrio" && !c.historial.some((h) => h.texto === TEXTO.abrio);
    const hoy = diaAR(Date.now());
    if (!c.historial.some((h) => h.texto === TEXTO[evento] && diaAR(h.fecha) === hoy)) c.historial.push({ fecha: ahora(), texto: TEXTO[evento] });
    if (primeraVez) {
      const nombre = c.marca || c.nombre || base;
      let r;
      try {
        r = await Promise.race([avisar(`👀 ${nombre} abrió la propuesta`,
          `<div style="font-family:Arial,sans-serif;max-width:560px"><h2 style="margin:0 0 8px">👀 ${esc(nombre)} abrió la propuesta</h2>
           <p style="margin:0 0 12px;color:#555">Es la primera vez que la abre. Buen momento para escribirle.</p>
           <p><a href="${url}" style="color:#2F5BFF">Ver la propuesta</a> · <a href="https://crececonads.site/crm" style="color:#2F5BFF">Abrir el CRM</a></p></div>`),
          new Promise((ok) => setTimeout(() => ok("no se confirmó en 7 segundos"), 7000))]);
      } catch (e) { r = "falló: " + txt(e && e.message, 200); }
      c.historial.push({ fecha: ahora(), texto: "Aviso por mail de la apertura: " + r });
    }
    await guardar(c);
    return res.status(200).json({ ok: true });
  } catch (e) {
    return res.status(200).json({ ok: false });
  }
};
