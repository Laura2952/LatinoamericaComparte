import express from "express";

import {
  crearNoticia,
  getNoticias,
  getNoticiaById,
  actualizarNoticia,
  eliminarNoticia,
  cambiarEstadoNoticia,
  getNoticiasPublicas,
  getNoticiaPublicaBySlug
} from "../controllers/noticias.controller.js";

import { verifyToken } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

// ========== RUTAS PÚBLICAS (HU-21) ==========
router.get("/public/:paisSlug", getNoticiasPublicas);
router.get("/public/:paisSlug/:slug", getNoticiaPublicaBySlug);

// ========== RUTAS ADMINISTRATIVAS ==========
router.post("/", verifyToken, authorize([1,2,3]), crearNoticia);
router.get("/", verifyToken, authorize([1,2,3]), getNoticias);
router.get("/:id", verifyToken, authorize([1,2,3]), getNoticiaById);
router.put("/:id", verifyToken, authorize([1,2,3]), actualizarNoticia);
router.delete("/:id", verifyToken, authorize([1]), eliminarNoticia);
router.patch("/:id/estado", verifyToken, authorize([1,2,3]), cambiarEstadoNoticia);

export default router;