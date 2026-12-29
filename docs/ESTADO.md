# Estado de la web y del embudo de mails · leer antes de trabajar

Actualizado: 24/11/2026. Si un chat nuevo retoma este trabajo, **arranca acá**: lo que figura como hecho está
hecho y probado en producción; no se rehace ni se reescribe. Antes de tocar algo, `git pull origin web-v2`.

## Organigrama (desde el 13/11)
Esta sesión es el departamento 1 (web, guías, SEO y novedades). Al terminar un trabajo, además de este archivo, actualizar la fila
"Web, guías y SEO" de la sección 1 de `ceo/ESTADO.md` (repo crececonads-sistema, main), en una línea. Ver `ceo/ORGANIGRAMA.md`.

## Cómo funciona la web
- Repo `dpresmanes/crececonads`, rama **`web-v2`**. Vercel (proyecto "project") publica solo cada push a esa rama
  (conectado el 3/11; la landing vieja `dycLandingLeads` ya no está conectada).
- Contenido: un archivo por guía o recurso en `contenido/` (`guia-*.html`, `recurso-*.html`) con cabecera JSON.
  `python tools/build_contenido.py` arma `guias/`, `recursos/`, `guias/tema/`, sitemap, `llms.txt`, el bloque de
  guías de la home y las imágenes para compartir (`img/og/<slug>.png`, `tools/portadas_og.py`).
- Después de publicar: avisar a IndexNow (clave `014f905a0d3967e58894626d1e7a2c7c`). Google lee el sitemap solo.
- `docs/` no se publica (`.vercelignore`). `propuestas/` sí, con noindex.

## Hecho (no rehacer)
- 8 guías con visuales interactivos, FAQ y JSON-LD. Temas con página propia: Meta Ads, Agentes de IA, Automatización.
- 7 recursos con formulario (nombre, mail, rubro) que desbloquea el resto y da de alta en Sender.
- Listados `/guias` y `/recursos`: buscador, menús de tema y formato, "Ver más" de a 12.
- Bloque "Novedades de Meta en 5 minutos" al final de cada guía y en los listados → `/newsletter` (página de otra sesión).
- `api/suscribir.js`: alta en Sender. Lista recursos (grupo `SENDER_GROUP_ID`, campos rubro y recurso) o newsletter
  (`lista: "newsletter"`, grupo `SENDER_NEWSLETTER_GROUP_ID`, nombre opcional). Token `SENDER_API_TOKEN` en Vercel.
- Mails de la secuencia: diseño en `tools/build_mails.py` → `docs/mails/`, portadas `tools/portadas_mails.py` →
  `img/mails/`. Copias para "Import from URL" de Sender: `crececonads.site/propuestas/mails/mail-N-r4p9` (N 1 a 5);
  vista previa con botón de copiar: `crececonads.site/propuestas/mails-secuencia-r4p9`. Textos: `docs/secuencia-mails-recursos.md`.
- DNS en Hostinger: DKIM (`sender._domainkey` CNAME), DMARC (`_dmarc`) y SPF combinado con Google
  (`v=spf1 include:_spf.google.com include:sendersrv.com ~all`). Publicados y verificados.
- Home: título y descripción para "agencia de Meta Ads en Argentina".
- Agente SEO (Apps Script v4.1, `agente-seo/apps-script/Codigo.gs`): ya pegado y corrido; filtro de ruido e intención.

## Pendiente (en orden) · al 11/11
**De Damián:**
1. **Instagram semana 2:** en la PC, que el CEO baje `main` (semana 2 ya mergeada), corra `s2_gen.py`, `s2_videos.py render`
   y `s2_recursos.py`, y que `ig-programador` programe desde el 11/11. Reubicar los posts del 9 y 10/11 (no salieron).
   Las 13 páginas de recurso de la semana 2 ya están en la web (subidas el 11/11).
2. **Sender:** confirmar que la automatización "Secuencia recursos" (grupo Recursos, 5 mails, delays 2/3/4/5 días) esté *Active*.
3. **Apps Script:** borrar los activadores `correrAgente` y `seguir` (lo reemplaza la tarea "SEO semanal"). Código v4.3 en el repo.
4. **Links externos:** bio de Instagram → crececonads.site/guias, link en Google Business, un post de LinkedIn por guía.
5. **Google Business API:** pedir acceso (developers.google.com/my-business/content/prereqs, proyecto apt-bonbon-464013-s6).
6. **Indexación en Google:** pedirla a mano en Search Console (máx. ~10 por día) con la lista que pasa el parte del lunes.
7. Invitación al newsletter desde Gmail a su lista. Perfil de X (sumarlo al `sameAs` de `index.html` y del perfil de autor).
8. Aprobar con "OK" la página diaria y la guía semanal (llegan como aviso en la sesión "Estrategia de guías semanales").

