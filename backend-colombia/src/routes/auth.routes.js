import express from "express";
import {
  login,
  recuperarPassword,
  cambiarPasswordForzado
} from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/login", login);
router.post("/recuperar", recuperarPassword);
router.post("/cambiar-password-forzado", cambiarPasswordForzado);

export default router;