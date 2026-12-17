# API Node RC2026

API REST con Express, MongoDB (Mongoose) y JWT: usuarios, roles, categorías, productos y órdenes.

## Cómo levantarla

```bash
npm install
cp .env.example .env    # completar MONGO_URI y JWT_SECRET
npm run dev             # http://localhost:5000
```

## Relaciones

```
User 1 ──── N Order N ──── N Product N ──── 1 Category
```

- Cada orden guarda su `user`. El usuario **no** guarda un array: sus órdenes se obtienen con `Order.find({ user: id })`.
- Cada ítem de la orden guarda `product`, `quantity` y el `price` del momento de la compra.
- Cada producto guarda su `category` y su `owner` (el admin que lo creó).

## Flujo completo de una orden

Importar `postman/api-node-rc2026.postman_collection.json` en Postman.

| Paso | Quién | Request |
|---|---|---|
| 1 | — | `POST /api/auth/register` (admin y cliente) |
| 2 | terminal | `npm run make-admin -- admin@test.com` |
| 3 | ambos | `POST /api/auth/login` |
| 4 | admin | `POST /api/category` |
| 5 | admin | `POST /api/product` |
| 6 | cliente | `POST /api/order` → se descuenta el stock |
| 7 | cliente | `GET /api/my-orders` |
| 8 | admin | `GET /api/orders` |
| 9 | admin | `PUT /api/order/:id` con `paid`, `shipped` o `cancelled` (cancelar devuelve el stock) |

Código a mirar: `routes/order.routes.js` → `middlewares/auth.middleware.js` → `controllers/order.controller.js` → `models/Order.js`.

## Permisos

| Endpoint | Sin login | customer | admin |
|---|:-:|:-:|:-:|
| Ver productos y categorías | ✅ | ✅ | ✅ |
| Crear, editar y borrar productos y categorías | ❌ | ❌ | ✅ |
| Comprar y ver sus órdenes | ❌ | ✅ | ✅ |
| Ver, editar y borrar todas las órdenes | ❌ | ❌ | ✅ |
| Listar y crear usuarios | ❌ | ❌ | ✅ |
| Ver, editar y borrar un usuario | ❌ | solo el suyo | ✅ |

`401` = falta el token o es inválido. `403` = el token es válido pero no hay permiso.
