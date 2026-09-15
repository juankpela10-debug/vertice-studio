# Las diez tesis fundacionales de Vértice Studio

> Propuesta de CANON, 19 de agosto de 2026. **Ninguna está firmada.**

## Qué es esto

Diez afirmaciones falsables sobre el cliente, la venta, la entrega y la firma misma.
No son investigación: es lo que tú ya sabes de memoria, puesto en forma canónica.

Sin esto, UMBRAL recomienda a ciegas, TALLER no tiene contra qué comparar y yo callo
todas las semanas. Es el desbloqueador, y por eso va primero.

## Cómo se firma

Una por una. Tres decisiones posibles y ninguna más: **firmo · corrijo · la boto.**
Firmar es tuyo *(ley 06)*. Yo propongo el nivel; solo tú lo fijas, y ninguna sube por
encima de `hipótesis` hasta que aparezca evidencia nueva.

Si una tesis no la puedes imaginar falsa, bótala: no es tesis, es un adorno.

## La advertencia que importa

**Corregirlas vale más que aprobarlas.** Diez firmas limpias en veinte minutos me dicen
que las escribí demasiado cómodas. Cuando tachas una frase y escribes otra encima, eso
es criterio nuevo y se conserva *(ley 16)* — es el dato más valioso que produce la firma.

Empieza por las que te molesten. Las incómodas son la 6, la 9 y la 10.

**Cero cifras inventadas.** Donde no existe el número, dice `[POR MEDIR]` y dice cuál
haría falta. No lo rellenes de memoria: mídelo o déjalo abierto.

---

TESIS 1 · La franja muerta cuesta más

Creemos que una tienda que vende por Instagram y WhatsApp pierde más pedidos entre las
8 p.m. y las 8 a.m. y en fin de semana que en todo el horario laboral junto
porque es el dolor que la dueña nombra primero y con sus palabras —"se me quedan los
mensajes", "pierdo la venta"— y es exactamente lo que LiliChat y el agente de Diamond
existen para tapar
y lo sabremos cuando midamos, sobre 30 días corridos en la tienda de Lilika, cuántas
conversaciones entran fuera de horario y cuántas terminan en pedido. `[POR MEDIR]`

NIVEL: sospecha
DE DÓNDE SALE: el perfil de "Camila" en `CUSTOMER_VOICE.md`, y el hecho de que los dos
clientes con agente conversacional lo compraron para responder cuando nadie responde.
QUÉ NO ESTOY AFIRMANDO: que el volumen de mensajes nocturnos sea alto. Puede ser poco
volumen y mucho valor, o al revés. Tampoco afirmo que un bot los recupere todos.
SI ES CIERTA, ESTO CAMBIA: el diagnóstico deja de preguntar por el negocio en general y
pregunta por la franja. Y el criterio de éxito de cada agente que entreguemos se define
en pedidos capturados fuera de horario, no en mensajes respondidos.

---

TESIS 2 · Compra el pico, no el dolor

Creemos que la dueña no contrata cuando le duele, sino en las tres semanas siguientes a
una temporada alta que la desbordó
porque convive con los mensajes sin responder todo el año sin hacer nada, y lo que
rompe la inercia es haber visto de golpe cuánto se le cayó al piso en diciembre o en un
lanzamiento
y lo sabremos cuando de las próximas 8 conversaciones comerciales anotemos qué pasó en
su negocio las 3 semanas previas: si la mayoría trae un pico reciente, la tesis aguanta.

NIVEL: sospecha
DE DÓNDE SALE: el disparador declarado de la Persona A en `CUSTOMER_VOICE.md`, sin una
sola entrevista hecha todavía. Es la más frágil de las diez y la más fácil de tumbar.
QUÉ NO ESTOY AFIRMANDO: que fuera de esa ventana no compre nadie. Afirmo que la ventana
concentra los cierres, no que sea la única.
SI ES CIERTA, ESTO CAMBIA: el calendario comercial deja de ser parejo. Se trabaja duro
la semana después de fechas conocidas —día de madres, Black Friday, diciembre— y la
primera pregunta del agente de la landing pasa a ser cuándo fue su última temporada dura.

---

TESIS 3 · El inventario vive en conversaciones

