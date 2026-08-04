# Directiva: Publicación automática en Instagram + Facebook — Vértice Studio

## Objetivo
Dejar la app de Meta y las cuentas de Vértice Studio configuradas para que la
**Consola** (`vertice-console`, módulo Contenido) pueda publicar de forma
automática en Instagram y en la Página de Facebook al pasar un contenido de
`aprobado → publicado`.

Este documento cubre **solo los pasos manuales que hace Juan en el panel de
Meta** (lo que bloquea todo). El código de la integración se planifica y escribe
aparte, una vez que este runbook entregue las credenciales.

---

## Decisiones ya tomadas (no re-litigar)

- **Cuentas objetivo (únicas viables):** Instagram `verticestudioweb` +
  Página de Facebook `facebook.com/verticestudioweb`.
- **Cuentas descartadas para siempre:** los perfiles *personales* de IG y FB.
  Meta **no permite** publicar por API en perfiles personales. Sin excepción.
- **Producto de Meta a usar: `Facebook Login for Business`** (no "Instagram API
  con Instagram Login"). Razón: es el único camino que con **un solo flujo**
  cubre **las dos** superficies — publicar en la Página de Facebook *y* en el
  Instagram Business vinculado a esa Página. El producto "Instagram con
  Instagram Login" solo hace Instagram, no Facebook.
- **App Review: NO se necesita para arrancar.** Como solo publicamos en cuentas
  propias, la app opera en **Modo Desarrollo** con las cuentas de Vértice como
  roles/testers, y eso ya permite publicar de verdad. El App Review (2–4
  semanas) solo se vuelve obligatorio el día que se quiera publicar en cuentas
  de *clientes*. → **Fase futura, no ahora.**

> ⚠️ Caveat honesto: Meta cambia su panel y sus políticas seguido. Los nombres
> exactos de botones pueden variar un poco respecto a lo escrito aquí; los
> **conceptos** (productos, permisos, tokens) son estables. Si un botón no se
> llama exactamente igual, busca el equivalente por su función.

---

## Permisos que vamos a usar

| Permiso | Para qué |
|---|---|
| `instagram_basic` | Leer datos básicos de la cuenta de IG |
| `instagram_content_publish` | Publicar fotos/reels en Instagram |
| `pages_show_list` | Listar las Páginas que administras |
| `pages_read_engagement` | Leer datos de la Página |
| `pages_manage_posts` | Publicar en la Página de Facebook |

En Modo Desarrollo, estos permisos funcionan para cualquier cuenta que tenga un
**rol en la app** (admin / desarrollador / tester), sin App Review.

---

## PASO 0 — Prerrequisitos (5 min)

> 🔑 **Regla de oro:** la app en Meta se creó con un perfil de Facebook que
> **sí es admin** de la Página `verticestudioweb` (confirmado). Usa **ese mismo
> perfil** en TODOS los pasos. Si Meta te mete con otro perfil personal, cierra
> sesión y entra con el correcto — de lo contrario la Página no aparecerá al
> generar el token.

- [ ] Ser **admin** de la Página de Facebook `verticestudioweb`. ✅ (confirmado)
- [ ] Tener acceso a la app ya creada en
      [developers.facebook.com/apps](https://developers.facebook.com/apps).
- [ ] Idealmente, tener un **Meta Business Portfolio** (Business Manager) que
      "contenga" tanto la Página como el Instagram. Si no lo tienes, se puede
      igual, pero con Business Manager es más limpio.

---

## PASO 1 — Instagram Business + vínculo a la Página (10 min) 🔴 BLOQUEA TODO

**1.a — Convertir IG a cuenta profesional (si no lo está):**
1. App de Instagram, cuenta `verticestudioweb`.
2. Perfil → menú **☰** → **Configuración y privacidad**.
3. **Tipo de cuenta y herramientas** → **Cambiar a cuenta profesional** →
   elegir **Empresa**.
4. Si ya dice "Cuenta profesional / Empresa", listo.

**1.b — Vincular IG a la Página de Facebook:**
Vía más confiable = **desde la Página**, no desde IG.
1. Entra a la **Página `verticestudioweb`** (no tu perfil personal).
2. **Configuración de la página** → **Cuentas vinculadas** → **Instagram**.
3. Conecta / confirma que aparece el Instagram `verticestudioweb`.
   - Alternativa: **Meta Business Suite** (business.facebook.com) →
     **Configuración → Cuentas → Cuentas de Instagram** → verifica el vínculo.

**✅ Salida del Paso 1:** IG es Empresa **y** aparece vinculado a la Página.
Sin esto, los pasos siguientes fallan.

---

## PASO 2 — Configurar la app en Meta (20 min)

1. [developers.facebook.com/apps](https://developers.facebook.com/apps) → abre la
   app de **Vértice Studio**.
2. Verifica el **tipo de app**: debe ser **"Business"**. (Si se creó como otro
   tipo, quizá haya que crear una nueva de tipo Business — avísame y lo vemos.)
3. Menú izquierdo → **Add product / Agregar producto**. Agrega:
   - **Facebook Login for Business** → botón **Set up**.
   - **Instagram** (o "Instagram Graph API") → botón **Set up**.
4. En **Facebook Login for Business → Settings**:
   - **Valid OAuth Redirect URIs**: agrega (por ahora, para pruebas)
     `https://developers.facebook.com/tools/explorer/` y, cuando esté la Consola,
     la URL real de callback (te la doy yo cuando codeemos).
5. **App Roles / Roles de la app** (menú izquierdo → **Roles**):
   - Confirma que **tú** eres **Administrador**.
   - No hace falta agregar testers si vas a usar tus propias cuentas con tu
     usuario admin.

**✅ Salida del Paso 2:** app tipo Business, con los dos productos agregados y tú
como admin.

---

## PASO 3 — Obtener IDs y token de larga duración (20 min)

Esto se hace con el **Graph API Explorer**, la herramienta oficial de Meta para
probar sin escribir código:
[developers.facebook.com/tools/explorer](https://developers.facebook.com/tools/explorer).

**3.a — Generar un User Token con permisos:**
1. Arriba a la derecha, en **Meta App**, selecciona la app de Vértice.
2. En **User or Page**, elige **User Token**.
3. En **Permissions**, agrega los 5 permisos de la tabla de arriba
   (`instagram_basic`, `instagram_content_publish`, `pages_show_list`,
   `pages_read_engagement`, `pages_manage_posts`).
4. Botón **Generate Access Token** → acepta los diálogos de Meta (elige la
   Página `verticestudioweb` y el Instagram cuando lo pregunte).

**3.b — Sacar el ID de la Página:**
- En el Explorer, ejecuta: `GET  me/accounts`
- En la respuesta, busca la Página `verticestudioweb` y **copia su `id`** y su
  `access_token` (ese es el **Page Access Token**).

**3.c — Sacar el ID del Instagram Business:**
- Ejecuta: `GET  {PAGE_ID}?fields=instagram_business_account`
  (reemplaza `{PAGE_ID}` por el id del paso 3.b)
- Copia el `instagram_business_account.id` → ese es el **IG User ID**.

**3.d — Convertir el token a larga duración (60 días / no expira):**
- El token del Explorer dura ~1–2 horas. Para producción se necesita uno largo.
- Este paso lo puedo hacer yo contigo cuando tengamos el **App Secret**, o te
  paso el link exacto. (Se intercambia el token corto por uno largo, y de ahí se
  deriva un Page Token que efectivamente no expira.)

**✅ Salida del Paso 3 — esto es lo que necesito de vuelta para codear:**

```
APP_ID                =  (número de la app, visible en Settings → Basic)
APP_SECRET            =  (Settings → Basic → App Secret; SECRETO, no lo pegues
                          en chats públicos ni lo subas a git)
PAGE_ID               =  (paso 3.b)
IG_USER_ID            =  (paso 3.c)
PAGE_ACCESS_TOKEN     =  (paso 3.b — lo convertimos a largo en 3.d)
```

> 🔒 El `APP_SECRET` y el `PAGE_ACCESS_TOKEN` son credenciales sensibles. Van en
> variables de entorno de la Consola (Supabase/Vercel), **nunca** en el código
> ni en git. Cuando me los pases, hazlo por un canal privado.

---

## PASO 4 — Prueba de humo (validar ANTES de codear) (10 min)

Antes de escribir una línea de integración, confirmamos que las credenciales
publican de verdad. Se puede probar desde el mismo Graph API Explorer:

**Instagram (2 llamadas):**
1. Crear contenedor: `POST {IG_USER_ID}/media`
   con `image_url=<URL pública de una imagen JPG>` y `caption=Prueba Vértice`.
   → devuelve un `creation_id`.
2. Publicar: `POST {IG_USER_ID}/media_publish` con `creation_id=<el anterior>`.
   → si aparece en el feed de `verticestudioweb`, ✅ Instagram funciona.

**Facebook Page (1 llamada):**
- `POST {PAGE_ID}/feed` con `message=Prueba Vértice` (usando el Page Token).
  → si aparece en la Página, ✅ Facebook funciona.

**✅ Salida del Paso 4:** una publicación de prueba real en cada red. A partir de
aquí, todo lo demás es código en la Consola y ya no depende de Meta.

---

## PASO 5 — (FUTURO, opcional) App Review para publicar en clientes

Solo si algún día Vértice quiere publicar en las redes de *sus clientes* (no las
propias). Implica pasar la app a **Modo Live** y enviar a revisión los permisos
`instagram_content_publish` y `pages_manage_posts` con un screencast del flujo
completo. Demora 2–4 semanas por permiso. **No es parte de esta fase.**

---

## Resumen del flujo (mapa mental)

```
Paso 1  IG Business + vínculo a Página        [BLOQUEA TODO]  ← tú
Paso 2  App Business + 2 productos + rol admin                 ← tú
Paso 3  Graph API Explorer → IDs + tokens                      ← tú (yo ayudo en 3.d)
Paso 4  Prueba de humo (publicación real de test)              ← tú + yo
──────────────────────────────────────────────────────────────
Paso 6  Integración en módulo Contenido de la Consola          ← yo (código)
Paso 5  App Review                              [solo si clientes, futuro]
```

## Qué me traes de vuelta para que yo arranque el código
1. Confirmación de que el **Paso 4** funcionó (publicación de prueba visible).
2. Los 5 valores del cuadro del Paso 3 (por canal privado los secretos).
