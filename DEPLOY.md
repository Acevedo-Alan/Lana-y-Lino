# Guía de deploy gratis — Lana & Lino

| Parte | Servicio (gratis) |
|---|---|
| Frontend (`frontend/`) | **Cloudflare Pages** |
| Backend (`backend/`, Node + Express) | **Render** — Web Service Free |
| Base de datos MySQL | **Aiven for MySQL** — plan Free |

> ¿Por qué el backend no va en Cloudflare? Cloudflare Workers no ejecuta un servidor Express
> con `promise-mysql` (conexión TCP a MySQL) sin reescribir buena parte del backend.
> Cloudflare es ideal para el frontend estático; el backend queda en Render.

Orden recomendado: **1. Base de datos → 2. Backend → 3. Frontend.**

---

## 1. Base de datos — Aiven for MySQL (Free)

> Para la nube se usa **`backend/Scripts/lanaylino-nube.sql`** en lugar de `lanaylino.sql` +
> `scriptTablaCarrito.sql`. Es el mismo esquema, pero con las claves primarias dentro de cada
> `CREATE TABLE`. El export original de phpMyAdmin las agrega después, y Aiven (que exige clave
> primaria) lo rechaza. Con este script **no hace falta tocar ninguna configuración de Aiven**.

### 1.1 Crear la cuenta y el servicio

1. Ir a <https://console.aiven.io/signup> y registrarse (con Google o GitHub). No pide tarjeta.
2. Si pregunta por organización/proyecto, dejar los nombres que propone.
3. **Create service → MySQL**.
4. **Service tier / Plan:** elegir **Free**.
5. **Cloud / Region:** la que ofrezca el plan Free (las opciones son limitadas; cualquiera sirve).
6. **Service name:** por ejemplo `lanaylino-db` → **Create service**.
7. Esperar unos minutos hasta que el estado pase de *Rebuilding* a **Running** (punto verde).

### 1.2 Anotar los datos de conexión

En **Overview → Connection information** están:

| Dato | Ejemplo | Se usa en |
|---|---|---|
| Host | `lanaylino-db-xxxx.aivencloud.com` | `HOST` |
| Port | `12345` | `DB_PORT` |
| User | `avnadmin` | `DB_USER` |
| Password | (botón del ojo para verla) | `DB_PASSWORD` |
| Database | `defaultdb` | (vamos a crear `lanaylino`) |
| CA certificate | botón **Download** → `ca.pem` | `DB_CA_CERT` y Workbench |

Descargar el **`ca.pem`** y guardarlo en un lugar fijo, por ejemplo `Documentos\aiven\ca.pem`.
**No subirlo al repo ni compartir la password.**

### 1.3 Conectarse con MySQL Workbench

1. Abrir MySQL Workbench → **Database → Manage Connections… → New**.
2. Pestaña **Parameters:**
   - **Connection Name:** `Aiven Lana y Lino`
   - **Hostname:** el Host de Aiven
   - **Port:** el Port de Aiven (¡no es 3306!)
   - **Username:** `avnadmin`
   - **Password → Store in Vault…** → pegar la password
3. Pestaña **SSL:**
   - **Use SSL:** `Require and Verify CA`
   - **SSL CA File:** elegir el `ca.pem` descargado
4. **Test Connection** → debe decir *Successfully made the MySQL connection* → **Close** y abrir la conexión.

### 1.4 Crear las tablas y cargar los productos

1. **File → Open SQL Script…** → abrir `backend/Scripts/lanaylino-nube.sql` → ejecutar con el rayo ⚡.
   Crea la base `lanaylino` y sus 8 tablas.
2. En el panel **Schemas** hacer clic en 🔄 y **doble clic en `lanaylino`** (queda en negrita = base activa).
3. **File → Open SQL Script…** → abrir `frontend/seed-productos.sql` → ejecutar con ⚡.
   Carga 7 categorías, 19 productos y su inventario.
4. Abajo, en **Output**, todas las filas deben tener ✔ verde.

### 1.5 Verificar

```sql
USE lanaylino;
SHOW TABLES;                       -- 8 tablas: carrito, categoria, detalle_pedido, favorito, inventario, pedido, producto, usuario
SELECT COUNT(*) FROM producto;     -- 19
SELECT COUNT(*) FROM categoria;    -- 7
SELECT COUNT(*) FROM inventario;   -- 99
```

