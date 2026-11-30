// Plantilla de la radiografía por lead (/radiografia/<marca>-<código>). La usan el generador estático
// (tools/radiografia_estatica.js) y, más adelante, la API que la sirve desde el almacenamiento privado.
// Texto: se escapa todo; **así** se muestra en negrita. Marcas de las imágenes en porcentaje sobre la imagen.

const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const txt = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
const MESES = ["ene.", "feb.", "mar.", "abr.", "may.", "jun.", "jul.", "ago.", "sep.", "oct.", "nov.", "dic."];
const fechaCorta = (f) => { const [a, m, d] = String(f || "").split("-"); return a && m && d ? `${+d} ${MESES[+m - 1]} ${a}` : esc(f); };
const pct = (v) => Math.max(0, Math.min(100, Number(v) || 0));

// Textos fijos según el modo ("fugas" por defecto, o "ideas" para prospectos) y el trato ("vos" por defecto, o "ustedes").
function textos(d) {
  const ideas = d.modo === "ideas", ustedes = d.trato === "ustedes";
  return {
    ideas, ustedes,
    item: ideas ? "idea" : "fuga", Item: ideas ? "Idea" : "Fuga", ITEM: ideas ? "IDEA" : "FUGA",
    queVi: "Qué vi", porQue: ideas ? "Por qué importa" : "Por qué te cuesta plata", queHacer: ideas ? "Qué probaría" : "Qué hacer",
    primero: ideas ? "Lo que probaría primero" : "Lo que haría primero",
    bien: ustedes ? "Lo que ya tienen bien" : "Lo que ya tenés bien",
    cuenta: ustedes ? "Para confirmarla hay que ver su administrador de anuncios." : "Para confirmarla hay que ver tu administrador de anuncios.",
    aclara: ideas
      ? (ustedes
        ? "estas ideas son gratis y se las quedan, las usen conmigo o no. Yo trabajo ayudando a marcas de moda con sus anuncios: si después de la llamada quieren que lo hagamos juntos, les cuento cómo y cuánto sale. Y si prefieren resolverlo con su equipo, con lo que está acá ya tienen por dónde empezar."
        : "estas ideas son gratis y te las quedás, las uses conmigo o no. Yo trabajo ayudando a tiendas como la tuya con sus anuncios: si después de la llamada querés que lo hagamos juntos, te cuento cómo y cuánto sale. Y si preferís resolverlo vos, con lo que está acá ya tenés por dónde empezar.")
      : (ustedes
        ? "esta radiografía es gratis y se la quedan, la usen conmigo o no. Yo trabajo ayudando a marcas de moda con sus anuncios: si después de la llamada quieren que lo hagamos juntos, les cuento cómo y cuánto sale. Y si prefieren resolverlo con su equipo, con lo que está acá ya tienen por dónde empezar."
        : "esta radiografía es gratis y te la quedás, la uses conmigo o no. Yo trabajo ayudando a tiendas como la tuya con sus anuncios: si después de la llamada querés que lo hagamos juntos, te cuento cómo y cuánto sale. Y si preferís resolverlo vos, con lo que está acá ya tenés por dónde empezar."),
  };
}

function imagen(im, src, iFuga, iImg) {
  const marcas = (im.marcas || []).map((m) => {
    const der = m.lado === "izq" ? "" : " der"; // número arriba a la derecha (como en la versión aprobada), salvo que se pida a la izquierda
    return `<span class="m${der}" style="left:${pct(m.x)}%;top:${pct(m.y)}%;width:${pct(m.ancho)}%;height:${pct(m.alto)}%" aria-hidden="true"><i>${esc(m.numero)}</i></span>`;
  }).join("");
  const w = Number(im.ancho) || "", h = Number(im.alto) || "";
  return `<figure>
        <button type="button" class="shot${im.angosta ? " angosta" : ""}" data-ampliar aria-label="Ver grande: ${esc(im.alt || im.pie)}"><img src="${esc(src(im.url))}" alt="${esc(im.alt || im.pie)}"${w ? ` width="${w}"` : ""}${h ? ` height="${h}"` : ""} loading="${iFuga === 0 && iImg === 0 ? "eager" : "lazy"}">${marcas}</button>
        ${im.pie ? `<figcaption>${txt(im.pie)}</figcaption>` : ""}
      </figure>`;
}

