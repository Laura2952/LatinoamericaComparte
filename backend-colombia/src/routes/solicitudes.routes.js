import express from "express";

import {
  crearSolicitudPublica,
  getSolicitudes,
  getSolicitudById,
  actualizarEstado,
  eliminarSolicitud
} from "../controllers/solicitudes.controller.js";

import { verifyToken } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

// PÚBLICO - HU-19
router.post("/public", crearSolicitudPublica);

// ADMIN - HU-05, HU-06, HU-07, HU-08
router.get("/", verifyToken, authorize([1,2]), getSolicitudes);
router.get("/:id", verifyToken, authorize([1,2]), getSolicitudById);
router.put("/:id", verifyToken, authorize([1,2]), actualizarEstado);
router.delete("/:id", verifyToken, authorize([1]), eliminarSolicitud);

export default router;