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

> ¿Por qué Aiven y no TiDB? `lanaylino.sql` es un export de phpMyAdmin que agrega el
> `AUTO_INCREMENT` con `ALTER TABLE ... MODIFY` después de crear las tablas. TiDB no soporta eso.
> Aiven es MySQL 8 real y corre los scripts tal cual.

### 1.1 Crear la cuenta y el servicio

1. Ir a <https://console.aiven.io/signup> y registrarse (con Google o GitHub). No pide tarjeta.
2. Si pregunta por organización/proyecto, dejar los nombres que propone.
3. **Create service → MySQL**.
4. **Service tier / Plan:** elegir **Free**.
5. **Cloud / Region:** la que ofrezca el plan Free (las opciones son limitadas; cualquiera sirve).
6. **Service name:** por ejemplo `lanaylino-db` → **Create service**.
7. Esperar unos minutos hasta que el estado pase de *Rebuilding* a **Running** (punto verde).

### 1.2 Desactivar "require primary key" (obligatorio)

Aiven trae activada la opción `sql_require_primary_key`, que **rechaza crear tablas sin clave
primaria**. `lanaylino.sql` crea las tablas primero y les agrega la PK después, así que hay que apagarla:

1. En el servicio: **Service settings → Advanced configuration → Configure** (o *Add configuration options*).
2. Buscar `mysql.sql_require_primary_key` → ponerlo en **off / false** → **Save**.
3. Esperar a que el servicio vuelva a **Running**.

### 1.3 Anotar los datos de conexión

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

### 1.4 Conectarse con MySQL Workbench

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

### 1.5 Crear la base y cargar los scripts

1. En una pestaña de query ejecutar (rayo ⚡):
   ```sql
   CREATE DATABASE lanaylino CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
   USE lanaylino;
   ```
2. En el panel **Schemas** hacer clic en 🔄 y **doble clic en `lanaylino`** (queda en negrita = base activa).
   Esto es importante: los scripts no dicen en qué base crear las tablas.
3. **File → Open SQL Script…** y ejecutar cada uno con ⚡, **en este orden** y esperando que termine cada uno:
   1. `backend/Scripts/lanaylino.sql` → tablas + datos iniciales
   2. `backend/Scripts/scriptTablaCarrito.sql` → tabla `carrito`
   3. `frontend/seed-productos.sql` → los 19 productos y su inventario
4. Abajo, en **Output**, todas las filas deben tener ✔ verde. Si alguna tiene ✖ rojo, leer el mensaje
   (ver la tabla de errores abajo).

### 1.6 Verificar

```sql
USE lanaylino;
SHOW TABLES;                       -- carrito, categoria, detalle_pedido, favorito, inventario, pedido, producto, usuario
SELECT COUNT(*) FROM producto;     -- al menos 19
SELECT COUNT(*) FROM categoria;    -- al menos 7
SELECT * FROM usuario;             -- usuarios para loguearse (incluido el admin, si el dump lo trae)
```

### Errores frecuentes en este paso

| Error | Solución |
|---|---|
| `Unable to create or change a table without a primary key` | Falta el paso 1.2. Apagar la opción, borrar la base (`DROP DATABASE lanaylino;`) y repetir 1.5. |
| `No database selected` | No se hizo doble clic en `lanaylino` (paso 1.5.2). |
| `Table 'categoria' already exists` | Se ejecutó el script dos veces. `DROP DATABASE lanaylino;` y repetir 1.5. |
| Workbench no conecta / timeout | Revisar el Port (no es 3306) y que el servicio esté **Running**. |
| Error de SSL en Workbench | Revisar que *SSL CA File* apunte al `ca.pem` correcto. |

> Aiven puede apagar los servicios Free que no se usan por mucho tiempo (avisa por mail).
> Se vuelven a encender desde la consola con **Power on**.

---

## 2. Backend — Render

1. Entrar a <https://render.com> con la cuenta de GitHub.
2. **New → Web Service** → elegir el repo `Lana-y-Lino`.
3. Configurar:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install --include=dev && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. **Environment Variables:**

   | Variable | Valor |
   |---|---|
   | `HOST` | Host de Aiven |
   | `DB_PORT` | Port de Aiven |
   | `DATABASE` | `lanaylino` |
   | `DB_USER` | `avnadmin` |
   | `DB_PASSWORD` | Password de Aiven |
   | `SECRET` | cualquier texto largo y aleatorio |
   | `DB_SSL` | `true` |
   | `DB_CA_CERT` | contenido completo de `ca.pem` (abrirlo con el Bloc de notas y pegar todo, incluidas las líneas `BEGIN` / `END`) |

   (`PORT` no hace falta: Render lo asigna solo.)
5. **Create Web Service** y esperar el deploy.
6. Copiar la URL, por ejemplo `https://lana-y-lino-api.onrender.com`.
7. Probar en el navegador: `https://lana-y-lino-api.onrender.com/api/...` (alguna ruta GET de productos).

> El plan Free se "duerme" tras ~15 min sin uso: la primera petición tarda 30–60 s en despertar.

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
