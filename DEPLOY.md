# Guía de deploy gratis — Lana & Lino

| Parte | Servicio (gratis) |
|---|---|
| Base de datos MySQL | **TiDB Cloud** — cluster Serverless / Starter |
| Backend (`backend/`, Node + Express) | **Render** — Web Service Free |
| Frontend (`frontend/`) | **Cloudflare Pages** |

> ¿Por qué el backend no va en Cloudflare? Cloudflare Workers no ejecuta un servidor Express
> con `promise-mysql` (conexión TCP a MySQL) sin reescribir buena parte del backend.
> Cloudflare es ideal para el frontend estático; el backend queda en Render.

Orden: **1. Base de datos → 2. Backend → 3. Frontend.** Cada paso necesita datos del anterior.

Conviene tener abierto un **Bloc de notas** para ir anotando: host, puerto, usuario, contraseña
y URLs. **Ese archivo no se sube a GitHub.**

---

## 1. Base de datos — TiDB Cloud

TiDB Cloud es una base compatible con MySQL. El plan gratuito no vence y no pide tarjeta.

> Se usa **`backend/Scripts/lanaylino-nube.sql`**, no `lanaylino.sql`. El export original de
> phpMyAdmin agrega las claves y el `AUTO_INCREMENT` con `ALTER TABLE` después de crear las
> tablas, y TiDB no lo acepta. `lanaylino-nube.sql` es el mismo esquema (incluida la tabla
> `carrito`) con todo definido dentro de cada `CREATE TABLE`.

### 1.1 Crear la cuenta y el cluster

1. Ir a <https://tidbcloud.com> → **Sign Up** (con Google o GitHub).
2. En la consola: **Create Cluster**.
3. Elegir el plan gratuito: **Serverless** (en la consola nueva puede llamarse **Starter**).
4. **Cloud provider / Region:** la que esté más cerca (por ejemplo `AWS – N. Virginia (us-east-1)`).
   Si después elegís región en Render, conviene que sea en Estados Unidos este también.
5. **Cluster name:** por ejemplo `lanaylino` → **Create**.
6. Esperar a que el estado diga **Active** (tarda menos de un minuto).

### 1.2 Conseguir los datos de conexión

1. Entrar al cluster → botón **Connect** (arriba a la derecha).
2. En la ventana:
   - **Connection Type:** `Public`
   - **Connect With:** `MySQL Workbench` (o `General`)
3. Ahí aparecen los datos. Copiarlos al Bloc de notas:

| En TiDB dice | Ejemplo | Para qué se usa |
|---|---|---|
| **HOST** | `gateway01.us-east-1.prod.aws.tidbcloud.com` | Workbench y `HOST` en Render |
| **PORT** | `4000` | Workbench y `DB_PORT` |
| **USERNAME** | `xxxxxxxxxxxxxxx.root` | Workbench y `DB_USER` |
| **PASSWORD** | botón **Generate Password** | Workbench y `DB_PASSWORD` |

4. **Generate Password:** copiar la contraseña **en ese momento**, porque TiDB no la vuelve a mostrar.
   Si se pierde, en la misma ventana aparece **Reset Password** para generar otra.

> El usuario completo incluye el prefijo: `xxxxxxxxxxxxxxx.root`, **no** solo `root`.
>
> TiDB usa un certificado SSL público: **no hace falta descargar ningún archivo `ca.pem`.**

### 1.3 Conectarse con MySQL Workbench

1. Abrir MySQL Workbench. En la pantalla de inicio, al lado de **MySQL Connections**, tocar el **➕**.
2. Pestaña **Parameters:**

   | Campo | Valor |
   |---|---|
   | Connection Name | `TiDB Lana y Lino` |
   | Connection Method | `Standard (TCP/IP)` |
   | Hostname | el HOST de TiDB |
   | Port | `4000` (borrar el 3306) |
   | Username | `xxxxxxxxxxxxxxx.root` (con el prefijo) |
   | Password | **Store in Vault…** → pegar la contraseña |
   | Default Schema | dejar vacío |

3. Pestaña **SSL:**
   - **Use SSL:** `Require`
   - Los campos de archivos (CA, Key, CERT) quedan **vacíos**.
4. **Test Connection**:
   - ✅ *Successfully made the MySQL connection* → **OK**.
   - Si aparece un aviso de versión incompatible ("Connection Warning"), tocar **Continue Anyway**: es normal con TiDB.
5. Doble clic en la conexión nueva para abrirla.

