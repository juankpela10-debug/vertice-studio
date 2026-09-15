# Parte de entrega — 19 de agosto de 2026

**Quince archivos corregidos, escritos en tus repos.** Nada desplegado. Nada comiteado.
El commit y el despliegue son tuyos.

---

## Lo primero, y no es código

**Rota la llave del service account de Google.** Consola de Google → IAM → Service Accounts
→ Keys: crea una nueva, actualiza `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` en Vercel, borra la
vieja.

El parche corta la fuga; **no revoca lo que ya se expuso**. Esa llave circuló por los logs
de Vercel y por un endpoint que la devolvía junto a un access token válido.

**Y borra este archivo a mano**, porque no puedo eliminar archivos en tu máquina:

```
C:\Users\JuanPelaez\wt-lilika-tallas\src\app\api\admin\debug-sheets\
```

Se buscó `debug.?sheets` en todo `src/`, `scripts/`, `docs/`, README, PLAN, `next.config` y
`test-sheets-auth.mjs`: **cero referencias**. Nadie lo consume. Borra la carpeta entera.

---

## 1 · SENTIR — el endpoint público de test

**Lo que cambió el diagnóstico:** ese endpoint **tiene que seguir siendo público**. Es donde
un paciente empieza el test desde la web, no hay login de paciente, y devuelve un
`access_token` para continuar. Ponerle autenticación le rompe el producto al cliente. Eso
habría sido peor que la fuga.

| Archivo | Qué se hizo |
|---|---|
| `src/lib/rate-limit.ts` | **Nuevo.** Portado tal cual del de Lilika. Mismo Map en memoria, mismo barrido de 5 minutos, misma firma |
| `src/app/api/test-sessions/route.ts` | Comprobación de `Origin` · 5 sesiones por IP cada 15 min · logs sin datos del paciente · cabecera que explica por qué es público |

**Cuatro cambios, uno por uno:**

1. **`403` si el `Origin` falta o no coincide** con el host del sitio. No frena a un script
   —cualquiera pone esa cabecera a mano— pero corta el uso desde otro dominio.
2. **`429` a las 5 sesiones por IP en 15 minutos.** Una persona crea una sesión, no veinte.
   El mensaje no dice cuántos intentos quedan.
3. **El `console.error` ya no imprime el objeto de Supabase**, solo el `code`. El `message`
   y el `details` de PostgREST arrastran valores de la fila del tipo
   `Key (patient_email)=(...)` directo a los logs de Vercel.
4. **Se quitó el `details` de Zod del `400`.** El asistente del test no lo lee: solo muestra
   un texto fijo.

**Una decisión que tienes que confirmar:** `NEXT_PUBLIC_SITE_URL` **no existe** en ese repo.
Sí existe `NEXT_PUBLIC_APP_URL` en `.env.example` y `.env.local`, pero **no se usa en ningún
archivo de `src/`**. El host permitido se deriva de `x-forwarded-host`/`host` de la propia
petición, más el de `NEXT_PUBLIC_APP_URL` si está definida — así funcionan localhost y las
vistas previas de Vercel sin configurar nada. No se pudo comprobar si esa variable está
puesta en Vercel.

**Lo que NO se hizo, y es la deuda declarada:** quitar `service_role` de esa ruta. El
estorbo real: con la anon key, `.insert().select()` exige una política de `SELECT` y eso le
abriría la tabla a `anon`. La salida limpia es un RPC `security definer`. El SQL exacto está
al final de este documento. **No se escribió como migración ni se corrió: decides tú, y hay
que probarlo contra la base antes de nada.**

---

## 2 · LILIKA — la fuga de la llave y el login

| Archivo | Qué se hizo |
|---|---|
| `src/lib/googleSheets.ts` | El mensaje de excepción ya no lleva 80 caracteres de la clave |
| `src/app/api/admin/auth/login/route.ts` | Límite de tasa + comparación en tiempo constante |
| `src/app/api/admin/debug-sheets/` | **Bórralo tú.** Ver arriba |

**El mensaje de error nuevo sigue sirviendo para lo que se escribió** —depurar un PEM mal
pegado— pero con booleanos en vez de fragmento: largo, `empieza_con_BEGIN`,
`tiene_marca_END`, `tiene_backslash_n_literal`, `tiene_salto_de_linea_real`,
`tiene_retorno_de_carro`, `envuelto_en_comillas`. **Cero bytes de la clave.**

