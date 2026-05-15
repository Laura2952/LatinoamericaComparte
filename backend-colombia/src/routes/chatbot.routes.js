import { Router } from "express";
import { chatbotResponse } from "../controllers/chatbot.controller.js";

const router = Router();

// POST /api/chatbot/mensaje
router.post("/mensaje", chatbotResponse);

export default router;