function fuga(f, i, src, T) {
  const imgs = f.imagenes || [];
  const clase = imgs.length >= 3 ? " tres" : imgs.length === 2 ? " dos" : "";
  const queVi = (f.que_vi || []).map((q) => typeof q === "string"
    ? `<li class="sin"><span>${txt(q)}</span></li>`
    : `<li><b>${esc(q.numero)}</b><span>${txt(q.texto)}</span></li>`).join("");
  const extraHtml = (f.que_vi_extra || []).map((p) => `<p>${txt(p)}</p>`).join("");
  return `<section class="fuga" id="f${i + 1}"><div class="wrap">
  <span class="label">${T.Item} ${i + 1}${f.area ? " · " + esc(f.area) : ""}</span>
  <h2>${txt(f.titulo)}</h2>
  <div class="cuerpo${imgs.length ? "" : " solo"}">
    ${imgs.length ? `<div class="evidencia${clase}">${imgs.map((im, j) => imagen(im, src, i, j)).join("")}</div>` : ""}
    <div class="texto">
      <h3>${T.queVi}</h3>
      ${f.que_vi_extra_antes ? extraHtml : ""}${queVi ? `<ul class="marcas">${queVi}</ul>` : ""}
      ${f.que_vi_extra_antes ? "" : extraHtml}
      <h3>${T.porQue}</h3>
      ${[].concat(f.por_que || []).map((p) => `<p>${txt(p)}</p>`).join("")}
      <h3>${T.queHacer}</h3>
      <ul class="hacer">${[].concat(f.que_hacer || []).map((p, k) => `<li><b>${k + 1}.</b> ${txt(p)}</li>`).join("")}</ul>
      ${f.necesita_cuenta || f.nota ? `<p class="nota">${f.necesita_cuenta ? "<strong>" + T.cuenta + "</strong> " : ""}${txt(f.nota || "")}</p>` : ""}
    </div>
  </div>
</div></section>`;
}


// Acepta el formato del pedido del CEO (que_vi / por_que / que_hacer como texto, imagen_url, marcas con texto,
// primero como número o texto) y lo lleva al formato de la plantilla.
function normalizar(d) {
  const T = textos(d);
  const lista = (v) => (Array.isArray(v) ? v : v ? String(v).split(/\n+/) : []).map((x) => (typeof x === "string" ? x.trim() : x)).filter(Boolean);
  const fugas = (d.fugas || []).slice(0, 5).map((f) => {
    const imagenes = (Array.isArray(f.imagenes) ? f.imagenes : f.imagen_url ? [{ url: f.imagen_url }] : []).map((im) => ({ ...im, marcas: Array.isArray(im.marcas) ? im.marcas : [] }));
    let queVi = Array.isArray(f.que_vi) ? f.que_vi : [];
    const extra = Array.isArray(f.que_vi_extra) ? f.que_vi_extra : [];
    if (!Array.isArray(f.que_vi) && f.que_vi) extra.unshift(String(f.que_vi));
    if (!queVi.length) {
      const vistos = new Map();
      imagenes.forEach((im) => im.marcas.forEach((m) => { if (m.texto && !vistos.has(String(m.numero))) vistos.set(String(m.numero), { numero: m.numero, texto: m.texto }); }));
      queVi = [...vistos.values()].sort((a, b) => Number(a.numero) - Number(b.numero));
    }
    return { ...f, imagenes, que_vi: queVi, que_vi_extra: extra, por_que: lista(f.por_que), que_hacer: lista(f.que_hacer) };
  });
  let primero = d.primero;
  if (typeof primero === "number" || /^\d+$/.test(String(primero || ""))) {
    const n = Number(primero), f = fugas[n - 1];
    primero = f ? { titulo: `Empezar por la ${T.item} ${n}: ${f.titulo}`, texto: d.primero_texto || "" } : null;
  } else if (typeof primero === "string") primero = { titulo: primero, texto: d.primero_texto || "" };
  return { ...d, fugas, primero, intro: lista(d.intro).length || T.ideas ? lista(d.intro) : [`Hola ${d.nombre || ""}. Como te prometí, miré **tu tienda, tu Instagram y los anuncios que tenés activos hoy**, tal como los ve cualquier persona desde afuera. No entré a tu cuenta de anuncios.`, "Abajo está cada fuga con la captura de dónde se ve, por qué te cuesta plata y qué haría yo."] };
}