**De la web (automático o en curso):**
- Gemini del MCP dio 429 (cupo del día agotado) el 11/11; se reprueba el 12/11. Si sigue: facturación con tope o preguntas sin búsqueda.
- Calendario con temas cargados hasta el 25/01. La guía semanal toma la primera fila sin publicar desde el lunes próximo (17/11: se adelanta Navidad, semana del 30/11, por decisión de Damián).

**Hechos el 11/11 (no rehacer):** GTM y `generate_lead` como evento clave; 13 recursos de la semana 2; web lista para
novedades diarias (tema Novedades de Meta e IA, NewsArticle, "Seguí leyendo" por tema); MCP de Google y Bing (abajo);
sitemap reenviado a Google y 39 URLs enviadas a Bing; columnas nuevas en `Ideas` (A–L) para el investigador.

**Página /agentes (publicada el 16/11 con OK de Damián, merge de la rama `agentes`):** oficina animada del equipo de agentes a partir del prototipo
aprobado (artifact U7nHsnpCS271RxGSprsnFR). Horarios reales de las tareas, sin Prospector, sin clientes ni montos.
Fuente `contenido/pagina-agentes.html` (tipo nuevo `"pagina"` en el generador: CSS/JS propios, `"ancho": true`,
`og_sitio`), `assets/agentes.css|js`. CTA `data-cta="agendar"` → `/agendar` (`agendar_click`). La animación se frena
fuera de pantalla y con la pestaña oculta (probado: 0 cuadros por segundo). Link desde la home y entrada en el sitemap.
PageSpeed en celular en la vista previa: 100 / 100 / 100 / SEO 92 (el 92 es el `noindex` que Vercel pone en las vistas previas).
Avisada a IndexNow y Bing el 16/11. Falta pedir la indexación en Google (Search Console).
Pendiente para después: resumen diario de datos en la misma página.
**Enlaces a /agentes (publicados el 16/11 con OK de Damián):** "Equipo en vivo" en el menú (home y páginas
generadas; en la home "Cómo funciona" y "Preguntas" se ocultan por debajo de 1240 px y "Automatizaciones" por debajo de 980 px
para que no se parta; en las páginas generadas el menú se oculta por debajo de 800 px) y en el pie; recuadro `AGENTES_BLOQUE` en las guías de los temas agentes-ia y automatizacion y en
/guias/tema/agentes-ia; en /agentes, botón "Probá el agente: escribí AGENTE" (wa.me, `data-cta="whatsapp"`) en la ficha y la
lista del Bot de WhatsApp y link a Instagram en el Bot de Instagram (`cta_click`, clases btn btn-sm / btn-line); borrado
`recursos/_prueba.html` (da 404). Avisado a IndexNow y Bing.
**Menú de la home (16/11, OK de Damián):** 5 opciones (Servicios, Resultados, Guías, Quién soy, ● Equipo en vivo con punto verde,
clase `nav-vivo`); fuera Automatizaciones, Cómo funciona y Preguntas (siguen como secciones de la home).

**17/11:** guía corta publicada `/guias/mejor-dia-hora-publicidad-instagram` (OK de Damián; IndexNow y Bing avisados; fila en Ideas).
**18/11:** guía semanal de Navidad publicada `/guias/publicidad-instagram-navidad-tienda-online` (OK de Damián; Calendario
fila 30/11 en "Publicada"; IndexNow y Bing avisados).

**19/11:** guía corta publicada `/guias/como-pagar-publicidad-instagram-argentina` (OK de Damián; IndexNow y Bing; fila en Ideas).
**Novedades IA (19/11):** se publica sola con lo ✅ del Vigía de IA (decisión de Damián en ceo/DECISIONES.md; tarea del Vigía actualizada). Publicadas las 3 propuestas trabadas (Gemini en Apps Script, skills de Gemini, Gemini Notebook). Las ramas `novedades-ia-*` viejas quedan sin uso (el entorno no puede borrarlas).

**19/11, interactivos (OK de Damián):** las guías de pagos, Navidad y horarios tienen su `<figure class="viz">` (elegir medio de pago, línea de tiempo de diciembre que marca la semana actual, simulador de presupuesto). Las tareas de guía corta y semanal piden un interactivo obligatorio en cada guía. Novedades (Meta e IA): banda por herramienta/tema (`herramienta()` en el generador, campo opcional "herramienta"), filtros, botón Compartir (`cta_click` compartir_novedad), imagen para redes por novedad (`img/novedades/<pagina>-<id>.jpg`, `portadas_og.novedad`, og:image de la página = la última) y anclas estables `n-<fecha>-<k>` (k contado desde la más vieja del día).

**24/11, conversión (OK de Damián):** barra fija de WhatsApp (`barra_wa()` en el generador, `meta["barra"]`) en todas las guías y en /novedades-meta y /novedades-ia: aparece después de 700 px y se esconde cerca de `section.cta`/pie; el mensaje lleva el título de la página; `data-cta=whatsapp` → `cta_click` con la página. /agentes suma "Escribime por WhatsApp" en el cierre. Medir clics en el parte del 30/11.

