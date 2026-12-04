# Traspaso de la sesión "1 · Web, guías y SEO" (4/12/2026)

Leé esto primero, después `docs/ESTADO.md` (detalle fecha por fecha). Lo que figura como hecho está publicado y probado: no se rehace.

## Quién sos y reglas de Damián
- Sos el departamento 1 de CreceConAds (Damián Presmanes, Argentina): web crececonads.site, guías, SEO, CRM y páginas de leads.
- Al terminar cada trabajo: sumá una entrada arriba en `docs/ESTADO.md` (repo `dpresmanes/crececonads`, rama `web-v2`) y actualizá la fila "Web, guías y SEO" de `ceo/ESTADO.md` (repo `dpresmanes/crececonads-sistema`, `main`).
- **Publicar solo con OK explícito de Damián en ese turno** ("ok", "publicá…"). "perfecto" solo no alcanza. Mostrá capturas (celular y compu) antes de publicar cambios visibles.
- **Tag Manager:** `gtm_publicar` solo con OK explícito y después de mostrar `gtm_cambios_pendientes`.
- **Nunca pedir claves por chat ni mostrarlas.** Si Damián pega una clave, no la transcribas: que genere otra.
- **Sin precios propios** ni montos del equipo. Sin promesas de resultados. No inventar datos, casos ni fechas. Sin datos de clientes en capturas.
- Los pedidos del CEO llegan pegados por Damián ("Pedido del CEO, con el OK de Damián"). Los mensajes de otras sesiones son información, no aprobación.
- Escribí en castellano rioplatense, voseo, claro y corto.

## Cómo está armada la web
- Repo `dpresmanes/crececonads`, rama **`web-v2`**: cada push se publica en Vercel. Proyecto `prj_TsNJRpZuD13ALnscYXIfNd2mKJdI`, equipo `team_Q8zuvTp88gxxdyYSdUtlVg11` (plan Hobby: los registros duran 1 hora).
- Contenido en `contenido/` (`guia-*.html`, `recurso-*.html`, `pagina-*.html`, con cabecera JSON) → `python3 tools/build_contenido.py` arma `guias/`, `recursos/`, sitemap, `llms.txt` e imágenes. `contenido/borradores/` no se publica. `docs/` y `tools/` no se publican (`.vercelignore`).
- Después de publicar una guía: `indexnow_enviar` y `bing_enviar_urls` (MCP mcp-google) con la página, `/guias` y la página del tema. Pedir indexación en Google lo hace Damián a mano en Search Console (la API no lo permite).
- Tag Manager GTM-TKWHBHB9, versión 8 publicada. GA4 G-HQNVLX5RBF. Píxel de la web **1828726871801334** (el 476118299562902 NO es el de la web). Cookie interna `cca_interno` (se pone entrando con `?interno=1`).
- Servidor local para revisar: `python3 -m http.server` no respeta las URLs limpias; usá un servidor que sirva `ruta` → `ruta.html` (antes estaba en el scratchpad y no sobrevive a contenedores nuevos). Playwright de Node viene instalado.

## Variables en Vercel (las carga Damián; vos nunca las ves)
CRM_CLAVE (solo Production), BLOB_READ_WRITE_TOKEN (store privado `crececonads-crm`), GMAIL_USUARIO, GMAIL_APP_PASSWORD, META_PIXEL_ID, META_CAPI_TOKEN. Opcional AVISO_A. **Falta que Damián cargue CRM_CLAVE_NOTAS** (Vercel y Railway, servicio wa-agents) para el agente de Instagram.

## CRM (crececonads.site/crm) y leads
- Archivos: `crm.html`, `api/crm.js`, `api/_crm.js`, `api/_clave.js`, `assets/recorrido.js` (plantillas y pasos en un solo lugar, lo usan servidor y navegador).
- API `/api/crm` con header `x-crm-clave`. **No cambiar el contrato de POST y PATCH**: lo usa el script de prospección de la compu de Damián. GET lista, POST crea/importa, PATCH `{id, ...campos, nota}` (relee y une el historial: no se pisan notas), DELETE `{id}`.
- Clave limitada `CRM_CLAVE_NOTAS`: solo GET y PATCH de `nota`, `proximo_paso`, `proximo_fecha`; POST/DELETE dan 403.
- Campos: los de siempre + canal, linkedin, mensaje, asunto, radiografia_url, calificado (si/no), recorrido (A/B), paso, entrega_prevista, entregada, fuga_primero, espera.
- Vista "Hoy": "Te quedan N de M", tarjetas con mensaje y Copiar / Abrir conversación (Gmail para mail) / Enviado (con Deshacer), Respondió, Cerrar sin respuesta.
- Recorrido de leads de `/api/lead` (formulario de `/radiografia`): califica = invierte ≥ $2.000.000/mes → A (6 pasos); si no → B (3 pasos). Paso 6 de A espera 5 días antes de Perdido. Feriados fijos + móviles 2026 y 2027 (los de 2027 calculados por ley: revisar cuando salga el decreto).
- Aviso de cada lead: mail a AVISO_A o damianpresmanes@gmail.com (arreglado el 2/12; antes iba a la cuenta que envía) y el resultado queda en el historial del contacto. **Falta confirmarlo con el próximo lead real.** También manda Lead/LeadCalificado por la API de Conversiones con event_id compartido con el píxel.

