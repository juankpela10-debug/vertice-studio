# EL CANAL — cómo publica Vértice Studio

**19 de agosto de 2026.** Una página. Verificado contra el código y contra el sitio en vivo,
no contra documentos.

---

## 1 · La automatización ya existe. Está bien hecha.

No hay que construirla. Está en la Consola y esto es lo que hace, verificado:

| Pieza | Dónde | Qué hace |
|---|---|---|
| **El cron** | `vercel.json` → `/api/cron/publicar` | Corre a las **15:00 y 16:00 UTC** = 10:00 y 11:00 de Colombia |
| **El publicador** | `modules/voz/publicador.server.ts` · `publicarLoVencido()` | Saca **lo aprobado y vencido**. Lo que no está aprobado no sale |
| **El aviso** | Telegram, desde el cron | Te dice qué espera tu visto bueno y qué falló |
| **La medición** | `modules/meta/metricas.server.ts` · `medirLoPendiente()` | Toma las cifras **a las 24 horas y a la semana** de cada pieza |
| **La llave** | `CRON_SECRET` | Sin secreto no corre. *"Un publicador abierto es una cuenta de Instagram ajena"* |

**Las horas no son arbitrarias.** El comentario del cron lo dice: son exactamente las de los
tres turnos editoriales —**martes y jueves a las 10, sábado a las 11**—. Un cron a las 10 y
a las 17 habría dejado la pieza del sábado seis horas esperando fuera de su turno. La
segunda pasada es la red: lo que no estaba aprobado a las 10 tiene otra oportunidad a las 11.

**Y avisa solo cuando hay algo que decir.** Su propio comentario: *"El silencio es la buena
noticia. Un aviso que llega tres veces por semana diciendo «todo bien» se deja de leer, y el
día que diga algo tampoco se lee."*

> **Ese cron lleva días corriendo sobre una cola vacía.** No le falta automatización.
> Le falta materia prima.

---

## 2 · Dónde vive la calidad

La pregunta era cómo publicar automático sin perder calidad. La respuesta ya está en el
diseño y es la correcta:

> **Se automatiza el envío. Nunca la aprobación.**

| Paso | Quién | Automático |
|---|---|---|
| Se decide qué se puede decir | **CANON** | Sí |
| Se escribe la pieza y se ata a su tesis | **CANON** | Sí |
| Se audita contra la marca | **CANON** | Sí |
| **Se aprueba** | **Tú** | **No, y no debe serlo** |
| Se envía en su turno | El cron | Sí |
| Se mide a 24 h y a la semana | El cron | Sí |
| Se decide si la tesis se mueve | **Tú** | No *(ley 07)* |

Tu trabajo semanal en este canal son **diez minutos, un día, desde el celular**: abres
`/marketing`, lees tres piezas, corriges lo que no suene a ti, y apruebas. El resto corre solo.

**Lo que CANON autoriza solo:** que la pieza esté en marca, que tenga tesis, que el
denominador sea visible, que la imagen esté en el nivel correcto, que no haya emojis ni
voseo ni las palabras prohibidas. Ahí no te consulta.

**Lo que sigue siendo firma tuya, siempre:** aprobar la pieza · nombrar a un cliente ·
firmar una tesis o moverle el nivel · confirmar que algo funcionó.

---

## 3 · El ritual de la semana

| Día | Qué pasa | Quién |
|---|---|---|
| **Lunes** | CANON dice qué se puede decir esta semana y qué no, con el porqué. Si no hay nada publicable, lo dice en una línea y ahí termina | CANON |
| **Martes 10:00** | Sale la pieza 1 | El cron |
| **Jueves 10:00** | Sale la pieza 2 | El cron |
| **Sábado 11:00** | Sale la pieza 3 | El cron |
| **Viernes** | CANON destila la semana: qué se aprendió, qué tesis se movió, qué caso quedó listo | CANON · **firmas tú** |
| **Cuando llegue un aviso de Telegram** | Algo espera tu visto bueno, o algo falló | Tú, en dos minutos |

**Un solo bloque de aprobación por semana.** Diez minutos el lunes, y las tres piezas de la
semana quedan en la cola. Aprobar goteando cuesta tres interrupciones en vez de una.

---

## 4 · El registro de divulgación — ley 17

**Concedido por Juan el 19 de agosto de 2026.** Queda escrito acá porque dentro de tres
meses nadie se va a acordar de esta conversación, y la ley 17 exige poder demostrar la
autorización.

