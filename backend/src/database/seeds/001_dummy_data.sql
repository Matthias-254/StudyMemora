-- StudyMemora Dummy Data 
USE studymemora;

-- =============================================
-- Schools (matching frontend dropdown)
-- =============================================
INSERT INTO schools (id, name) VALUES
    (1, 'EHB'),
    (2, 'KU Leuven'),
    (3, 'UGent'),
    (4, 'VUB'),
    (5, 'UAntwerpen')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- =============================================
-- Users from different schools
-- =============================================
INSERT INTO users (name, email, password_hash, role, school_id, study_program) VALUES
    ('Admin User', 'admin@studymemora.be', '$2b$10$th4sPE5G28RIP5kyWKGkE.G5UiHSG.T7YACLy8TKj8ChMqhBs68JS', 'admin', 1, NULL),
    ('Test Student', 'student@studymemora.be', '$2b$10$th4sPE5G28RIP5kyWKGkE.G5UiHSG.T7YACLy8TKj8ChMqhBs68JS', 'student', 1, 'Toegepaste Informatica'),
    ('Jan Peeters', 'jan@ehb.be', '$2b$10$th4sPE5G28RIP5kyWKGkE.G5UiHSG.T7YACLy8TKj8ChMqhBs68JS', 'student', 1, 'Toegepaste Informatica'),
    ('Lisa Van den Berg', 'lisa@kuleuven.be', '$2b$10$th4sPE5G28RIP5kyWKGkE.G5UiHSG.T7YACLy8TKj8ChMqhBs68JS', 'student', 2, 'Informatica'),
    ('Mohammed El Amrani', 'mohammed@ugent.be', '$2b$10$th4sPE5G28RIP5kyWKGkE.G5UiHSG.T7YACLy8TKj8ChMqhBs68JS', 'student', 3, 'Rechten'),
    ('Sophie De Wilde', 'sophie@vub.be', '$2b$10$th4sPE5G28RIP5kyWKGkE.G5UiHSG.T7YACLy8TKj8ChMqhBs68JS', 'student', 4, 'Geneeskunde'),
    ('Thomas Janssen', 'thomas@uantwerpen.be', '$2b$10$th4sPE5G28RIP5kyWKGkE.G5UiHSG.T7YACLy8TKj8ChMqhBs68JS', 'student', 5, 'Economie')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash);

-- =============================================
-- EHB - Toegepaste Informatica Sets
-- =============================================
INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (2, 'Java Basics', 'Basisconcepten van Java programmeren', TRUE, 1, 1, 'Toegepaste Informatica', 'Programmeren 1', TRUE, 15);
SET @set1 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set1, 'Wat is een variabele?', 'Een variabele is een container voor het opslaan van data.', 1),
    (@set1, 'Wat is het verschil tussen int en Integer?', 'int is een primitief type, Integer is een wrapper class.', 2),
    (@set1, 'Wat doet het keyword "final"?', 'Final maakt een variabele onveranderlijk (constant).', 3),
    (@set1, 'Wat is een constructor?', 'Een speciale methode die wordt aangeroepen bij het aanmaken van een object.', 4);

INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (2, 'Web Development Basics', 'HTML, CSS en JavaScript fundamentals', TRUE, 1, 1, 'Toegepaste Informatica', 'Web Development', TRUE, 23);
SET @set2 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set2, 'Wat is HTML?', 'HyperText Markup Language - de structuur van webpaginas.', 1),
    (@set2, 'Wat is CSS?', 'Cascading Style Sheets - voor styling van webpaginas.', 2),
    (@set2, 'Wat is het DOM?', 'Document Object Model - een boomstructuur van HTML elementen.', 3);

INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (2, 'Databases SQL', 'SQL queries en database concepten', TRUE, 1, 2, 'Toegepaste Informatica', 'Databases', TRUE, 31);
SET @set3 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set3, 'Wat doet SELECT?', 'SELECT haalt data op uit een database tabel.', 1),
    (@set3, 'Wat is een PRIMARY KEY?', 'Een unieke identifier voor elke rij in een tabel.', 2),
    (@set3, 'Wat doet JOIN?', 'JOIN combineert rijen uit twee of meer tabellen.', 3),
    (@set3, 'Wat is normalisatie?', 'Het proces van het organiseren van data om redundantie te verminderen.', 4);