### 1.4 Crear la base y las tablas

1. Menú **File → Open SQL Script…** → abrir `backend\Scripts\lanaylino-nube.sql`
   (dentro de la carpeta del proyecto `Lana-y-Lino-main`).
2. Ejecutar con el **rayo ⚡** (el primero de la barra: *Execute all*).
3. Abajo, en **Output**, todas las filas con ✔ verde.
4. Panel izquierdo **Schemas** → 🔄. Debe aparecer **`lanaylino`**.

El script crea la base `lanaylino` y sus 8 tablas: `categoria`, `usuario`, `producto`,
`inventario`, `pedido`, `detalle_pedido`, `favorito` y `carrito`.

### 1.5 Cargar los productos

1. **Doble clic en `lanaylino`** en el panel Schemas (tiene que quedar en **negrita**).
   El script del seed no dice en qué base trabajar, así que usa la que está activa.
2. **File → Open SQL Script…** → abrir `frontend\seed-productos.sql`.
3. Ejecutar con **⚡**. Al final muestra una tabla con los 19 productos.

### 1.6 Verificar

Abrir una pestaña nueva con el ícono **SQL+** (arriba a la izquierda), pegar y ejecutar con ⚡:

```sql
USE lanaylino;
SHOW TABLES;                      -- 8 tablas
SELECT COUNT(*) FROM producto;    -- 19
SELECT COUNT(*) FROM categoria;   -- 7
SELECT COUNT(*) FROM inventario;  -- 99
```

Con esos números, **el paso 1 está terminado.**

### 1.7 Usuario administrador

La base arranca **sin usuarios**. Cuando la página esté online (paso 3), registrarse desde la web y
después, en Workbench, darse permisos de admin:

```sql
UPDATE lanaylino.usuario SET rol = 'admin' WHERE email = 'tu-email@ejemplo.com';
```

Cerrar sesión en la web y volver a entrar para que tome el rol nuevo.

### Errores frecuentes en el paso 1

| Problema | Solución |
|---|---|
| *Can't connect* / timeout | Revisar HOST y que el Port sea `4000`. En TiDB, el cluster debe estar **Active**. |
| *Access denied* | El usuario lleva el prefijo (`xxxx.root`). Si la contraseña no anda: **Reset Password** en Connect. |
| *Connections using insecure transport are prohibited* | En la pestaña SSL poner **Use SSL: Require**. |
| Error de SSL en Workbench | Probar **Use SSL: If available**. |
| *No database selected* al correr el seed | Faltó el doble clic en `lanaylino` (1.5, punto 1). |
| *Table ... already exists* | Se corrió el script dos veces. `DROP DATABASE lanaylino;` y repetir desde 1.4. |

---

## 2. Backend — Render

Render compila el backend (Babel → carpeta `dist/`) y lo deja corriendo con una URL pública `https`.

### 2.1 Crear la cuenta

1. Ir a <https://render.com> → **Get Started** → **GitHub** (la misma cuenta del repo).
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
| **Region** | `Virginia (US East)` u `Ohio` | Cerca de la región de TiDB |
| **Root Directory** | `backend` | El backend está en esa subcarpeta del repo |
| **Build Command** | `npm install --include=dev && npm run build` | Babel está en devDependencies y hace falta para compilar |
| **Start Command** | `npm start` | Corre `node dist/index.js` |
| **Instance Type** | **Free** | |

### 2.4 Variables de entorno

Más abajo, en **Environment Variables**, cargar una por una (**+ Add Environment Variable**).
Los nombres van **exactamente así, en mayúsculas**:

| Variable | Valor |
|---|---|
| `HOST` | HOST de TiDB (sin `https://`, sin puerto) |
| `DB_PORT` | `4000` |
| `DATABASE` | `lanaylino` |
| `DB_USER` | usuario de TiDB, con el prefijo (`xxxxxxxxxxxxxxx.root`) |
| `DB_PASSWORD` | contraseña de TiDB |
| `SECRET` | un texto largo inventado (ej. `lanaylino-2026-xK9pQ...`): firma los tokens de login |
| `DB_SSL` | `true` |

**No** cargar `DB_CA_CERT` (solo hace falta en bases con certificado propio, como Aiven) ni `PORT`
(Render lo asigna solo y el backend ya lo lee).

### 2.5 Deploy

1. **Deploy Web Service**.
2. Se abre la pantalla de **Logs**. Tarda 2–5 minutos. Un deploy correcto muestra, en orden:
   - `Successfully compiled N files with Babel`
   - `==> Running 'npm start'`
   - `Server on port 10000`
   - `Products: [ ... ]` ← el backend se conectó a TiDB y leyó los productos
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

