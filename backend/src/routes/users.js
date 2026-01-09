import express from 'express';
import db from '../config/db.js';
import { authenticateJWT, requireAdmin } from '../routes/auth.js';
import bcrypt from "bcrypt";

console.log('✅ users router geladen');

const router = express.Router();

// GET /api/users — haalt alle gebruikers op (admin)
router.get('/', authenticateJWT, requireAdmin, async (req, res) => {
  try {
    // Query haalt basis info van gebruikers
    const [rows] = await db.query(`
      SELECT 
        id,
        name,
        email,
        role,
        is_blocked,
        created_at
      FROM users
      ORDER BY created_at DESC
    `);

    // Format voor frontend: blok status als tekst
    const users = rows.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.is_blocked ? 'Geblokkeerd' : 'Actief',
      createdAt: user.created_at
    }));

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Kon gebruikers niet ophalen.' });
  }
});

// PATCH /api/users/:id/status — blokkeer/deblokkeer gebruiker
router.patch('/:id/status', authenticateJWT, requireAdmin, async (req, res) => {
  const userId = req.params.id;

  try {
    // Check huidige blokkeerstatus
    const [rows] = await db.query(
      'SELECT is_blocked FROM users WHERE id = ?',
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Gebruiker niet gevonden.' });
    }

    // Toggle waarde
    const newValue = rows[0].is_blocked ? 0 : 1;

    // Update status in DB
    await db.query(
      'UPDATE users SET is_blocked = ? WHERE id = ?',
      [newValue, userId]
    );

    res.json({
      id: userId,
      status: newValue ? 'Geblokkeerd' : 'Actief'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Kon status niet wijzigen.' });
  }
});

// GET /api/users/me — haalt info van ingelogde gebruiker op
router.get("/me", authenticateJWT, async (req, res) => {
  const [rows] = await db.query(
    `
    SELECT 
      u.id,
      u.name,
      u.email,
      u.study_program,
      u.created_at,
      s.name AS school_name
    FROM users u
    LEFT JOIN schools s ON u.school_id = s.id
    WHERE u.id = ?
    `,
    [req.user.id]
  );

  res.json(rows[0]);
});

// GET /api/users/profile-options — opties voor profiel (scholen & opleidingen)
router.get("/profile-options", authenticateJWT, async (req, res) => {
  // Unieke schoolnamen ophalen
  const [schools] = await db.query(`
    SELECT DISTINCT s.name
    FROM flashcard_sets fs
    JOIN schools s ON fs.school_id = s.id
    WHERE fs.is_public = 1
  `);

  // Unieke opleidingen ophalen
  const [programmes] = await db.query(`
    SELECT DISTINCT programme_name
    FROM flashcard_sets
    WHERE is_public = 1
      AND programme_name IS NOT NULL
  `);

  res.json({
    schools: schools.map(s => s.name),
    programmes: programmes.map(p => p.programme_name),
  });
});

// PUT /api/users/me — update profiel (met wachtwoordcontrole)
router.put("/me", authenticateJWT, async (req, res) => {
  const { name, email, school, study_program, password } = req.body;

  // Wachtwoord vereist voor gevoelige wijzigingen
  if (!password) {
    return res.status(400).json({ message: "Wachtwoord is verplicht" });
  }

  // Controleer wachtwoord
  const [userRows] = await db.query(
    "SELECT password_hash FROM users WHERE id = ?",
    [req.user.id]
  );

  const valid = await bcrypt.compare(password, userRows[0].password_hash);
  if (!valid) {
    return res.status(403).json({ message: "Wachtwoord incorrect" });
  }

  // School opslaan/aanmaken indien nodig
  let schoolId = null;

  if (school && school.trim() !== "") {
    const [rows] = await db.query(
      "SELECT id FROM schools WHERE name = ?",
      [school.trim()]
    );

    if (rows.length > 0) {
      schoolId = rows[0].id;
    } else {
      const [result] = await db.query(
        "INSERT INTO schools (name) VALUES (?)",
        [school.trim()]
      );
      schoolId = result.insertId;
    }
  }

  // Profiel updaten
  await db.query(
    `
    UPDATE users 
    SET name = ?, email = ?, school_id = ?, study_program = ?
    WHERE id = ?
    `,
    [name, email, schoolId, study_program || null, req.user.id]
  );

  res.json({ message: "Profiel succesvol bijgewerkt" });
});

// DELETE /api/users/me — verwijdert eigen account
router.delete("/me", authenticateJWT, async (req, res) => {
  const { password } = req.body;

  // Verifieer wachtwoord
  const [rows] = await db.query(
    "SELECT password_hash FROM users WHERE id = ?",
    [req.user.id]
  );

  const valid = await bcrypt.compare(password, rows[0].password_hash);
  if (!valid) return res.status(403).json({ message: "Wachtwoord fout" });

  // Gebruik transaction voor consistente cleanup
  await db.query("START TRANSACTION");

  try {
    // Verwijder sets + gerelateerde data
    await db.query("DELETE FROM flashcards WHERE set_id IN (SELECT id FROM flashcard_sets WHERE owner_id = ?)", [req.user.id]);
    await db.query("DELETE FROM flashcard_sets WHERE owner_id = ?", [req.user.id]);
    await db.query("DELETE FROM favorite_searches WHERE user_id = ?", [req.user.id]);
    await db.query("DELETE FROM set_likes WHERE user_id = ?", [req.user.id]);
    await db.query("DELETE FROM users WHERE id = ?", [req.user.id]);

    await db.query("COMMIT");
    res.json({ message: "Account verwijderd" });
  } catch (err) {
    await db.query("ROLLBACK");
    res.status(500).json({ message: "Verwijderen mislukt" });
  }
});

// GET /api/users/dashboard/stats — statistieken voor gebruiker
router.get("/dashboard/stats", authenticateJWT, async (req, res) => {
  const userId = req.user.id;

  // Aantal gemaakte sets
  const [[sets]] = await db.query(
    "SELECT COUNT(*) AS count FROM flashcard_sets WHERE owner_id = ?",
    [userId]
  );

  // Likes ontvangen op eigen sets
  const [[likes]] = await db.query(
    `
    SELECT COUNT(sl.set_id) AS count
    FROM set_likes sl
    JOIN flashcard_sets fs ON fs.id = sl.set_id
    WHERE fs.owner_id = ?
    `,
    [userId]
  );

  res.json({
    setsCreated: sets.count,
    likesReceived: likes.count,
  });
});

// GET /api/users/dashboard/favorites — favoriete sets ophalen
router.get("/dashboard/favorites", authenticateJWT, async (req, res) => {
  const userId = req.user.id;

  // Haalt recente likes op + set details
  const [rows] = await db.query(
    `
    SELECT 
      fs.id,
      fs.title,
      fs.description,
      fs.programme_name,
      fs.cards_count,
      u.name AS owner_name
    FROM set_likes sl
    JOIN flashcard_sets fs ON fs.id = sl.set_id
    JOIN users u ON fs.owner_id = u.id
    WHERE sl.user_id = ?
      AND fs.is_public = 1
    ORDER BY sl.created_at DESC
    LIMIT 6
    `,
    [userId]
  );

  res.json(rows);
});

export default router;