**27/11, arreglo (OK de Damián, detectado por la sesión 3):** en /radiografia, "Siguiente" mandaba cta_click y disparaba un Contact falso en Meta y el evento clave de GA4; ahora manda su propio evento radiografia_paso2 (sin etiqueta en GTM).

**29/12, guía semanal publicada (OK de Damián):** /guias/publicidad-instagram-alquiler-temporario-febrero (Cómo alquilar febrero: alquiler temporario y publicidad en Instagram para inmobiliarias; calculadora de noches que cubren la inversión + decisión de adónde llevar el anuncio). Fecha 2027-01-11 (semana del Calendario, fila 12 = Publicada). IndexNow y Bing enviados. 29 guías.

**29/12, guía corta publicada (OK de Damián):** /guias/conectar-meta-ads-con-claude-mcp (cómo conectar Meta Ads con Claude con el MCP oficial de Meta y cómo limitar lo que puede tocar, con chequeo + simulador de reglas). Preguntas de Google filas 39, 63 y 187 = Usada; Ideas fila 41 = Publicada. IndexNow y Bing enviados. 28 guías.

**28/12, sitemap sin fechas futuras (OK de Damián):** `tools/build_contenido.py` limita cada lastmod a hoy (hora de Argentina); antes la guía de enero (fecha 4/1) ponía 2027-01-04 en su URL, /guias y /guias/tema/meta-ads. Sitemap reenviado. Parte SEO del 28/12: Google en 0 impresiones por día desde el 18/12, 8 de 33 páginas indexadas.

**26/12, guía corta publicada (OK de Damián):** /guias/cbo-abo-meta-ads-presupuesto-campana-o-conjunto (CBO o ABO: presupuesto de campaña o de conjunto, con calculadora de conjuntos que llegan a ~50 compras por semana). Preguntas de Google fila 47 = Usada; la idea del 14/12 (métricas CTR, CPA, ROAS y CBO) sigue Pendiente. IndexNow y Bing enviados. 27 guías.

**23/12, sector "Redes" en el CRM (pedido del CEO, ceo/pedidos/crm-sector-redes-2026-12-23.md):** pestañas Ventas / Redes en /crm. Redes = cola de piezas de la web con un bloque por red (Threads, X, LinkedIn): texto editable, estado (pendiente, publicado, error con motivo, no va), fecha y link del post; LinkedIn además el primer comentario (con el link). Código: `assets/crm-redes.js` (vista), `api/redes.js` + `api/_redes.js` (datos aparte en Blob, `redes/piezas/<id>.json`; no toca `crm/contactos` ni el contrato de `api/crm.js`). **API:** `GET /api/redes` (cola por `orden`), `GET /api/redes?red=threads|x|linkedin&proxima=1` (próxima pendiente con texto, menor `orden`), `PATCH /api/redes {id, red, estado: publicado|error, fecha, link, motivo}` (marcar), `POST /api/redes {tipo, titulo, url, fecha_web, redes:{threads:{texto}, x:{texto}, linkedin:{texto, comentario}}}` (pieza nueva arriba de lo pendiente; si la URL existe, actualiza textos) o `{importar:[...]}`. **Claves:** header `x-crm-clave` = CRM_CLAVE (todo); header `x-redes-clave` = REDES_CLAVE (variable nueva y opcional, para los publicadores: solo GET y PATCH con estado publicado/error). Las claves de X y LinkedIn no van en la web. **Migración:** la Cola de la planilla (133 filas, A–M) está en `api/_redes-semilla.json` y se carga sola la primera vez que se abre Redes con CRM_CLAVE ("listo para subir" → pendiente, "no va" → no_va, N → orden, "Primer comentario:" del texto de LinkedIn → campo comentario). Después de eso la planilla queda como archivo histórico.

**23/12, medir leads que llegan por IA (pedido de Operaciones, OK de Damián):** CRM con orígenes Pauta Meta, Instagram orgánico, Google, ChatGPT / IA, Recomendación, Prospección, Web (sin dato) y Otro (`api/_crm.js`, `crm.html`; filtro y etiqueta en la vista Hoy). `api/lead.js` guarda origen "ia" si el lead llega con utm_source de ChatGPT, Perplexity, Gemini, Copilot, Claude o Meta AI, o medio ai-assistant (`assets/landing.js` lo toma de la pestaña). El primer mensaje del recorrido suma "¿cómo nos conociste?" solo si el origen es web/otro (`assets/recorrido.js`). Nuevo `assets/wa-origen.js` en todas las páginas con WhatsApp: el mensaje dice de qué página viene y, si llegó desde una IA, "(te encontré por …)"; no toca los botones de palabra clave (AGENTE). El SEO semanal suma la línea "Visitas desde IA". El grupo de canales IA de GA4 lo hace Operaciones.