-- =============================================
-- KU Leuven - Informatica Sets
-- =============================================
INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (3, 'Algoritmen & Datastructuren', 'Sorteren, zoeken en complexiteit', TRUE, 2, 2, 'Informatica', 'Algoritmen', TRUE, 45);
SET @set4 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set4, 'Wat is Big O notatie?', 'Een manier om de tijdscomplexiteit van algoritmen uit te drukken.', 1),
    (@set4, 'Wat is de complexiteit van binary search?', 'O(log n)', 2),
    (@set4, 'Wat is een linked list?', 'Een datastructuur waarbij elk element een pointer naar het volgende bevat.', 3),
    (@set4, 'Wat is recursie?', 'Een functie die zichzelf aanroept.', 4),
    (@set4, 'Wat is het verschil tussen stack en queue?', 'Stack is LIFO (Last In First Out), Queue is FIFO (First In First Out).', 5);

INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (3, 'Machine Learning Intro', 'Supervised en unsupervised learning basics', TRUE, 2, 3, 'Informatica', 'Machine Learning', TRUE, 67);
SET @set5 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set5, 'Wat is supervised learning?', 'Leren met gelabelde data (input-output paren).', 1),
    (@set5, 'Wat is overfitting?', 'Wanneer een model te goed past op trainingsdata maar slecht generaliseert.', 2),
    (@set5, 'Wat is een neural network?', 'Een model geïnspireerd door het menselijk brein met lagen van neuronen.', 3);

-- =============================================
-- UGent - Rechten Sets
-- =============================================
INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (4, 'Burgerlijk Recht', 'Basisprincipes van het Belgisch burgerlijk recht', TRUE, 3, 1, 'Rechten', 'Inleiding Recht', TRUE, 28);
SET @set6 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set6, 'Wat is een overeenkomst?', 'Een wilsovereenstemming tussen partijen die rechtsgevolgen creëert.', 1),
    (@set6, 'Wat is aansprakelijkheid?', 'De verplichting om schade te vergoeden die men aan anderen heeft toegebracht.', 2),
    (@set6, 'Wat is eigendomsrecht?', 'Het meest volledige recht om van een zaak te genieten en erover te beschikken.', 3);

INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (4, 'Strafrecht Begrippen', 'Belangrijke termen in het strafrecht', TRUE, 3, 2, 'Rechten', 'Strafrecht', TRUE, 19);
SET @set7 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set7, 'Wat is opzet?', 'De wil om een strafbaar feit te plegen met kennis van de gevolgen.', 1),
    (@set7, 'Wat is noodweer?', 'Zelfverdediging tegen een onmiddellijke en onrechtmatige aanval.', 2),
    (@set7, 'Wat is recidive?', 'Herhaling van een misdrijf na eerdere veroordeling.', 3);

-- =============================================
-- VUB - Geneeskunde Sets
-- =============================================
INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (5, 'Anatomie Basis', 'Structuur van het menselijk lichaam', TRUE, 4, 1, 'Geneeskunde', 'Anatomie', TRUE, 52);
SET @set8 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set8, 'Hoeveel botten heeft een volwassen mens?', '206 botten.', 1),
    (@set8, 'Wat is het grootste orgaan?', 'De huid.', 2),
    (@set8, 'Wat doet het hart?', 'Pompt bloed door het lichaam via het cardiovasculair systeem.', 3),
    (@set8, 'Wat zijn de 4 hartkamers?', 'Linker/rechter atrium en linker/rechter ventrikel.', 4);

INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (5, 'Farmacologie Intro', 'Basis medicijnwerking', TRUE, 4, 2, 'Geneeskunde', 'Farmacologie', TRUE, 38);
SET @set9 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set9, 'Wat is farmacokinetiek?', 'Wat het lichaam doet met het medicijn (absorptie, distributie, metabolisme, excretie).', 1),
    (@set9, 'Wat is farmacodynamiek?', 'Wat het medicijn doet met het lichaam (effect en werkingsmechanisme).', 2),
    (@set9, 'Wat is een bijwerking?', 'Een ongewenst effect van een medicijn naast het therapeutisch effect.', 3);

-- =============================================
-- UAntwerpen - Economie Sets
-- =============================================
INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (6, 'Micro-economie', 'Vraag, aanbod en marktwerking', TRUE, 5, 1, 'Economie', 'Economie 1', TRUE, 33);
SET @set10 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set10, 'Wat is de wet van vraag en aanbod?', 'Prijzen stijgen bij meer vraag dan aanbod en dalen bij meer aanbod dan vraag.', 1),
    (@set10, 'Wat is elasticiteit?', 'De mate waarin vraag of aanbod reageert op prijsveranderingen.', 2),
    (@set10, 'Wat is een monopolie?', 'Een markt met slechts één aanbieder.', 3);

INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (6, 'Marketing Strategie', 'De 4 Ps en marketingconcepten', TRUE, 5, 2, 'Economie', 'Marketing', TRUE, 41);
SET @set11 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set11, 'Wat zijn de 4 Ps van marketing?', 'Product, Prijs, Plaats, Promotie.', 1),
    (@set11, 'Wat is marktsegmentatie?', 'Het opdelen van een markt in groepen met vergelijkbare behoeften.', 2),
    (@set11, 'Wat is een USP?', 'Unique Selling Proposition - wat jouw product uniek maakt.', 3),
    (@set11, 'Wat is B2B vs B2C?', 'Business-to-Business vs Business-to-Consumer.', 4);

INSERT INTO flashcard_sets (owner_id, title, description, has_school, school_id, study_year, programme_name, course_name, is_public, like_count)
VALUES (6, 'Boekhouden Basis', 'Debet, credit en jaarrekening', TRUE, 5, 1, 'Economie', 'Boekhouden', TRUE, 27);
SET @set12 = LAST_INSERT_ID();
INSERT INTO flashcards (set_id, question, answer, position) VALUES
    (@set12, 'Wat is debet?', 'De linkerkant van een rekening - toename van activa of afname van passiva.', 1),
    (@set12, 'Wat is credit?', 'De rechterkant van een rekening - afname van activa of toename van passiva.', 2),
    (@set12, 'Wat is een balans?', 'Een overzicht van bezittingen (activa) en schulden (passiva) op een bepaald moment.', 3);

-- =============================================
-- Update cards_count for all sets
-- =============================================
UPDATE flashcard_sets
SET cards_count = (
    SELECT COUNT(*)
    FROM flashcards
    WHERE flashcards.set_id = flashcard_sets.id
);

SELECT '✅ Dummy data succesvol geladen!' AS status;
SELECT CONCAT('📚 ', COUNT(*), ' flashcard sets aangemaakt') AS info FROM flashcard_sets;
SELECT CONCAT('🎴 ', COUNT(*), ' flashcards aangemaakt') AS info FROM flashcards;

-- =============================================
-- Dummy data: contact_messages
-- =============================================
INSERT INTO contact_messages (subject, email, message, status)
VALUES
    (
        'Probleem met inloggen',
        'student1@ehb.be',
        'Ik kan niet meer inloggen met mijn account sinds gisteren. Kunnen jullie dit nakijken?',
        'new'
    ),
    (
        'Vraag over flashcards',
        'lisa@kuleuven.be',
        'Is het mogelijk om flashcards te delen met vrienden die geen account hebben?',
        'read'
    ),
    (
        'Bug gevonden',
        'jan@ehb.be',
        'Bij het liken van een flashcard set loopt de pagina soms vast.',
        'new'
    ),
    (
        'Account verwijderen',
        'thomas@uantwerpen.be',
        'Ik zou graag mijn account laten verwijderen. Wat is de procedure?',
        'archived'
    );

-- =============================================
-- Dummy data: reports
-- =============================================
INSERT INTO reports (id, set_id, reporter_id, message, status, created_at)
VALUES
    (1,  @set1,  3, 'Inhoud klopt niet', 'resolved', NOW()),
    (3,  @set2,  4, 'Onvolledig', 'in_review', NOW()),
    (5,  @set3,  2, 'Spam', 'resolved', NOW()),
    (7,  @set4,  5, 'Onjuist', 'in_review', NOW()),
    (10, @set6,  2, 'Onzin inhoud', 'open', NOW());

-- =============================================
-- Dummy data: warnings
-- =============================================
INSERT INTO warnings (report_id, user_id, message)
VALUES
    (1, 2, 'Je hebt ongepaste flashcard content geplaatst. Gelieve dit te corrigeren.'),
    (1, 2, 'Tweede waarschuwing: aanhoudende ongepaste inhoud!'),
    (3, 4, 'Onjuiste informatie gemeld door meerdere gebruikers. Graag nakijken.'),
    (5, 3, 'Flashcards bevatten spam-achtig gedrag.'),
    (7, 6, 'Academisch misbruik vermoed: inhoud komt van betaalde samenvattingen.');