Creemos que en estos negocios el dato que gobierna la operación —qué hay, qué se
prometió, a quién— no está en ningún sistema: está dicho dentro de conversaciones de
WhatsApp
porque de los cuatro diagnósticos que entraron, tres describen no saber qué hay o qué se
prometió (bodega de juguetería, tienda de camisas, tienda de ropa) y el cuarto son
arrendamientos que se gestionan dentro de grupos de WhatsApp; y porque lo que Diamond
paga no es un bot, son las señales extraídas de sus grupos
y lo sabremos cuando en las próximas 8 conversaciones preguntemos "¿dónde está anotado
lo que le prometiste a un cliente ayer?" y contemos cuántas responden un chat.

NIVEL: sospecha
DE DÓNDE SALE: los cuatro diagnósticos registrados —pruebas tuyas, pero los problemas
que describen son reales— y la funcionalidad de señales de grupos de Diamond.
QUÉ NO ESTOY AFIRMANDO: que no usen Excel ni cuaderno. Los usan; afirmo que van por
detrás del chat y que el chat es la fuente de verdad cuando los dos se contradicen.
SI ES CIERTA, ESTO CAMBIA: el primer entregable de valor deja de ser "te respondo
clientes" y pasa a ser "te saco de los chats lo que ya prometiste". Se vende extracción
antes que automatización, y eso se puede demostrar en la primera llamada.

---

TESIS 4 · La Radiografía compra el teléfono

Creemos que el visitante entrega su teléfono porque ya recibió algo, no porque se lo
pidan bien: la Radiografía armándose a la vista mientras responde es lo que paga el dato
porque la landing hoy hace exactamente eso —máximo seis preguntas, la Radiografía visible
mientras responde, los datos al final, "sin registro, sin teléfono, sin correo"— y es la
única pieza de la firma donde el método se demuestra en vez de contarse
y lo sabremos cuando comparemos, sobre 20 sesiones, cuántos llegan a la sexta pregunta
contra cuántos de esos dejan el teléfono. Hoy ese número no existe. `[POR MEDIR]`

NIVEL: sospecha
DE DÓNDE SALE: el comportamiento de la landing verificado en vivo, y el contraste con la
puerta de entrada anterior, que pedía nombre y teléfono antes de conversar.
QUÉ NO ESTOY AFIRMANDO: que pedir al final capture más gente en total. Puede capturar
menos y mejores. Tampoco afirmo que seis preguntas sea el número correcto.
SI ES CIERTA, ESTO CAMBIA: se mide la sesión, no solo el lead. Hoy `api/vigilancia.js`
anuncia en su propio comentario una comprobación sobre `sesiones_diagnostico` que no
existe en el código: sin ella no se distingue "no entra nadie" de "entran y se caen antes
de dar el teléfono". Esa comprobación pasa a ser la primera línea pendiente.

---

TESIS 5 · La cifra propia predice el cierre

Creemos que la señal que mejor predice un cierre es que la dueña te diga un número suyo
sin que se lo pidas —"se me quedan como diez pedidos el fin de semana"— y que quien no
puede decir ningún número no cierra
porque quien trae la cifra ya se midió el dolor solo, y el que no la tiene está mirando,
no comprando; y porque nuestra propia oferta se calcula sobre un criterio de éxito con
número: sin número del cliente, el criterio se lo inventa uno
y lo sabremos cuando anotemos en cada conversación si apareció una cifra propia, y
comparemos cierres entre las que la tuvieron y las que no, sobre las próximas 8.

NIVEL: sospecha
DE DÓNDE SALE: el vocabulario real recogido en `CUSTOMER_VOICE.md` y la frontera del
Expediente, donde aprobar falla si la cifra la escribió el modelo en lugar del calculador.
QUÉ NO ESTOY AFIRMANDO: que la cifra sea exacta. Casi siempre va a estar mal. Lo que
importa es que exista y que sea de ella.
SI ES CIERTA, ESTO CAMBIA: la conversación se ordena para provocar esa cifra, y no se
manda propuesta a quien no la dio. Se ahorra el trabajo de proponer a quien está mirando.

---

TESIS 6 · Levantar la mano sin respuesta

