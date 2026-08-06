# Directiva: La puerta de entrada del diagnóstico

> Decidido el 05-08-2026 por Juan. Invierte el orden del embudo: el lead se
> registra **antes** de conversar, no después.

## Por qué se cambia

Hasta hoy la landing daba primero y pedía después: el agente conversaba, y solo
cuando entendía el negocio ofrecía la Radiografía a cambio del contacto. La
intención era buena y la ejecución tenía un fallo que costó dos días sin un solo
lead (ver el commit `2549295`).

El cambio no es una reacción a ese fallo — es una decisión de negocio: **un lead
contactable al minuto uno vale más que un diagnóstico perfecto que nunca se
envía.** Se acepta a cambio la contrapartida conocida: pedir el teléfono antes de
dar nada sube la fricción en la puerta y algunos visitantes no van a entrar.

## Lo que ve el visitante

El panel del agente abre con la puerta, no con el primer mensaje del consultor:

```
Antes de empezar, ¿con quién hablo? El diagnóstico
queda a tu nombre y te lo envío por WhatsApp.

[ Tu nombre ]  [ +57 300 123 4567 ]  [ Empezar diagnóstico → ]
```

Al cruzarla, la puerta se retira, el consultor saluda por su nombre y el chat
queda vivo. El saludo es suave: explica por qué pregunta antes de preguntar,
igual que el resto del método.

Validación mínima: nombre no vacío y teléfono con al menos 7 dígitos. No se
exige formato colombiano — un `+1` o un `+34` que llegue no se rechaza.

## La fila que se completa sola

`api/lead.js` deja de ser solo "insertar" y pasa a tener dos momentos:

| Momento | Qué hace | Devuelve |
|---|---|---|
| **Cruzar la puerta** | `INSERT` en `diagnosticos` con nombre, teléfono y `origen` | `id` + `firma` |
| **El agente entiende** | `PATCH` de esa misma fila con empresa, problema, impacto, hipótesis y transcripción | confirmación |

Una sola fila por visitante, siempre la más actualizada. Nunca dos.

El disparo del segundo momento es el mismo que ya gobierna la tarjeta: el
marcador `[CONTEXTO]` validado por el servidor. Y hereda su misma red de
seguridad — si el agente nunca lo emite, al turno 7 se completa con lo que haya.

## Por qué el id va firmado

El `id` de la fila viaja al navegador, y con él se completa la fila. Sin firma,
ese id es una capacidad al portador: basta conocerlo para escribir en ese
registro. Un UUID no se adivina, pero sí se filtra — en un log, en una captura de
pantalla, en el historial de una herramienta de red.

Por eso el servidor devuelve `firma = HMAC-SHA256(id, LEAD_FIRMA_SECRET)` y
exige las dos cosas para completar. El navegador no puede fabricar una firma
válida para un id que no es suyo, porque el secreto nunca sale del servidor.

**`LEAD_FIRMA_SECRET` debe existir en Vercel antes de desplegar.** Si falta, el
lead se sigue guardando —el contacto nunca se pierde— pero la fila no se puede
completar, y eso queda registrado como `[lead_firma_sin_config]` en los logs.

## Qué pasa con la tarjeta anclada

No desaparece: cambia de trabajo. Ya no captura el contacto —eso ocurrió en la
puerta— sino que confirma lo que el agente entendió y entrega la Radiografía
Empresarial. Toda la mecánica de anclaje fuera del hilo con scroll se reaprovecha
tal cual.

## Los modos de fallo que se aceptan

- **Cruza la puerta y se va en el turno 1.** Queda un lead contactable sin
  contexto. Es el resultado correcto: es exactamente lo que antes se perdía.
- **El `PATCH` falla.** No tumba la conversación ni borra lo ya guardado. Falla
  callado hacia el visitante y ruidoso en los logs (`[lead_completar_error]`).
- **Sheets recibe una sola escritura**, la de la puerta. Es el respaldo del
  contacto, no del diagnóstico; escribir dos veces solo llenaría la hoja de
  duplicados.

## Cómo se verifica

Contra producción y en móvil, no en local:

1. Cruzar la puerta → la fila nace en `diagnosticos` con nombre y teléfono.
2. Conversar hasta que el agente entienda (turno 4–5).
3. **Esa misma fila** —no una nueva— aparece con empresa, problema, impacto e
   hipótesis. El conteo total de la tabla sube exactamente en uno.
