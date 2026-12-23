// Formulario público de la oferta (página /oferta): crea el contacto en el CRM con origen "pauta" (UTM de anuncio), "ia" (llegó desde ChatGPT u otra IA) o "web".
const { crear, leer, guardar, leerCuerpo, txt, ahora } = require("./_crm");
const avisos = require("./_avisos");
const RECORRIDO = require("../assets/recorrido.js");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  const b = leerCuerpo(req);
  if (b.empresa_web) return res.status(200).json({ ok: true }); // campo trampa: los bots lo completan
  const email = txt(b.email, 120).toLowerCase(), whatsapp = txt(b.whatsapp, 40);
  if (!txt(b.nombre) || !txt(b.web) || (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) && whatsapp.replace(/\D/g, "").length < 8))
    return res.status(400).json({ ok: false, motivo: "faltan_datos" });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ ok: false, motivo: "sin_configurar" });
  const utm = b.utm && typeof b.utm === "object" ? b.utm : {};
  const deIA = /chatgpt|openai|perplexity|gemini|copilot|claude|meta\.ai|asistente de ia/i.test(String(utm.source || "")) || /ai-assistant/i.test(String(utm.medium || ""));
  const deAnuncio = !deIA && (/facebook|instagram|meta|fb|ig|google/i.test(String(utm.source || "")) || Boolean(utm.fbclid || utm.gclid));
  // Calificado: invierte $ 2.000.000 o más por mes en Meta (decisión de Damián, 26/11).
  const calificado = ["$ 2.000.000 a $ 5.000.000", "Más de $ 5.000.000"].includes(txt(b.inversion));
  const notas = ["Oferta: " + (txt(b.oferta, 60) || "radiografía de 3 fugas"), "Calificado: " + (calificado ? "SÍ" : "no"),
    b.invierte && "¿Invierte en Meta?: " + txt(b.invierte, 40), b.mensaje && "Comentario: " + txt(b.mensaje, 600)].filter(Boolean).join("\n");
  // Recorrido A (califica) o B (no califica): próximo paso "Enviar confirmación" hoy y el mensaje ya escrito.
  const canal = whatsapp.replace(/\D/g, "").length >= 8 ? "whatsapp" : "mail";
  const proximo = { canal, ...RECORRIDO.inicio({ nombre: txt(b.nombre), marca: txt(b.marca), web: txt(b.web), origen: deIA ? "ia" : deAnuncio ? "pauta" : "web" }, calificado) };
  let contacto;
  try {
    // Solo los campos del formulario (el formulario es público: nada de link, paso ni mensaje desde afuera).
    const form = { nombre: b.nombre, web: b.web, instagram: b.instagram, vende: b.vende, inversion: b.inversion };
    contacto = await crear({ ...form, email, whatsapp, utm, notas, ...proximo }, deIA ? "ia" : deAnuncio ? "pauta" : "web", "Pidió la radiografía desde la web" + (deIA ? " (llegó desde " + txt(utm.source || "un asistente de IA", 40) + ")" : "") + (utm.campaign ? " (campaña " + txt(utm.campaign, 80) + ")" : "") + (calificado ? " · CALIFICADO" : ""));
  } catch (e) {
    console.error("CRM: no se pudo guardar el lead", e && e.message);
    return res.status(502).json({ ok: false });
  }
  // Avisos en paralelo y con tope de tiempo: si fallan, el lead ya quedó guardado.
  const lead = { ...b, email, whatsapp, utm, event_id: txt(b.event_id, 80), fbp: txt(b.fbp, 200), fbc: txt(b.fbc, 300), url: txt(b.url, 300) };
  const tope = (p) => Promise.race([p, new Promise((r) => setTimeout(() => r("tiempo"), 7000))]);
  const [m, c] = await Promise.allSettled([tope(avisos.mail(lead, calificado)), tope(avisos.capi(lead, calificado, req))]);
  if (m.status === "rejected") console.error("Aviso por mail:", m.reason && m.reason.message);
  if (c.status === "rejected") console.error("CAPI:", c.reason && c.reason.message);
  // El resultado del aviso queda en el historial del contacto, para ver en el CRM si salió (los registros de Vercel duran 1 hora).
  const resultado = m.status === "fulfilled"
    ? (m.value === "tiempo" ? "no se confirmó en 7 segundos" : m.value === "sin_configurar" ? "no se mandó: faltan GMAIL_USUARIO o GMAIL_APP_PASSWORD" : m.value)
    : "falló: " + txt(m.reason && m.reason.message, 200);
  try {
    const c2 = (await leer(contacto.id)) || contacto;
    c2.historial = Array.isArray(c2.historial) ? c2.historial : [];
    c2.historial.push({ fecha: ahora(), texto: "Aviso por mail: " + resultado });
    await guardar(c2);
  } catch (e) { console.error("CRM: no se pudo anotar el aviso", e && e.message); }
  return res.status(200).json({ ok: true, calificado });
};