Creemos que el cuello de botella de Vértice no es la captación: es que quien levanta la
mano no recibe respuesta, y el tiempo hasta el primer mensaje humano predice el cierre
mejor que el canal por donde llegó
porque de 4 diagnósticos registrados, la conversión a respuesta fue 0 de 4 — y aunque los
cuatro fueran pruebas tuyas, lo que quedó demostrado es que el sistema no responde; y
porque el enlace `wa.me` para responderlos está construido y funcionando el 4 de agosto,
así que el trabajo comercial no estuvo bloqueado por tecnología ni un solo día
y lo sabremos cuando respondamos en menos de 2 horas a los próximos 10 interesados
externos y comparemos conversación iniciada contra los que esperaron más de un día.

NIVEL: hipótesis
DE DÓNDE SALE: el censo de `docs/14` —0 de 4— y la verificación del 19-08 de que el
teléfono sí viaja del buzón al dominio y hay pantalla que lo usa.
QUÉ NO ESTOY AFIRMANDO: que exista demanda externa. No la hay: cero interesados externos
verificados en 45 días. Afirmo que la respuesta ya estaría rota el día que aparezca.
SI ES CIERTA, ESTO CAMBIA: el primer rompimiento deja de medirse en interesados captados
y se mide en horas hasta la primera respuesta. Y esa métrica se vigila con la misma
severidad que un endpoint caído: un diagnóstico sin responder en 24 horas es un incidente.

---

TESIS 7 · Los tres pagan lo mismo

Creemos que los tres clientes que pagan compraron la misma pieza con tres nombres
distintos: una conversación que produce un registro estructurado y avisa a un humano
porque eso es LiliChat en la tienda, el agente de WhatsApp de Diamond con su alerta al
asesor, y el test de Sentir que genera un informe; y porque lo que sí se repite en el
código —hora de Colombia resuelta cuatro veces, el cliente de Supabase byte-idéntico
entre dos proyectos, el publicador a Meta escrito dos veces sin una línea en común— es
plomería, no producto
y lo sabremos cuando el próximo cliente que entre encaje o no en esa forma sin forzarlo.
Tres casos no son una plantilla; el cuarto decide.

NIVEL: sospecha
DE DÓNDE SALE: las seis superficies en producción verificadas el 19-08 y la duplicación
medida entre repos.
QUÉ NO ESTOY AFIRMANDO: que haya que construir la plantilla ya. Lo contrario: 2,5 MB de
tubería de design system para 14 componentes es lo que pasa cuando se abstrae temprano.
SI ES CIERTA, ESTO CAMBIA: la oferta se nombra por esa forma y no por tecnología, y lo
único que se extrae es lo que ya está escrito tres veces igual. Empezando por la hora de
Colombia y el cliente de Supabase, que son horas de nadie.

---

TESIS 8 · El alcance real llega después

Creemos que el alcance que un cliente contrata es la mitad del que termina necesitando, y
que la segunda mitad aparece solo después de la primera entrega, cuando ve funcionando lo
que pidió
porque Lilika contrató una tienda y hoy tiene quiz de tallas, portal de revendedoras y
LiliChat; Diamond contrató un agente de WhatsApp y hoy tiene CRM, señales de grupos,
alertas a asesores y facturación; y porque esos dos repos concentran 462 de 500 commits
de 45 días
y lo sabremos cuando en el próximo proyecto anotemos el alcance firmado el día uno y lo
comparemos con lo entregado a los 90 días, contando funcionalidades, no horas.

NIVEL: sospecha
DE DÓNDE SALE: la lista verificada de lo que hoy tienen Lilika y Diamond contra lo que
originalmente era cada proyecto, y el reparto de commits de `docs/17`.
QUÉ NO ESTOY AFIRMANDO: que el cliente esté abusando ni que la oferta esté mal cotizada.
Puede ser expansión sana y pagada. Lo que afirmo es que ocurre siempre y no está previsto.
SI ES CIERTA, ESTO CAMBIA: toda propuesta declara qué NO entra con la misma seriedad con
que declara qué entra, y los 30 días de acompañamiento dejan de ser garantía y pasan a
ser la ventana donde se descubre y se cotiza la segunda mitad.

---

TESIS 9 · Aquí solo se detecta lo reclamado

Creemos que Vértice no tiene detección de fallos: tiene clientes molestos. Un sistema sin
alguien externo mirándolo puede estar roto indefinidamente sin que nadie se entere
porque la captura de interesados estuvo rota 16 días con cero alertas y respondiendo
`saved: true`, la Consola sirvió el CRM viejo otros 16 días sin que nadie lo notara, y
tres fallos silenciosos de la Consola están documentados en el propio código como deuda
consciente que "no se toca"; mientras tanto, el repo que cobra dinero no tiene una sola
prueba y el que sí tiene 106 es el del cliente que reclama a diario
y lo sabremos cuando midamos, en los próximos 90 días, los días entre que algo se rompe y
alguien lo sabe. Si el número solo baja donde hay cliente, la tesis aguanta.