**El login** usa `src/lib/rate-limit.ts`, que ya existía en el repo y ya se usa en
`api/orders` y en el checkout — mismo patrón, no se inventó otro. Ocho intentos por IP cada
diez minutos, y `429` con mensaje humano. La comparación `!==` pasó a `timingSafeEqual`
sobre el SHA-256 de cada lado: 32 bytes fijos, así no lanza y tampoco filtra el largo. Email
y contraseña se evalúan siempre las dos, sin cortocircuito.

**El JWT, la cookie y el mecanismo de autenticación quedaron intactos.** No se tocó nada de
pedidos, inventario, pagos ni Wompi.

---

## 3 · LA CONSOLA — que deje de mentir con un cero

| Archivo | Qué se hizo |
|---|---|
| `modules/diagnosticos/queries.ts` | `countDiagnosticosNuevos` **lanza** `ApplicationError`, como sus tres hermanas del mismo archivo |
| `modules/observatorio/queries.ts` | Las dos funciones devuelven `Lectura<T>` |
| `modules/dashboard/queries.ts` | `FounderToday` pasa a cuatro `Lectura<T[]>`, con un helper que **sí mira `.error`** |
| `components/marca/editorial.tsx` | Sube `FalloDeLectura` — tercer consumidor, mismo criterio con el que el repo promovió `Antetitulo`, `Titular`, `Estado` y `Cifra` |
| `app/(console)/dashboard/_components/editorial.tsx` | Lo re-exporta, para no tocar los imports de los cuatro bloques del panel |
| `dashboard/page.tsx` · `observatorio/page.tsx` · `companies/[companyId]/page.tsx` | Los tres consumidores, ajustados |

**Qué ves ahora cuando falla.** Antes, con RLS caído, *Hoy* decía *"Sin diagnósticos
pendientes. La landing sigue trabajando"*, el Observatorio escondía la fila de sectores y la
ficha de cliente escondía los insights. **Tres vacíos creíbles.**

Ahora sale el mismo bloque de raya roja que ya usa el panel: *"No se pudo leer este dato ·
[motivo de PostgREST] · La cifra no se muestra como cero porque no sabemos que lo sea."*
Los vacíos legítimos conservan su frase de siempre.

**Un hallazgo del camino:** `countDiagnosticosNuevos` **no tiene un solo llamador** en todo
el repo. Está exportada y muerta desde hace tiempo; solo la nombran `docs/17` y el comentario
de `panel/dominio.ts`. Se arregló igual —cuesta cinco minutos— pero ese es el candidato
número uno a borrarse.

---

## 4 · LOS WHATSAPP Y LA VIGILANCIA

| Archivo | Qué se hizo |
|---|---|
| `app/(console)/diagnosticos/[id]/page.tsx` | Fuera el `replace(/[^0-9]/g,"")`. Pasa por `telefonoInternacional()` |
| `.../_components/expediente-panel.tsx` | Muere la tercera copia de la normalización |
| `VERTICE.STUDIO/api/vigilancia.js` | La cuarta comprobación que su comentario prometía **ahora existe** |

**El caso `null` era la parte que importaba.** `telefonoInternacional()` devuelve `null`
cuando el contacto no es un móvil colombiano, y esas dos pantallas siempre pintaban un
botón. Ahora, en el diagnóstico se ve el número como texto plano, sin enlace, con la línea
*"no es un móvil colombiano reconocible… prefiero no abrir una conversación con el número
equivocado"*. En el expediente desaparece el botón y queda "Copiar mensaje" con la misma
explicación. **Es el tratamiento que ya usaba `observaciones/[id]/page.tsx`, copiado, no
inventado.**

**La vigilancia.** Lo único que impedía escribir la cuarta comprobación era que `consultar()`
tenía la tabla fija en la URL. Ahora la recibe como parámetro.

Sobre `sesiones_diagnostico`, con los nombres reales de columna de la migración
`20260812000016`: ventana de los últimos `VIGILANCIA_DIAS` días; se consideran **maduras**
las sesiones con `updated_at` de más de una hora —quien se movió hace diez minutos sigue
adentro, no abandonó—. Cuenta total, `paso_alcanzado >= 3`, `paso_alcanzado = 4` (dio el
teléfono) y `diagnostico_id not null` (quedó pegada al lead).

