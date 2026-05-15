import express from "express";
import { getPaises, getPaisBySlug } from "../controllers/paises.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

// Ruta pública para obtener país por slug
router.get("/slug/:slug", getPaisBySlug);

// Rutas administrativas
router.get("/", verifyToken, authorize([1]), getPaises);

export default router;