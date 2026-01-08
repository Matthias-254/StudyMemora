import express from "express";
import multer from "multer";
import { createRequire } from "module";
import { generateFlashcardsFromText } from "../services/ai.service.js";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const router = express.Router();
console.log("✅ ai router geladen");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

/* =========================
   1) PDF → TEXT
   ========================= */
router.post("/pdf-to-text", upload.single("pdf"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "PDF bestand ontbreekt (key moet 'pdf' zijn)" });
    }

    console.log("📄 PDF ontvangen:", req.file.originalname);

    const data = await pdfParse(req.file.buffer);

    const text = (data?.text || "").trim();
    if (!text) {
      return res.status(400).json({ error: "Geen leesbare tekst gevonden in PDF" });
    }

    // Belangrijk: newlines NIET kapotmaken
    res.json({ text });
  } catch (err) {
    console.error("❌ PDF ERROR:", err?.message || err);
    res.status(500).json({ error: "PDF verwerken mislukt" });
  }
});

/* =========================
   2) TEXT → FLASHCARDS
   ========================= */
router.post("/generate-flashcards", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({ error: "Geen tekst ontvangen" });
    }

    const flashcards = await generateFlashcardsFromText(String(text));
    res.json({ flashcards });
  } catch (err) {
    console.error("❌ FLASHCARD ERROR:", err?.message || err);
    res.status(400).json({ error: err?.message || "Flashcards genereren mislukt" });
  }
});

export default router;