### Errores frecuentes en el paso 2

| En los Logs aparece | Solución |
|---|---|
| `babel: not found` | Build Command sin `--include=dev`. |
| `Cannot find module '.../dist/index.js'` | Falta **Root Directory** = `backend`. |
| `ECONNREFUSED` / `ETIMEDOUT` / `ENOTFOUND` | `HOST` o `DB_PORT` mal copiados. En TiDB, revisar que el endpoint público esté habilitado (cluster → **Networking**). |
| `ER_ACCESS_DENIED_ERROR` | `DB_USER` sin el prefijo `xxxx.`, o `DB_PASSWORD` incorrecta. |
| `Connections using insecure transport are prohibited` | Falta `DB_SSL` = `true`. |
| `ER_BAD_DB_ERROR: Unknown database` | `DATABASE` mal escrito, o no se corrió `lanaylino-nube.sql`. |
| `Error fetching products` y el servicio se reinicia | Cualquiera de los anteriores: el backend prueba la base al arrancar y se cierra si falla. Leer la línea de error que sigue. |
| La web dice "token inválido" después de loguearse | Falta `SECRET`. |

---

## 3. Frontend — Cloudflare Pages

### 3.1 Apuntar el frontend al backend

1. Abrir `frontend/js/app.js` y buscar, al principio del archivo:
   ```js
   const API_PROD = 'https://CAMBIAR-POR-TU-BACKEND.onrender.com/api';
   ```
2. Reemplazar por la URL de Render del paso 2.6, **terminada en `/api`**:
   ```js
   const API_PROD = 'https://lana-y-lino-api.onrender.com/api';
   ```
3. Guardar, commit y push a `main`.

En local sigue usando `http://localhost:4000/api` automáticamente; `API_PROD` solo se usa cuando
la página está publicada.

### 3.2 Crear el sitio

1. Crear cuenta en <https://dash.cloudflare.com> (gratis, no pide tarjeta).
2. Menú lateral **Compute (Workers) → Workers & Pages** → **Create**.
3. Elegir la pestaña **Pages** → **Connect to Git**.
   (Si la pantalla solo ofrece crear un *Worker*, buscar abajo el link
   *"Looking to deploy Pages? Get started"*.)
4. **Connect GitHub** → autorizar → elegir el repo `Lana-y-Lino` → **Begin setup**.
5. **Set up builds and deployments:**

   | Campo | Valor |
   |---|---|
   | Project name | `lana-y-lino` (define la URL `lana-y-lino.pages.dev`) |
   | Production branch | `main` |
   | Framework preset | `None` |
   | Build command | *(vacío)* |
   | Build output directory | `frontend` |

6. **Save and Deploy**. En ~1 minuto queda online en `https://lana-y-lino.pages.dev`.

Desde ahora, **cada `git push` a `main` actualiza el sitio solo** (y Render actualiza el backend).

### 3.3 Probar todo

1. Abrir la URL de la API (paso 2.6) para despertar el backend.
2. Abrir `https://lana-y-lino.pages.dev`: tienen que aparecer los 19 productos.
3. Registrarse, hacerse admin (paso 1.7) y probar carrito, favoritos y panel de admin.

### 3.4 (Opcional) Dominio propio

**Workers & Pages → tu proyecto → Custom domains → Set up a custom domain.**
Requiere tener un dominio (eso sí se paga aparte).

---

## Problemas comunes (sitio publicado)

| Síntoma | Causa / solución |
|---|---|
| El sitio carga pero no aparecen productos | Backend dormido (esperar 1 min y recargar), o `API_PROD` mal puesta. Abrir la consola del navegador (F12 → Console) y leer el error. |
| Error de **Mixed Content** en la consola | `API_PROD` debe empezar con `https://`. |
| Error de **CORS** en la consola | La URL de `API_PROD` está mal (le falta o le sobra `/api`). |
| Cloudflare muestra error 404 | **Build output directory** debe ser `frontend`. |
| Login OK pero después "token inválido" | Falta la variable `SECRET` en Render. |

## Uso local (sin cambios)

```bash
cd backend && npm install && npm run dev   # API en http://localhost:4000
# abrir frontend/index.html con Live Server
```

Variables locales en `backend/.env` (ver `backend/.env.example`). Con MySQL/MariaDB local: `DB_SSL=false`.