Tres alarmas nuevas: hay sesiones y **ninguna** llegó al paso 4 · llegaron al paso 4 y
**ninguna** se convirtió, o sea que el `diagnostico_id` del PATCH de `api/sesion.js` dejó de
escribirse · y cuando ya hay silencio de leads, **dice si entró gente o no**. Esa última es
exactamente la distinción que el comentario prometía: *"no entra nadie"* frente a *"entran y
se caen antes de dar el teléfono"*.

Si la tabla no responde, **no devuelve cero**: alarma con el HTTP y 500, sin tumbar el resto
del informe.

---

## Cómo lo comiteas

**Nunca `git add .`.** Rutas explícitas, siempre.

```bash
# SENTIR
cd "C:/Users/JuanPelaez/SENTIR PSICOLOGIA"
npm run build
git add src/lib/rate-limit.ts src/app/api/test-sessions/route.ts
git commit -m "test-sessions sigue publico, ahora con origen, limite por IP y logs sin PII"

# LILIKA — borra primero la carpeta debug-sheets a mano
cd C:/Users/JuanPelaez/wt-lilika-tallas
npx tsc --noEmit && npm run build
git add src/lib/googleSheets.ts src/app/api/admin/auth/login/route.ts
git rm -r src/app/api/admin/debug-sheets
git commit -m "sin fragmento de llave en errores, login con freno y comparacion segura"

# CONSOLA
cd C:/Users/JuanPelaez/vertice-console
npm run verify
git add modules/diagnosticos/queries.ts modules/observatorio/queries.ts modules/dashboard/queries.ts \
        components/marca/editorial.tsx "app/(console)/dashboard/_components/editorial.tsx" \
        "app/(console)/dashboard/page.tsx" "app/(console)/observatorio/page.tsx" \
        "app/(console)/companies/[companyId]/page.tsx" \
        "app/(console)/diagnosticos/[id]/page.tsx" \
        "app/(console)/diagnosticos/[id]/_components/expediente-panel.tsx"
git commit -m "un cero que no se pudo leer deja de parecer un cero real"

# LANDING
cd C:/Users/JuanPelaez/VERTICE.STUDIO
node --check api/vigilancia.js
git add api/vigilancia.js
git commit -m "vigilancia mira sesiones_diagnostico: distingue no entra nadie de se caen antes del telefono"
```

---

## Qué verificar antes de desplegar

**Sentir**

1. `npm run build`.
2. `npm run dev` y hacer el test completo en `localhost:3000` — crear sesión y llegar al resultado.
3. `curl -X POST localhost:3000/api/test-sessions` sin `Origin` → **403**. Con `Origin` de otro dominio → **403**.
4. Seis POST seguidos con `Origin` bueno → el sexto da **429**.
5. Repetir el test completo en una vista previa de Vercel **antes** de producción.

**Lilika**

1. `/admin/login` con las credenciales buenas: entra y redirige igual que antes.
2. Contraseña mala: **401**.
3. Nueve POST seguidos con contraseña mala: los ocho primeros 401, el noveno **429**.
4. Pon `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="pegado-mal"` y dispara una escritura a Sheets:
   el error trae los booleanos y **ningún trozo de la llave**. Devuelve la variable buena y
   confirma que un pedido escribe en la hoja.
5. `GET /api/admin/debug-sheets` tras borrar → **404**.
6. `npx tsc --noEmit` y `npm run build`.

**Consola**

1. `npm run verify` — typecheck, los 21 tests y build.
2. En caliente: quítale al rol autenticado el `SELECT` sobre `insights` en Supabase, entra a
   `/observatorio` y a una ficha de cliente. **Tiene que salir la raya roja, no una pantalla
   en blanco.** Repite con `activities` y mira *Hoy*.
3. Abre un diagnóstico cuyo contacto sea un fijo o un número raro: **no debe haber botón de
   WhatsApp**, y sí la explicación.

**Landing**

1. `node --check api/vigilancia.js`.
2. `curl -H "Authorization: Bearer $CRON_SECRET" .../api/vigilancia` → 200 verde con los
   cuatro campos nuevos.

