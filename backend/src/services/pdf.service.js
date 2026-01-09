// Maakt tekst uit een PDF proper en leesbaar
function cleanupPdfText(text) {
  return String(text || "")          // Zorgt dat text altijd een string is
    .replace(/\r/g, "")              // Verwijdert \r (Windows line breaks)

    // Plakt afgebroken woorden aan elkaar (bv. geheu-\n gen → geheugen)
    .replace(/(\w)-\n(\w)/g, "$1$2")

    // Meer dan 2 nieuwe regels → max 2
    .replace(/\n{3,}/g, "\n\n")

    // Meerdere spaties/tabs → 1 spatie
    .replace(/[ \t]+/g, " ")

    .trim();                         // Spaties voor en achter verwijderen
}

// Haalt tekst uit een PDF-bestand
export async function extractTextFromPDF(buffer) {

  // Laadt pdf-parse dynamisch
  const pdfParse = (await import("pdf-parse")).default;

  // Leest de PDF-inhoud uit de buffer
  const data = await pdfParse(buffer);

  // Geeft opgeschoonde PDF-tekst terug
  return cleanupPdfText(data.text || "");
}
