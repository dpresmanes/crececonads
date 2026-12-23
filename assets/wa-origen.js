// Botones de WhatsApp: el mensaje armado dice desde qué página escribe la persona y, si llegó
// desde un asistente de IA (ChatGPT, Gemini, Perplexity, Copilot, Claude, Meta AI), lo suma.
// Así el origen queda en el chat aunque Analytics no lo vea. Nada se guarda fuera de la pestaña.
(() => {
  const IA = [["chatgpt", "ChatGPT"], ["openai", "ChatGPT"], ["perplexity", "Perplexity"], ["gemini", "Gemini"],
    ["bard.google", "Gemini"], ["copilot", "Copilot"], ["bing.com/chat", "Copilot"], ["claude", "Claude"], ["meta.ai", "Meta AI"]];
  const deIA = (s) => { s = String(s || "").toLowerCase(); const m = IA.find(([k]) => s.includes(k)); return m ? m[1] : ""; };
  let ia = "";
  try {
    const p = new URLSearchParams(location.search);
    ia = deIA(p.get("utm_source")) || (p.get("utm_medium") === "ai-assistant" ? "un asistente de IA" : "") || deIA(document.referrer);
    if (ia) sessionStorage.setItem("cca_ia", ia); else ia = sessionStorage.getItem("cca_ia") || "";
  } catch (e) { /* sin sessionStorage: solo lo de esta página */ }

  const pagina = () => {
    const h = document.querySelector("h1");
    const t = (h && h.textContent.trim()) || document.title.split("|")[0].trim();
    const ruta = location.pathname.replace(/\/$/, "") || "/";
    if (ruta === "/") return "la web";
    if (ruta.startsWith("/guias/")) return "la guía «" + t + "»";
    if (ruta.startsWith("/recursos/")) return "el recurso «" + t + "»";
    if (ruta.startsWith("/novedades-")) return "las novedades «" + t + "»";
    return "la página «" + t + "»";
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    let u;
    try { u = new URL(a.href); } catch (err) { return; }
    let t = u.searchParams.get("text") || "";
    if (/^[A-ZÁÉÍÓÚÑ]+$/.test(t.trim())) return; // palabra clave para el agente (AGENTE…): no se toca
    if (!t || /^(hola,? )?vengo de la (gu[ií]a|web)$/i.test(t.trim())) t = "Hola, vengo de " + pagina();
    if (ia && !/ChatGPT|Gemini|Perplexity|Copilot|Claude|Meta AI|asistente de IA/.test(t)) t += " (te encontré por " + ia + ")";
    u.searchParams.set("text", t);
    a.href = u.toString();
  }, true);
})();
