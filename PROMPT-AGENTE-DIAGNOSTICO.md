# PROMPT — Experiencia del Diagnóstico Estratégico Vértice

> Pegar en un proyecto nuevo de Claude Design, con el design system **Vértice Studio** activo (org default).

---

> ## ⚠️ LEER ANTES DE IMPLEMENTAR — estado al 12-08-2026
>
> Este documento es **el encargo de diseño**, no la especificación de lo que se
> construye. Juan lo escribió para Claude Design; el código sale de él más las
> cinco correcciones de abajo, que **mandan sobre el texto original** allí donde
> se contradigan.
>
> **Las cinco correcciones, decididas y no negociables:**
>
> 1. **Las dos primeras preguntas son de toque, no de texto libre.** El original
>    abre con «¿a qué se dedica tu negocio?» escrito a mano: es la fricción
>    máxima en el punto más frágil, sobre todo en móvil.
> 2. **Un hallazgo se entrega antes de pedir ningún dato identificable.** Con
>    solo sector y canal ya se puede decir algo cierto. Pedir antes de haber
>    dado se siente a recolección, no a diagnóstico.
> 3. **Promesas honestas.** «24h · Diagnóstico inicial» se queda porque es
>    alcanzable. Fuera «sin llamada de venta»: el embudo sí incluye conversación
>    después, y prometer lo contrario rompe la confianza en el primer contacto.
> 4. **El stream solo muestra lo que de verdad corre.** Si el backend no lo
>    analiza, la línea no aparece. No puede haber un sistema que exige fuente
>    para cada dato y una interfaz que finge trabajo.
> 5. **Cuatro pasos.** «Cinco, no seis» era un techo, no un piso. Cada paso de
>    más es caída.
>
> **EL MECANISMO 2 NO SE IMPLEMENTA.** Ver la nota dentro de su propia sección.

---

Diseña la experiencia del **Diagnóstico Estratégico Vértice**: el agente conversacional que vive en la landing de verticestudioweb.com y produce la Radiografía Empresarial.

## Qué es hoy y por qué hay que cambiarlo

Hoy es un formulario en una tarjeta: pide nombre y teléfono antes de dar nada, y luego hace preguntas. Funciona, pero no demuestra nada — parece un formulario de contacto con más pasos.

El problema de fondo: **Vértice vende diagnóstico.** Que el visitante llene un formulario y espere no prueba nada. Que vea el diagnóstico construirse delante suyo *es* la demostración del producto. La interfaz tiene que ser la primera evidencia de que esta gente sabe lo que hace.

## La idea central

Pantalla partida. A la izquierda el agente pregunta; **a la derecha la Radiografía se escribe sola** mientras el visitante responde.

No es una barra de progreso ni un resumen de respuestas. Es el entregable materializándose: portada con el nombre de su negocio en Playfair, y debajo los hallazgos apareciendo uno a uno conforme el agente los deduce. El visitante no está llenando un formulario — está viendo nacer un documento que es suyo.

---

## Los cinco mecanismos, en orden de importancia

### 1 · El expediente que se escribe solo

Panel derecho, fondo marfil, formato de documento (no de tarjeta de app).

- Al inicio está casi vacío: solo el membrete `RADIOGRAFÍA EMPRESARIAL` y un espacio en blanco esperando.
- Con la primera respuesta aparece el titular en Playfair con el nombre del negocio.
- Cada respuesta añade un bloque de hallazgo: título corto, una línea de evidencia, y su marcador (`● Hecho` / `◐ Inferencia` / `○ Hipótesis`).
- Los bloques entran con una transición sobria — aparición y ligero desplazamiento vertical, 300ms, nunca rebotes ni escalados llamativos.
- El documento hace scroll suave hacia el bloque nuevo, de modo que siempre se ve crecer.

### 2 · Escaneo en vivo (el momento «¿cómo sabe eso?»)

