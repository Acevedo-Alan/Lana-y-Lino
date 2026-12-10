# Guía de deploy gratis — Lana & Lino

| Parte | Servicio (gratis) |
|---|---|
| Frontend (`frontend/`) | **Cloudflare Pages** |
| Backend (`backend/`, Node + Express) | **Render** — Web Service Free |
| Base de datos MySQL | **TiDB Cloud Serverless** (o Aiven Free) |

> ¿Por qué el backend no va en Cloudflare? Cloudflare Workers no ejecuta un servidor Express
> con `promise-mysql` (conexión TCP a MySQL) sin reescribir buena parte del backend.
> Cloudflare es ideal para el frontend estático; el backend queda en Render.

Orden recomendado: **1. Base de datos → 2. Backend → 3. Frontend.**

---

## 1. Base de datos — TiDB Cloud Serverless

1. Crear cuenta en <https://tidbcloud.com> (no pide tarjeta).
2. **Create Cluster → Serverless** → elegir la región más cercana.
3. En el cluster: **Connect** → anotar `HOST`, `PORT` (4000), `USER` y generar la **password**.
4. Conectarse con **MySQL Workbench** usando esos datos
   (en la pestaña *SSL* poner *Use SSL: Require*).
5. Ejecutar, en este orden:
   - `backend/Scripts/lanaylino.sql`
   - `backend/Scripts/scriptTablaCarrito.sql`
   - `frontend/seed-productos.sql`
6. Verificar: `SELECT COUNT(*) FROM productos;` (o el nombre de la tabla que corresponda).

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
   | `HOST` | host de TiDB |
   | `DB_PORT` | `4000` (TiDB) o el puerto de Aiven |
   | `DATABASE` | `lanaylino` |
   | `DB_USER` | usuario de TiDB |
   | `DB_PASSWORD` | password de TiDB |
   | `SECRET` | cualquier texto largo y aleatorio |
   | `DB_SSL` | `true` |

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
| Login OK pero después "token inválido" | Falta la variable `SECRET` en Render. |
| Build de Render falla con `babel: not found` | Usar el build command con `--include=dev`. |

## Uso local (sin cambios)

```bash
cd backend && npm install && npm run dev   # API en http://localhost:4000
# abrir frontend/index.html con Live Server
```

Variables locales en `backend/.env` (ver `backend/.env.example`). Con MySQL local: `DB_SSL=false`.