**22/12, dos guías publicadas (OK de Damián):** /guias/anuncios-colaboracion-instagram (corta: anuncios de colaboración con creadores; Preguntas de Google fila 172 = Usada) y /guias/ventas-bajas-enero-tienda-online-anuncios (semanal, fecha 4/1, tema "Enero flojo"; Calendario fila 11 = Publicada; datos de CAME enero 2026). IndexNow y Bing enviados. Nombres de menús de Meta en español sin confirmar (la ayuda solo cargó en inglés).

**21/12, novedades fuera de Google (OK de Damián):** desde el 13/12 Google casi dejó de mostrar el sitio (Search Console: de 34-74 impresiones por día a 0-2; sin problema técnico ni acción manual, coincide con la actualización principal y la de spam de diciembre). Causa probable: 78 novedades cortas publicadas desde el 24/11 frente a 24 guías largas. Las novedades sueltas quedan `noindex, follow` y fuera del sitemap (regla en `tools/build_contenido.py`, aplica también a las futuras); los listados /novedades-meta y /novedades-ia y las guías siguen indexados. Las páginas siguen abriendo (links de Threads). Sitemap 146 → 68 URLs, reenviado a Search Console. Novedades de IA limitadas a 3 por semana (tarea Vigía de IA actualizada, OK de Damián). Reversible quitando `sin_indexar`.

**17/12, guía corta publicada (OK de Damián):** /guias/que-tienda-online-es-mejor-argentina-meta-ads (Tiendanube o Shopify para vender con Meta Ads). IndexNow y Bing enviados; Preguntas de Google filas 107 y 165 = Usada. El conector de Meta Ads pide volver a iniciar sesión (se usó la ayuda pública de Meta).

**15/12 (OK de Damián):** guías /guias/biblioteca-anuncios-meta-competencia y /guias/pausar-publicidad-instagram-fiestas (semanal del 28/12, publicada con fecha 15/12). IndexNow y Bing enviados; Calendario fila 28/12 = Publicada. CRM: origen nuevo «ia» (IA: ChatGPT, Gemini…) en api/_crm.js y en el filtro y la ficha. Primera señal de IA: el 12/12 entró una visita desde chatgpt.com (GA4) y el 15/12 un lead por WhatsApp contó que ChatGPT recomendó a Damián para publicidad cerca de Banfield.

**10/12, guía corta publicada (OK de Damián):** /guias/anuncios-catalogo-meta-ads-tienda-online (test «¿Tu tienda está lista para anuncios de catálogo?»). Primera con el foco acordado el 9/12: Meta Ads para tiendas online hasta marzo. IndexNow y Bing enviados. No usó filas de Preguntas de Google (evidencia del autocompletar).

**9/12, títulos nuevos (OK de Damián):** mejor-dia-hora-publicidad-instagram → «Mejor día y hora para publicidad en Instagram: cuándo conviene programarla»; activar-desactivar-agente-ia-whatsapp-business → «Cómo desactivar o quitar el asistente de IA de WhatsApp Business (Android y iPhone)» (las búsquedas dicen «asistente» y «quitar»). Medir CTR desde el 14/12. Damián pidió indexación de las 5 guías de diciembre el 9/12.

**8/12, dos guías publicadas (OK de Damián):** /guias/whatsapp-business-dos-celulares-mismo-numero (guía corta) y /guias/mensaje-ausencia-whatsapp-business-fiestas (guía semanal del 21/12, publicada con fecha 8/12 para llegar antes del 24). IndexNow y Bing enviados. Calendario fila 21/12 = Publicada con link.

**7/12, propuesta de Porquesi publicada (pedido del CEO con OK de Damián):** https://crececonads.site/propuesta/porquesi-accesorios-mx2a, HTML aprobado tal cual (solo rutas absolutas a media/ y fuentes/, GTM y script de medición). noindex por header en /propuesta/(.*) (incluye videos), fuera de menú y sitemap. Eventos al dataLayer: propuesta_abierta, propuesta_video (video A–D), propuesta_agendar, propuesta_whatsapp (GTM versión 9 publicada con OK de Damián). /api/propuesta-evento anota en el CRM «Abrió la propuesta», «Tocó agendar/WhatsApp en la propuesta» y guarda propuesta_url (se vincula por la radiografía de la misma marca); la primera apertura manda mail a la variable AVISO_A (si no está cargada, el historial lo dice). Campo nuevo propuesta_url en la ficha. Pasar a «Propuesta» en el CRM lo hace Damián con Mover cuando la manda.

**3/12, guía corta publicada (OK de Damián):** /guias/que-es-meta-ads-como-funciona (test «¿Qué objetivo de campaña te conviene?»). Enviada a IndexNow y Bing. En «Preguntas de Google», 8 filas Usada con el link.

**2/12, aviso de leads arreglado (OK de Damián):** el mail de cada lead iba a GMAIL_USUARIO (la misma cuenta que envía, sin AVISO_A cargada), por eso no llegaban avisos (Mailen Arias 1/12, Shikka). Ahora va a AVISO_A o, si falta, a damianpresmanes@gmail.com; asunto «🟢 Lead calificado · nombre · web» o «Lead nuevo (no califica) · …»; fila «Califica» en el cuerpo; el resultado («Aviso por mail: enviado a …» o el error) queda en el historial del contacto. Falta confirmarlo con el próximo lead real.

