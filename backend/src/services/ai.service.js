const OLLAMA_URL = "http://localhost:11434/api/generate";

/* =========================
   TEKST OPSCHONEN (STRUCTUUR BEWAREN)
   - NOOIT \n\n → \n maken!
   ========================= */
function cleanText(text) {
  return String(text)
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

/* =========================
   QA DETECTIE
   ========================= */
function hasQA(text) {
  return text.includes("VRAAG:") && text.includes("ANTWOORD:");
}

/* =========================
   QA EXTRACTIE (ROBUST)
   Werkt met:
   - VRAAG: ... \n ANTWOORD: ...
   - geen lege lijn nodig
   - stopt bij volgende VRAAG:
   ========================= */
function extractFlashcardsFromQA(text) {
  const regex = /VRAAG:\s*([\s\S]*?)\s*ANTWOORD:\s*([\s\S]*?)(?=\s*VRAAG:|$)/gi;

  const cards = [];
  let match;

  while ((match = regex.exec(text)) !== null) {
    const question = (match[1] || "").trim();
    const answer = (match[2] || "").trim();
    if (!question || !answer) continue;

    cards.push({ question, answer });
  }

  if (cards.length === 0) {
    throw new Error("QA-structuur gevonden maar geen geldige VRAAG/ANTWOORD-paren.");
  }

  // max 8 kaarten
  return cards.slice(0, 8);
}

/* =========================
   JSON VEILIG PARSEN (AI)
   ========================= */
function parseAIJson(raw) {
  if (!raw) throw new Error("AI gaf geen antwoord");

  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\[[\s\S]*\]/);
    if (!match) throw new Error("AI gaf geen geldige JSON terug");
    return JSON.parse(match[0]);
  }
}

/* =========================
   AI RESULT VALIDATIE
   ========================= */
function cleanAIFlashcards(cards) {
  if (!Array.isArray(cards)) throw new Error("AI antwoord is geen array");

  const cleaned = cards
    .map((c) => ({
      question: String(c?.question || "").trim(),
      answer: String(c?.answer || "").trim(),
    }))
    .filter((c) => c.question && c.answer && c.question !== c.answer)
    .filter((c) => !/wat betekent/i.test(c.question));

  if (cleaned.length < 2) throw new Error("AI maakte geen bruikbare flashcards");

  return cleaned.slice(0, 8);
}

/* =========================
   HOOFDFUNCTIE
   ========================= */
export async function generateFlashcardsFromText(text) {
  const cleanedText = cleanText(text);

  if (cleanedText.length < 30) {
    throw new Error("Te weinig tekst");
  }

  // ✅ PAD 1: QA → REGEX (GEEN AI)
  if (hasQA(cleanedText)) {
    console.log("📘 QA-modus actief → regex extractie");
    return extractFlashcardsFromQA(cleanedText);
  }

  // ✅ PAD 2: LEERSTOF → AI
  console.log("🤖 AI-modus actief");

  const MAX_CHARS = 3500;
  const limitedText =
    cleanedText.length > MAX_CHARS ? cleanedText.slice(0, MAX_CHARS) : cleanedText;

  const prompt = `
Je bent een IT-studiecoach.

Maak 5 tot 8 INHOUDELIJKE STUDIE-FLASHCARDS uit de tekst.

REGELS:
- Gebruik ALLEEN info uit de tekst
- GEEN letterlijke herhaling
- GEEN "Wat betekent"
- Vraag en antwoord mogen NIET hetzelfde zijn
- Antwoord is duidelijk en in eigen woorden

FORMAAT (ALLEEN JSON):
[
  { "question": "...", "answer": "..." }
]

TEKST:
${limitedText}
`.trim();

  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3.2",
      prompt,
      stream: false,
      options: {
        temperature: 0.1,
        num_predict: 600,
      },
    }),
  });

  if (!response.ok) {
    throw new Error("Ollama server fout");
  }

  const data = await response.json();
  const parsed = parseAIJson(data.response);

  return cleanAIFlashcards(parsed);
}