/** d: datos de la radiografía. opts.src(url) -> URL final de cada imagen. */
function radiografiaHtml(d, opts = {}) {
  d = normalizar(d);
  const T = textos(d);
  const src = opts.src || ((u) => u);
  const fugas = d.fugas || [];
  const n = fugas.length;
  const marcaSpan = `<span>${esc(d.marca)}</span>`;
  const titulo = d.titulo ? esc(d.titulo).replace(/\*\*(.+?)\*\*/g, "<span>$1</span>")
    : T.ideas ? `${n} ideas para los anuncios de ${marcaSpan}`
    : n === 1 ? `La fuga de plata que encontré en <span>${esc(d.marca)}</span>`
    : `Las ${n} fugas de plata que encontré en <span>${esc(d.marca)}</span>`;
  const tituloDoc = T.ideas ? `${n} ideas para los anuncios de ${esc(d.marca)} · CreceConAds` : `Radiografía de ${esc(d.marca)} · CreceConAds`;
  const resumen = n > 1 ? `<nav class="resumen" aria-label="Las ${T.item}s">${fugas.map((f, i) => `<a href="#f${i + 1}"><b>${T.ITEM} ${i + 1}</b><span>${txt(f.resumen || f.titulo)}</span></a>`).join("")}</nav>` : "";
  const cuenta = fugas.findIndex((f) => f.necesita_cuenta);
  return `<!doctype html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${tituloDoc}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=IBM+Plex+Mono:wght@500&display=swap">
<script>window.dataLayer=window.dataLayer||[];dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});(function(){var c=0;function g(){if(c)return;c=1;var j=document.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id=GTM-TKWHBHB9';document.head.appendChild(j);}['scroll','pointerdown','keydown','touchstart'].forEach(function(e){addEventListener(e,g,{once:true,passive:true});});addEventListener('load',function(){setTimeout(g,2000);});})();</script>
<style>
:root{--night:#0A0F1F;--night-2:#101731;--night-3:#18213F;--edge:#24315A;--text:#EEF1FA;--soft:#A3ACC8;--blue:#2F5BFF;--blue-2:#6D8BFF;--green:#2FD08F;--green-bg:rgba(47,208,143,.12);--mark:#FF7A70;--mark-bg:rgba(255,122,112,.16);
--display:"Bricolage Grotesque","Arial Narrow",system-ui,sans-serif;--body:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--mono:"IBM Plex Mono",ui-monospace,Menlo,monospace;color-scheme:dark}
*{box-sizing:border-box}
html,body{margin:0}
body{background:var(--night);color:var(--text);font:17px/1.6 var(--body);-webkit-font-smoothing:antialiased}
.wrap{max-width:1080px;margin:0 auto;padding:0 20px}
a{color:var(--blue-2)}
.top{padding:18px 0;border-bottom:1px solid var(--edge)}
.top .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px}
.logo{font:800 20px var(--display);color:var(--text);text-decoration:none;letter-spacing:-.02em}.logo b{color:var(--green)}
.top small{font:500 12px var(--mono);color:var(--soft);letter-spacing:.06em;text-transform:uppercase}
.hero{padding:56px 0 28px}
.label{font:500 12px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--green)}
h1{font:800 clamp(34px,6vw,58px)/1.05 var(--display);letter-spacing:-.03em;margin:10px 0 14px}
h1 span{color:var(--blue-2)}
.hero p{max-width:62ch;color:var(--soft);margin:0 0 10px}
.hero p strong{color:var(--text)}
.resumen{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:30px 0 8px}
.resumen a{display:block;background:var(--night-2);border:1px solid var(--edge);border-radius:14px;padding:16px;text-decoration:none;color:var(--text)}
.resumen a:hover,.resumen a:focus-visible{border-color:var(--blue-2);outline:none}
.resumen b{display:block;font:500 12px var(--mono);color:var(--mark);letter-spacing:.08em;margin-bottom:6px}
.resumen span{font-weight:700;line-height:1.3;display:block}
.fuga{padding:56px 0;border-top:1px solid var(--edge)}
.fuga h2{font:800 clamp(26px,4.2vw,38px)/1.12 var(--display);letter-spacing:-.02em;margin:8px 0 26px;max-width:22ch}
.cuerpo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:36px;align-items:start}
.cuerpo.solo{grid-template-columns:minmax(0,1fr);max-width:720px}
.evidencia{display:grid;gap:16px}
.evidencia.dos{grid-template-columns:1fr 1fr}
.evidencia.tres{grid-template-columns:repeat(3,1fr)}
figure{margin:0}
.shot{all:unset;box-sizing:border-box;cursor:zoom-in;display:block;width:100%;position:relative;border-radius:12px;line-height:0}
.shot.angosta{max-width:390px}
.shot:focus-visible{outline:2px solid var(--blue-2);outline-offset:3px}
.shot img{width:100%;height:auto;display:block;border-radius:12px;border:1px solid var(--edge);background:#fff}
.m{position:absolute;border:2.5px solid var(--mark);border-radius:8px;background:var(--mark-bg);box-shadow:0 0 0 2px rgba(10,15,31,.35)}
.m i{position:absolute;top:-12px;left:-12px;width:26px;height:26px;border-radius:50%;background:var(--mark);color:#1b0b09;font:700 14px/26px var(--body);text-align:center;font-style:normal;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.m.der i{left:auto;right:-12px}
figcaption{font-size:13.5px;color:var(--soft);margin-top:8px;line-height:1.45}
.texto h3{font:500 12px var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--soft);margin:22px 0 8px}
.texto h3:first-child{margin-top:0}
.texto p{margin:0 0 10px}
.marcas{list-style:none;margin:0 0 10px;padding:0;display:grid;gap:10px}
.marcas li{display:grid;grid-template-columns:26px 1fr;gap:12px;align-items:start}
.marcas li.sin{grid-template-columns:1fr}
.marcas li>b{width:26px;height:26px;border-radius:50%;background:var(--mark);color:#1b0b09;font:700 14px/26px var(--body);text-align:center}
.hacer{margin:0;padding:0;list-style:none;display:grid;gap:10px}
.hacer li{background:var(--green-bg);border:1px solid rgba(47,208,143,.3);border-radius:12px;padding:12px 14px}
.hacer li b{color:var(--green)}
.nota{background:var(--night-2);border:1px solid var(--edge);border-left:3px solid var(--blue-2);border-radius:10px;padding:12px 14px;font-size:15.5px;color:var(--soft);margin-top:16px}
.nota strong{color:var(--text)}
.bien{padding:48px 0;border-top:1px solid var(--edge)}
.bien ul{list-style:none;margin:16px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
.bien li{background:var(--night-2);border:1px solid var(--edge);border-radius:12px;padding:14px}
.bien li b{color:var(--green);display:block;margin-bottom:2px}
.primero{padding:56px 0;border-top:1px solid var(--edge)}
.primero .caja{background:linear-gradient(135deg,rgba(47,91,255,.22),rgba(47,208,143,.12));border:1px solid var(--edge);border-radius:18px;padding:28px}
.primero h2,.bien h2,.cierre h2,.extra h2{font:800 clamp(24px,3.6vw,32px)/1.15 var(--display);letter-spacing:-.02em;margin:8px 0 12px}
.extra{padding:40px 0;border-top:1px solid var(--edge)}
.cierre{padding:56px 0 72px;border-top:1px solid var(--edge);text-align:center}
.cierre p{max-width:56ch;margin:0 auto 22px;color:var(--soft)}
.cierre .aclara{max-width:60ch;margin:28px auto 0;text-align:left;background:var(--night-2);border:1px solid var(--edge);border-radius:14px;padding:16px 18px;font-size:15.5px;color:var(--soft)}
.cierre .aclara strong{color:var(--text)}
.btn{display:inline-block;background:var(--blue);color:#fff;font-weight:700;text-decoration:none;padding:14px 26px;border-radius:12px;min-height:48px}
.btn:focus-visible{outline:2px solid var(--blue-2);outline-offset:3px}
footer{border-top:1px solid var(--edge);padding:22px 0 40px;color:var(--soft);font-size:13.5px}
dialog.grande{padding:0;border:0;background:transparent;max-width:96vw;max-height:94vh;overflow:visible}
dialog.grande::backdrop{background:rgba(5,8,18,.88)}
dialog.grande .shot{cursor:default;width:auto;max-width:min(96vw,720px);max-height:88vh}
dialog.grande .shot img{width:auto;max-width:min(96vw,720px);max-height:88vh;margin:0 auto}
dialog.grande form{position:fixed;top:12px;right:12px;margin:0}
dialog.grande form button{width:48px;height:48px;border-radius:50%;border:1px solid var(--edge);background:var(--night-2);color:var(--text);font-size:22px;cursor:pointer}
@media (max-width:860px){.cuerpo{grid-template-columns:1fr;gap:24px}.evidencia.tres{grid-template-columns:1fr 1fr}}
@media (max-width:520px){body{font-size:16px}.wrap{padding:0 16px}.evidencia.dos,.evidencia.tres{grid-template-columns:1fr}.evidencia .shot{max-width:340px;margin:0 auto}.hero{padding-top:40px}.fuga{padding:44px 0}}
</style>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="logo" href="https://crececonads.site/">Crece<b>Con</b>Ads</a>
  <small>${T.ideas ? `${n} ideas` : "Radiografía"} · ${fechaCorta(d.fecha)}</small>
</div></header>

<main>
<section class="hero"><div class="wrap">
  <span class="label">${d.para ? txt(d.para) : `Para ${esc(d.nombre)} · ${esc(d.marca)}`}</span>
  <h1>${titulo}</h1>
  ${(d.intro || []).map((p) => `<p>${txt(p)}</p>`).join("\n  ")}
  ${resumen}
</div></section>

${fugas.map((f, i) => fuga(f, i, src, T)).join("\n\n")}

${d.primero ? `<section class="primero"><div class="wrap"><div class="caja">
  <span class="label">${T.primero}</span>
  <h2>${txt(d.primero.titulo)}</h2>
  <p>${txt(d.primero.texto)}</p>
</div></div></section>` : ""}

${(d.bien || []).length ? `<section class="bien"><div class="wrap">
  <span class="label">${T.bien}</span>
  <h2>${txt(d.bien_titulo || "No todo son fugas")}</h2>
  <ul>${d.bien.map((b) => `<li><b>${txt(b.titulo)}</b>${txt(b.texto)}</li>`).join("")}</ul>
</div></section>` : ""}

<section class="cierre"><div class="wrap">
  <span class="label">Próximo paso</span>
  <h2>${txt((d.cierre && d.cierre.titulo) || "¿Lo vemos juntos 15 minutos?")}</h2>
  ${T.ideas && !(d.cierre && d.cierre.texto) ? "" : `<p>${txt((d.cierre && d.cierre.texto) || (cuenta >= 0 ? `La fuga ${cuenta + 1} necesita mirar tu administrador de anuncios para confirmarla. Si querés, lo abrimos juntos y te muestro cómo lo arreglaría en tu cuenta.` : "Si querés, lo vemos juntos y te muestro cómo lo resolvería en tu caso."))}</p>`}
  <a class="btn" id="agendar" href="https://crececonads.site/agendar">Agendar los 15 minutos</a>
  <p class="aclara"><strong>Para que quede claro:</strong> ${T.aclara}</p>
</div></section>

${d.lectura ? `<section class="extra"><div class="wrap">
  <span class="label">Para leer después</span>
  <p><a href="${esc(d.lectura.url)}">${txt(d.lectura.titulo)}</a></p>
</div></section>` : ""}
</main>

<footer><div class="wrap">
  ${txt(d.fuentes || "")}<br>
  Damián Presmanes · CreceConAds · crececonads.site
</div></footer>

<dialog class="grande" id="grande" aria-label="Imagen ampliada"><form method="dialog"><button aria-label="Cerrar">✕</button></form><div id="grande-cuerpo"></div></dialog>
<script>
(function(){
  var dlg=document.getElementById('grande'),cuerpo=document.getElementById('grande-cuerpo'),origen=null;
  document.querySelectorAll('main [data-ampliar]').forEach(function(b){b.addEventListener('click',function(){
    origen=b;var c=b.cloneNode(true);c.removeAttribute('data-ampliar');c.setAttribute('tabindex','-1');cuerpo.innerHTML='';cuerpo.appendChild(c);
    if(dlg.showModal)dlg.showModal();});});
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});
  dlg.addEventListener('close',function(){if(origen)origen.focus();});
  // Medición: avisa al CRM cuando se abre y cuando toca agendar. Las visitas de Damián (cookie interna) no cuentan.
  var interno=/(?:^|; )cca_interno=1/.test(document.cookie),slug=${JSON.stringify(String(d.slug || ""))};
  function avisar(ev){window.dataLayer=window.dataLayer||[];if(interno)return;
    dataLayer.push({event:ev==='abrio'?'radiografia_abierta':'radiografia_agendar',radiografia:slug});
    try{fetch('/api/radiografia-evento',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:slug,evento:ev}),keepalive:true});}catch(e){}}
  avisar('abrio');
  var a=document.getElementById('agendar');if(a)a.addEventListener('click',function(){avisar('agendar');});
})();
</script>
</body>
</html>
`;
}

module.exports = { radiografiaHtml, normalizar, textos, esc };