**1/12, guía semanal publicada (OK de Damián):** /guias/aguinaldo-diciembre-2026-vender-tienda-online (fecha 14/12, planificador de la semana del cobro del 18/12), nueva página de tema /guias/tema/ventas. Enviadas a IndexNow y Bing. Calendario fila 14/12 = Publicada con link; se corrigió la fila 21/12, que había quedado por error en «Borrador para aprobar», a «Pendiente».

**1/12, guía corta publicada (OK de Damián):** /guias/por-que-mi-tienda-online-no-vende, con interactivo «¿En qué paso se corta tu venta?» y enlace a /radiografia. Enviada a IndexNow y Bing. En «Preguntas de Google» la fila 110 quedó Usada con el link.

**07/12, CRM: WhatsApp Business en Android (pedido del CEO con OK de Damián):** en Android, «Abrir conversación» y el enlace WhatsApp abren `intent://send?phone=…;package=com.whatsapp.w4b` (WhatsApp Business, donde está el número de Damián 1137638307) con respaldo a wa.me; en la compu sigue wa.me. Motivo: wa.me abría el WhatsApp común, que tiene el número del bot.

**30/11, correcciones del recorrido (pedido del CEO con OK de Damián):** recorrido A paso 6: «Enviado» deja Ideas enviadas, sin mensaje, «Esperar respuesta al cierre» a 5 días y campo `espera` = "cierre"; botón «Cerrar sin respuesta» (o «Enviado»/avanzar) pasa a Perdido, motivo «sin respuesta», «Volver a escribir» a 90 días; Respondió corta también la espera. Feriados móviles 2026 (oficiales: 16 y 17/2, 3/4, 15/6, 17/8, 12/10, 23/11) y 2027 (8 y 9/2, 26/3, 21/6, 16/8, 11/10, calculados por ley: revisar con el decreto 2027). Los 8 contactos PRUEBA siguen: borrarlos necesita la clave del CRM (los borra Damián desde la ficha).

**30/11, radiografía modo «ideas» (pedido del CEO con OK de Damián, para Vosser):** campos opcionales en /api/radiografia: modo (fugas|ideas), trato (vos|ustedes), titulo (**marca** en color), para, bien_titulo; por fuga que_vi_extra_antes y resumen (título corto para la tarjeta de arriba). Modo ideas: «3 ideas · fecha», «IDEA n», Qué vi / Por qué importa / Qué probaría, Lo que probaría primero, sin intro ni cierre por defecto. Trato ustedes: Lo que ya tienen bien, «su administrador», párrafo fijo en plural. Sin esos campos la página es idéntica (Shikka igual byte a byte). Vosser comparada con la versión aprobada: solo difiere el título de la idea 3 en la tarjeta de arriba (usar `resumen`).

**30/11, Parte 3 completa, Parte 4, GTM v8 y título (OK de Damián):** POST/PUT/GET /api/radiografia (clave del CRM; guarda en crm/radiografias/<slug>.json, devuelve el link, vincula el contacto con radiografia_url y fuga_primero y arma el mensaje de entrega), POST /api/radiografia/imagen (capturas privadas en crm/radiografias/img/<slug>/, servidas por /api/radiografia-ver), /radiografia/<marca>-<código> se sirve desde el almacenamiento si no hay página fija (Shikka sigue fija). La plantilla acepta el formato del CEO (que_vi en texto, marcas con texto, primero como número). Parte 4: CRM_CLAVE_NOTAS (solo GET y PATCH de nota, próximo paso y fecha; POST/DELETE 403) y PATCH que relee, une el historial y verifica (no se pierden notas simultáneas). GTM versión 8: GA4 radiografia_abierta y radiografia_agendar (parámetro radiografia). Guía publicidad-instagram-no-aparece con título y descripción nuevos. SEO semanal: la visibilidad en IA se mide con la búsqueda de Claude (índice de Brave), sin Gemini; al 30/11 el sitio no aparece en ese índice.

**30/11, CRM Parte 2 · recorrido único de leads (OK de Damián):** cada lead de /api/lead entra con `calificado` (si/no), `recorrido` (A califica / B no), `paso`, `entrega_prevista` (hoy + 2 días hábiles), canal whatsapp (o mail), próximo paso «Enviar confirmación» hoy y `mensaje` con la plantilla A1/B1. «Enviado» arma el paso siguiente (assets/recorrido.js, plantillas en un solo lugar, usado por servidor y CRM); entrega sin `radiografia_url` → «Falta cargar la radiografía», y al cargar el link (ficha, PATCH o apertura) se arma el mensaje. Campos nuevos: calificado, recorrido, paso, entrega_prevista, entregada, fuga_primero. Respondió corta el recorrido. Etiqueta y filtro Califica; ficha con «Paso N de M». El formulario público solo guarda sus campos. Arreglado el aviso oculto que dejaba un recuadro vacío.