> **⛔ ANOTADO, NO IMPLEMENTADO — decidido el 12-08-2026.**
>
> Es viable: se probó `business_discovery` de Meta contra producción con el
> token que la Consola ya guarda, y devuelve seguidores, publicaciones,
> biografía, sitio y las últimas publicaciones con sus me gusta, comentarios y
> fechas. De ahí salen hallazgos ciertos sin inventar nada.
>
> **No entra ahora por volumen.** A 3,1 visitantes por semana, con quizá la
> mitad dando su Instagram y **4 de 8 cuentas reales resultando legibles** —solo
> funciona con cuentas de Empresa o Creador—, serían ~0,8 ejecuciones por
> semana. Por debajo del listón: si una pieza no corre al menos una vez por
> semana, se anota y se espera a que duela.
>
> Y hay un límite que cambiaría el diseño cuando entre: la API devuelve **el
> mismo error** para «no existe», «es cuenta personal» y «es privada». No se le
> puede decir al visitante por qué falló. El fallo tiene que ser el camino
> normal, no la excepción.
>
> Todo lo aprendido está en `scripts/prueba_instagram_discovery.js`, ejecutable
> y con los números en su cabecera. **No hay que redescubrirlo.**
>
> Sin este mecanismo el diseño funciona: son cuatro pasos y ninguno depende de
> él. Cuando el tráfico lo justifique, entra como quinto.

Cuando el visitante menciona su negocio o su Instagram, el sistema **mira de verdad** y devuelve un hallazgo específico antes de la siguiente pregunta.

Ejemplo de lo que aparece en el panel derecho: *«Vi tu Instagram: publicas cada 9 días en promedio y no hay enlace a WhatsApp en la bio.»* Específico, verificable, incómodo en el buen sentido.

Diséñalo como un bloque distinto de los demás — con su marcador de `● Hecho` y una micro-etiqueta que diga de dónde salió.

### 3 · Stream of thought — la máquina trabajando

Entre pregunta y pregunta, una franja discreta muestra lo que el sistema está haciendo, como estados que se van marcando:

```
LEYENDO TU SITIO WEB              ✓
ANALIZANDO TU INSTAGRAM           ✓
COMPARANDO CON TU COMPETENCIA     ejecutando
```

Micro-etiquetas en mayúsculas con tracking amplio, en `--gold-800`. Cada línea pasa de *ejecutando* a ✓ marcado. No es decorativo: es lo que da la sensación de motor, no de formulario.

**Regla dura:** esto ocurre mientras el visitante lee o escribe la siguiente respuesta. **Jamás bloquea ni añade espera.** Si el espectáculo alarga un flujo de 2 minutos, el diseño falló.

> **Nota del 12-08-2026 (corrección 4).** Las tres líneas del ejemplo son de
> diseño, no de implementación: hoy el backend **no** lee el sitio web, **no**
> analiza el Instagram y **no** compara con la competencia. Solo aparecen las
> líneas que correspondan a trabajo que de verdad ocurre. Un stream que finge
> trabajo en un producto que exige fuente para cada dato se cae en la primera
> pregunta del cliente.

### 4 · El titular que se compone

El patrón firma de la marca es la palabra clave en itálica dorada dentro del titular Playfair.

Aprovéchalo: el titular de cada hallazgo se escribe carácter a carácter, y **la palabra clave cambia a itálica dorada al terminar**, como si el sistema decidiera en ese instante qué es lo importante. Dos segundos, un solo efecto, imposible de confundir con otra marca.

### 5 · El corte de la revelación

Al terminar el diagnóstico:

- **Un hallazgo completo, gratis, ahí mismo** — con su cifra de impacto y su marcador. No un teaser: la prueba de que el documento existe y ya está escrito.
- Los otros dos, presentes pero difuminados, con la etiqueta de que están en la Radiografía completa.
- **Ahí y solo ahí** se pide el teléfono, para enviar el documento. El dato deja de ser peaje de entrada y pasa a ser el sobre donde llega algo que ya quiere.

