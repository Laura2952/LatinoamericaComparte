import express from "express";
import { getPaises, getPaisBySlug } from "../controllers/paises.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

// Ruta pública para obtener país por slug
router.get("/slug/:slug", getPaisBySlug);

// 🔧 Listado de países: cualquier usuario autenticado puede consultarlo
// (Super Admin, Admin País y Editor lo necesitan para mostrar nombres en las tablas).
// Antes estaba restringido solo al rol 1 (Super Admin), por eso a los demás
// usuarios la columna "País" aparecía vacía.
router.get("/", verifyToken, authorize([1, 2, 3]), getPaises);

export default router;