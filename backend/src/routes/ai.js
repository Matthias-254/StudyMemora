import express from "express";
import { generateFlashcardsFromText } from "../services/ai.service.js";

const router = express.Router();

router.post("/generate-flashcards", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    const flashcards = await generateFlashcardsFromText(text);

    res.json({ flashcards });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI generation failed" });
  }
});

export default router;
