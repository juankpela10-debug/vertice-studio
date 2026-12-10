# Guía de mejora web — Vértice Studio

> **Alcance de verificación (26 de octubre de 2026):** el sitio se revisó en código y en producción con Playwright. Firecrawl no pudo conectar con su API; Lighthouse y axe no están disponibles en este entorno. Por eso no presento puntuaciones Lighthouse, LCP/INP/TBT ni un reporte axe como si se hubieran medido. Las cifras de red y CLS que aparecen en el anexo son lecturas puntuales del navegador, no un laboratorio reproducible.
>
> **Prueba controlada:** se completaron el Scan y el formulario con datos sintéticos. Producción guardó dos registros de QA; en el formulario, el ID devuelto fue \`a286b60d-536e-4922-8495-3bd33730186f\`. En el Scan, la referencia de WhatsApp generada fue \`VX-8BD196BB\`. El teléfono era deliberadamente inválido, no se abrió WhatsApp y no se usaron datos de terceros. El sitio creó la sesión y el lead de prueba como parte del flujo normal.

## 0. Resumen ejecutivo

1. **El primer CTA lleva a un Scan que empieza con una radiografía aparentemente vacía.** En celular, además, la barra superior tapa parte del encabezado al abrirlo.
2. **El formulario puede mostrar “¡Recibido!” aunque no guarde, y aceptó un WhatsApp inválido.** En la prueba se guardó el lead de QA con el número ficticio; el código también muestra éxito ante un error de red o de servidor.
3. **La prueba social mezcla dos casos públicos, cinco proyectos privados y un concepto.** “+30 ejecutados” y testimonios con nombres parciales no explican qué se puede verificar.
4. **En móvil, las barras fijas cubren espacio útil y el recorrido carga assets pesados.** El logo Diamond pesa 2 MB; el recorrido medido llegó a 4,06 MB tras abrir casos.
5. **La indexación básica está incompleta:** \`/robots.txt\` y \`/sitemap.xml\` responden 404; no hay datos estructurados ni punto de entrada \`<main>\`.

## 1. Scorecard

| Dimensión | Nota | Justificación |
|---|---:|---|
| Mensaje y claridad | 7/10 | El titular y el trío ventas, tiempo y control expresan un problema empresarial reconocible; el subtítulo repite el trío y la oferta usa términos internos. |
| Diseño y sistema visual | 7/10 | La combinación editorial crema, carbón, Playfair y DM Sans es reconocible y consistente; faltan tokens de espaciado y varios estilos se sobreescriben en el mismo HTML. |
| Prueba social y credibilidad | 5/10 | Diamond y Lilika tienen nombre, imagen y enlace; los otros casos son privados o conceptuales, los testimonios no son trazables y “+30” no se explica. |
| Flujo de conversión | 6/10 | El Scan conversacional funciona y no pide datos al entrar; hay tres rutas de contacto, la barra fija tapa parte del formulario y el formulario puede confirmar sin guardar. |
| Copy | 6/10 | Hay voz propia y ejemplos del dolor; “Framework”, “Blueprint”, “Scan” y “Hipótesis” requieren traducción, y varias frases prometen rapidez o resultados sin prueba junto a ellas. |
| Imágenes y assets | 5/10 | Las capturas de Diamond y Lilika sí muestran producto real; hay imágenes de hasta 2 MB, cuatro archivos con extensión PNG cuyo contenido es JPEG y textos alternativos que solo nombran el proyecto. |
| Rendimiento | 5/10 | En el recorrido observado se transfirieron unos 4,06 MB tras abrir las primeras tarjetas; el video del hero pesa 779 KB y el logo de Diamond 2,06 MB. No es una nota Lighthouse. |
| Accesibilidad | 5/10 | FAQ usa \`details/summary\` y los controles principales tienen nombre; faltan asociación programática de etiquetas en el formulario, \`<main>\` y estado ARIA en el menú móvil. |
| SEO | 4/10 | El HTML inicial contiene el contenido, título, descripción, canonical y tarjetas sociales; robots y sitemap dan 404, no hay schema y la página no define datos estructurados. |
| Móvil | 6/10 | El titular cabe en 375, 768, 1280 y 1536 px; la barra de navegación y los botones flotantes compiten por espacio y el formulario queda debajo de la barra fija. |

## 2. Lo que está bien y no se toca

- **Posicionamiento:** “Diagnóstico primero, tecnología después” organiza el método y diferencia a Vértice de una agencia que empieza vendiendo herramientas.
- **Eje de negocio:** ventas, tiempo y control aparece en hero, áreas y método. Se conserva como columna vertebral.
- **Titular del hero:** “Eliminamos los cuellos de botella que frenan tu crecimiento.” En las cuatro anchuras capturadas las palabras y espacios se leen correctamente.
- **Scan como CTA principal:** al abrirlo se entiende la primera pregunta, se inicia sin formulario y el contacto se pide al final, después de mostrar hallazgos.
- **Entrega de valor durante la conversación:** en la prueba con datos ficticios aparecieron cuatro hallazgos (hechos e inferencias separados) antes de pedir nombre y teléfono. La clasificación por evidencia es una buena prueba del método.
- **Validación básica del Scan:** el botón “Continuar” no avanza vacío; un teléfono demasiado corto se rechaza y explica por qué. La validación actual no comprueba que el número exista o tenga WhatsApp.
- **Clientes públicos:** Diamond Inmobiliaria y Lilika Shop aparecen por nombre con capturas y enlaces. No sustituir esas pruebas por logos genéricos.
- **Casos con contexto:** varias tarjetas explican problema y solución; Limita App sí está rotulado “Concepto en diseño”. Mantener esa transparencia.
- **Rangos de inversión:** aparecen los niveles de entrada, crecimiento y transformación con moneda y vigencia. Mantener los rangos aprobados y la nota “El alcance definitivo se define después del diagnóstico”.
- **30 días de acompañamiento:** es una parte importante de la oferta. Hacerla más visible, no retirarla.
- **Sistema visual:** Playfair Display, DM Sans, fondos cálidos, carbón y dorado forman una firma clara. Ajustar disciplina y contraste sin reemplazarla.
- **Política de datos:** la página de privacidad explica quién responde, qué se guarda, los proveedores y los derechos del titular; conservar ese nivel de claridad y llevar el enlace al pie global.

## 3. Hallazgos por sección

### Head / meta

#### [H01] La descripción de búsqueda cuenta casi todo, pero no prioriza la decisión

- Sección / componente: \`index.html\`, \`<head>\`, \`meta[name="description"]\`, \`og:description\`, \`og-image.png\`
- Evidencia: **HECHO** — la descripción tiene 223 caracteres y empieza por “Firma de transformación empresarial”; el título declara “Transformación empresarial con Inteligencia Artificial”. El HTML incluye OG, Twitter y canonical. \`og-image.png\` existe (1200 × 630, 30 KB) y se ve correctamente, aunque su bajada dice “Sitios · Apps · IA · Propuesta en 24h”.
- Impacto: **Medio** — el resultado de búsqueda y la vista previa social pueden explicar antes el beneficio y el diagnóstico.
- Esfuerzo: **XS (<1h)**
- Actual: “Firma de transformación empresarial. Diagnosticamos tu empresa, encontramos los cuellos de botella que frenan su crecimiento y los eliminamos con IA, automatización y software. Empieza con tu Radiografía Empresarial Vértice gratuita.”
- Propuesta: description: “Diagnosticamos tu empresa para encontrar qué te está costando ventas, tiempo y control. Recibe tu Radiografía Empresarial y decide qué resolver con IA, automatización o software.” Mantener el título si la estrategia prioriza categoría; alternativa: “Vértice Studio | Diagnóstico empresarial con IA”. En el OG, reemplazar “Propuesta en 24h” por “Diagnóstico primero. Tecnología después.” después de confirmar que el archivo mantenga legibilidad al reducirse.
- Cómo validar: comparar CTR orgánico y visitas que empiezan el Scan; revisar vista previa en WhatsApp y redes con el archivo actualizado.

#### [H02] Robots y sitemap devuelven 404

- Sección / componente: \`robots.txt\`, \`sitemap.xml\`, configuración estática Vercel
- Evidencia: **HECHO** — no existen esos archivos en el repo; Playwright obtuvo HTTP 404 para ambas rutas y registró ambos errores en consola.
- Impacto: **Alto** — los buscadores no reciben una lista directa de páginas ni una guía de rastreo; también deja dos errores visibles al inspeccionar la carga.
- Esfuerzo: **S (1–3h)**
- Actual: \`/robots.txt\` y \`/sitemap.xml\` muestran \`NOT_FOUND\`.
- Propuesta: publicar \`robots.txt\` con permiso de rastreo de páginas públicas y la línea \`Sitemap: https://verticestudioweb.com/sitemap.xml\`. Incluir la portada y \`/privacidad/\` en un sitemap XML con canonical, fecha real de actualización y prioridad uniforme. Confirmar en el despliegue que no se bloqueen \`/api/\` ni recursos públicos.
- Cómo validar: ambas rutas responden 200 con tipo de contenido correcto; enviar el sitemap a Search Console y comprobar que no haya URLs excluidas por error.

#### [H03] No hay schema ni punto de entrada principal semántico

- Sección / componente: \`index.html\`, estructura raíz del documento y \`<head>\`
- Evidencia: **HECHO** — el DOM tiene cero \`<main>\` y cero \`script[type="application/ld+json"]\`. Los textos se entregan en HTML estático, no dependen de montar React para indexarse.
- Impacto: **Medio** — lectores de pantalla pierden un salto al contenido y los buscadores reciben menos contexto explícito sobre la firma y las preguntas.
- Esfuerzo: **S (1–3h)**
- Actual: \`<body>\` presenta navegación, secciones y footer, sin contenedor \`main\`; no hay Organization, LocalBusiness, Service ni FAQPage.
- Propuesta: envolver las secciones de contenido en \`<main id="contenido">\`; mantener nav y footer fuera. Añadir JSON-LD de \`Organization\` solo con nombre, URL, correo y ubicación comprobables. Añadir \`FAQPage\` solo para preguntas y respuestas visibles. No agregar valoraciones, premios, número de clientes ni dirección física que no estén confirmados. Evaluar \`ProfessionalService\` con datos reales antes de usarlo como tipo local.
- Cómo validar: inspección del DOM y Rich Results Test; confirmar que el schema coincide palabra por palabra con contenido visible.

### Nav

#### [H04] Los nombres de navegación mezclan jerga y cambian según el dispositivo

- Sección / componente: \`index.html\`, \`#navbar\`, \`#mobile-menu\`, footer y \`#bottom-nav\`
- Evidencia: **HECHO** — escritorio enlaza “Framework”, “Transformaciones”, “Sectores” y “FAQ”; el menú móvil agrega “Casos”. El footer vuelve a incluir “Casos”. El CTA usa \`href="#ai-agent"\` aunque el widget activo es \`#dx\`; el manejador JavaScript intercepta el clic. El botón de menú no declara \`aria-expanded\`.
- Impacto: **Medio** — un dueño de negocio tiene que traducir “Framework” y no sabe que el menú cambia entre pantallas; el destino del CTA depende del script.
- Esfuerzo: **S (1–3h)**
- Actual: “Framework · Transformaciones · Sectores · FAQ”; móvil añade “Casos”.
- Propuesta: usar en todas las vistas “Proceso · Áreas · Casos · Sectores · Preguntas”. Apuntar el CTA del Scan al elemento activo \`#dx\` y conservar el manejador de apertura. Añadir \`aria-expanded="false/true"\`, \`aria-controls="mobile-menu"\` y cierre con Escape.
- Cómo validar: comparar etiquetas entre escritorio y móvil; recorrer con teclado y probar que cada destino existe y queda bajo la barra fija.

### Hero + Scan

#### [H05] El subtítulo repite la promesa del titular y del CTA

- Sección / componente: \`index.html\`, \`#hero .hero-h1\`, \`#hero .hero-sub\`, \`.ai-cue\`
- Evidencia: **HECHO** — tras “Eliminamos los cuellos de botella…” el apoyo dice que el sistema “elimina” lo que cuesta ventas, tiempo y control y vuelve a repetir “En minutos sabes qué te está costando ventas, tiempo y control”. El primer CTA queda visible en 375 px; a 1536 px aparece debajo del primer alto de pantalla.
- Impacto: **Alto** — hay menos espacio para explicar qué recibe la persona y qué debe hacer. La versión desktop posterga la acción debajo del pliegue.
- Esfuerzo: **S (1–3h)**
- Actual: “Ayudamos a empresas a vender más, operar mejor y crecer. Diseñamos el sistema —IA, automatización y software alrededor de tu negocio— que elimina lo que hoy te cuesta ventas, tiempo y control. En minutos sabes qué te está costando ventas, tiempo y control.”
- Propuesta: conservar el titular. Sustituir el apoyo por: “Primero encontramos qué te está costando ventas, tiempo y control. En unos cuatro minutos recibes una Radiografía Empresarial y una dirección para decidir qué resolver.” Unificar el CTA primario de hero, navegación, proceso, barra fija y footer en “Iniciar diagnóstico”. Mantener debajo: “Toma unos 4 minutos · sin formulario al comienzo”.
- Cómo validar: prueba de cinco segundos con dueños de negocios; medir clics en el CTA por sesión y finalización del Scan por viewport.

#### [H06] La radiografía vacía habla como una maqueta

- Sección / componente: \`index.html\`, \`#dx-bloques\`, \`#dx-conteo\`, \`#dx-pie-estado\`
- Evidencia: **HECHO** — al abrir el Scan aparecen “Aún sin bloques”, tres cajas (“Huecos esperando”, “Lo que cuentas los va llenando”, “El último llega al final”) y “Sin hallazgos aún”. El primer hallazgo solo apareció después de responder dos preguntas en la corrida de prueba.
- Impacto: **Alto** — el dueño aún no sabe qué es un “bloque” o un “hallazgo”; el documento puede parecer roto justo al abrir la experiencia principal.
- Esfuerzo: **S (1–3h)**
- Actual: “Aún sin bloques · Huecos esperando · Lo que cuentas los va llenando · El último llega al final · Sin hallazgos aún”.
- Propuesta: estado inicial completo: “Aquí se irá armando tu Radiografía” / “Cada respuesta agrega una observación sobre tu operación.” / “Empieza por contarme a qué se dedica tu negocio.” Reemplazar “bloques” por “hallazgos” en el contador vacío. Mantener “Hecho”, “Inferencia” e “Hipótesis” cuando ya exista contenido y explicar la diferencia en una línea.
- Cómo validar: observar si quienes abren el Scan comienzan la primera respuesta; preguntar qué creen que recibirán antes de avanzar.

#### [H07] La barra fija tapa el comienzo del Scan en celular

- Sección / componente: \`index.html\`, \`#dx\`, \`#navbar\`, función \`dxAbrir()\`
- Evidencia: **HECHO** — al abrir el Scan a 375 px, el scroll deja el encabezado del widget parcialmente detrás de la navegación fija; la captura \`vertice-scan-vacio-375px.png\` muestra la pregunta pegada al borde superior y el encabezado fuera de vista.
- Impacto: **Alto** — dificulta entender en qué experiencia se entró y obliga a corregir el scroll antes de contestar.
- Esfuerzo: **XS (<1h)**
- Actual: apertura con desplazamiento al bloque, sin espacio suficiente para la barra fija.
- Propuesta: reservar el alto real de la navegación con \`scroll-margin-top\` en \`#dx\` o restar ese alto en \`dxAbrir()\`; llevar foco a la pregunta o al campo sin saltar la etiqueta “Diagnóstico Estratégico”.
- Cómo validar: abrir desde hero y footer a 375 y 768 px; confirmar que título, paso, pregunta y campo caben bajo la barra.

#### [H08] La caída de IA no se anuncia y la radiografía puede quedarse sin hallazgos

- Sección / componente: \`index.html\`, \`dxConsultor()\`, \`dxHallazgo()\`, \`dxEnviarRespuesta()\`
- Evidencia: **HECHO (código)** — si \`/api/chat\` falla, el Scan usa preguntas de reserva sin explicar el cambio; si falla la generación de hallazgos, el flujo sigue con la lista vacía. El éxito de la prueba no demuestra cómo se comporta una falla real.
- Impacto: **Alto** — la persona puede completar pasos y dejar sus datos sin entender por qué su documento no se llenó o por qué las preguntas cambiaron.
- Esfuerzo: **S (1–3h)**
- Actual: comentario de código: “Falla en silencio hacia adelante”; el usuario ve el flujo continuar.
- Propuesta: preservar el avance y mostrar un estado claro cuando falle el análisis: “El diagnóstico sigue, pero no pudimos preparar esta observación ahora. Puedes continuar y te la explicamos por WhatsApp.” Registrar evento diferenciado \`dx_fallback\` y causa técnica sin enviar texto del negocio a analítica. Si la IA falla también en el servidor, mantener una pregunta de reserva útil.
- Cómo validar: simular 503 y desconexión en staging; el flujo no se bloquea, el mensaje aparece y el evento registra el fallback.

### Fricción

#### [H09] El mensaje de fricción funciona; el texto final merece una separación editorial

- Sección / componente: \`index.html\`, \`#friccion\`, \`#friccion-caption\`
- Evidencia: **HECHO** — presenta casos concretos (mensajes sin responder, procesos dependientes de una persona, información repartida) y los conecta con ventas, tiempo y control. La frase final visible concatena “La tecnología…” y “Era la falta…” en un mismo nodo; la vista capturada necesita salto y ritmo para cerrar mejor la sección.
- Impacto: **Bajo** — es una de las secciones que conecta con el problema real del lector; la oportunidad es mejorar lectura, no cambiar el planteamiento.
- Esfuerzo: **XS (<1h)**
- Actual: “El problema no era la falta de tecnología.Era la falta de un sistema.”
- Propuesta: “El problema no era la falta de tecnología. Era la falta de un sistema.” Conservar los ejemplos de mensajes, tareas e información dispersa.
- Cómo validar: lectura del texto extraído y revisión visual en 375 px; no debe haber palabras pegadas ni quiebre entre ambas frases.

### Logos

#### [H10] El “+30” no se puede reconciliar con los siete casos mostrados

- Sección / componente: \`index.html\`, \`#hero .hero-stats\`, \`#marcas\`, \`#proyectos\`
- Evidencia: **HECHO** — hero afirma “+30 Proyectos ejecutados”; la galería muestra siete tarjetas: dos destacadas con enlace público y cinco marcadas “Proyecto privado”. Una de esas cinco, Limita App, también está rotulada “Concepto en diseño”. El sitio no explica qué cuenta como “proyecto ejecutado”.
- Impacto: **Alto** — una cifra fuerte pierde credibilidad si no se entiende su base; puede hacer dudar de los casos que sí son reales.
- Esfuerzo: **S (1–3h)**
- Actual: “+30 Proyectos ejecutados”.
- Propuesta: conservar la cifra solo si Juan Carlos puede documentar su definición y el conteo. De ser así, añadir cerca: “Incluye proyectos privados; aquí mostramos dos casos públicos.” Si no se puede sostener, quitar temporalmente la cifra y dejar “Dos implementaciones públicas” junto a Diamond y Lilika. No llamar “ejecutado” a Limita App.
- Cómo validar: recuento verificable de proyectos y lectura en cinco segundos por personas que no conocen Vértice.

#### [H11] Las tarjetas de marcas no distinguen cliente público de caso privado

- Sección / componente: \`index.html\`, \`#marcas\`
- Evidencia: **HECHO** — el encabezado dice “Empresas que ya operan con Vértice”; Lilika y Diamond llevan logos rasterizados y LicitaAI y Sentir Studio se presentan como texto. No hay una etiqueta pública/privada en este bloque.
- Impacto: **Medio** — la misma pantalla mezcla respaldos verificables y nombres que luego se identifican como proyectos privados.
- Esfuerzo: **S (1–3h)**
- Actual: cuatro marcas bajo un único título.
- Propuesta: cambiar el título por “Trabajo real, con distintos niveles de detalle.” Mantener Diamond y Lilika como “Casos públicos”; si hay autorización, agrupar los otros nombres bajo “Otros proyectos, privados”. Si no hay permiso para publicar nombres, retirarlos de este bloque sin borrar su trabajo del portafolio privado.
- Cómo validar: confirmar autorización por escrito y medir clics a los dos casos públicos.

### Método

#### [H12] El proceso se entiende, pero los nombres internos exigen traducción

- Sección / componente: \`index.html\`, \`#proceso\`, \`#navbar\` y footer
- Evidencia: **HECHO** — siete pasos usan “Hipótesis”, “Blueprint de Transformación” y “Vértice AI Opportunity Scan”; “Framework” también aparece en navegación. El texto explica algunos términos después de nombrarlos.
- Impacto: **Medio** — el lector tiene que aprender el vocabulario de Vértice antes de entender cómo avanzar.
- Esfuerzo: **S (1–3h)**
- Actual: siete pasos: Primer contacto, Diagnóstico, Radiografía Empresarial, Hipótesis, Blueprint de Transformación, Implementación, Resultados.
- Propuesta: titular “Así pasamos del diagnóstico a una decisión”. Etiquetas: “Conocemos tu negocio”, “Detectamos dónde pierde”, “Te entregamos la Radiografía”, “Definimos qué resolver”, “Acordamos alcance e inversión”, “Implementamos por etapas”, “Revisamos qué cambió”. En la primera mención: “Radiografía Empresarial: un resumen de hallazgos y prioridades”. Reservar “Blueprint” y “Opportunity Scan” para notas secundarias, no para etiquetas principales.
- Cómo validar: pedir a tres dueños de negocio que expliquen los pasos sin ayuda; contar cuántos pueden describir qué reciben.

### Áreas

#### [H13] Las áreas describen soluciones antes de explicar cómo se decide si aplican

- Sección / componente: \`index.html\`, \`#automatizaciones\`, seis tarjetas \`.auto-card\`
- Evidencia: **HECHO** — los textos dicen “50 veces al día”, “Atención inmediata 24/7” y “funcionan solos”; no hay un resultado de caso o una métrica al lado de cada promesa. “Back Office” e “Inteligencia Artificial Empresarial” son términos de proveedor.
- Impacto: **Medio** — las áreas concretas ayudan a que el lector se reconozca, pero algunas frases suenan absolutas y pueden parecer promesas genéricas.
- Esfuerzo: **M (1 día)**
- Actual: seis áreas: captación, ventas, atención, operaciones, Back Office e IA empresarial.
- Propuesta: usar las versiones completas de la sección 5. En síntesis: empezar cada área con la pérdida observable; explicar qué cambia; cerrar con “El diagnóstico define si conviene automatizarlo”. Cambiar “50 veces al día” por “una y otra vez” hasta tener el dato de un cliente.
- Cómo validar: clics del CTA por área y proporción de visitantes que terminan el Scan; revisar con clientes si reconocen sus palabras.

### Autoridad

#### [H14] “Dirigido por Juan Carlos Peláez” no demuestra quién conversa con el cliente

- Sección / componente: \`index.html\`, bloque \`.founder-note\` dentro de \`#automatizaciones\`
- Evidencia: **HECHO** — aparece el nombre y una descripción de la firma, pero no hay rostro, biografía ni credenciales en la página.
- Impacto: **Medio** — la promesa “hablas con quien construye” gana peso si el lector ve a la persona y puede comprobar su experiencia.
- Esfuerzo: **L (varios días)** — depende de foto y datos verificables.
- Actual: “Dirigido por Juan Carlos Peláez” y “No vendemos tecnología por moda…”
- Propuesta: texto: “Soy Juan Carlos Peláez. Dirijo el diagnóstico y participo en la construcción de cada sistema, desde Medellín.” Añadir credenciales únicamente con nombre exacto y enlace verificable. **Brief visual:** fotografía real en espacio de trabajo, plano medio vertical 4:5, 1200 × 1500 px, WebP, máximo 250 KB; fondo cálido, luz lateral, aire a un lado, sin texto ni gráficos. Alt: “Juan Carlos Peláez, director de Vértice Studio, en Medellín.”
- Cómo validar: aprobación de la foto y los datos por Juan Carlos; medir apertura del Scan en la sección y contactos asistidos.

### Modelo / precios

#### [H15] Los rangos necesitan decir con más claridad que no compran un paquete

- Sección / componente: \`index.html\`, \`#servicios\`, cuatro tarjetas de \`.srv-card\`
- Evidencia: **HECHO** — encabezado “Proyectos con alcance a la medida. Nunca paquetes.” convive con tres tarjetas de nivel e inversión y una tarjeta de diagnóstico. La nota al pie ya aclara que el alcance definitivo se define después del diagnóstico.
- Impacto: **Medio** — los rangos filtran bien si se entienden como referencia; hoy “tarjeta por nivel” puede parecer un catálogo con alcance fijo.
- Esfuerzo: **S (1–3h)**
- Actual: entrada COP $1.1M–$2.2M; crecimiento $2.9M–$4.9M; transformación $7.9M o más; vigencia al 31 de diciembre de 2026.
- Propuesta: cambiar el encabezado por “Rangos de inversión para orientarte. El alcance se define después del diagnóstico.” Añadir debajo: “No son paquetes: cada proyecto se diseña para el problema que encontramos.” Repetir en los tres niveles “Incluye 30 días de acompañamiento” y conservar “Valores antes de IVA; vigentes para proyectos iniciados antes del 31 de diciembre de 2026.” No esconder los valores en móvil.
- Cómo validar: medir inicio y finalización del Scan por rango elegido en el formulario; preguntar en llamadas si los rangos se interpretaron como precio cerrado.

### Casos

#### [H16] El carrusel mezcla producción, privacidad y concepto en un solo recorrido

- Sección / componente: \`index.html\`, \`#proyectos\`, \`#proj-gallery\`, \`#proj-prev\`, \`#proj-next\`
- Evidencia: **HECHO** — se presentan siete tarjetas seguidas. Diamond y Lilika tienen enlace; cinco dicen “Proyecto privado” y Limita App se declara “Concepto en diseño”. Lilika enlaza a \`lilika-showroom.vercel.app\`.
- Impacto: **Alto** — la galería funciona como prueba central, así que producción, concepto y caso privado deben distinguirse en la primera lectura; el dominio de despliegue resta acabado a una referencia comercial.
- Esfuerzo: **M (1 día)**
- Actual: un carrusel con las siete tarjetas, con un distintivo visible solo en algunas.
- Propuesta: agrupar por estado con subtítulos “En producción”, “Casos privados” y “Concepto en diseño”. Mantener Limita en el grupo de concepto y no sumar esa tarjeta al conteo de ejecutados. Mantener Diamond y Lilika como los dos casos públicos hasta obtener permiso para los demás. Para Lilika, usar dominio propio si existe y está aprobado; mientras tanto, rotular el enlace “Ver tienda de Lilika” sin ocultar el destino.
- Cómo validar: prueba de comprensión de estado por tarjeta; comprobar que los dos enlaces abren en HTTPS y que los dominios están autorizados por cada cliente.

#### [H17] Las capturas son producto real, pero pesan más de lo que necesita la tarjeta

- Sección / componente: \`assets/projects/*\`, \`assets/brands/*\`, \`#proyectos\`, \`#marcas\`
- Evidencia: **HECHO** — el carrusel muestra capturas de sitios/productos. Diamond pesa 248 KB y Lilika 694 KB; el logo Diamond pesa 2.06 MB y se renderiza a 56–72 px. Todas las imágenes usan \`loading="lazy"\`, sin \`srcset\` ni \`sizes\`; cuatro archivos \`.png\` son JPEG por contenido.
- Impacto: **Alto** — el logo y las capturas añaden varios megabytes al recorrido; la galería tarda más en cargar cuando alguien desliza.
- Esfuerzo: **M (1 día)**
- Actual: capturas de entre 248 y 695 KB, cuatro JPEG con extensión \`.png\`, alt que solo repite el nombre del proyecto.
- Propuesta: conservar como prueba las capturas reales. Convertir a WebP de calidad visual suficiente: tarjetas 1280 × 760/800 px y máximo 180 KB por captura; miniaturas 160 × 160 px y máximo 35 KB. Usar SVG para logos si el cliente lo provee, si no WebP/PNG optimizado de hasta 30 KB a 256 × 256. Corregir extensiones y MIME. Añadir alt que describa la pantalla comprobable (por ejemplo, “Inicio de Diamond Inmobiliaria con buscador de propiedades” y “Tienda Lilika Shop con catálogo de camisetas”). Mantener carga diferida y declarar \`width\`/\`height\`; añadir \`srcset\`/\`sizes\` si se sirven variantes.
- Cómo validar: comparar peso del primer recorrido y de la galería; comprobar que cada imagen carga sin 404, no se deforma y conserva texto legible al tamaño de tarjeta.

#### [H18] La vista de los siete casos no tiene pruebas completas para teclado

- Sección / componente: \`index.html\`, \`#proj-gallery\`, controles \`#proj-prev\` y \`#proj-next\`
- Evidencia: **HECHO** — hay botones etiquetados “Caso anterior” y “Caso siguiente”, pero el carrusel también anuncia “Arrastra”; el desplazamiento táctil y el arrastre son adicionales. El contenedor no se anuncia como región/carrusel y las tarjetas privadas no son controles enfocables.
- Impacto: **Medio** — la persona que navega con teclado debe encontrar los controles y saber qué tarjeta está mirando.
- Esfuerzo: **S (1–3h)**
- Actual: flechas y texto “Arrastra o usa las flechas para ver los 7 casos”.
- Propuesta: dar nombre de región “Casos de Vértice”; anunciar el estado “Caso 2 de 7” tras mover las flechas con \`aria-live="polite"\`; asegurar que cada botón deshabilitado se refleje de forma programática. Mantener arrastre como opción, no como única instrucción.
- Cómo validar: completar el carrusel con Tab y Enter; revisar lector de pantalla y navegación táctil en 375 px.

### Sectores

#### [H19] “Propiedad raíz” no nombra explícitamente propiedad horizontal

- Sección / componente: \`index.html\`, \`#sectores\`, segunda tarjeta
- Evidencia: **HECHO** — la tarjeta se titula “Propiedad raíz” y menciona administradores e inmobiliarias; la galería sí tiene Admin IA rotulado como PropTech.
- Impacto: **Medio** — propiedad horizontal es un cliente ideal explícito y puede no reconocerse en “propiedad raíz”.
- Esfuerzo: **XS (<1h)**
- Actual: “Propiedad raíz. Administradores e inmobiliarias ahogados en solicitudes, pagos y PQRS…”
- Propuesta: título “Inmobiliarias y propiedad horizontal”. Texto: “Inmobiliarias y administraciones que reciben solicitudes, pagos y PQRS por varios canales. El diagnóstico identifica qué atención o proceso conviene ordenar primero.”
- Cómo validar: preguntar a administradores de propiedad horizontal y medir si el sector se reconoce y empieza el Scan.

### Testimonios

#### [H20] Los testimonios no permiten verificar quién dijo cada frase

- Sección / componente: \`index.html\`, \`#testimonios\`, \`.testimonial-card\`
- Evidencia: **HECHO** — aparecen “Sara V.”, “Mauricio R.” y “Laura P.” con roles genéricos; no hay foto, enlace al caso ni una forma de confirmar si la frase corresponde a la marca indicada. Esto no demuestra que sean falsos; el sitio no muestra su respaldo.
- Impacto: **Alto** — las citas tienen mucho peso en una decisión de inversión y hoy no son contrastables.
- Esfuerzo: **M (1 día)** — permisos y edición.
- Actual: tres citas en primera persona, con inicial y descripción amplia (“Tienda Fashion”, “Coach Ejecutivo”).
- Propuesta: publicar nombre, cargo/negocio y enlace solo con autorización. Si el cliente necesita anonimato, rotular la cita como “Cliente de servicios profesionales, Medellín” y acompañarla de un caso verificable sin fingir una identidad. Hasta recibir permiso, sustituir el bloque por: “Dos implementaciones públicas” / “Revisa qué construimos para Diamond Inmobiliaria y Lilika Shop.” / enlaces a los casos.
- Cómo validar: aprobación del texto final por cada persona y aumento de clics en los casos; no medir “credibilidad” solo con impresiones.

### Por qué Vértice

#### [H21] “Días, no trimestres” promete velocidad sin delimitar alcance

- Sección / componente: \`index.html\`, \`#porqué\`, tercera tarjeta
- Evidencia: **HECHO** — la tarjeta afirma “resultados visibles rápido”; no presenta plazo, métrica ni caso inmediato en la misma pantalla.
- Impacto: **Medio** — una promesa de tiempo sin alcance concreto puede sonar a plantilla de agencia.
- Esfuerzo: **XS (<1h)**
- Actual: “Días, no trimestres. Implementamos por fases medibles y con criterio: resultados visibles rápido, sin consultorías eternas.”
- Propuesta: “Avanzas por etapas” / “Acordamos qué entrega cada fase y cómo revisar el resultado en ventas, tiempo o control. El plazo depende del alcance que definamos después del diagnóstico.”
- Cómo validar: confirmar que las fases y criterios existen en propuestas reales; comparar la proporción de conversaciones que preguntan “¿cuánto tarda?” antes y después.

### FAQ

#### [H22] El FAQ responde precio y tiempos, pero faltan las objeciones de riesgo

- Sección / componente: \`index.html\`, \`#faq\`, \`details/summary\`
- Evidencia: **HECHO** — hay ocho preguntas, incluidas inversión, tiempo, plan, trabajo fuera de Colombia y una experiencia anterior con tecnología. No hay una pregunta explícita sobre mantenimiento después de 30 días, falla de IA ni tratamiento de datos.
- Impacto: **Medio** — estos temas influyen en una compra de software; la política está fuera del FAQ y requiere buscarla.
- Esfuerzo: **M (1 día)**
- Actual: FAQ cubre “¿Y si ya invertí en tecnología que no funcionó?” y “¿Qué pasa después de la implementación?”, entre otras.
- Propuesta: añadir borradores —validar el compromiso operativo antes de publicarlos—:
  - **¿Quién mantiene el sistema después de los 30 días?** “Incluimos 30 días de acompañamiento. Antes de iniciar dejamos claro quién administra las cuentas, qué soporte sigue disponible y qué costos recurrentes tiene cada servicio.”
  - **¿Qué pasa con la información que comparto en el diagnóstico?** “La conversación se guarda para preparar tu Radiografía. En la política de tratamiento puedes revisar qué proveedores la procesan, cuánto tiempo se conserva y cómo pedir acceso, corrección o eliminación.”
  - **¿Qué pasa si la IA no responde bien?** “Definimos qué consultas puede atender y cuándo debe pasarle la conversación a una persona. La automatización no reemplaza a tu equipo en los casos que requieren criterio humano.”
  - Mantener las respuestas actuales de inversión y tiempo; no prometer garantía, precisión ni tiempos que no estén contratados.
- Cómo validar: validar cada respuesta con Juan Carlos y quien opera el sistema; probar apertura con teclado y que el lector de pantalla anuncie cada pregunta.

### Formulario

#### [H23] El formulario es largo para la ruta secundaria y sus campos no tienen etiquetas programáticas

- Sección / componente: \`index.html\`, \`#cta-final\`, \`#form-body-cta\`, \`#cta-checks\`
- Evidencia: **HECHO** — pide nombre, WhatsApp, correo opcional, empresa, selección entre seis necesidades, inversión entre cinco opciones y descripción. Los títulos visibles son \`div\`, no \`label\`; los seis campos tienen cero etiquetas asociadas y no usan \`aria-label\` ni \`aria-labelledby\`. Los campos obligatorios no tienen atributo \`required\`; el chequeo depende de JavaScript.
- Impacto: **Alto** — lectores de pantalla pueden no conocer el propósito de cada campo; en móvil el formulario es largo y la barra fija tapa parte de su tarjeta.
- Esfuerzo: **M (1 día)**
- Actual: seis controles más seis tarjetas de opción; botón “Iniciar mi diagnóstico”.
- Propuesta: conservar la ruta como alternativa al Scan, no como segundo CTA principal. Añadir \`label for\` visible para cada campo: “Nombre”, “WhatsApp”, “Correo (opcional)”, “Empresa (opcional)”, “Inversión estimada (opcional)” y “¿Qué quieres mejorar?”. Mantener las seis opciones, usar \`type="button"\` y estado seleccionado anunciado. Añadir \`required\` a nombre y WhatsApp, validación en servidor y texto de error junto al campo. Cambiar el enlace de entrada a “Prefiero escribirlo” y el botón a “Enviar solicitud de diagnóstico”. Evitar que la barra inferior y WhatsApp cubran el botón.
- Cómo validar: completar todo por teclado y lector de pantalla; enviar vacío, correo inválido y WhatsApp vacío; confirmar que el foco y el error quedan junto al campo correcto.

#### [H24] El formulario muestra “Recibido” aunque el servidor no guarde

- Sección / componente: \`index.html\`, \`sendForm()\`, \`submitCtaForm()\`, \`#cta-success\`
- Evidencia: **HECHO (código y prueba)** — en el recorrido sintético, \`/api/lead\` respondió \`saved:true\` y el éxito correspondió a un guardado real. En código, el \`catch\` ignora el error y la función oculta el formulario y muestra “¡Recibido!” sin importar \`saved\`.
- Impacto: **Alto** — ante una falla de red o respuesta no guardada, el dueño cree que su solicitud llegó y Vértice puede perder el contacto.
- Esfuerzo: **S (1–3h)**
- Actual: “Te escribo en menos de 24h…” aparece después de la solicitud, incluso si \`saved\` es falso.
- Propuesta: comprobar \`response.ok && data.saved\` antes de mostrar éxito. Si falla, conservar los campos y mostrar con \`role="alert"\`: “No pudimos guardar tu solicitud. Inténtalo de nuevo o escríbenos por WhatsApp; tus datos siguen aquí.” Añadir estado \`aria-live="polite"\` al éxito y permitir reintento sin duplicar leads.
- Cómo validar: simular 500, 429, timeout y \`saved:false\`; no debe aparecer “¡Recibido!” ni perderse lo escrito.

#### [H27] La validación acepta números que no pueden recibir la Radiografía

- Sección / componente: \`index.html\`, \`dxSeguirPaso()\`, \`submitCtaForm()\`, endpoint \`/api/lead\`
- Evidencia: **HECHO (código y prueba)** — el Scan solo cuenta dígitos y acepta siete o más; el formulario solo comprueba que WhatsApp no esté vacío. El número ficticio \`+57 000 0000\` pasó en ambos flujos y el endpoint devolvió \`saved:true\` para el formulario.
- Impacto: **Alto** — un dato imposible de contactar puede quedar guardado y la promesa de entrega por WhatsApp no se puede cumplir.
- Esfuerzo: **S (1–3h)**
- Actual: validación por longitud mínima en el Scan y presencia de texto en el formulario; el servidor guardó el número sintético inválido.
- Propuesta: validar en navegador y servidor con una biblioteca de números telefónicos que normalice a formato internacional y admita Colombia y países objetivo de LATAM. Mensaje literal: “Revisa el número. Necesito un WhatsApp válido para enviarte la Radiografía.” No crear lead cuando el número no pase; permitir corregirlo sin perder las respuestas.
- Cómo validar: el número sintético de QA se rechaza y no se guarda; números de prueba documentados por la biblioteca pasan; verificar que el flujo conserve el diagnóstico al corregir el teléfono.

### Footer

#### [H25] El pie no ofrece un contacto escrito ni una señal legal visible

- Sección / componente: \`index.html\`, \`footer\`, enlace a \`/privacidad\`
- Evidencia: **HECHO** — el footer incluye marca, navegación, Medellín, año y política de datos. El correo \`info@verticestudioweb.com\` y el NIT solo aparecen en la política.
- Impacto: **Bajo** — la política contiene la identificación, pero quien busca contacto o responsable debe abrir otro documento.
- Esfuerzo: **S (1–3h)**
- Actual: “© 2026 Vértice Studio · Firma de transformación empresarial · Medellín, Colombia · Política de datos”.
- Propuesta: texto de pie: “Vértice Studio · Juan Carlos Peláez · Medellín, Colombia · info@verticestudioweb.com · Política de tratamiento de datos.” Mostrar NIT solo tras validar que corresponde y que se quiere publicar también en el footer. Mantener el enlace de WhatsApp como canal de conversación.
- Cómo validar: comprobar todos los enlaces en móvil y pedir a alguien que encuentre en menos de 10 segundos cómo escribir y quién responde por los datos.

### Página de privacidad

#### [H26] La política es clara; falta enlazarla desde el momento adecuado

- Sección / componente: \`privacidad/index.html\`, \`#ai-puerta\`, formulario y footer
- Evidencia: **HECHO** — la política identifica a Juan Carlos Peláez como persona natural, muestra NIT, correo, proveedores, transferencia internacional, retención y derechos. El Scan vigente dice que no pide contacto hasta el final; la política también explica el guardado de la conversación.
- Impacto: **Medio** — la confianza depende de ver esta explicación antes de entregar el teléfono, no solo en el footer.
- Esfuerzo: **XS (<1h)**
- Actual: el flujo enlaza a la política al pedir contacto al final; el formulario ofrece “Cómo tratamos tus datos”.
- Propuesta: mantener ambos enlaces y, junto al campo de WhatsApp al cierre, conservar la frase visible “Al continuar aceptas la política de tratamiento de datos”. Asegurar que la nueva etiqueta del formulario no convierta el enlace en texto de 10 px.
- Cómo validar: abrir ambos enlaces desde móvil y confirmar que nombre, uso, proveedores y derechos se encuentran sin buscar en otro sitio.

## 4. Sistema visual

El sitio ya tiene un lenguaje visual propio: Playfair Display para titulares, DM Sans para lectura, crema y carbón como superficies, dorado como acento, tarjetas rectas y bastante espacio. La propuesta es hacer más disciplinado el sistema que existe.

| Parte | Lo que existe | Inconsistencia / disciplina propuesta |
|---|---|---|
| Tipografía | Google Fonts: Playfair Display 700/900 e itálica 700; DM Sans 300–600. | Mantener las dos familias. Revisar que el peso 300 se use solo en tamaños legibles; no cargar más pesos ni estilos de Phosphor de los necesarios. |
| Color | \`--ivory #F7F3EA\`, \`--bg #F8F5F0\`, \`--dark #111\`, \`--carbon #070707\`, \`--gold #B8913A\`, \`--champagne #D8C08A\`. | Se usan varias superficies crema y carbón junto con valores literales \`rgba()\`. Usar los tokens existentes con un mapa explícito de fondo claro/oscuro; dorado y champagne siguen siendo acentos, no texto pequeño de bajo contraste. |
| Texto secundario | \`--muted #888880\`, opacidades blancas de .22–.55. | El manual del proyecto ya marca \`--muted\` en alrededor de 3.1:1 sobre fondo claro. Reservarlo para texto grande o no esencial; texto de formulario, precios y explicaciones debe llegar a 4.5:1. Revisar cada opacidad sobre su fondo real. |
| Espaciado | CSS con valores directos: 18, 22, 24, 28, 34, 42, 48, 56, 70, 72, 78, 80, 96, 100 y 118 px, entre otros. | Formalizar escala 4/8/12/16/24/32/48/64/96/128 px según \`directivas/BRAND.md\`. No ajustar cada sección con números nuevos si un token existente sirve. |
| Radios y sombras | Editorial mayormente recto; chips, controles y WhatsApp más redondeados. | Conservarlo. Añadir tokens para radio editorial, control y pill; unificar excepciones de tarjetas. |
| Componentes | Hay componentes React en \`design-system/src/components\`, pero la landing publicada está en un solo \`index.html\` y no los importa. | El código de producción tiene estilos inline y varias capas de CSS al final que redefinen secciones anteriores. Documentar qué valores son oficiales y retirar duplicados solo en una futura implementación. No reemplazar el diseño por el sistema React sin un plan de migración. |
| Motion | Entrada animada del hero, ticker infinito, grano, cursor, animaciones GSAP/ScrollTrigger y revelados. Hay consultas \`prefers-reduced-motion\` en partes del sitio. | Aplicar reducción también al ticker, animación del hero, cursor y efectos restantes. Mantener la información visible sin depender de animación y evitar movimiento continuo durante lectura. |
| Profundidad y foco | Barra superior fija, barra inferior fija, botón flotante de WhatsApp y cursores propios. | Definir niveles de capa y espacio seguro inferior. Ocultar o reubicar las barras al escribir en formulario; nunca tapar pregunta, campo o submit. Mantener foco de teclado visible sin depender del cursor visual. |

**Tokens propuestos:** conservar los colores y familias existentes; formalizar \`--space-1…10\` para la escala ya aprobada; \`--radius-editorial\`, \`--radius-control\` y \`--radius-pill\`; \`--z-nav\`, \`--z-bottom-nav\`, \`--z-whatsapp\` y \`--z-cursor\`; y duraciones breves para entrada y hover con alternativa de movimiento reducido. Estos nombres ordenan CSS, no cambian la apariencia por sí mismos.

## 5. Mensaje y oferta

### Columna vertebral propuesta

**Titular del hero — conservar:**  
“Eliminamos los cuellos de botella que frenan tu crecimiento.”

**Subtítulo:**  
“Primero encontramos qué te está costando ventas, tiempo y control. En unos cuatro minutos recibes una Radiografía Empresarial y una dirección para decidir qué resolver.”

**CTA principal — unificar navegación, hero, método, barra fija y footer:**  
“Iniciar diagnóstico”

**CTA secundario del formulario:**  
“Enviar solicitud de diagnóstico”

**WhatsApp:**  
“Hablar por WhatsApp”

Mantener siempre el Scan como primer paso. El formulario y WhatsApp siguen disponibles, pero no deben presentar tres nombres distintos para hacer lo mismo.

### Áreas de transformación

- **Captación de clientes:** “Si un prospecto escribe, el sistema responde, ordena sus datos y deja claro quién debe seguirlo. Primero medimos dónde se enfrían tus oportunidades.”
- **Ventas:** “Un agente atiende preguntas y pedidos por WhatsApp cuando tu equipo no está disponible; las conversaciones sensibles pasan a una persona. Definimos el alcance con el diagnóstico.”
- **Atención:** “Resuelve preguntas frecuentes más rápido y deriva a tu equipo lo que requiere criterio humano. El diagnóstico identifica qué consultas vale la pena automatizar.”
- **Operaciones:** “Conecta solicitudes, agenda y seguimiento para que no dependan de una sola persona. Elegimos el proceso que más tiempo consume antes de construir.”
- **Back Office:** “Reduce digitación y seguimiento manual en tareas administrativas. Revisamos el flujo y sus excepciones antes de automatizar.”
- **Inteligencia Artificial Empresarial:** “Usa la información de tu empresa para apoyar una tarea o decisión concreta. Si no mejora ventas, tiempo o control, no recomendamos añadir IA.”

### Oferta

**Diagnóstico Estratégico**  
“En unos cuatro minutos entendemos tu empresa, identificamos oportunidades y te entregamos la Radiografía Empresarial por WhatsApp. Sin costo y sin compromiso.”  
No mostrar “Scan” como nombre principal; puede aparecer como “motor de diagnóstico Vértice” en un detalle técnico.

**Entrada · COP $1.1M–$2.2M**  
“Para empezar en digital con una página de aterrizaje que convierte o un sitio de 4 a 6 páginas. El diagnóstico define cuál tiene sentido. Incluye 30 días de acompañamiento.”

**Crecimiento · COP $2.9M–$4.9M**  
“Para atender y dar seguimiento sin dejar chats para mañana: agente de WhatsApp, automatización de un proceso o ambos integrados en tu web. El alcance se decide después del diagnóstico. Incluye 30 días de acompañamiento.”

**Transformación · COP $7.9M o más**  
“Para conectar varias áreas y automatizar la operación por etapas. Definimos integración, fases e inversión después del diagnóstico. Incluye 30 días de acompañamiento.”

Mantener la nota “Valores antes de IVA; vigentes para proyectos iniciados antes del 31 de diciembre de 2026.” Los rangos orientan; no garantizan que un caso quepa en un nivel ni convierten el modelo en paquetes.

## 6. Plan de imágenes

Pesos y dimensiones son de los archivos del repo. Renderizado se midió en la página; en tarjetas las imágenes se recortan con \`object-fit: cover\`. Los alt son literales del DOM. Ninguna tiene \`srcset\` o \`sizes\`; las imágenes de página usan \`loading="lazy"\`.

| Ruta | Peso | Formato real / dimensiones | Render / alt actual | Veredicto |
|---|---:|---|---|---|
| \`assets/brands/diamond.png\` | 2,055 KB | PNG 1254×1254 | 56–72 px; “Diamond Inmobiliaria” | **Optimizar** — WebP/SVG aprobado, miniatura <=35 KB. |
| \`assets/brands/lilika.png\` | 81 KB | PNG 350×350 | 56–72 px; “Lilika Shop” | **Optimizar** — WebP <=30 KB o SVG autorizado. |
| \`assets/projects/diamond_inmobiliaria.jpg\` | 248 KB | JPEG 1280×760 | 323×190 móvil, 527×250 escritorio; “Diamond Inmobiliaria” | **Conservar y optimizar** — es captura real; WebP <=180 KB; alt que describa buscador/portada visible. |
| \`assets/projects/lilika_shop.png\` | 694 KB | PNG 1280×800 | 323×190 móvil, 527×250 escritorio; “Lilika Shop” | **Conservar y optimizar** — captura real de tienda; WebP <=180 KB; alt que describa catálogo/portada. |
| \`assets/projects/licita_ai.png\` | 152 KB | PNG 1280×800 | 323×190 móvil, 527×250 escritorio; “LicitaAI” | **Conservar y optimizar** — WebP <=180 KB; alt según pantalla comprobable. |
| \`assets/projects/admin_ia.png\` | 627 KB | **JPEG** 1024×1024 con extensión PNG | 323×190 móvil, 527×250 escritorio; “Admin IA” | **Optimizar** — corregir extensión/MIME y convertir a WebP <=180 KB. |
| \`assets/projects/sentir_studio.png\` | 569 KB | **JPEG** 1024×1024 con extensión PNG | 323×190 móvil, 527×250 escritorio; “Sentir Studio” | **Optimizar** — corregir extensión/MIME y convertir a WebP <=180 KB. |
| \`assets/projects/coach_ejecutivo.png\` | 609 KB | **JPEG** 1024×1024 con extensión PNG | 323×190 móvil, 527×250 escritorio; “Coach Ejecutivo” | **Optimizar** — corregir extensión/MIME y convertir a WebP <=180 KB. |
| \`assets/projects/limita_app.png\` | 575 KB | **JPEG** 1024×1024 con extensión PNG | 323×190 móvil, 527×250 escritorio; “Limita App” | **Optimizar** — corregir extensión/MIME, WebP <=180 KB y conservar etiqueta “Concepto en diseño”. |
| \`og-image.png\` | 30 KB | PNG 1200×630 | No se muestra en página; metadatos OG/Twitter | **Conservar** — rediseñar bajada para que diga diagnóstico primero y revisar miniatura real al compartir. |
| \`favicon.svg\` | 510 B | SVG | Favicon | **Conservar**. |
| \`favicon.ico\` | 944 B | ICO | Favicon legado | **Conservar** mientras clientes antiguos lo usen. |
| \`favicon-16x16.png\` | 922 B | PNG 16×16 | Favicon | **Conservar**. |
| \`favicon-32x32.png\` | 2.6 KB | PNG 32×32 | Favicon | **Conservar**. |
| \`apple-touch-icon.png\` | 13 KB | PNG 180×180 | Icono de inicio iOS | **Conservar**. |
| \`assets/logo.mp4\` | 779 KB | Video MP4; no tiene poster declarado | Fondo del hero; \`preload="auto"\` | **Optimizar** — conservar movimiento solo si aporta marca; probar WebM/MP4 más liviano, poster WebP <=120 KB, \`preload="metadata"\` y alternativa estática. |

**Imágenes faltantes**

- **Retrato de Juan Carlos:** brief en H14; foto real, 4:5, 1200×1500, WebP <=250 KB, alt descriptivo. No generar una persona ni usar foto de stock.
- **Capturas de producto en contexto de operación:** radiografía de ejemplo claramente marcada “demostración” y vistas del CRM/agente solo si existen y si no exponen datos de clientes. Formato 16:10, WebP <=180 KB, alt que describa exactamente la pantalla.
- **Imagen de caso con resultados:** no fabricar cifras. Si Diamond o Lilika autorizan métricas, presentar dato, periodo, fuente y solución en una tarjeta; si no hay permiso, mantener captura y explicar el trabajo sin cifra.
- **No faltan** OG ni favicon: ambos están en el repo. La tarea es optimizar el OG actual y mantener el set favicon.

## 7. Hoja de ruta priorizada

### Semana 1 — Quick wins

- **IDs:** H01–H08, H09, H10, H12, H15, H19, H21, H25–H27.
- **Esfuerzo total estimado:** 2–3 días de trabajo repartidos entre copy y ajustes pequeños.
- **Resultado esperado:** mensaje de hero sin repetición; navegación coherente; Scan visible desde su primera pregunta; errores de robots/sitemap resueltos; rangos explicados como orientación; cifras condicionadas a respaldo; enlaces de política y contacto fáciles de encontrar.

### Semana 2–3 — Mejoras estructurales

- **IDs:** H03, H11, H13, H16, H18, H20, H22–H24.
- **Esfuerzo total estimado:** 5–7 días.
- **Resultado esperado:** formularios accesibles y con fallas honestas; carrusel usable con teclado; FAQ responde mantenimiento, datos y fallos; prueba social separa casos públicos, privados y conceptos; schema coincide con el contenido real; tarjetas de servicio explican problema y decisión antes de prometer automatización.

### Después — Proyectos y pruebas con material nuevo

- **IDs:** H14, H17, H20 (autorizaciones de testimonios/casos), H10 (respaldo del número), H11 (permisos de marcas).
- **Esfuerzo total estimado:** 1–2 semanas, según entrega de material y aprobación de clientes.
- **Resultado esperado:** rostro y credenciales verificables; capturas optimizadas; dominio propio de Lilika si existe; testimonios autorizados; conteo de proyectos explicable; posibles métricas de Diamond y Lilika con periodo, fuente y permiso.

## 8. Preguntas abiertas para Juan Carlos

- ¿Qué documento o listado respalda “+30 proyectos ejecutados” y qué cuenta exactamente como ejecutado?
- ¿Qué resultados medidos, periodo y fuente pueden publicarse para Diamond Inmobiliaria?
- ¿Qué resultados medidos, periodo y fuente pueden publicarse para Lilika Shop?
- ¿Hay permiso escrito para usar logos, nombres, capturas y enlaces de Diamond y Lilika?
- ¿Sara V., Mauricio R. y Laura P. son nombres autorizados y esas frases están aprobadas por sus autores?
- ¿Podemos publicar foto real de Juan Carlos y qué credenciales exactas de Salesforce tienen enlace verificable?
- ¿Lilika tiene dominio propio que deba reemplazar \`lilika-showroom.vercel.app\`?
- ¿Los rangos actuales incluyen 30 días de acompañamiento en los tres niveles y hay excepciones?
- ¿Qué soporte, costos de terceros y mantenimiento aplican después de esos 30 días?
- ¿Qué promesa de respuesta en menos de 24 horas se puede cumplir también fines de semana y festivos?
- ¿La radiografía se entrega realmente en menos de 24 horas en todos los escenarios de carga?
- ¿Se autoriza mostrar NIT y correo también en el footer, además de la política de privacidad?
- ¿Se quiere mantener el video animado del logo si su descarga retrasa el hero en conexiones móviles?

## Anexos

### A. Reporte Lighthouse móvil y escritorio

**Lighthouse no está disponible en este entorno; no se corrió ni se simularon sus puntuaciones.** Playwright permitió capturar el sitio y leer algunas entradas del navegador, pero no sustituyen Lighthouse.

| Medida | Resultado observado | Alcance |
|---|---|---|
| Lighthouse Performance / Accesibilidad / Best Practices / SEO | No medido | Lighthouse CLI no disponible. |
| LCP / elemento LCP | Sin entrada válida en la sesión Performance API | No reportar un LCP inventado. |
| CLS | 0.000 en una lectura puntual del navegador | No es una medición Lighthouse ni cubre todas las interacciones/dispositivos. |
| INP | No disponible | La sesión no produjo una medición INP fiable. |
| TBT | No disponible | No hubo cálculo de tareas bloqueantes de laboratorio. |
| Navegación inicial | Respuesta 453 ms; DOMContentLoaded 1.359 s; load 1.683 s; transferencia del documento 61.5 KB en una carga del navegador | Dependiente de caché, máquina y conexión; no comparable a un laboratorio. |
| Peticiones / peso durante recorrido | 23 recursos y 4,062,153 bytes observados después de llegar a las primeras tarjetas del carrusel | Incluye video, logos y las primeras tres capturas; las otras cuatro capturas se solicitan al desplazarse horizontalmente. No es el peso completo de una sesión que recorra los siete casos. |
| Recursos notorios | \`logo.mp4\` 779 KB; \`diamond.png\` 2,055 KB; \`lilika_shop.png\` 694 KB | Tamaños de archivos locales, verificados en el repo. |
| LCP probable | **HIPÓTESIS:** titular tipográfico o fondo de video según dispositivo y prioridad de carga | Confirmar con Lighthouse/WebPageTest en una sesión móvil fría. |

**Lectura:** el código inicia el video del hero con \`preload="auto"\`; dos logos y la galería cargan de forma diferida. El peso de Diamond es alto para una marca dibujada a 56–72 px. No atribuir los 4,06 MB a la carga inicial: se acumularon durante el recorrido de inspección.

### B. Reporte de accesibilidad

**axe no está disponible;** se hizo una inspección DOM/teclado con Playwright, no una certificación WCAG.

| Prioridad | Selector / elemento | Hallazgo |
|---|---|---|
| Alta | \`#form-body-cta input\`, \`select\`, \`textarea\` | 6 controles sin \`label\`, \`aria-label\` ni \`aria-labelledby\`; títulos visibles son \`div\`. |
| Alta | \`#dx-respuesta\`, \`#dx-nombre\`, \`#dx-tel\` | Los campos del Scan dependen del placeholder para entender el dato; dar etiquetas persistentes y asociadas. |
| Media | \`body\` | No hay \`<main>\`; el DOM tiene navegación y footer semánticos. |
| Media | \`#burger\` / \`#mobile-menu\` | Botón con nombre “Menú”, pero sin \`aria-expanded\` ni \`aria-controls\`. |
| Media | \`#bottom-nav\`, \`#wa-btn\`, \`#cta-final\` | Elementos fijos ocupan la parte baja del viewport y se superponen visualmente con el formulario en 375 px. |
| Media | \`#proj-gallery\` | El carrusel tiene flechas etiquetadas; falta nombre/estado anunciado de tarjeta actual. |
| Baja | \`img\` dentro de \`#marcas\` y \`#proyectos\` | Alt identifica la marca, no lo que muestra la captura. |
| Baja | \`#ticker\`, animaciones CSS/GSAP | Hay \`prefers-reduced-motion\` en algunas animaciones, no en todo el movimiento continuo. |
| Positivo | \`#faq details > summary\` | FAQ usa controles nativos enfocables por teclado. |
| Positivo | enlaces y botones principales | El primer Tab muestra el foco nativo visible; las flechas del carrusel tienen nombre accesible. |
| Positivo | imágenes decorativas y ornamento | Algunos gráficos están marcados \`aria-hidden\`; conservar esa separación frente a imágenes que sí prueban producto. |

### C. Inventario de secciones y componentes

Orden del DOM en la landing:

| Orden | Sección / selector | Componente en producción | Propósito en el funnel |
|---:|---|---|---|
| 1 | \`<head>\` | Metadatos, Google Fonts, GA4 | Identidad, indexación, vista previa y medición. |
| 2 | \`#navbar\`, \`#mobile-menu\` | Navegación fija escritorio/móvil | Orientar y abrir el Scan. |
| 3 | \`#hero\` | Titular, subtítulo, \`.ai-cue\`, \`#dx\`, \`.hero-stats\` | Comunicar dolor/beneficio y arrancar diagnóstico. |
| — | \`.ticker-wrap\` | Ticker animado | Recordar áreas de trabajo. |
| 4 | \`#friccion\` | Escena SVG de canales y textos \`#friccion-caption\` | Hacer reconocible el problema. |
| 5 | \`#marcas\` | Logos Diamond/Lilika y nombres de marcas | Prueba social resumida. |
| 6 | \`#proceso\` | Timeline de siete pasos | Explicar método. |
| 7 | \`#automatizaciones\` | Seis \`.auto-card\` y \`.founder-note\` | Explicar áreas y autoridad. |
| 8 | \`#servicios\` | \`.srv-card\` del diagnóstico y tres niveles | Explicar modelo y rango de inversión. |
| 9 | \`#proyectos\` | \`#proj-gallery\`, botones y progreso | Evidencia detallada de proyectos. |
| 10 | \`#sectores\` | Cuatro \`.sector-card\` | Autoidentificación del visitante. |
| 11 | \`#testimonios\` | Tres \`.testimonial-card\` | Reducir duda social. |
| 12 | \`#porqué\` | Cuatro diferenciales | Defender elección de Vértice. |
| 13 | \`#faq\` | Ocho \`details/summary\` | Resolver objeciones. |
| 14 | \`#cta-final\` | Texto y formulario \`#form-body-cta\` / \`#cta-success\` | Captación escrita secundaria. |
| — | \`#wa-btn\`, \`#bottom-nav\` | WhatsApp y CTA fijo | Acceso persistente a contacto/Scan. |
| 15 | \`<footer>\` | Marca, links, copyright, política | Cierre y navegación legal. |
| 16 | \`privacidad/index.html\` | Página de tratamiento de datos | Informar uso de datos y derechos. |

**Código fuera del recorrido activo:** \`#ai-agent\` y sus funciones antiguas permanecen ocultos en el HTML; los CTA llaman \`dxAbrir()\` y muestran \`#dx\`. La conversación de cuatro preguntas del Scan sí se verificó en producción; no se enviaron datos de clientes reales.

### D. Rutas de las capturas de pantalla

Las capturas completas muestran la landing en modo claro; no hay hoja de estilos para \`prefers-color-scheme: dark\`, así que no existe un tema oscuro separado que capturar. Las capturas de hero y estados muestran el viewport móvil y pantallas relevantes.

- [Landing completa — 375 px](audit/screenshots/vertice-375px-full.png)
- [Landing completa — 768 px](audit/screenshots/vertice-768px-full.png)
- [Landing completa — 1280 px](audit/screenshots/vertice-1280px-full.png)
- [Landing completa — 1536 px](audit/screenshots/vertice-1536px-full.png)
- [Hero — 375 px](audit/screenshots/vertice-375px-hero.png)
- [Hero — 768 px](audit/screenshots/vertice-768px-hero.png)
- [Hero — 1280 px](audit/screenshots/vertice-1280px-hero.png)
- [Hero — 1536 px](audit/screenshots/vertice-1536px-hero.png)
- [Scan vacío — 375 px](audit/screenshots/vertice-scan-vacio-375px.png)
- [Formulario — 375 px](audit/screenshots/vertice-formulario-375px.png)

