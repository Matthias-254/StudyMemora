import express from "express";
import db from "../config/db.js";
import auth, { optionalAuth } from "../middleware/auth.js";

console.log("✅ flashcardSets router geladen");

const router = express.Router();

/* ======================================================
   GET /api/flashcard-sets/schools
   💬 Haalt alle bestaande scholen op
   → gebruikt voor dropdown / autocomplete
====================================================== */
router.get("/schools", auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name FROM schools ORDER BY name ASC"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Kon scholen niet ophalen" });
  }
});

/* ======================================================
   POST /api/flashcard-sets
   💬 Nieuwe set aanmaken
   💬 School:
      - wordt opgezocht op naam
      - bestaat die niet → automatisch aangemaakt
====================================================== */
router.post("/", auth, async (req, res) => {
  const userId = req.user.id;

  const {
    title,
    description,
    subject,
    visibility,
    cards,
    school,      // school NAAM (string)
    year,
    opleiding,
  } = req.body;

  if (!title || !Array.isArray(cards) || cards.length === 0) {
    return res.status(400).json({
      message: "Titel en minstens één kaart zijn verplicht.",
    });
  }

  const isPublic = visibility === "community";
  const hasSchool = !!(school && school.trim());

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    /* ---------- 🆕 School ophalen of aanmaken ---------- */
    let schoolId = null;

    if (hasSchool) {
      const [existing] = await connection.query(
        "SELECT id FROM schools WHERE name = ?",
        [school.trim()]
      );

      if (existing.length > 0) {
        schoolId = existing[0].id;
      } else {
        const [created] = await connection.query(
          "INSERT INTO schools (name) VALUES (?)",
          [school.trim()]
        );
        schoolId = created.insertId;
      }
    }

    /* ---------- Set opslaan ---------- */
    const [setResult] = await connection.query(
      `
      INSERT INTO flashcard_sets
      (
        owner_id,
        title,
        description,
        course_name,
        is_public,
        has_school,
        school_id,
        study_year,
        programme_name,
        like_count,
        cards_count,
        created_at,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NOW(), NOW())
      `,
      [
        userId,
        title,
        description || "",
        subject || null,
        isPublic,
        hasSchool,
        schoolId,
        year || null,
        opleiding || null,
        cards.length,
      ]
    );

    const setId = setResult.insertId;

    /* ---------- Flashcards opslaan ---------- */
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (!c.question && !c.answer) continue;

      await connection.query(
        `
        INSERT INTO flashcards
        (set_id, question, answer, position, created_at, updated_at)
        VALUES (?, ?, ?, ?, NOW(), NOW())
        `,
        [setId, c.question || "", c.answer || "", i + 1]
      );
    }

    await connection.commit();

    res.status(201).json({
      id: setId,
      visibility: isPublic ? "community" : "private",
    });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: "Kon set niet opslaan." });
  } finally {
    connection.release();
  }
});

/* ======================================================
   GET /api/flashcard-sets/my
   💬 Haalt alle sets van ingelogde gebruiker op
   🆕 like_count toegevoegd
====================================================== */
router.get("/my", auth, async (req, res) => {
  const userId = req.user.id;

  const [rows] = await db.query(
    `
    SELECT
      id,
      title,
      description,
      course_name AS subject,
      is_public,
      cards_count,
      like_count,
      created_at
    FROM flashcard_sets
    WHERE owner_id = ?
      AND is_deleted = 0
    ORDER BY created_at DESC
    `,
    [userId]
  );

  res.json(
    rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      subject: row.subject,
      visibility: row.is_public ? "community" : "private",
      cardsCount: row.cards_count,
      likes: row.like_count,
      createdAt: row.created_at,
    }))
  );
});

/* ======================================================
   GET /api/flashcard-sets/:id
   💬 Haalt één set + kaarten op
   → publieke sets voor iedereen
   → private enkel voor eigenaar
====================================================== */
router.get("/:id", optionalAuth, async (req, res) => {
  const setId = Number(req.params.id);
  const userId = req.user?.id || null;

  const [[set]] = await db.query(
    `
  SELECT
    fs.id,
    fs.owner_id,
    fs.title,
    fs.description,
    fs.course_name AS subject,
    fs.is_public,
    fs.cards_count,

    fs.school_id,
    fs.study_year,
    fs.programme_name,

    s.name AS school_name 
  FROM flashcard_sets fs
  LEFT JOIN schools s ON fs.school_id = s.id
  WHERE fs.id = ?
    AND fs.is_deleted = 0
  `,
    [setId]
  );

  if (!set) {
    return res.status(404).json({ message: "Set niet gevonden." });
  }

  if (!set.is_public && set.owner_id !== userId) {
    return res.status(403).json({ message: "Geen toegang." });
  }

  const [cards] = await db.query(
    `
    SELECT id, question, answer, position
    FROM flashcards
    WHERE set_id = ?
    ORDER BY position ASC
    `,
    [setId]
  );

  res.json({
    set: {
      id: set.id,
      title: set.title,
      description: set.description,
      subject: set.subject,
      visibility: set.is_public ? "community" : "private",
      cardsCount: set.cards_count,
      schoolId: set.school_id,
      school: set.school_name,
      study_year: set.study_year,
      programme_name: set.programme_name,
    },
    cards,
  });
});