| Cliente | Estado | Alcance |
|---|---|---|
| **Lilika Shop** | **Nombrable** | Se puede nombrar y mostrar el trabajo |
| **Diamond** | **Nombrable** | Se puede nombrar y mostrar el trabajo |
| **Sentir Psicología** | **Nombrable** | Se puede nombrar y mostrar el trabajo |

**La frontera que sigue en pie, y es distinta:** nombrar a un cliente no es atribuirle un
resultado. Decir *"Lilika Shop"* y enseñar la tienda funcionando está autorizado. Decir
*"le subimos las ventas un 40 %"* **no**, porque no hay ningún número medido. Inventarlo es
fabricar prueba, y fabricar prueba es lo único que esta marca no puede permitirse: todo su
posicionamiento consiste en llegar con la prueba al lado de la promesa.

**Lo que esto desbloqueó de verdad:** el nivel 1 de imagen —el trabajo real— que en la
jerarquía del brandbook es el único que *prueba* en vez de ilustrar. Estaba cerrado y ahora
está abierto.

**Y un activo de prueba que nadie había usado:** `VerticeSignature`, el componente de firma
que va al pie de los sitios de clientes. Una firma tuya visible en un sitio en producción es
prueba verificable — cualquiera entra y la ve. Es nivel 1 puro y sale gratis.

---

## 5 · Tres cosas del sitio, verificadas en vivo hoy

**`verticestudioweb.com` está listo.** Lo usé como visitante. El agente responde en segundos
y responde bien: a *"tengo una tienda de ropa en Medellín, vendo por Instagram y WhatsApp"*
contestó reformulando y preguntó *"¿quién responde, cómo revisa disponibilidad y cómo se
cierra esa venta?"*. La Radiografía se llena a la derecha mientras el visitante escribe. Está
en marca. **La página no es el cuello de botella y probablemente no lo fue nunca.**

**`vertice.studio` está aparcado en Namecheap.** Lo tienes registrado y sin usar. Para una
firma que vende transformación premium, `vertice.studio` y `verticestudioweb.com` no juegan
en la misma liga: uno suena a firma, el otro a "me hice una web". Es media hora de DNS.

**`vertice-studio.vercel.app` sirve otra aplicación** — un panel de gestión de bebidas
llamado "Amarelo". El subdominio `.vercel.app` es global, así que puede no ser tuyo. Pero tu
`.vercel/project.json` dice `projectName: "vertice-studio"`: **míralo**. Es la misma clase de
cosa que ya te costó dieciséis días con la Consola.

**Y tu documentación miente sobre la puerta.** `PUERTA_DE_ENTRADA.md` del 6 de agosto dice
que el visitante se registra **antes** de conversar. En producción es al revés: *"sin
registro, sin teléfono, sin correo; los datos se piden al final"*. Cambiaste de opinión y el
documento se quedó atrás. Importa porque **UMBRAL asume que el teléfono llega al minuto uno,
y llega al final o no llega.**

---

## 6 · El criterio de fracaso

Sin esto, el calendario se repite para siempre y nadie se entera de que no funciona.

| Plazo | Qué tiene que ser cierto | Si no |
|---|---|---|
| **2 semanas · 6 piezas** | Al menos **una conversación** que empiece porque alguien vio una pieza | El canal no es el problema del embudo. Se baja a una pieza por semana y la semana se gasta en los diez mensajes directos |
| **4 semanas** | Al menos **un diagnóstico externo** iniciado desde el sitio | Se para el canal y se revisa el mensaje, no la frecuencia |
| **Siempre** | Cero piezas publicadas sin tesis | Si pasa una, CANON falló y hay que decirlo |

**El denominador se cuenta a mano si hace falta.** Con seis piezas no se calculan
porcentajes: se dice "1 de 6".

---

## 7 · Lo que este canal no arregla, y hay que decirlo

Quince publicaciones anteriores produjeron **cero oportunidades**. La diferencia ahora es que
cada pieza sale de una tesis firmada y el tubo de venta existe detrás. Pero sigue siendo el
canal lento.

**El rápido siguen siendo los diez mensajes directos.** Seis piezas en dos semanas compiten
por atención con todo Instagram; diez mensajes escritos a nombre propio llegan a diez
personas que existen. Si tuvieras que escoger uno esta semana, escoge los mensajes.

Este canal existe para que dentro de tres meses no dependas solo de escribir en frío.
