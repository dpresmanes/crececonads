// Radiografías por lead. Privada (clave del CRM en x-crm-clave).
// POST: crea { id del contacto, marca, nombre, fecha, tipo: "completa"|"breve", fugas: [...], primero, ... } y responde el link.
//       Opcionales: modo "fugas"|"ideas", trato "vos"|"ustedes", titulo (con **marca** en color), para, bien_titulo; en cada fuga, que_vi_extra_antes.
//       Si viene `id`, guarda el link en el contacto (radiografia_url) y, si el lead está en el paso de entrega, le arma el mensaje.
// PUT:  corrige { slug, ...mismos campos }. GET ?slug=: devuelve el contenido guardado.
const { autorizado } = require("./_clave");
const { leer, guardar, leerCuerpo, txt, ahora } = require("./_crm");
const R = require("./_radiografias");
const RECORRIDO = require("../assets/recorrido.js");

const BASE = "https://crececonads.site/radiografia/";
const CAMPOS = ["marca", "nombre", "fecha", "tipo", "intro", "fugas", "primero", "primero_texto", "bien", "cierre", "lectura", "fuentes",
  "modo", "trato", "titulo", "para", "bien_titulo"]; // todos los nuevos son opcionales: si faltan, la página se ve como siempre
const limpiar = (b) => Object.fromEntries(CAMPOS.filter((k) => k in b).map((k) => [k, b[k]]));

function validar(d) {
  if (!txt(d.marca) || !txt(d.nombre)) return "faltan marca y nombre";
  if (!Array.isArray(d.fugas) || !d.fugas.length || d.fugas.length > 5) return "fugas: de 1 a 5";
  if (d.fugas.some((f) => !txt(f && f.titulo))) return "cada fuga necesita titulo";
  if (JSON.stringify(d).length > 200000) return "demasiado largo";
  return "";
}

async function vincular(id, url, primero) {
  const c = await leer(txt(id, 60));
  if (!c) return false;
  c.radiografia_url = url;
  if (/^\d+$/.test(String(primero || ""))) c.fuga_primero = String(primero);
  c.historial = Array.isArray(c.historial) ? c.historial : [];
  c.historial.push({ fecha: ahora(), texto: "Radiografía cargada: " + url });
  if (String(c.paso) === "2" && (!c.mensaje || RECORRIDO.falta(c.mensaje))) Object.assign(c, RECORRIDO.mensajeEntrega(c));
  await guardar(c);
  return true;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (!process.env.CRM_CLAVE || !process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ ok: false, motivo: "sin_configurar" });
  if (!autorizado(req)) return res.status(401).json({ ok: false, motivo: "clave" });
  try {
    if (req.method === "GET") {
      const d = await R.leerDatos(String(req.query.slug || ""));
      return d ? res.status(200).json({ ok: true, radiografia: d }) : res.status(404).json({ ok: false });
    }
    const b = leerCuerpo(req);
    if (req.method === "POST") {
      const d = limpiar(b), error = validar(d);
      if (error) return res.status(400).json({ ok: false, motivo: error });
      const slug = R.nuevoSlug(d.marca);
      const datos = { ...d, slug, contacto: txt(b.id, 60), creada: ahora(), fecha: txt(d.fecha) || new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10) };
      await R.guardarDatos(slug, datos);
      const url = BASE + slug;
      const vinculado = datos.contacto ? await vincular(datos.contacto, url, d.primero) : false;
      return res.status(200).json({ ok: true, slug, url, vinculado });
    }
    if (req.method === "PUT") {
      const antes = await R.leerDatos(txt(b.slug, 80));
      if (!antes) return res.status(404).json({ ok: false });
      const datos = { ...antes, ...limpiar(b), slug: antes.slug, contacto: antes.contacto, creada: antes.creada, corregida: ahora() };
      const error = validar(datos);
      if (error) return res.status(400).json({ ok: false, motivo: error });
      await R.guardarDatos(antes.slug, datos);
      return res.status(200).json({ ok: true, slug: antes.slug, url: BASE + antes.slug });
    }
    return res.status(405).json({ ok: false });
  } catch (e) {
    console.error("radiografia:", e && e.message);
    return res.status(500).json({ ok: false });
  }
};