### 1.6 Usuario administrador

La base arranca **sin usuarios**. Cuando la página esté online (paso 3), registrarse desde la web y
después, en Workbench, darse permisos de admin:

```sql
UPDATE lanaylino.usuario SET rol = 'admin' WHERE email = 'tu-email@ejemplo.com';
```

### Errores frecuentes en este paso

| Error | Solución |
|---|---|
| `No database selected` | Al correr el seed no se hizo doble clic en `lanaylino` (paso 1.4.2). |
| `Table 'categoria' already exists` | Se ejecutó el script dos veces. `DROP DATABASE lanaylino;` y repetir 1.4. |
| Workbench no conecta / timeout | Revisar el Port (no es 3306) y que el servicio esté **Running**. |
| Error de SSL en Workbench | Revisar que *SSL CA File* apunte al `ca.pem` correcto. |

> Aiven puede apagar los servicios Free que no se usan por mucho tiempo (avisa por mail).
> Se vuelven a encender desde la consola con **Power on**.

---

## 2. Backend — Render

Render compila el backend (Babel → carpeta `dist/`) y lo deja corriendo con una URL pública `https`.

### 2.1 Crear la cuenta

1. Ir a <https://render.com> → **Get Started** → **GitHub** (registrarse con la misma cuenta del repo).
2. No pide tarjeta para el plan Free.

### 2.2 Crear el Web Service

1. En el Dashboard: **+ New → Web Service**.
2. **Git Provider → GitHub**. Si el repo no aparece: **Configure GitHub** → darle acceso a `Lana-y-Lino`
   (o a todos los repos) → volver.
3. Elegir `Acevedo-Alan/Lana-y-Lino` → **Connect**.

### 2.3 Configuración (campo por campo)

| Campo | Valor | Por qué |
|---|---|---|
| **Name** | `lana-y-lino-api` | Define la URL: `https://lana-y-lino-api.onrender.com` |
| **Language** | `Node` | |
| **Branch** | `main` | Cada push a `main` redeploya solo |
| **Region** | la más cercana (ej. *Virginia* u *Ohio*) | Idealmente cerca de la región de Aiven |
| **Root Directory** | `backend` | El backend está en esa subcarpeta del repo |
| **Build Command** | `npm install --include=dev && npm run build` | Babel está en devDependencies y hace falta para compilar |
| **Start Command** | `npm start` | Corre `node dist/index.js` |
| **Instance Type** | **Free** | |

### 2.4 Variables de entorno

Más abajo, en **Environment Variables**, cargar una por una (**+ Add Environment Variable**).
Los nombres van **exactamente así, en mayúsculas**:

| Variable | Valor |
|---|---|
| `HOST` | Host de Aiven (sin `https://`, sin puerto) |
| `DB_PORT` | Port de Aiven (ej. `12345`) |
| `DATABASE` | `lanaylino` |
| `DB_USER` | `avnadmin` |
| `DB_PASSWORD` | Password de Aiven |
| `SECRET` | un texto largo inventado (ej. `lanaylino-2026-xK9#pQ...`) — firma los tokens de login |
| `DB_SSL` | `true` |
| `DB_CA_CERT` | contenido completo de `ca.pem` |

Para `DB_CA_CERT`: abrir `ca.pem` con el **Bloc de notas**, **Ctrl+A → Ctrl+C** y pegarlo en el valor,
incluidas las líneas `-----BEGIN CERTIFICATE-----` y `-----END CERTIFICATE-----`. Render acepta varias líneas.

`PORT` **no** se carga: Render lo asigna solo y el backend ya lo lee.

### 2.5 Deploy

1. **Deploy Web Service**.
2. Se abre la pantalla de **Logs**. Tarda 2–5 minutos. Un deploy correcto muestra, en orden:
   - `npm install` … `Successfully compiled N files with Babel`
   - `==> Running 'npm start'`
   - `Server on port 10000`
   - `Products: [ ... ]` ← el backend se conectó a Aiven y leyó los productos
   - `==> Your service is live 🎉`
3. Arriba a la izquierda está la URL, por ejemplo `https://lana-y-lino-api.onrender.com`.

