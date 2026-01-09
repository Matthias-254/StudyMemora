// Express framework importeren
import express from "express";

// Multer gebruiken voor file uploads
import multer from "multer";

// Nodig om require te kunnen gebruiken in ES modules
import { createRequire } from "module";

// Functie die flashcards genereert uit tekst
import { generateFlashcardsFromText } from "../services/ai.service.js";

// Maakt require beschikbaar in deze module
const require = createRequire(import.meta.url);

// PDF parser library laden
const pdfParse = require("pdf-parse");

// Nieuwe Express router maken
const router = express.Router();

// Log om te zien dat deze router geladen is
console.log("✅ ai router geladen");

// Multer configureren
const upload = multer({
  storage: multer.memoryStorage(),        // PDF tijdelijk in RAM opslaan
  limits: { fileSize: 5 * 1024 * 1024 },   // Max 5 MB upload
});

// Endpoint: PDF omzetten naar tekst
router.post("/pdf-to-text", upload.single("pdf"), async (req, res) => {

  try {
    // Controleren of er een bestand is geüpload
    if (!req.file) {
      // Fout terugsturen als PDF ontbreekt
      return res.status(400).json({
        error: "PDF bestand ontbreekt (key moet 'pdf' zijn)"
      });
    }

    // Logt de naam van de ontvangen PDF
    console.log("📄 PDF ontvangen:", req.file.originalname);

    // PDF buffer omzetten naar tekst
    const data = await pdfParse(req.file.buffer);

    // Tekst uit PDF halen en opschonen
    const text = (data?.text || "").trim();

    // Controleren of er tekst gevonden is
    if (!text) {
      // Fout terugsturen als PDF leeg is
      return res.status(400).json({
        error: "Geen leesbare tekst gevonden in PDF"
      });
    }

    // Stuurt de tekst terug (newlines blijven behouden)
    res.json({ text });

  } catch (err) {
    // Logt serverfout
    console.error("PDF ERROR:", err?.message || err);

    // Algemene foutmelding terugsturen
    res.status(500).json({
      error: "PDF verwerken mislukt"
    });
  }
});

// Endpoint: tekst omzetten naar flashcards
router.post("/generate-flashcards", async (req, res) => {

  try {
    // Haalt tekst uit de request body
    const { text } = req.body;

    // Controleert of tekst bestaat en niet leeg is
    if (!text || !String(text).trim()) {
      // Fout terugsturen als tekst ontbreekt
      return res.status(400).json({
        error: "Geen tekst ontvangen"
      });
    }

    // Zet tekst zeker om naar een string
    const safeText = String(text);

    // Genereert flashcards uit de tekst
    const flashcards =
      await generateFlashcardsFromText(safeText);

    // Stuurt flashcards terug naar de client
    res.json({ flashcards });

  } catch (err) {
    // Logt fout bij flashcards
    console.error("FLASHCARD ERROR:", err?.message || err);

    // Stuurt foutmelding terug
    res.status(400).json({
      error: err?.message || "Flashcards genereren mislukt"
    });
  }
});

// Router beschikbaar maken voor andere bestanden
export default router;