**28/11, radiografía en página (OK de Damián, Parte 3 del pedido del CEO, primera entrega):** plantilla `api/_radiografia.js` (identidad de /propuestas, noindex, fugas con Qué vi / Por qué te cuesta plata / Qué hacer, imágenes con marcas numeradas en % que se amplían al tocar, Lo que haría primero, Lo que ya tenés bien, botón a /agendar y párrafo fijo «Para que quede claro» sin precios). Publicada la de Shikka Joyas: https://crececonads.site/radiografia/shikka-joyas-y2zh (datos en tools/radiografias/, generada con tools/radiografia_estatica.js). /api/radiografia-evento anota «Abrió la radiografía» / «Tocó agendar en la radiografía» en el historial (una vez por día; se vincula sola al contacto por la marca y guarda `radiografia_url`); la cookie interna no cuenta. Campo nuevo `radiografia_url`. Falta: POST/PUT /api/radiografia y subida de imágenes al almacenamiento privado (para cargarlas sin tocar el repo), y etiquetas de GA4 (radiografia_abierta, radiografia_agendar) en GTM con OK.

**27/11, CRM tanda del día (OK de Damián, pedido del CEO):** campos `mensaje` (texto listo para enviar, hasta 4000) y `asunto` (mail) por POST/PATCH y en la ficha. En «Hoy»: «Te quedan N de M para hoy» y tarjetas con el mensaje completo y tres botones: Copiar mensaje, Abrir conversación (ig.me/m/usuario, perfil de LinkedIn, mailto con asunto, wa.me) y Enviado (historial «Mensaje enviado» con el texto, vacía el mensaje, Nuevo → Contactado, «Esperar respuesta» a 3 días, Deshacer 8 s). «Respondió» guarda la respuesta y agenda «Respondió: preparar contestación» hoy. No envía nada. Notas del historial hasta 4000 caracteres. Contactos por mail: «Buscar el hilo en Gmail» (búsqueda por asunto en damian@crececonads.site; sin asunto, por la dirección). El aviso con Deshacer flota abajo y es opaco.

**27/11, CRM etapa 1 (OK de Damián):** vista «Hoy» (Vencidos, Para hoy, Abiertos sin próximo paso), acciones rápidas Hecho/Mover/Perdido (motivo obligatorio), enlaces directos (Instagram, LinkedIn, WhatsApp, mail, web), campos nuevos `canal` (instagram, linkedin, mail, whatsapp, web, otro) y `linkedin`, filtro por canal, DELETE en /api/crm (botón Eliminar en la ficha), importación sin duplicar por Instagram/LinkedIn/web, tablero con scroll por columna y Ganado/Perdido plegados, textos largos que no se salen de las tarjetas. POST y PATCH sin cambios. Pendiente: borrar los contactos «PRUEBA…» con OK de Damián; etapas 2 y 3 después de unos días de uso.

**27/11, avisos y API de Conversiones (OK de Damián):** /api/lead manda mail inmediato (Gmail, GMAIL_USUARIO + GMAIL_APP_PASSWORD) con botón para responder por WhatsApp, y Lead/LeadCalificado por la API de Conversiones (META_PIXEL_ID = 1828726871801334, el píxel que carga la web por GTM; META_CAPI_TOKEN). Píxel y servidor comparten event_id (GTM versión 7: variable DLV - event_id en las etiquetas de Meta). El píxel 476118299562902 NO es el de la web. Probado en vivo sin errores (4 contactos "PRUEBA… Claude (borrar)" en el CRM).

**26/11, oferta de pauta (OK de Damián):** crececonads.site/radiografia, landing sin menú, «3 fugas en 48 h», formulario en 2 pasos → /api/lead → CRM (Calificado si invierte ≥ $ 2.000.000/mes). Eventos: recurso_desbloqueado (Lead de Meta + generate_lead) y lead_calificado (Meta LeadCalificado + GA4 lead_calificado; GTM versión 6 publicada). Probada en vivo con cookie interna: hay un contacto "PRUEBA Claude (borrar)" en el CRM. Kit en docs/kit-radiografia.md (copia de ceo/procesos/RADIOGRAFIA.md). Falta: campaña en pausa (dpto. 3) con los 3 videos, y confirmación automática por WhatsApp.

**26/11, CRM (OK de Damián):** crececonads.site/crm, privado (clave CRM_CLAVE en Vercel, solo Production), noindex. Datos en Vercel Blob privado `crececonads-crm` (gru1), un JSON por contacto en crm/contactos/. /api/lead (público, formulario de la oferta → origen pauta/web) y /api/crm (lista, crea, edita, importa el pipeline). Etapas Nuevo → Contactado → Ideas enviadas → Llamada → Propuesta → Ganado/Perdido, próximo paso con fecha, seguimientos de hoy, historial. Hay un contacto de prueba "Prueba Claude" para marcar Perdido. Pendiente: página de la oferta "Radiografía de 3 fugas" (investigación en docs/investigacion-oferta-pauta.md, guiones en docs/guiones-pauta-fugas.md).