### 2.6 Probar

Abrir en el navegador:

```
https://lana-y-lino-api.onrender.com/api/obtenerProductos
```

Debe mostrar un JSON que empieza con `{"codigo":200,"mensaje":"OK","payload":[...`.
**Guardar la URL**: se usa en el paso 3.

### 2.7 Cambios posteriores

- **Código:** cada `git push` a `main` redeploya solo.
- **Variables:** menú **Environment** → editar → **Save, rebuild, and deploy**.
- **Ver errores:** menú **Logs**.

> El plan Free se "duerme" tras ~15 min sin uso: la primera petición después tarda 30–60 s.
> Antes de mostrar la página (por ejemplo, en la entrega), abrir la URL de la API una vez para despertarla.

### Errores frecuentes en este paso

| En los Logs aparece | Solución |
|---|---|
| `babel: not found` | Build Command sin `--include=dev`. |
| `Cannot find module '/opt/render/project/src/dist/index.js'` | Falta **Root Directory** = `backend`. |
| `ECONNREFUSED` / `ETIMEDOUT` / `ENOTFOUND` | `HOST` o `DB_PORT` mal copiados, o el servicio de Aiven está apagado. |
| `ER_ACCESS_DENIED_ERROR` | `DB_USER` / `DB_PASSWORD` incorrectos. |
| `ER_BAD_DB_ERROR: Unknown database` | `DATABASE` mal escrito, o no se corrió `lanaylino-nube.sql`. |
| `self-signed certificate in certificate chain` | `DB_CA_CERT` vacío o incompleto (faltan las líneas BEGIN/END). |
| `Error fetching products` y el servicio se reinicia | Cualquiera de los anteriores: el backend prueba la base al arrancar y se cierra si falla. Leer la línea de error que sigue. |
| La web dice "token inválido" después de loguearse | Falta `SECRET`. |

---

## 3. Frontend — Cloudflare Pages

### 3.1 Apuntar el frontend al backend

En `frontend/js/app.js`, reemplazar la URL de producción:

```js
const API_PROD = 'https://lana-y-lino-api.onrender.com/api';
```

Commit + push a `main`. (En local sigue usando `localhost:4000` automáticamente.)

### 3.2 Crear el sitio

1. Crear cuenta en <https://dash.cloudflare.com> (gratis, no pide tarjeta).
2. Menú lateral **Workers & Pages → Create → pestaña Pages → Connect to Git**.
3. Autorizar GitHub y elegir el repo `Lana-y-Lino`.
4. **Set up builds and deployments:**
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(vacío)*
   - **Build output directory:** `frontend`
5. **Save and Deploy**. En ~1 minuto queda online en
   `https://lana-y-lino.pages.dev` (o el nombre que elijas).

Desde ahora, **cada `git push` a `main` redeploya el sitio solo.**

> Si el panel de Cloudflare solo ofrece crear un *Worker* y no un *Pages*: buscar el link
> "Looking to deploy Pages? Get started" en la misma pantalla.

### 3.3 (Opcional) Dominio propio

**Pages → tu proyecto → Custom domains → Set up a custom domain.**
Requiere tener un dominio (eso sí se paga aparte).

---

## Problemas comunes

| Síntoma | Causa / solución |
|---|---|
| El sitio carga pero no aparecen productos | `API_PROD` mal puesta, o el backend está "dormido" (esperar 1 min y recargar). Ver la consola del navegador (F12). |
| Error de **Mixed Content** | `API_PROD` debe empezar con `https://`. |
| Backend: `ER_ACCESS_DENIED` / `ECONNREFUSED` | Revisar `HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` en Render. |
| Backend: error de SSL / *insecure transport* | Falta `DB_SSL=true`. |
| Backend: `self-signed certificate in certificate chain` | Falta `DB_CA_CERT` o está incompleta. |
| Login OK pero después "token inválido" | Falta la variable `SECRET` en Render. |
| Build de Render falla con `babel: not found` | Usar el build command con `--include=dev`. |

## Uso local (sin cambios)

```bash
cd backend && npm install && npm run dev   # API en http://localhost:4000
# abrir frontend/index.html con Live Server
```

Variables locales en `backend/.env` (ver `backend/.env.example`). Con MySQL local: `DB_SSL=false`.
