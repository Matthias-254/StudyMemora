import express from "express";
import multer from "multer";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse"); // ✅ juiste manier (ESM + CommonJS)

const router = express.Router();
console.log("✅ ai router geladen");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

/* =========================
   1️⃣ PDF → TEXT
   ========================= */
router.post("/pdf-to-text", upload.single("pdf"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "PDF bestand ontbreekt" });
    }

    console.log("📄 PDF ontvangen:", req.file.originalname);

    const data = await pdfParse(req.file.buffer);

    if (!data.text || !data.text.trim()) {
      return res
        .status(400)
        .json({ error: "Geen leesbare tekst gevonden in PDF" });
    }

    res.json({
      text: data.text.trim(),
    });
  } catch (err) {
    console.error("❌ PDF ERROR:", err);
    res.status(500).json({ error: "PDF verwerken mislukt" });
  }
});

/* =========================
   2️⃣ TEXT → FLASHCARDS (AI MOCK)
   ========================= */
router.post("/generate-flashcards", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Geen tekst ontvangen" });
    }

    // 🧠 Simpele mock AI (werkt 100%)
    const lines = text
      .split("\n")
      .map(l => l.trim())
      .filter(l => l.length > 10);

    const flashcards = lines.slice(0, 10).map((line) => ({
      question: `Wat betekent: "${line}"?`,
      answer: line,
    }));

    res.json({ flashcards });
  } catch (err) {
    console.error("❌ AI ERROR:", err);
    res.status(500).json({ error: "AI generatie mislukt" });
  }
});

export default router;