**26/11, Preguntas de Google (OK de Damián):** pestaña nueva "Preguntas de Google" en la planilla SEO (A–G: fecha, tema, pregunta, tipo, guía que la responde, acción, estado). El parte SEO de los lunes (paso 3b) expande el autocompletar de Google AR con como/que/cuanto/por que/cuando/donde/se puede para 6 temas y carga solo las nuevas; la guía corta toma de ahí (primero "guía nueva") y responde en su FAQ las "FAQ en <guía>". Reemplaza a AnswerThePublic, gratis.

**26/11, guía corta (OK de Damián):** /guias/respuestas-rapidas-whatsapp-business (búsqueda "respuestas rapidas whatsapp business", autocompletar AR), con el probador de atajos `viz-atajo` (reglas oficiales: 50 respuestas, atajo sin espacios de hasta 25 caracteres). Fuentes: Centro de ayuda de WhatsApp. IndexNow y Bing; Ideas marcada Publicada.

**25/11, SEO punto 1 y 2 (OK de Damián):** títulos y descripciones más cortos para celular en no-aparece, activar-desactivar-agente y cambios-meta-noviembre; guía herramientas-automatizar-procesos-ia reenfocada en "ia para automatizar procesos" (estaba en el puesto 82): secciones nuevas "Qué procesos se pueden automatizar con IA" (con el caso UTN 4–5 h → 2 h) y "Cómo empezar en 4 pasos", FAQ nueva, OG nueva. Enviadas a IndexNow y Bing. Informe SEO de noviembre: https://claude.ai/artifact/MfRkb7k8E9kpyp3LdoW1Jn. Medir CTR y posición en el parte del 30/11.

**24/11, novedades con página propia (OK de Damián):** cada novedad de /novedades-ia y /novedades-meta tiene `/<pagina>/<slug>` (slug guardado en el JSON por `asegurar_slugs()`, no cambia si se corrige el título; `novedad_pagina()`). Las anclas viejas `#n-…` redirigen a la página propia conservando las UTM (arreglo del bug: el ancla a veces abría la lista al final). Compartir usa la URL propia; las 30 páginas están en sitemap y llms.txt, enviadas a IndexNow (30) y Bing (10). Actualizados: REDES-DIARIO.md (lista de URLs), tarea Threads diario y Vigía de IA. Después (OK de Damián): la lista muestra solo un resumen y "Leer la novedad →" (el texto completo queda en la página propia, sin contenido duplicado); la Cola de la planilla de Redes pasó a las URLs nuevas. Las 2 tareas del Vigía de Meta no se pudieron editar desde acá (el filtro de privacidad frena prompts con el mail): en su chequeo diario verificar que commiteen la carpeta novedades-meta/.

**24/11, portfolio oculto (OK de Damián):** /portfolio-damian-presmanes (redirige desde /portfolio-automatizaciones-k7q2) para presentar a un consultor junto con el CV (CV adaptado aparte, en PDF). Perfil con foto, resultados de clientes ya publicados, caso UTN con demo de planilla (datos inventados), líneas de montaje de Meta orgánico, Meta Ads clientes y SEO, "Qué puedo aportar". Campo nuevo `"oculta": true` en el generador: noindex y fuera del sitemap. Damián ya se recibió (técnico universitario, UTN): /damian-presmanes dice "me recibí" y está bien.

**24/11 (OK de Damián):** publicadas `/guias/como-promocionar-publicacion-instagram` (guía corta, interactivo "¿desde dónde promocionar?") y `/guias/whatsapp-inmobiliaria-alquileres-verano` (semanal del 07/12, checklist de temporada; Calendario en Publicada); botón de WhatsApp debajo del diagnóstico en "no aparece" (`data-cta=whatsapp`). IndexNow y Bing avisados.

**23/11, parte SEO:** 42 sesiones (16-22/11, +75%), Google 305 impresiones y 6 clics en 28 días (antes 46 y 3), 18 de 19 páginas indexadas (falta agente-ia-whatsapp-tienda-online), 0 contactos. "No aparece" pasó de 2 s a 208 s promedio con el diagnóstico. Bing sin datos (respuesta vacía) y Visibilidad IA sin medir (Gemini 429). 5 ideas nuevas en Ideas; Calendario cubierto hasta el 25/01.

**19/11, guía «no aparece» (OK de Damián):** 48 impresiones y 0 clics en Google, visitas de 2-3 s. Nuevo titulo_seo y descripción ("Qué hacer según el estado") y diagnóstico interactivo por estado (`viz-estado-anuncio`, evento `viz_resultado`). Medir CTR en 1-2 semanas. /agentes: las sesiones de 0 s entran directo desde Facebook/Google (vistas previas); quien llega desde la web se queda (518 s en 8 vistas).

