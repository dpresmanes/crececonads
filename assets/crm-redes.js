// Sector "Redes" del CRM: la cola de publicaciones de Threads, X y LinkedIn (antes en la planilla "Redes · CreceConAds").
// Datos aparte de los contactos: /api/redes. Acá se ve qué va a salir, se corrige un texto o se marca "no va".
// Los publicadores (tareas diarias) leen la próxima pendiente de cada red y la marcan; ver api/redes.js.
(() => {
  const REDES = [["threads", "Threads"], ["x", "X"], ["linkedin", "LinkedIn"]];
  const ESTADO_TXT = { pendiente: "Pendiente", publicado: "Publicado", error: "Error", no_va: "No va" };
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fechaCorta = (f) => { f = String(f || ""); const m = f.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + "/" + m[2] : f.split(" ")[0].split("/").slice(0, 2).join("/"); };
  let raiz, clave, avisar, piezas = [], cargado = false;
  const est = { ver: "pendientes", q: "" };

  const css = `
  .rd-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px}
  .rd-filtros{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
  .rd-filtros input,.rd-filtros select{background:var(--night-2);border:1px solid var(--edge);border-radius:10px;padding:8px 10px;min-height:44px}
  .rd-filtros input{flex:1;min-width:200px}
  .rd-nota{color:var(--soft);font-size:14px;margin:0 0 12px}
  .rd-lista{display:grid;gap:12px}
  .rd-pieza{background:var(--night-2);border:1px solid var(--edge);border-radius:14px;padding:12px}
  .rd-cab{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline;margin-bottom:10px}
  .rd-cab h3{font-family:var(--display);font-size:17px;margin:0;flex:1 1 320px;min-width:0;overflow-wrap:anywhere}
  .rd-cab h3 a{color:var(--text);text-decoration:none}.rd-cab h3 a:hover{text-decoration:underline}
  .rd-redes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  @media (max-width:900px){.rd-redes{grid-template-columns:1fr}}
  .rd-red{background:var(--night);border:1px solid var(--edge);border-radius:12px;padding:10px;display:grid;gap:8px;align-content:start;min-width:0}
  .rd-red.publicado{border-color:rgba(47,208,143,.35)}.rd-red.error{border-color:rgba(255,122,112,.5)}.rd-red.no_va{opacity:.65}
  .rd-red header{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
  .rd-red header b{font-size:15px}
  .rd-red label{display:grid;gap:4px;font-size:13px;color:var(--soft)}
  .rd-red textarea,.rd-red select,.rd-red input{background:var(--night-2);border:1px solid var(--edge);border-radius:9px;padding:8px;color:var(--text);width:100%}
  .rd-red textarea{min-height:120px;resize:vertical;line-height:1.45;font-size:14px}
  .rd-red textarea.corto{min-height:56px}
  .rd-red .cuenta{font:500 12px var(--mono);color:var(--soft);text-align:right}
  .rd-red .cuenta.pasa{color:var(--bad)}
  .rd-red .fila2{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .rd-red .fila2 select{width:auto;min-height:40px}
  .rd-red .guardar{min-height:40px;padding:0 12px;border-radius:9px;border:0;background:var(--blue);color:#fff;font-weight:700;cursor:pointer}
  .rd-red .guardar[disabled]{opacity:.45;cursor:default}
  .rd-red .post{font-size:13px;color:var(--soft);overflow-wrap:anywhere}
  .rd-red .motivo{font-size:13px;color:var(--bad)}
  .tag.e-publicado{background:var(--green-bg);color:var(--green)}.tag.e-error{background:var(--bad-bg);color:var(--bad)}
  .tag.sig{background:var(--blue);color:#fff}
  `;

  async function api(metodo, cuerpo, qs) {
    const r = await fetch("/api/redes" + (qs || ""), { method: metodo, headers: { "Content-Type": "application/json", "x-crm-clave": clave }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    if (r.status === 401) throw new Error("clave");
    if (r.status === 503) throw new Error("sin_configurar");
    if (!r.ok) throw new Error("error");
    return r.json();
  }

  // X cuenta cada link como 23 caracteres, sea cual sea su largo.
  const largo = (t, r) => [...(r === "x" ? String(t || "").replace(/https?:\/\/\S+/g, "x".repeat(23)) : String(t || ""))].length;
  const conTexto = (p, r) => String(p.redes[r] && p.redes[r].texto || "").trim();
  const pendiente = (p, r) => p.redes[r] && p.redes[r].estado === "pendiente";
  const algoPendiente = (p) => REDES.some(([r]) => pendiente(p, r));
  function proximas() {
    const out = {};
    for (const [r] of REDES) {
      const p = piezas.filter((x) => pendiente(x, r) && conTexto(x, r)).sort((a, b) => a.orden - b.orden)[0];
      if (p) out[r] = p.id;
    }
    return out;
  }

  function bloque(p, r, nombre, sig) {
    const b = p.redes[r] || { texto: "", estado: "pendiente" };
    const n = largo(b.texto, r);
    const id = p.id + "-" + r;
    return `<section class="rd-red ${esc(b.estado)}" data-id="${p.id}" data-red="${r}" aria-label="${nombre}">
      <header><b>${nombre}</b><span class="meta">${sig ? `<span class="tag sig">Sale ahora</span>` : ""}<span class="tag e-${esc(b.estado)}">${ESTADO_TXT[b.estado] || esc(b.estado)}</span></span></header>
      <label for="t-${id}">Texto${r === "x" ? " (máx. 280)" : ""}</label>
      <textarea id="t-${id}" data-campo="texto" ${r === "x" ? 'class="corto"' : ""}>${esc(b.texto)}</textarea>
      <div class="cuenta ${r === "x" && n > 280 ? "pasa" : ""}" data-cuenta>${n} caracteres${r === "x" ? " (cada link cuenta 23)" : ""}</div>
      ${r === "linkedin" ? `<label for="c-${id}">Primer comentario (con el link)</label><textarea id="c-${id}" data-campo="comentario" class="corto">${esc(b.comentario)}</textarea>` : ""}
      ${b.estado === "error" && b.motivo ? `<p class="motivo">Motivo: ${esc(b.motivo)}</p>` : ""}
      ${b.estado === "publicado" ? `<p class="post">${b.fecha ? "Salió el " + esc(b.fecha) : "Publicado"}${b.link ? ` · <a href="${esc(b.link)}" target="_blank" rel="noopener">ver post</a>` : ""}</p>` : ""}
      <div class="fila2"><label class="sr" for="e-${id}">Estado en ${nombre}</label>
        <select id="e-${id}" data-campo="estado">${Object.entries(ESTADO_TXT).map(([v, t]) => `<option value="${v}" ${v === b.estado ? "selected" : ""}>${t}</option>`).join("")}</select>
        <button type="button" class="guardar" data-acc="guardar" disabled>Guardar</button></div>
    </section>`;
  }

  function pintar() {
    const sig = proximas();
    const q = est.q.toLowerCase().trim();
    let lista = piezas.filter((p) => !q || [p.titulo, p.url, ...REDES.map(([r]) => conTexto(p, r))].join(" ").toLowerCase().includes(q));
    if (est.ver === "pendientes") lista = lista.filter(algoPendiente);
    else if (est.ver === "errores") lista = lista.filter((p) => REDES.some(([r]) => p.redes[r] && p.redes[r].estado === "error"));
    else if (est.ver === "publicadas") lista = lista.filter((p) => !algoPendiente(p)).sort((a, b) => b.orden - a.orden);
    const cuenta = (r) => piezas.filter((p) => pendiente(p, r) && conTexto(p, r)).length;
    const errores = piezas.reduce((n, p) => n + REDES.filter(([r]) => p.redes[r] && p.redes[r].estado === "error").length, 0);
    raiz.querySelector("#rd-kpis").innerHTML = REDES.map(([r, n]) => `<div class="kpi"><b>${cuenta(r)}</b><span>pendientes en ${n}</span></div>`).join("") +
      `<div class="kpi"><b>${errores}</b><span>con error</span></div><div class="kpi"><b>${piezas.length}</b><span>piezas en la cola</span></div>`;
    raiz.querySelector("#rd-lista").innerHTML = lista.length ? lista.map((p) => `<article class="rd-pieza">
      <div class="rd-cab"><h3><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.titulo)}</a></h3>
        <span class="meta"><span class="tag">${esc(p.tipo)}</span><span>en la web ${esc(fechaCorta(p.fecha_web))}</span><span>N° ${esc(p.orden)}</span></span></div>
      <div class="rd-redes">${REDES.map(([r, n]) => bloque(p, r, n, sig[r] === p.id)).join("")}</div></article>`).join("")
      : `<p class="vacio">${est.ver === "pendientes" ? "No queda nada pendiente." : "No hay piezas para mostrar."}</p>`;
  }

  function armar() {
    raiz.innerHTML = `<style>${css}</style>
      <p class="rd-nota">Threads, X y LinkedIn salen solos todos los días, en este orden. Acá podés corregir un texto antes de que salga o marcarlo «No va».</p>
      <div class="rd-kpis" id="rd-kpis"></div>
      <div class="rd-filtros"><label class="sr" for="rd-q">Buscar</label><input id="rd-q" type="search" placeholder="Buscar título o texto…">
        <label class="sr" for="rd-ver">Mostrar</label><select id="rd-ver"><option value="pendientes">Con algo pendiente</option><option value="errores">Con error</option><option value="publicadas">Ya salió todo</option><option value="todas">Todas</option></select></div>
      <div class="rd-lista" id="rd-lista"><p class="vacio">Cargando…</p></div>`;
    raiz.querySelector("#rd-q").oninput = (e) => { est.q = e.target.value; pintar(); };
    raiz.querySelector("#rd-ver").onchange = (e) => { est.ver = e.target.value; pintar(); };
    const lista = raiz.querySelector("#rd-lista");
    lista.addEventListener("input", (e) => {
      const s = e.target.closest(".rd-red"); if (!s) return;
      s.querySelector("[data-acc=guardar]").disabled = false;
      if (e.target.dataset.campo === "texto") {
        const n = largo(e.target.value, s.dataset.red), c = s.querySelector("[data-cuenta]");
        c.textContent = n + " caracteres" + (s.dataset.red === "x" ? " (cada link cuenta 23)" : ""); c.classList.toggle("pasa", s.dataset.red === "x" && n > 280);
      }
    });
    lista.addEventListener("change", (e) => { const s = e.target.closest(".rd-red"); if (s) s.querySelector("[data-acc=guardar]").disabled = false; });
    lista.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-acc=guardar]"); if (!btn) return;
      const s = btn.closest(".rd-red"), r = s.dataset.red;
      const cambios = { id: s.dataset.id, red: r };
      s.querySelectorAll("[data-campo]").forEach((el) => (cambios[el.dataset.campo] = el.value));
      if (r === "x" && largo(cambios.texto, "x") > 280 && cambios.estado === "pendiente") return avisar("El texto de X pasa los 280 caracteres: acortalo antes de guardarlo.", "err");
      btn.disabled = true;
      try {
        const res = await api("PATCH", cambios);
        const i = piezas.findIndex((p) => p.id === res.pieza.id); if (i >= 0) piezas[i] = res.pieza;
        pintar(); avisar("Guardado en " + REDES.find(([k]) => k === r)[1] + ".", "ok");
      } catch (err) { btn.disabled = false; avisar("No se pudo guardar. Probá de nuevo.", "err"); }
    });
  }

  async function cargar() {
    try { piezas = (await api("GET")).piezas || []; cargado = true; pintar(); }
    catch (e) { raiz.querySelector("#rd-lista").innerHTML = `<p class="vacio">${e.message === "sin_configurar" ? "Falta configurar el almacenamiento." : "No se pudo cargar la cola. Recargá la página."}</p>`; }
  }

  window.CRM_REDES = {
    abrir(el, k, aviso) {
      if (raiz !== el) { raiz = el; clave = k; avisar = aviso || ((t) => alert(t)); armar(); }
      if (!cargado) cargar();
    },
  };
})();
