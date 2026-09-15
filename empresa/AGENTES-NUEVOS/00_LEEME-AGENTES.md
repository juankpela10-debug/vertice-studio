# Siete agentes nuevos para Vértice Studio

**19 de agosto de 2026** · Construidos sobre la auditoría de los siete repos del mismo día.
Instálalos y quedan disponibles desde el celular.

---

## Lo urgente, antes de cualquier otra cosa

Dos exposiciones activas encontradas en la auditoría. Se arreglan entre las dos en menos
de una hora.

**1 · Datos de salud en un endpoint público.**
`SENTIR PSICOLOGIA/src/app/api/test-sessions/route.ts:33` — un `POST` sin autenticación y
sin límite de tasa que escribe con `service_role`, saltándose RLS: nombre, email, teléfono,
edad, género, ocupación y **motivo de consulta**. Bajo la Ley 1581 el motivo de consulta
psicológica es dato sensible, y son pacientes de un cliente tuyo.

**2 · Llave privada y token OAuth en una respuesta HTTP.**
`wt-lilika-tallas/src/app/api/admin/debug-sheets/route.ts:12-13,60` — devuelve los primeros
y últimos 40 caracteres de la clave privada del service account y el `oauth_response` con
un token de Google vivo. Y `src/lib/googleSheets.ts:28-29` incrusta 80 caracteres de esa
clave en un mensaje de excepción que termina en los logs de Vercel.
**Rota la llave del service account después de borrarlo: ya circuló por logs.**

Los dos son el primer encargo de CERROJO y de FRAGUA.

---

## Los siete agentes

### El Comité de Demolición — tres lentes para matar una idea

No duplican a `strategic-due-diligence` ni a `nlabs-market-validation`, que matan **ideas
de negocio nuevas**. Estos matan **decisiones de adentro**: una funcionalidad, un proyecto,
un refactor, una semana de calendario. Ciclo corto, escala pequeña.

| Agente | Su única pregunta |
|---|---|
| **ARIETE** | *¿Quién pidió esto, y qué prueba hay de que lo pidió?* |
| **LASTRE** | *¿Quién mantiene esto dentro de seis meses, y qué semana te está costando ahora?* |
| **CRISOL** | *¿Esto se sostiene con una persona, y ya existe hecho por alguien mejor?* |

**Cómo se usan.** Puedes llamar a uno solo —es lo barato y lo normal— o convocar al comité
completo. Cuando se convoca completo, **cada lente emite su veredicto sin leer el de los
otros**: si no, el segundo y el tercero se anclan al primero y acabas con un agente de tres
nombres en vez de tres lentes.

**La regla de supervivencia:** una idea pasa si al menos dos de los tres la dejan pasar.
**Pero un solo MUERE de ARIETE la mata igual**, porque construir sin demanda es el error
que ya está medido en esta empresa: `AdminIA` son 370 KB y 40 rutas API sin tocar desde el
30 de marzo, porque nadie lo pidió en cinco meses.

Los tres devuelven el mismo formato de veredicto para que se puedan comparar de un vistazo.

### El Departamento de Sistemas — dos cargos para lo que ya está corriendo

Este hueco era mío: en el organigrama no había ningún cargo que respondiera por las **seis
superficies en producción**, tres de ellas de clientes que pagan.

| Agente | Qué decide |
|---|---|
| **GUARDIA** | Si un sistema en producción está sano. Responde por que nada falle callado |
| **CERROJO** | Si un sistema está exponiendo algo que no debe: una credencial, un endpoint o un dato personal |

**GUARDIA** cubre la landing, la Consola, Lilika, Diamond, Sentir y el servicio de render en
Railway. Su lema es la regla de la casa: *lo que falla callado, falla para siempre*. Trae
los quince fallos silenciosos vivos con ruta y línea, y su primer encargo es extender el
tipo `Lectura<T>` —que ya existe y funciona en `modules/panel/dominio.ts`— a los tres
módulos que quedaron fuera. Hora y media.

**CERROJO** encuentra la exposición en el código; **LINDE**, el director legal, decide la
zona de riesgo. No se pisan. Y CERROJO tiene una regla que se aplica a sí mismo: **nunca
transcribe un secreto que encuentre.** Ruta y línea, jamás el valor.

### Desarrollo y arquitectura — operables desde el teléfono

