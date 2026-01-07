const OLLAMA_URL = "http://localhost:11434/api/generate";

/**
 * Genereert flashcards (vraag/antwoord) uit platte tekst
 * via Ollama + llama3.2
 */
export async function generateFlashcardsFromText(text) {
  if (!text || typeof text !== "string") {
    throw new Error("Invalid text input for AI generation");
  }

  const prompt = `
Je bent een betrouwbare studeerassistent voor IT-studenten.
Je taak is om studeer-flashcards te maken.

REGELS:
- Gebruik correcte IT-kennis
- Verzinnen mag NIET
- Baseer antwoorden strikt op de gegeven tekst
- Geef ALLEEN geldige JSON terug
- GEEN uitleg, GEEN markdown, GEEN extra tekst
- Maximaal 10 flashcards

FORMAAT (exact zo):
[
  { "question": "...", "answer": "..." }
]

TEKST:
${text}
`;

  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama3.2",
      prompt,
      stream: false,
    }),
  });

  if (!response.ok) {
    throw new Error("Ollama request failed");
  }

  const data = await response.json();

  /*
    Ollama stuurt het antwoord terug als platte tekst.
    We verwachten dat dit geldige JSON is.
  */
  try {
    return JSON.parse(data.response);
  } catch (error) {
    console.error("Ongeldig JSON antwoord van AI:", data.response);
    throw new Error("AI returned invalid JSON");
  }
}