---

## Flujo completo

| Momento | Izquierda (agente) | Derecha (documento) |
|---|---|---|
| Entrada | Una sola pregunta, grande, sin formulario visible | Membrete y espacio en blanco |
| Pregunta 1 | ¿A qué se dedica tu negocio? | Aparece el titular con su nombre |
| Pregunta 2–5 | Opciones tocables, no campos de texto | Un hallazgo por respuesta + escaneo en vivo |
| Cierre | El teléfono, con motivo claro | Hallazgo completo + dos difuminados |

**Progreso siempre visible:** `3 de 6` o barra fina. La gente abandona cuando no sabe cuánto falta.

**Preguntas conversacionales, no de formulario.** *«¿Por dónde te escriben tus clientes?»* con opciones tocables (WhatsApp · Instagram · Llamada · Web) convierte mejor que un campo abierto, sobre todo en móvil.

> **Corrección del 12-08-2026.** La tabla de arriba es la del encargo original y
> queda superada por las correcciones 1, 2 y 5: la pregunta 1 **no** es de texto
> libre, el hallazgo llega **antes** de pedir nada identificable, y son **cuatro
> pasos**, así que el progreso se muestra sobre cuatro y no sobre seis.

---

## Diseño — sistema Vértice, obligatorio

Usa el design system activo. Reglas que no se negocian:

1. **Modo oscuro a la izquierda (carbon), modo claro a la derecha (ivory).** El contraste entre la conversación y el documento es parte del concepto: uno es la máquina, el otro es el entregable.
2. **Dorado quirúrgico:** máximo 10% de la superficie. Nunca fondo de sección, nunca color de párrafo. *Rolex, no casino.*
3. **Sobre ivory, el dorado de texto pequeño es `--gold-800` (#856520).** El `--gold` normal no cumple AA sobre fondo claro.
4. **Bordes rectos, `border-radius: 0`.** Sin excepciones.
5. **Cero emojis.**
6. **Playfair Display** en titulares y cifras. **DM Sans** en cuerpo y etiquetas.
7. **Movimiento sobrio.** Aparición y desplazamiento corto, 200–400ms. Nada de rebotes, partículas, brillos ni escalados. La sofisticación aquí viene de la precisión, no de la cantidad de efecto.
8. **Espaciado generoso.** El aire es el lujo de esta marca.

---

## Móvil

Es donde va a llegar la mayoría del tráfico, así que no es una adaptación: es un diseño propio.

La pantalla partida no cabe. Propón la solución — el documento como panel que asoma desde abajo y se puede desplegar, o el hallazgo apareciendo brevemente sobre la pregunta antes de plegarse. Diséñala explícitamente, no la dejes implícita.

---

## Lo que NO quiero

- Que parezca un chatbot genérico con burbujas.
- Efectos que alarguen el flujo. Todo lo visual ocurre mientras el visitante piensa.
- Ocultar lo importante para que se vea limpio. Un reveal que nadie encuentra no es divulgación progresiva: es una función escondida.
- Datos inventados que parezcan reales. Usa contenido de ejemplo claramente identificable — un negocio ficticio de Medellín, cifras marcadas como ejemplo.
- Azules, violetas o cualquier color fuera de la paleta. Sobrescribe los colores de fábrica de cualquier librería.

---

## Entregable

1. **Escritorio** — el flujo completo: entrada, dos estados intermedios (con el documento a medio escribir), y el cierre con la revelación.
2. **Móvil** — los mismos cuatro momentos con la solución propia que propongas.
3. Marca los estados de animación en el propio diseño para que se entienda qué se mueve y cuándo.

Muéstrame **dos direcciones** para el panel del documento: una más literal (parece una hoja A4 escribiéndose) y otra más abstracta (bloques de información que se ensamblan). Quiero comparar antes de decidir.

No preguntes antes de empezar. Si algo es ambiguo, toma la decisión más sobria y anótala al final.
