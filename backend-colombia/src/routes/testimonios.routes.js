import express from "express";

import {
  crearTestimonio,
  getTestimonios,
  actualizarTestimonio,
  eliminarTestimonio,
  cambiarEstado,
  getTestimoniosPublicos
} from "../controllers/testimonios.controller.js";

import { verifyToken } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

// ========== RUTAS PÚBLICAS (HU-20) ==========
router.get("/public/:paisSlug", getTestimoniosPublicos);

// ========== RUTAS ADMINISTRATIVAS ==========
router.post("/", verifyToken, authorize([1,2,3]), crearTestimonio);
router.get("/", verifyToken, authorize([1,2,3]), getTestimonios);
router.put("/:id", verifyToken, authorize([1,2,3]), actualizarTestimonio);
router.delete("/:id", verifyToken, authorize([1]), eliminarTestimonio);
router.patch("/:id/estado", verifyToken, authorize([1,2,3]), cambiarEstado);

export default router;