**Ninguno de los cuatro se compiló acá.** No hay `node_modules` en este entorno. Se verificó
sintaxis con `node --check` y `tsc --strict` donde se pudo, y los tres simulacros de
vigilancia —verde, alarma y tabla caída— corrieron bien. **El typecheck y el build reales
son tuyos, y son la condición para desplegar.**

---

## Riesgos, dichos por su nombre

| Riesgo | Cómo se nota | Qué hacer |
|---|---|---|
| **429 falso en Sentir** si varios pacientes comparten IP — wifi de consultorio, CGNAT móvil | El mensaje de "varias solicitudes" en el paso de datos | Subir la constante `RATE_LIMIT` |
| **La comprobación de `Origin` rompe una llamada servidor a servidor**, si existe alguna | 403 en un flujo que antes andaba | Añadir ese origen a la lista |
| **429 en el login de Lilika** si varios administradores salen por la misma IP | 429 inesperado al entrar | Subir la constante |
| **El cron de vigilancia se pone rojo todos los días** si la migración `20260812000016` no está aplicada en producción | 500 diario con el HTTP de la tabla | Aplicar la migración. **Es correcto que avise** |
| **El typecheck de la Consola falla** por un consumidor que quedó fuera del barrido | Revienta en `verify`, no en producción | Se busca y se ajusta |

---

## Lo que quedó anotado y no se hizo

1. **`modules/voz/semana.server.ts:312`** — `piezasSinTurno` hace `?? []` sobre sus dos
   consultas **y no filtra por `tenant_id`**. Por eso la cuarta tarjeta de *Hoy* es la única
   que todavía no puede declarar un fallo. Tiene otro consumidor en marketing y no entraba en
   el encargo.
2. **`api/vigilancia.js`, alarma 2** — mide `completados === 0` sobre **todo el histórico**.
   Con un solo lead completado alguna vez, ya no puede sonar nunca. Es la misma trampa que
   denuncia su propio comentario. Se propone acotarla a ventana, como se hizo con la cuarta.
3. **El comentario de `panel/dominio.ts:14-25`** ahora miente al revés: dice que
   `countDiagnosticosNuevos` *"está en producción y no se toca"*. Se propone sustituirlo por
   *"se arregló el 19-08-2026 y ahora lanza; el panel mantiene el tipo porque aquí un bloque
   no puede tumbar la pantalla"*.
4. **Ningún test cubre lo que se tocó.** Los 19 archivos de test de la Consola son de dominio
   puro y no hay arnés para simular Supabase. Montarlo es un encargo aparte.
5. **`service_role` sigue en el endpoint de Sentir.** El SQL de la salida limpia va abajo.

---

## El SQL de la deuda de Sentir — para que decidas, no para correr hoy

```sql
create policy "anon_create_session" on test_sessions for insert to anon
  with check (status = 'in_progress' and raw_answers = '{}'::jsonb
              and factor_scores is null and consent_accepted_at is not null);

create function public.create_test_session(
  p_name text, p_email text, p_phone text, p_age int, p_gender text,
  p_occupation text, p_reason text, p_consent_version text)
returns table (id uuid, access_token uuid)
language sql security definer set search_path = public as $$
  insert into test_sessions (patient_name, patient_email, patient_phone, patient_age,
    patient_gender, patient_occupation, consulting_reason, consent_accepted_at, consent_version)
  values (p_name, p_email, p_phone, p_age, p_gender, p_occupation, p_reason, now(), p_consent_version)
  returning test_sessions.id, test_sessions.access_token;
$$;

revoke all on function public.create_test_session(text,text,text,int,text,text,text,text) from public;
grant execute on function public.create_test_session(text,text,text,int,text,text,text,text) to anon;
```

**No se escribió como migración ni se corrió.** Hay que probarlo contra la base antes de nada.

---

## Y una cosa que no es técnica, pero es de LINDE y tuya

El endpoint de Sentir recoge `consulting_reason` —el motivo de consulta psicológica— en el
primer paso, antes de que el paciente haya hecho nada. **Bajo la Ley 1581 eso es dato
sensible**, y el principio de minimización pregunta si hace falta recogerlo ahí o si puede
esperar. Ese es un cambio de producto del cliente, no un parche: no se tocó a propósito.

Vale la pena mirar también si la política de privacidad de Sentir cubre lo que el sistema
hace hoy. Hay una carpeta `src/app/privacidad/` en ese repo; nadie ha verificado su
contenido contra el flujo real.
