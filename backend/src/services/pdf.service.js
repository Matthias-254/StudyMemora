function cleanupPdfText(text) {
  return String(text || "")
    .replace(/\r/g, "")
    // woordafbreking: "geheu-\n gen" -> "geheugen"
    .replace(/(\w)-\n(\w)/g, "$1$2")
    // behoud newlines (niet alles samenplakken)
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

export async function extractTextFromPDF(buffer) {
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  return cleanupPdfText(data.text || "");
}
