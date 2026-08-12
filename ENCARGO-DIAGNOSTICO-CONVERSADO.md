# ENCARGO — El diagnóstico vuelve a conversarse

### Decidido por Juank el 12 de agosto de 2026, después de usar la versión de toques en producción

---

## Por qué cambia

La experiencia de cuatro pasos con botones se desplegó hoy y Juank la usó. Tres cosas concretas:

1. **Los canales solo dejan elegir uno.** Un negocio recibe por WhatsApp *y* por Instagram *y* por teléfono. Obligar a elegir uno falsea el dato de entrada.
2. **El «cuéntame un poco más» del final es letra chica, no se ve, y salta de golpe al chat viejo.** Era la profundización opcional y quedó escondida justo donde debería estar lo más visible.
3. **Y la de fondo:** un toque en «Restaurante» no dice nada que no supiéramos. Una frase suya dice cómo piensa, qué le duele y con qué palabras lo nombra. En palabras de Juank: *«para poder identificar mejor los problemas del cliente debemos permitir que él mismo los verbalice y así le damos mayor valor a la solución»*.

**Esto revoca la corrección nº 1 del encargo anterior** («las dos primeras preguntas son de toque, no de texto libre»). La tomó él, vivió las dos versiones y eligió. No la vuelvas a proponer.

**El riesgo asociado ya se le dijo y lo aceptó:** la primera pregunta vuelve a ser un campo vacío, que es donde más gente abandona en móvil. La mitigación es el documento armándose en vivo — el visitante ve que escribir produce algo. Si al medirlo la caída sube, se sabrá por qué y se decidirá con datos, no antes.

---

## Qué se conserva y qué cambia

**Se conserva toda la pantalla nueva.** No se tira nada de lo construido hoy:

- El armazón `.dx`: titular que se escribe solo con la palabra clave en itálica dorada, la columna del documento, los bloques que se ensamblan, el contador, el stream que solo muestra lo que de verdad corre.
- El `.dx-asomo` de móvil, que hace asomar el documento sobre la conversación.
- El cierre, el registro del lead y todo el tubo hacia `api/lead.js`, que no cambia.
- La medición por `api/sesion.js`.

**Cambia solo la entrada.** Donde hoy hay botones, hay un campo de texto y un agente que pregunta.

---

## El flujo nuevo

**Las preguntas que hagan falta para una radiografía bien estructurada.** Juank lo precisó el 12 de agosto: *«nada demasiado largo pero tampoco 3 preguntas»*. En la práctica, **entre cuatro y seis**.

**Encadenadas.** La siguiente pregunta sale de lo que el visitante acaba de decir, no de una lista fija. Si cuenta que se le pierden pedidos de noche, la repregunta es sobre eso, no la siguiente casilla de un cuestionario.

### «Bien estructurada» no es una opinión: es comprobable

La radiografía la genera Opus en la Consola a partir de lo que sale de aquí, y **el precio lo calcula `modules/expediente/precio.ts` con las señales que encuentre**. Cuando faltan señales, el expediente **se escala** en vez de dar una cifra: `senalesQueFaltan()` existe justo para eso, y la pantalla «Qué cobrar» lo muestra como un guion de llamada.

Ese es el criterio: **la conversación tiene que recoger material suficiente para que el expediente no se escale por falta de señales.**

Antes de decidir las preguntas, **lee `modules/expediente/precio.ts` en el repo `vertice-console`** —en concreto `clasificar()`, `estimarHoras()` y `senalesQueFaltan()`— y deriva de ahí qué hace falta preguntar. No inventes el cuestionario: sácalo de lo que el cálculo necesita.

Como orientación, los territorios que la radiografía necesita cubrir:

1. **Qué hace el negocio** — alimenta `entendido.empresa`.
2. **Cómo opera hoy y por dónde le llegan los clientes.** Aquí, si dice *«me escriben por WhatsApp y por Instagram»*, quedan los dos: por eso el problema de «solo un canal» desaparece.
3. **Qué le está costando tiempo o ventas** — `entendido.problema`. Es el corazón y merece más de un turno.
4. **Cuánto le cuesta y cada cuánto pasa** — `entendido.impacto`. Sin esto el impacto queda en «sin cuantificar» y la radiografía pierde su parte más vendedora.
5. **Qué ha intentado ya.** Evita recomendarle lo que ya le falló, que es la forma más rápida de perder credibilidad.
6. **Tamaño** — cuánta gente, cuánto volumen. Es lo que dimensiona la solución.

