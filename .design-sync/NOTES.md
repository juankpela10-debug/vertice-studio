# NOTES — design-sync de VERTICE.STUDIO

- **Forma del repo:** la landing es `index.html` estático con CSS embebido — no hay librería de componentes original. El DS se extrajo a mano al paquete `design-system/` (bindings React tipados sobre el CSS real de la landing, clases renombradas a namespace `vs-`, valores copiados de la cascada FINAL incluidos los pases Premium/Rolex).
- **Flujo de la verdad:** `index.html` `:root` + reglas → `design-system/src/styles/vertice.css` (copia manual). **Si la landing cambia estilos, actualizar vertice.css primero** y luego `npm run build --prefix design-system` + driver. Los tokens van inline en ese mismo archivo (el helper `copyTokens` del converter exige `tokensPkg` y aquí no aplica).
- `design-system/scripts/sync-brand.mjs` copia `directivas/BRAND.md` → `docs/guides/brand.md` en cada build (la copia nunca se edita a mano).
- **Playwright:** la caché de esta máquina tiene `chromium-1228` → `playwright@1.61.0` exacto en `.ds-sync/` (1.62+ pide 1234). En máquina nueva: reinstalar deps de `.ds-sync/` y verificar la revision de `browsers.json` contra la caché.
- **Fuentes:** remotas vía `@import` de Google Fonts (`[FONT_REMOTE]` aceptado — es como sirve la landing en producción). Si algún consumidor renderiza sin red, self-hostear woff2 vía `cfg.extraFonts`.
- **Overrides activos:** `cardMode: column` para SectorCard, StatGroup, HeroTitle, SectionHeading (dispararon `[GRID_OVERFLOW]` por anchura).
- **Known render warns:** ninguno pendiente.
- La consola de PowerShell muestra mojibake (Ã©) al imprimir archivos UTF-8 — los archivos están bien; no "corregir" lo que se ve en terminal. Para concatenar archivos usar la herramienta Write, no `Get-Content` sin `-Encoding`.

## Riesgos de re-sync

- **Deriva CSS:** `vertice.css` es copia manual de `index.html` — puede quedar desactualizada en silencio. En cada re-sync, comparar contra el `:root` y las reglas de los componentes fuente (hero-h1, f-submit, avail-tag, sector-card, test-card, luxury-index, fg/ck, faq, wa-btn).
- **Contenido ilustrativo:** los testimonios/nombres de los previews (Lilí Marín, Diego Restrepo) son composiciones plausibles desde el portafolio del brandbook, no citas literales verificadas — validar con Juan antes de usarlos en piezas públicas.
- **Excluido deliberadamente:** `verticestudio-web/components/VerticeSignature` (necesita video `assets/logo.mp4` y CSS modules sin build) — candidato a incorporarse en un re-sync futuro si se le da build.
- **ProcessTimeline y DiamondDivider** (09-08-2026): construidos desde la landing (`.metodo-*`, glifo `✦`) porque la spec no estaba en el repo ni en sistema-vertice. Un re-sync el mismo día encontró `templates/nuevos-componentes/spec.md` DENTRO del proyecto de Claude Design (Juan la escribió ahí, no en git), con un diseño distinto en 3 puntos (rombo CSS vs. glifo `✦`, sin estado `active` vs. con él, número grande vs. etiqueta con tracking). **Resuelto por Juan (09-08-2026): `index.html` es la fuente de verdad, no esa spec.** Lo subido se mantiene tal cual. `spec.md` en el proyecto quedó sobrescrita con una nota "Superseded" que remite a los componentes publicados — no volver a tratarla como spec pendiente en futuros re-syncs.
- **Verificado parcialmente:** el barrido `shiny` y el parpadeo de los dots son animaciones — la captura estática solo prueba un frame; se confirmaron visualmente en las sheets.
