import express from "express";
import cors from "cors";
import { supabase } from "./config/supabase.js";

const app = express();

app.use(cors());
app.use(express.json());

import authRoutes from "./routes/auth.routes.js";
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Backend funcionando");
});

import { verifyToken } from "./middlewares/auth.middleware.js";

app.get("/privado", verifyToken, (req, res) => {
  res.json({
    msg: "Acceso permitido",
    user: req.user
  });
});

app.get("/test-db", async (req, res) => {
  const { data, error } = await supabase
    .from("paises")
    .select("*");

  if (error) return res.status(500).json(error);
  res.json(data);
});

import usuariosRoutes from "./routes/usuarios.routes.js";
app.use("/api/usuarios", usuariosRoutes);

import paisesRoutes from "./routes/paises.routes.js";
app.use("/api/paises", paisesRoutes);

import solicitudesRoutes from "./routes/solicitudes.routes.js";
app.use("/api/solicitudes", solicitudesRoutes);

import testimoniosRoutes from "./routes/testimonios.routes.js";
app.use("/api/testimonios", testimoniosRoutes);

import noticiasRoutes from "./routes/noticias.routes.js";
app.use("/api/noticias", noticiasRoutes);

// 🤖 Chatbot Colombia Comparte
import chatbotRoutes from "./routes/chatbot.routes.js";
app.use("/api/chatbot", chatbotRoutes);

export default app;
