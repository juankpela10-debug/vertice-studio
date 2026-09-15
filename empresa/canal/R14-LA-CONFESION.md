# R14 · La confesión se cuenta como hallazgo

> **Nace de una corrección de Juan del 20 de agosto de 2026.** Tres de sus cinco
> correcciones a la semana 1 dicen lo mismo: *"no quiero seguir hablando sobre mis
> defectos"*, *"que no se entienda que mi sistema no sirve"*, *"no menciones mis dos
> números"*. Es criterio nuevo y se conserva *(ley 16)*.

---

## La regla, en una línea

> **El sujeto de la pieza es el hallazgo, no el que falló.**

---

## Por qué existe, y por qué no es cosmética

De las diez tesis firmadas el 19 de agosto, **solo tres son publicables** — la 6, la 9 y
la 10. Las otras siete están en `sospecha` y `permisoDeCriterio()` las bloquea en código
(`modules/voz/publicaciones.ts:110-129`).

**Las tres publicables son confesiones.** La 10 es *462 de 500 commits*. La 9 son
*dieciséis días diciendo "guardado"*. La 6 es *0 de 4 levantaron la mano*. No es casualidad:
son las únicas con dato propio medido, y lo único que Vértice ha medido hasta hoy es su
propio trabajo.

Si la confesión sale del canal, el inventario de criterio se queda en **cero** y la única
fuente que aguanta es método. R14 es lo que permite conservar las tres sin que el canal se
lea como una lista de fallas de la firma que vende arreglarlas.

---

## Las cuatro reglas

**1. La evidencia sigue siendo propia y verificable.** No se le atribuye a un cliente, no
se inventa, no se disfraza de ajena. R11 no se toca.

**2. El sujeto es el fenómeno, no la persona.** Se pasa de *«yo fallé»* a *«esto pasa, y
así se detecta»*.

**3. Prohibido el falso ajeno.** Nunca se dice ni se insinúa que le pasó a otro. Si llega la
pregunta directa —*¿esto te pasó a ti?*— la respuesta es **sí**, sin rodeos.
**Esta regla es la que separa cambiar el ángulo de mentir.** Sin ella, R14 es una licencia
para lavar el historial, y eso destruye lo único que esta firma vende.

**4. Si no se puede contar sin quedar como una falla del sistema de Vértice, no sale.** Se
guarda hasta que exista la ejecución que la convierta en método *(ley 07)*.

---

## El ejemplo canónico

**Antes** — pieza 2, versión del 19 de agosto:

> Mi formulario de contacto estuvo roto 16 días.
> Respondía "guardado con éxito" cada vez. No guardaba nada.
> No me avisó una alerta. Me enteré el día que fui a mirar por otra cosa.

**Después** — pieza 2, aprobada el 20 de agosto:

> Un formulario de contacto puede responder "guardado con éxito" durante dieciséis días
> sin guardar nada.
> No se cae. No sale un error. No llega ninguna alerta. Sigue diciendo que sí.
> **Lo sé porque eso es lo primero que reviso en cada sistema que toco, empezando por los míos.**

La línea en negrita es R14 entera. Sostiene la evidencia, cumple la regla 3, y deja que
lo que se lea sea la capacidad de encontrarlo — no la falla.

---

## La prueba de una sola pregunta

Antes de aprobar una pieza que nace de un fallo propio:

> **Si alguien me pregunta si esto me pasó a mí, ¿la pieza me deja decir que sí sin
> contradecirse?**

Si la respuesta es no, la pieza está mintiendo por omisión y no sale.

---

## Lo que R14 no cambia

- **La ley 05 y R11 siguen enteras.** Una sospecha no se publica por reformularla.
- **La ley 07 sigue entera.** El nivel de una tesis sube con ejecución, no con firma ni con
  redacción.
- **R12 sigue entera.** Una historia muestra, no afirma.
- **La ley 16 sigue entera.** Esta regla existe porque Juan corrigió, y esa corrección vale
  más que la versión que yo había escrito.

---

## Cuándo se revisa

**A las cuatro semanas, con R12.** Una sola pregunta, y con respuesta verificable:

> ¿Alguna pieza publicada bajo R14 dejó a un lector con la impresión de que el fallo le
> había pasado a otro?

Si pasó una, no se ajusta la redacción: **se apaga la regla** y la confesión vuelve a
contarse en primera persona o no se cuenta.