/* ======================================================
   PATCH /api/flashcard-sets/:id/visibility
   💬 Wisselt tussen privé ↔ community
====================================================== */
router.patch("/:id/visibility", auth, async (req, res) => {
  const setId = req.params.id;
  const userId = req.user.id;

  await db.query(
    `
    UPDATE flashcard_sets
    SET is_public = NOT is_public
    WHERE id = ? AND owner_id = ?
    `,
    [setId, userId]
  );

  res.json({ message: "Zichtbaarheid aangepast" });
});

  try {
    // 1. Set ophalen met owner info en school
    const [setRows] = await connection.query(
      `
      SELECT
        fs.id,
        fs.owner_id,
        fs.title,
        fs.description,
        fs.course_name AS subject,
        fs.is_public,
        fs.cards_count,
        fs.like_count,
        fs.study_year,
        fs.programme_name,
        fs.created_at,
        u.name AS owner_name,
        s.name AS school_name
      FROM flashcard_sets fs
      JOIN users u ON fs.owner_id = u.id
      LEFT JOIN schools s ON fs.school_id = s.id
      WHERE fs.id = ?
      AND fs.is_deleted = 0
      `,
      [setId]
/* ======================================================
   PUT /api/flashcard-sets/:id
   💬 Set bewerken (zelfde logica als aanmaken)
router.put("/:id", auth, async (req, res) => {
  const setId = req.params.id;
  const userId = req.user.id;

  const { title, description, subject, visibility, cards, school } = req.body;

  let schoolId = null;

  if (school && school.trim()) {
    const [[existing]] = await db.query(
      "SELECT id FROM schools WHERE name = ?",
      [school.trim()]
    );

    if (existing) {
      schoolId = existing.id;
    } else {
      const [created] = await db.query(
        "INSERT INTO schools (name) VALUES (?)",
        [school.trim()]
      );
      schoolId = created.insertId;
    }
  }

  await db.query(
    `
    UPDATE flashcard_sets
    SET
      title = ?,
      description = ?,
      course_name = ?,
      is_public = ?,
      school_id = ?,
      cards_count = ?,
      updated_at = NOW()
    WHERE id = ? AND owner_id = ?
    `,
    [
      title,
      description,
      subject,
      visibility === "community",
      schoolId,
      cards.length,
      setId,
      userId,
    ]
  );

  await db.query("DELETE FROM flashcards WHERE set_id = ?", [setId]);

    // 2. Check of user deze set heeft geliket
    let isLiked = false;
    if (userId) {
      const [likeRows] = await connection.query(
        'SELECT 1 FROM set_likes WHERE user_id = ? AND set_id = ?',
        [userId, setId]
      );
      isLiked = likeRows.length > 0;
    }

    // 3. Flashcards ophalen
    const [cards] = await connection.query(
  for (let i = 0; i < cards.length; i++) {
    await db.query(
      `
      INSERT INTO flashcards
      (set_id, question, answer, position, created_at, updated_at)
      VALUES (?, ?, ?, ?, NOW(), NOW())
      `,
      [setId, cards[i].question, cards[i].answer, i + 1]
    );

    res.json({
      set: {
        id: set.id,
        title: set.title,
        description: set.description,
        subject: set.subject,
        visibility: set.is_public ? 'community' : 'private',
        cardsCount: set.cards_count,
        likeCount: set.like_count,
        studyYear: set.study_year,
        programmeName: set.programme_name,
        schoolName: set.school_name,
        ownerName: set.owner_name,
        ownerId: set.owner_id,
        isOwner: set.owner_id === userId,
        isLiked,
        createdAt: set.created_at
      },
      cards
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Kon flashcards niet ophalen.' });
  } finally {
    connection.release();
  }

  res.json({ message: "Set bijgewerkt" });
});

/* ======================================================
   DELETE /api/flashcard-sets/:id
   💬 Soft delete (set blijft in DB)
====================================================== */
router.delete("/:id", auth, async (req, res) => {
  const setId = req.params.id;
  const userId = req.user.id;

  await db.query(
    `
    UPDATE flashcard_sets
    SET is_deleted = 1
    WHERE id = ? AND owner_id = ?
    `,
    [setId, userId]
  );

  res.json({ message: "Set verwijderd" });
});

export default router;