NIVEL: hipótesis
DE DÓNDE SALE: los dos incidentes de 16 días, el conteo de pruebas por repo del 19-08, y
el comentario de `dominio.ts` que declara la deuda a propósito.
QUÉ NO ESTOY AFIRMANDO: que falten herramientas. El antídoto ya existe, está probado y se
usa bien en el panel; y el cron de vigilancia ya devuelve 500 cuando el embudo calla. Lo
que falta no es capacidad, es que se aplique donde no hay nadie quejándose.
SI ES CIERTA, ESTO CAMBIA: nada se declara terminado sin decir cómo te enteras el día que
falle. Y un cero sin verificar deja de ser un cero: se reporta como sin acceso verificado.

---

TESIS 10 · Trabaja donde alguien está esperando

Creemos que Juan no tiene un problema de tiempo, tiene un problema de destinatario:
trabaja donde hay alguien esperando, y como en lo comercial no espera nadie, construye
porque 462 de 500 commits en 45 días son entrega a clientes; porque hay 478 KB de
software escrito para publicar contra 196 KB para vender, con 15 publicaciones y 0
oportunidades; porque AdminIA son 370 KB, 40 rutas y multi-tenant parados el 30 de marzo
porque nadie los pidió; y porque el CRM heredado son 273 KB sosteniendo dos tablas de
seis filas
y lo sabremos cuando pongas en el calendario tres conversaciones agendadas con un humano
que espera, y midamos si esas horas se cumplen igual que se cumplen las de un cliente.

NIVEL: hipótesis
DE DÓNDE SALE: `docs/17`, medido sobre 500 commits de 45 días, y el censo de producción.
QUÉ NO ESTOY AFIRMANDO: que construir sea evasión siempre. Lilika, Diamond y Sentir pagan
por eso. Afirmo que cuando no hay destinatario, la mano se va al editor de código sola.
SI ES CIERTA, ESTO CAMBIA: bloquear tiempo comercial en la agenda no sirve —ya se probó y
pierde contra lo que factura esta semana—. Lo que sirve es que ese tiempo tenga una
persona esperando al otro lado. La unidad de trabajo comercial deja de ser "una hora de
prospección" y pasa a ser "una cita agendada".

---

## Qué es publicable hoy y qué no

**La regla:** ley 05, no existe publicación sin tesis; y **R11 prohíbe publicar
sospechas**. De las diez, siete son `sospecha`. Esas siete quedan fuera hoy, sin
excepción y sin versión suavizada: **1, 2, 3, 4, 5, 7 y 8.**

**Candidatas por nivel: la 6, la 9 y la 10.** Son las tres `hipótesis`, y las tres se
sostienen sobre datos propios medidos, no sobre opinión. Con dos condiciones:

- **Denominador siempre visible.** "462 de 500 commits", nunca "92 %" a secas. "0 de 4
  diagnósticos", y diciendo que los cuatro eran pruebas internas — si se publica ese
  número como demanda de mercado, es mentira con decimales.
- **Ninguna nombra a un cliente.** La divulgación de Lilika, Diamond y Sentir **no está
  verificada en ningún documento del corpus**. Hasta que tú la fijes como nombrable ·
  anónimo · nada, ninguna pieza los menciona *(ley 17)*.

**La 9 es publicable solo en abstracto.** Los dos incidentes de 16 días son tuyos y se
pueden contar. Las exposiciones vivas de seguridad que la sostienen son de clientes que
pagan y **no se mencionan en público bajo ninguna forma**, ni anonimizadas: se arreglan.

**Recomendación de orden, si firmas hoy:** la 10 primero. Es la más incómoda, es la mejor
medida, no toca a ningún cliente y es la única que ya tiene el número completo. La 6
después, cuando exista el primer interesado externo respondido — ahí deja de ser
confesión y pasa a ser método.

**Lo que ninguna de las diez autoriza:** publicar un caso de estudio. Eso necesita un
compromiso concluido, su evidencia y la autorización del cliente. Hoy no existe ninguno
de los tres.
