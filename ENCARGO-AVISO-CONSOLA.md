# ENCARGO — avisar a la Consola cuando entra una radiografía

**Repo:** `VERTICE.STUDIO` (este). **Archivo único a tocar:** `api/lead.js`.
**Escrito el 11 de agosto de 2026** desde la sesión de `vertice-console`, donde ya está
construido el otro extremo.

---

## Qué hay que hacer

Una sola cosa: después de insertar la fila en `diagnosticos`, **avisar a la Consola**.

Tres líneas de lógica: firmar, hacer un POST sin esperar la respuesta, y capturar el error
para registrarlo. **Nada más.** Ni reintentos, ni cola, ni cambiar la respuesta que se le da
al navegador, ni tocar el Apps Script, ni refactorizar nada de alrededor.

## Por qué existe

Hasta hoy la radiografía caía en `diagnosticos` y ahí se quedaba: nadie se enteraba, y el
expediente no se generaba hasta que alguien abría la pantalla y pulsaba un botón. Las ocho
radiografías que había llevaban entre 4 y 26 días esperando, contra la promesa pública de
entregar en menos de 24 horas.

El endpoint de la Consola ya está hecho y desplegado. Recibe el aviso, deja al cliente
existiendo en el CRM, prepara el expediente con Opus y manda un Telegram. **Lo único que
falta es que alguien lo llame.**

## El contrato exacto

```
POST  {CONSOLA_ENTRANTE_URL}
Content-Type: application/json

{
  "id":    "<uuid de la fila recién insertada en diagnosticos>",
  "ts":    <Date.now(), número, milisegundos>,
  "firma": "<hex>"
}
```

La firma:

```js
crypto.createHmac('sha256', process.env.CONSOLA_ENTRANTE_SECRET)
      .update(`${id}.${ts}`)
      .digest('hex')
```

Es **el mismo algoritmo que `firmarId` ya usa en este archivo**, con dos diferencias que
importan y que no son negociables:

1. Se firma **`${id}.${ts}`**, no solo el id. El sello va dentro del HMAC, así que reenviar
   una firma vieja con un `ts` nuevo no cuela.
2. Usa **`CONSOLA_ENTRANTE_SECRET`**, no `LEAD_FIRMA_SECRET`. Son secretos distintos a
   propósito: el de la landing firma ids que llegan al navegador; este solo vive entre los
   dos servidores. Que se filtre uno no compromete al otro.

La Consola rechaza cualquier firma de más de **5 minutos**. Tolera un minuto de reloj
adelantado.

Respuestas: `202` si lo aceptó, `403` si la firma no vale, `500` si a la Consola le falta el
secreto. **Da igual cuál llegue: no se hace nada con ella.**

## Las tres reglas de cómo llamarlo

**No esperar la respuesta.** La Consola responde rápido, pero detrás sigue trabajando cerca
de un minuto llamando a Opus. Si el `await` de esta llamada entra en el camino de la
respuesta al visitante, el formulario se queda colgado. Dispara y sigue.

**Que no pueda cambiar lo que ve el visitante.** Todo el bloque va envuelto en `catch`, y el
`catch` solo hace `console.error`. Si la Consola está caída, el lead se guarda igual, el
Apps Script recibe igual y el navegador ve exactamente el mismo éxito de siempre. **Esta es
la regla que más importa: este archivo es el tubo por el que entra el dinero.**

**Solo cuando hay id.** Si el insert falló y no hay fila, no hay nada que avisar. La llamada
va después de confirmar que el insert devolvió un id — es el mismo punto donde ya se calcula
la firma actual para el navegador.

## Variables de entorno nuevas

| Variable | Valor |
|---|---|
| `CONSOLA_ENTRANTE_URL` | `https://consola.verticestudioweb.com/api/diagnosticos/entrante` |
| `CONSOLA_ENTRANTE_SECRET` | El mismo valor que ya está en el entorno de la Consola |

Van en Vercel y en `.env.local`. **Si falta cualquiera de las dos, no llamar** y registrarlo:
`console.error('[aviso_consola_sin_config]')`. Nunca intentarlo "por si acaso" contra una URL
vacía.

## Cómo se comprueba que funciona

1. Enviar una radiografía de prueba desde el sitio.
2. Debe llegar un Telegram en menos de un minuto con el nombre, el negocio y el enlace.
3. Abrir el enlace: el expediente ya tiene que estar preparado, y en estado **sin aprobar**.
4. Volver a lanzar la misma llamada con la misma firma dentro de los 5 minutos: **no debe
   generar un segundo expediente**. El endpoint es idempotente y no gasta modelo dos veces.

## Lo que este encargo NO incluye

- No se toca el Apps Script ni la hoja de cálculo.
- No se toca `api/radiografia.js` ni `api/chat.js`.
- No se cambia nada de lo que se le responde al navegador.
- No se añade ninguna dependencia. `crypto` y `fetch` ya están.
- **No se envía nada al cliente.** Preparar no es publicar: la Consola deja el expediente
  listo y sin aprobar, y no sale de ahí hasta que un humano lo apruebe.