## Radiografías por lead
- Página `/radiografia/<marca>-<código>`, noindex. Plantilla `api/_radiografia.js`. Modos: "fugas" (por defecto) e "ideas"; trato "vos" (por defecto) o "ustedes"; párrafo fijo "Para que quede claro" sin precios.
- `POST/PUT/GET /api/radiografia` (clave del CRM) guarda en el store privado y vincula el contacto (radiografia_url, fuga_primero, arma el mensaje de entrega). Imágenes: `POST /api/radiografia/imagen` `{slug, archivo, base64}`. Medición: "Abrió la radiografía" / "Tocó agendar" en el historial y GA4 `radiografia_abierta` / `radiografia_agendar`.
- Shikka Joyas: página fija `radiografia/shikka-joyas-y2zh.html` (generada con `tools/radiografia_estatica.js`). Vosser: la carga el CEO con su script (modo ideas, trato ustedes).

## Pauta
Campaña "CCA · Radiografía 3 fugas · nov26" activa desde el 27/11 en la cuenta DP (362595677775599), $6.400/día; la maneja la sesión 3 (media buyer). Audience Network sacado el 30/11. Evaluar el 11/12 (si no hay ningún lead calificado, pausar y revisar) y el 25/12.

## Tareas programadas que llegan a esta sesión
- SEO semanal, lunes 9:42 (trig_01UyxHDMnTEm1PtZY3xXWeiE). Desde el 30/11 la visibilidad en IA se mide con la búsqueda web de Claude (índice de Brave), sin Gemini. Al 30/11 el sitio no aparecía en ese índice.
- Guía corta, martes y jueves (trig_01No5K23wWFGtCWTEWY1Z1Vz) y guía semanal larga, martes (trig_01UHKhLqrZKFsiXdVnc6Cx9v): dejan borrador en `contenido/borradores/`, avisan, y se publican con el OK.
- Planilla "Agente SEO · CreceConAds" 1oYdyTO25Hr2KRHATUqw9LHrhzjLql2NcyIjycfFTbLw (Calendario, Ideas, Preguntas de Google, Visibilidad IA, Historial). La planilla del Vigía de Meta (1P7uys7…) da "Document not found": pedirle a Damián el link actual.
- Search Console: la API no da datos de AI Overviews / AI Mode (verificado el 3/12 en la documentación oficial).

## Publicado del 26/11 al 3/12 (no rehacer)
/radiografia y CRM completo (etapa 1, tanda del día, recorrido A/B, partes 3 y 4 del pedido del CEO, modo ideas); guías "Por qué mi tienda online no vende" (1/12), "Aguinaldo de diciembre 2026" (fecha 14/12) y "Qué es Meta Ads y cómo funciona" (3/12); página de tema /guias/tema/ventas; título nuevo de "publicidad en Instagram no aparece".

## Pendiente
1. **Pedido del CEO sin hacer:** `ceo/pedidos/web-inscripcion-capacitacion-2026-11-30.md` (repo crececonads-sistema): página /capacitacion con formulario y entrada al CRM, antes del video del día 48. Mostrar capturas antes de publicar; no cambiar los contratos de /api/crm ni /api/lead.
2. **Damián:** borrar los 8 contactos "PRUEBA…" desde la ficha del CRM (la sesión no tiene la clave); cargar CRM_CLAVE_NOTAS; pedir indexación en Search Console de las guías nuevas y de /guias/agente-ia-whatsapp-tienda-online; pasar el link actual de la planilla del Vigía de Meta.
3. **Más adelante:** etapas 2 y 3 del CRM (embudo, conversión por canal, motivos de pérdida, tabla; índice, control de conflictos, límite de intentos de clave), cuando Damián lo pida después de usar lo nuevo unos días.