**18/11, pie legal (OK de Damián):** en todas las páginas, "© 2026 CreceConAds® · Damián Presmanes · CUIT 20-33488306-0",
"CreceConAds® es marca registrada" (marca concedida, confirmado por Damián) y QR de Data Fiscal de ARCA (F.960/NM, link
`qr.afip.gob.ar/?qr=00BDHbA6FI6aH0XpUoj7bw,,`). En el generador (PIE) y a mano en index, agendar, newsletter y páginas legales.
`legalName` y `taxID` en el marcado de la home. Botón de arrepentimiento y link a Defensa del Consumidor: Damián lo consulta con su contador.

## Tareas programadas (corren en la sesión "Estrategia de guías semanales", que tiene el repo, la planilla y el MCP)
| Cuándo | Tarea |
|---|---|
| Martes y jueves 9:12 | Guía corta "cómo hacer" (800–1.200 palabras, búsqueda con evidencia real, sin pisar guías ni /novedades-meta o /novedades-ia) → borrador en `contenido/borradores/`, se publica con OK. Si no hay tema que cumpla, no se escribe |
| Martes 10:40 | Guía larga del tema de la semana → borrador en `contenido/borradores/`, se publica con OK |
| Lunes 9:42 | SEO semanal: datos de Google/Bing/GA4 a la planilla, ideas, Calendario, indexación, velocidad, visibilidad IA y parte |
| Diario 8:23 / lunes 8:47 | Vigía de Meta (actualiza el doc "Meta Ads – Reglas vigentes") |

## Estrategia de contenido (desde el 11/11/2026)
Objetivo: que Damián sea referente en IA y marketing para pymes y tiendas online de Argentina, y que cada página lleve a consultas.
- **Martes y jueves, 9:12** (desde el 11/11; antes lunes a viernes): una guía corta (tarea programada "Guía corta", corre en la sesión "Estrategia de guías semanales").
  Prioridad: novedad confirmada de Meta, WhatsApp o IA (fuente: documento del Vigía "Meta Ads – Reglas vigentes"
  1P7uys7oTec63vIoG55hLDSUCkucr5DmasPlevTY14T4, que se actualiza a las 8:23); si no hay, "cómo hacer" o pregunta real de la planilla.
  Tags "Novedades · …" van al tema /guias/tema/novedades (marcado NewsArticle).
- **Martes 10:40:** guía larga del tema de la semana (Calendario), la misma del principal de Instagram.
- **Mensual:** resumen de novedades del mes y actualizar 2 guías viejas.
- Cada página: respuesta corta arriba, FAQ, "qué hacer en tu negocio", 2+ enlaces internos, fuentes. Nada sin fuente oficial.
- Aprobación: cada borrador queda en `contenido/borradores/` (en web-v2, no se publica) y se mueve a `contenido/` cuando Damián responde OK.
  No se usan ramas: el entorno en la nube no puede borrar ramas de GitHub.
- **Lunes 9:42: "SEO semanal"** (tarea en esta sesión, con el MCP de Google y Bing): llena Búsquedas, Páginas, Bing, Historial y
  Visibilidad IA, completa el volumen de Ideas, carga el Calendario a 4 semanas, revisa indexación y velocidad, y manda el parte.
  Reemplaza al Apps Script (sacarle el activador de los lunes). Ideas: el ig-investigador carga ~30 por mes (columnas A–K).

## MCP de Google y Bing (desde el 11/11)
Railway, proyecto `mcp-google` (carpeta `mcp-google/`). Cuenta de servicio mcp-crececonads@apt-bonbon-464013-s6.iam.gserviceaccount.com
con acceso a GA4 465752183 (Editor), Search Console https://crececonads.site/ y GTM-TKWHBHB9. Conector "Google CreceConAds" en claude.ai.
Variables en Railway: GOOGLE_SA_JSON, MCP_TOKEN, BING_API_KEY, GEMINI_API_KEY, PAGESPEED_API_KEY, GA4_PROPIEDAD, GSC_SITIO, GTM_CUENTA,
GTM_CONTENEDOR. 28 herramientas (GA4, Search Console, GTM, Bing, IndexNow, PageSpeed, visibilidad IA); ver `mcp-google/README.md`.
Railway a veces deja las variables "en espera": hay que tocar Deploy (o aplicar con accept-deploy).
PageSpeed home 11/11: 97/100/100/100 en celular.
Indexación al 13/11: 16 páginas en Google (home, perfil, /guias, /recursos, 3 temas, 2 novedades y 7 de 9 guías). Faltan
agente-ia-whatsapp-tienda-online y escalar-ventas-tienda-online-meta-ads ("descubiertas, sin indexar") y los 21 recursos (Google no los conoce).

## Reglas
Nada de precios propios ni montos del equipo; no inventar datos (los de Meta, con fuente y "verificalo en tu cuenta");
nunca pedir claves por chat; publicar solo con el OK de Damián; sin capturas con teléfonos ni datos de clientes.