No son seis preguntas obligatorias: son seis territorios. Si una respuesta cubre dos, no se vuelve a preguntar. **El agente decide cuándo ya tiene con qué y cierra.**

### El tope

Con más preguntas, la promesa de **«2 min»** del encabezado deja de ser cierta. Mídelo con el flujo real y **ajusta el encabezado a la verdad** — nunca al revés. Si salen tres minutos, dice tres.

Y pon un límite duro de turnos para que una conversación no se haga eterna si el visitante contesta con monosílabos. Al llegar al tope, se cierra con lo que haya: **una radiografía con huecos declarados vale más que un visitante que abandona.**

Después, el contacto. Igual que ahora.

**Cada respuesta ensambla un bloque visible del documento.** Esto no es adorno: es lo que compensa el esfuerzo de escribir. El visitante ve que hablar produce algo.

**El sector y los canales dejan de preguntarse.** Salen de lo que cuenta. Por eso el problema de «solo un canal» desaparece en vez de arreglarse: si dice *«me escriben por WhatsApp y por Instagram»*, eso es lo que queda registrado, con sus palabras.

**El enlace de letra chica del final se elimina.** Ya no hace falta: la conversación deja de ser un extra escondido y pasa a ser el producto.

---

## Lo que ya está construido y hay que reutilizar

**No escribas un agente nuevo.** `api/chat.js` ya tiene:

- **El consultor**, con su conversación por fases, su voz de marca y sus prohibiciones. Es el que sabe repreguntar. Lo que cambia no es su cerebro, es cuántos turnos se le piden y dónde se pintan.
- **El modo hallazgo**, que redacta los bloques con su marcador (`hecho` / `inferencia` / `hipotesis`) y baja a `inferencia` ante la duda. Ya recibe `dolor` como texto libre — está preparado para esto.

La regla del marcador **no se toca**: marcar una inferencia como hecho convierte la interfaz en una mentira, y hay una prueba que lo exige (`scripts/prueba_hallazgo.js`).

Con más texto del visitante los hallazgos deberían salir bastante mejor que ahora, que es el otro motivo del cambio.

---

## Lo que no se negocia

1. **Un hallazgo se entrega antes de pedir ningún dato identificable.** Sigue vigente.
2. **El stream solo muestra lo que de verdad corre.** Nada de «leyendo tu sitio web»: el backend no lo hace.
3. **Promesas honestas.** «24h · Diagnóstico inicial» se queda. «Sin llamada de venta» no vuelve.
4. **Si el modelo falla, el visitante no se entera.** Clave caducada, red caída o respuesta sin forma: los tres responden 200 y el flujo sigue. Hay pruebas de los tres.
5. **El payload a `api/lead.js` no cambia de forma.** `{entendido:{empresa,problema,impacto,hipotesis}, descripcion}` con la descripción en formato `Visitante: … | Consultor: …`. Compruébalo antes de dar por bueno el trabajo: si cambia, se rompen el CRM y la generación del expediente.
6. **Cuenta los pasos de verdad.** Ya hubo un `1 de 3 visibles` escrito a mano cuando había dos. Se calcula, no se escribe.
7. **La promesa de «2 min» del encabezado tiene que seguir siendo cierta**, o se cambia el encabezado.

---

## Cómo se verifica

En el navegador, con red simulada, a **1440 px y a 375 px**, recorriendo el flujo entero hasta el cierre. No vale probar las funciones sueltas: el fallo de hoy fue justo ese — los CTA iban bien y quedó una segunda puerta abierta que nadie probó.

Y antes de desplegar, comprobar que **no queda ninguna otra entrada al diagnóstico** además de la nueva.

Despliegue manual con `vercel --prod`. Push a GitHub **no** despliega.
