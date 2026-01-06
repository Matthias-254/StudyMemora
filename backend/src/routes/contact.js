
import express from "express";


import db from "../config/db.js";


const router = express.Router();

//iemand verstuurt contactform deze route aangesproken //
 
 
router.post("/contact", async (req, res) => {
  // We halen de waarden uit de request body
  const { subject, email, message } = req.body;

 
 
  if (!subject?.trim() || !email?.trim() || !message?.trim()) {
    // 1 van velden weg = 400 (Bad Request)
    return res.status(400).json({ error: "Alle velden zijn verplicht." });
  }

  try {
    
    await db.query(
      `
      INSERT INTO contact_messages (subject, email, message)
      VALUES (?, ?, ?)
      `,
      [
        subject.trim(), 
        email.trim(),   
        message.trim()  
      ]
    );

    //  success response terug als alles goe
    res.status(201).json({ ok: true });
  } catch (err) {
   
    console.error("POST /api/contact error:", err);

    // 500 (Internal Server Error) naar de frontend
    res.status(500).json({ error: "Contactformulier opslaan mislukt." });
  }
});


export default router;
