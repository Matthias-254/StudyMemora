-- StudyMemora Dummy Data
USE studymemora;

-- =============================================
-- Schools
-- =============================================
INSERT INTO schools (name) VALUES
    ('Universiteit Antwerpen'),
    ('KU Leuven'),
    ('UGent'),
    ('VUB'),
    ('Thomas More')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- =============================================
-- Users
-- =============================================
INSERT INTO users (name, email, password_hash, role, school_id, study_program) VALUES
    ('Admin User', 'admin@studymemora.be', '$2b$10$th4sPE5G28RIP5kyWKGkE.G5UiHSG.T7YACLy8TKj8ChMqhBs68JS', 'admin', 1, NULL),
    ('Test Student', 'student@studymemora.be', '$2b$10$th4sPE5G28RIP5kyWKGkE.G5UiHSG.T7YACLy8TKj8ChMqhBs68JS', 'student', 1, 'Informatica')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash);

-- =============================================
-- Flashcard Set 1
-- =============================================
INSERT INTO flashcard_sets 
(owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public)
VALUES 
(2, 'Java Basics', 'Basisconcepten van Java programmeren', TRUE, 1, 1, 'Informatica', 'Programmeren 1', TRUE);

SET @java_set_id = LAST_INSERT_ID();

-- Flashcards for Java Basics
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@java_set_id, 'Wat is een variabele?', 'Een variabele is een container voor het opslaan van data.', 1),
    (@java_set_id, 'Wat is het verschil tussen int en Integer?', 'int is een primitief type, Integer is een wrapper class.', 2),
    (@java_set_id, 'Wat doet het keyword "final"?', 'Final maakt een variabele onveranderlijk (constant).', 3),
    (@java_set_id, 'Wat is een constructor?', 'Een speciale methode die wordt aangeroepen bij het aanmaken van een object.', 4);

-- =============================================
-- Flashcard Set 2
-- =============================================
INSERT INTO flashcard_sets 
(owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public)
VALUES 
(2, 'Databases SQL', 'SQL queries en database concepten', TRUE, 1, 2, 'Informatica', 'Databases', TRUE);

SET @sql_set_id = LAST_INSERT_ID();

-- Flashcards for Databases SQL
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@sql_set_id, 'Wat doet SELECT?', 'SELECT haalt data op uit een database tabel.', 1),
    (@sql_set_id, 'Wat is een PRIMARY KEY?', 'Een unieke identifier voor elke rij in een tabel.', 2),
    (@sql_set_id, 'Wat doet JOIN?', 'JOIN combineert rijen uit twee of meer tabellen.', 3),
    (@sql_set_id, 'Wat is normalisatie?', 'Het proces van het organiseren van data om redundantie te verminderen.', 4);

-- =============================================
-- Update cards_count
-- =============================================
UPDATE flashcard_sets
SET cards_count = (
    SELECT COUNT(*) 
    FROM flashcards 
    WHERE flashcards.set_id = flashcard_sets.id
);

SELECT '✅ Dummy data succesvol geladen!' AS status;
