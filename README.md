# KORA · Web (Next.js)

Tienda online de KORA. Todo lo que guarda o calcula (productos, tallas y stock, clientes,
bolsas, pedidos, pagos con Stripe, fotos, reseñas, promociones) vive en **Odoo**
(repositorio [Odoo-Kora](https://github.com/JordiMon11/Odoo-Kora), módulo `kora_api`).
Esta web solo pinta las páginas y habla con Odoo.

## Arrancar

**Junto con Odoo (recomendado):** clona este repositorio al lado de Odoo-Kora y arranca desde allí
(`docker compose up -d --build`). Instrucciones paso a paso en
[Odoo-Kora/docs/funcional/GUIA-PUESTA-EN-MARCHA.md](https://github.com/JordiMon11/Odoo-Kora/blob/main/docs/funcional/GUIA-PUESTA-EN-MARCHA.md).

```
carpeta/
  Odoo-Kora/       <- Odoo (docker compose)
  Frontend_Kora/   <- esta web
```

**Solo la web, para programar** (con Odoo ya arrancado en http://localhost:8069):

```bash
cp .env.example .env.local
```

```bash
npm install
```

```bash
npm run dev
```

La web queda en http://localhost:3000.

## Cómo está organizado `src/`

| Carpeta | Qué hay |
| --- | --- |
| `app/` | Las páginas (cada carpeta es una dirección: `app/pedidos` → `/pedidos`). |
| `app/api/odoo/[...path]` | **El único puente con Odoo.** El navegador llama a `/api/odoo/...` y el servidor de la web lo reenvía a Odoo añadiendo la sesión del cliente. Solo deja pasar las rutas de la tienda. |
| `app/api/auth/*` | Sesión: guardar/borrar la cookie (`set-token`, `logout`), leerla (`me`) y el login con Google/Facebook (`[...nextauth]`). |
| `services/` | Una función por cada operación con Odoo, agrupadas por tema (`products`, `bag`, `orders`, `payment`, `users`, `reviews`, `wishlist`, `promotions`, `contact`, `auth`). Las páginas solo usan estas funciones. |
| `types/` | Los tipos de datos que devuelve Odoo (`Product`, `Order`, `BagType`...). |
| `config/` | Todo lo que se puede cambiar sin tocar código: `site.ts` (correo, redes, IVA), `collections.ts` (textos de portada y colecciones), `catalog.ts` (géneros), `orders.ts` (estados del pedido). |
| `context/` | Estado compartido: sesión (`AuthContext`) y favoritos (`WishlistContext`). |
| `hooks/` | `useRequireLogin` (páginas que exigen sesión) y `useCollectionProducts` (carruseles). |
| `components/` | Piezas reutilizables (tarjeta de producto, tarjeta de pedido, formularios de cuenta...). |
| `lib/` | Utilidades: fotos (`images.ts`), reglas de contraseña (`password.ts`), y en `lib/server/` lo que solo corre en el servidor. |

## Qué se decide en Odoo y no en el código

- **Qué productos salen en la portada y en las colecciones:** marca la casilla *Destacado*
  en Kora > Productos. Si no hay ninguno marcado, salen los últimos añadidos.
- **Categorías:** las de Odoo. Los filtros de la tienda salen de los productos que envía Odoo.
- **Gestión de la tienda:** productos, fotos, tallas, stock, pedidos, promociones, clientes y mensajes se gestionan en Odoo (menú Kora). La web no tiene panel `/admin`.
- **Claves de Stripe:** en Odoo (Kora > Configuración > Stripe). La web no guarda ninguna.
- **Correos, facturas y números de pedido (KOR-000012):** los genera Odoo.

## Variables (`.env.local`)

Explicadas una a una en [`.env.example`](.env.example). Las imprescindibles son
`NEXT_PUBLIC_API_URL` y `API_URL` (dónde está Odoo); sin ellas la web avisa al arrancar.

## Comprobar el código

```bash
npx tsc --noEmit
```

```bash
npm run build
```
