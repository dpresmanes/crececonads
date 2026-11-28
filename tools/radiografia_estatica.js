// Genera la página estática de una radiografía a partir de su JSON (tools/radiografias/<slug>.json)
// y copia las imágenes a /radiografia/img/<slug>/. Uso: node tools/radiografia_estatica.js <slug> <carpeta-de-imagenes>
const fs = require("fs"), path = require("path");
const { radiografiaHtml } = require("../api/_radiografia");
const [slug, carpeta] = process.argv.slice(2);
const raiz = path.join(__dirname, "..");
const d = JSON.parse(fs.readFileSync(path.join(__dirname, "radiografias", slug + ".json"), "utf8"));
const destImg = path.join(raiz, "radiografia", "img", slug);
fs.mkdirSync(destImg, { recursive: true });
const usadas = new Set(d.fugas.flatMap((f) => (f.imagenes || []).map((i) => i.url)));
for (const u of usadas) if (carpeta) fs.copyFileSync(path.join(carpeta, u), path.join(destImg, u));
fs.writeFileSync(path.join(raiz, "radiografia", slug + ".html"), radiografiaHtml(d, { src: (u) => `/radiografia/img/${slug}/${u}` }));
console.log("ok", slug, [...usadas].length, "imágenes");