| Agente | Qué decide |
|---|---|
| **FRAGUA** | Cómo se implementa, en qué orden y cuándo está listo de verdad |
| **ESCUADRA** | Lo que es caro de revertir |

Los dos obedecen el **protocolo de encargo desde el celular**, y su regla madre es:

> **Nunca respondas una pregunta cuando puedes responder con trabajo hecho.**

Le escribes *"arregla el cero que miente en el dashboard"* y el agente no te devuelve una
conversación: acusa recibo en tres líneas declarando la lectura que tomó, explora, construye
y te reporta en lo que cabe en una pantalla de teléfono. Si la lectura estaba mal, la
corriges con un mensaje — que cuesta mucho menos que una conversación que se queda sin
responder hasta la noche.

**Solo pregunta antes de tocar nada en tres casos:** si puede tocar datos de un cliente en
producción, si hay dos lecturas igual de probables y una es irreversible, o si cumplir el
encargo cruza la frontera irreductible. Y en los tres pregunta con la decisión ya masticada.

**Ninguno de los dos despliega. Nunca.** Dejan el commit y avisan; `vercel --prod` lo lanzas
tú. Y FRAGUA no refactoriza de más: lo que se le ocurrió por el camino va como propuesta en
el reporte, no en el commit.

---

## Cómo instalarlos

Cada `.skill` es un archivo instalable. Van con sus referencias adentro —la auditoría de
producción, el estado del negocio, las veinte leyes, la marca y el protocolo móvil— así que
funcionan sin depender de esta conversación.

**No los instales los siete el mismo día.** Siete conversaciones nuevas a la vez es
exactamente el fallo que el estado LATENTE del organigrama existe para evitar.

| Orden | Instalas | Por qué |
|---|---|---|
| **1** | `cerrojo` | Hay dos exposiciones activas ahora mismo. Es lo único que no puede esperar |
| **2** | `fragua` | Es quien las arregla. Su primer encargo son las tres tareas de mayor retorno de la auditoría: 0,7 h, 1,5 h y 2 h |
| **3** | `guardia` | Para que el próximo fallo no tarde dieciséis días en notarse |
| **4** | `ariete` | El lente que más falta te hace. Llámalo antes de la próxima cosa que se te ocurra construir |
| **5** | `escuadra`, `lastre`, `crisol` | Cuando ya tengas ritmo con los cuatro primeros |

---

## Los primeros encargos, ya escritos

Cada agente llega con su primera tarea concreta. Un cargo que se instala sin una primera
tarea no arranca nunca.

- **CERROJO** — cerrar las tres exposiciones, ordenadas por explotabilidad hoy y no por
  gravedad de manual: Sentir primero, por ser la única abierta a internet sin autenticación.
- **FRAGUA** — (1) borrar `debug-sheets` y limpiar el mensaje de error de `googleSheets.ts`,
  0,7 h · (2) extender `Lectura<T>` a los tres módulos que mienten con un cero, 1,5 h ·
  (3) cerrar el lazo de la captura de leads en `api/lead.js:184` e `index.html:2053-2058`,
  2 h.
- **GUARDIA** — llevar el patrón de `api/vigilancia.js` —el cron que devuelve 500 cuando el
  embudo calla— a las otras cinco superficies, y escribir el runbook por cliente que hoy no
  existe.
- **ESCUADRA** — decidir si el publicador a Meta se extrae. Existe **dos veces completo e
  independiente**, con cero código compartido. Ojo con la tensión que le dejé escrita: su
  propia regla de las tres veces dice que con dos casos todavía es una apuesta, y tiene que
  declarar qué lo hace saltársela o nombrar cuál sería el tercer caso.
- **ARIETE, LASTRE, CRISOL** — la próxima idea que traigas.

---

## Lo que la auditoría dejó pendiente

Corrí tres frentes y me quedó el informe consolidado sin escribir. Los hallazgos ya están
dentro de los agentes —cada uno trae los suyos con ruta y línea— pero el documento único,
con las trece rutas de la Consola clasificadas, la tabla de deuda ordenada por retorno y el
veredicto por perfil, lo tengo pendiente. Dímelo y lo cierro.

Y una cifra de esa auditoría que no cabe en ningún agente pero que resume la empresa:
**478 KB de software escrito para publicar, contra 196 KB para vender.** Dos coma cuatro a
uno. Con cero interesados externos verificados en cuarenta y cinco días, lo que falta no es
código — y ninguno de estos siete agentes lo va a producir.
