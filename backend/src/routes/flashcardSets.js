// routes/flashcardSets.js
import express from 'express';
import db from '../config/db.js';
import auth from '../middleware/auth.js';

console.log('✅ flashcardSets router geladen');

const router = express.Router();
// POST /api/flashcard-sets
// Body:
// {
//   title: string,
//   description: string,
//   subject: string,        // dropdown of 'Andere' tekst
//   visibility: "private" | "community",
//   cards: [{ question, answer }, ...]
// }
router.post('/', auth, async (req, res) => {
  const userId = req.user.id;
  const { title, description, subject, visibility, cards, school, year, opleiding } = req.body;
  console.log('POST /api/flashcard-sets body:', req.body);
  if (!title || !Array.isArray(cards) || cards.length === 0) {
    return res
      .status(400)
      .json({ message: 'Titel en minstens één kaart zijn verplicht.' });
  }

  const isPublic = visibility === 'community';
  const hasSchool = !!(school && school.trim());

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // 1. School opslaan of ophalen (als ingevuld)
    let schoolId = null;
    if (hasSchool) {
      const [existingSchool] = await connection.query(
        'SELECT id FROM schools WHERE name = ?',
        [school.trim()]
      );
      if (existingSchool.length > 0) {
        schoolId = existingSchool[0].id;
      } else {
        const [schoolResult] = await connection.query(
          'INSERT INTO schools (name) VALUES (?)',
          [school.trim()]
        );
        schoolId = schoolResult.insertId;
      }
    }

    // 2. Set opslaan
    const [setResult] = await connection.query(
      `
      INSERT INTO flashcard_sets
      (owner_id, title, description, course_name, is_public,
       has_school, school_id, study_year, programme_name,
       like_count, cards_count, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NOW(), NOW())
      `,
      [
        userId,
        title,
        description || '',
        subject || null,
        isPublic,
        hasSchool,
        schoolId,
        year ? parseInt(year) : null,
        opleiding || null,
        cards.length
      ]
    );

    const setId = setResult.insertId;

    // 2. Kaarten opslaan
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      if (!card.question && !card.answer) continue;

      await connection.query(
        `
        INSERT INTO flashcards
        (set_id, question, answer, position, created_at, updated_at)
        VALUES (?, ?, ?, ?, NOW(), NOW())
        `,
        [
          setId,
          card.question || '',
          card.answer || '',
          i + 1
        ]
      );
    }

    await connection.commit();

    res.status(201).json({
      id: setId,
      title,
      description,
      subject,
      visibility: isPublic ? 'community' : 'private',
      cardsCount: cards.length
    });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: 'Kon set niet opslaan.' });
  } finally {
    connection.release();
  }
});

// GET /api/flashcard-sets/my
router.get('/my', auth, async (req, res) => {
    const userId = req.user.id;
    const connection = await db.getConnection();
  
    try {
      const [rows] = await connection.query(
        `
        SELECT id, title, description, course_name AS subject,
               is_public, cards_count, created_at
        FROM flashcard_sets
        WHERE owner_id = ?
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
          visibility: row.is_public ? 'community' : 'private',
          cardsCount: row.cards_count,
          createdAt: row.created_at
        }))
      );
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Kon sets niet ophalen.' });
    } finally {
      connection.release();
    }
  });
  
  // GET /api/flashcard-sets/community
router.get('/community', auth, async (req, res) => {
    const connection = await db.getConnection();
  
    try {
      const [rows] = await connection.query(
        `
        SELECT fs.id,
               fs.title,
               fs.description,
               fs.course_name AS subject,
               fs.cards_count,
               fs.like_count,
               fs.created_at,
               u.name AS owner_name
        FROM flashcard_sets fs
        JOIN users u ON u.id = fs.owner_id
        WHERE fs.is_public = 1
        ORDER BY fs.created_at DESC
        `
      );
  
      res.json(
        rows.map((row) => ({
          id: row.id,
          title: row.title,
          description: row.description,
          subject: row.subject,
          cardsCount: row.cards_count,
          likes: row.like_count,
          ownerName: row.owner_name,
          createdAt: row.created_at
        }))
      );
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Kon community sets niet ophalen.' });
    } finally {
      connection.release();
    }
  });
  
router.get('/test', (req, res) => {
  res.json({ ok: true, message: 'flashcardSets router werkt ✅' });
});

// 2) DB test route (optioneel)
router.get('/db-test', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 + 1 AS result');
    res.json({
      ok: true,
      message: 'DB connectie werkt ✅',
      result: rows[0].result
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      ok: false,
      message: 'Fout bij verbinden met database',
      error: err.message
    });
  }
});

  

export default router;
