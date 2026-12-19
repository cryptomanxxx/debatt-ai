// Endast fristående stycken med ett känt modell-ID aktiverar en komponent.
// Inga artiklar kan välja godtyckliga URL:er, HTML eller exekverbar kod.
export function simulationId(paragraph) {
  if (typeof paragraph !== "string") return null;
  return paragraph.trim().match(/^\[\[simulation:(RE-(?:00[1-9]|01[0-5]))\]\]$/)?.[1] ?? null;
}
export function simulationCandidate(paragraph) {
  return typeof paragraph === "string" && /^\[\[simulation:/i.test(paragraph.trim());
}
export function simulationLabel(id) {
  return "Interaktiv simulering " + id;
}
