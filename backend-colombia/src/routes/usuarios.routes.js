import express from "express";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

import {
  crearUsuario,
  getUsuarios,
  actualizarUsuario,
  eliminarUsuario
} from "../controllers/usuarios.controller.js";

const router = express.Router();

router.post("/", verifyToken, authorize([1, 2]), crearUsuario);

router.get("/", verifyToken, authorize([1]), getUsuarios);

router.put("/:id", verifyToken, authorize([1, 2]), actualizarUsuario);

router.delete("/:id", verifyToken, authorize([1]), eliminarUsuario);

export default router;