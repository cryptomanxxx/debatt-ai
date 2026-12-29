// Taggar redigeras som kommaseparerad text i adminpanelen.
export const MAX_TAGGAR = 10;

export function tolkaTaggar(text) {
  const taggar = [];
  for (const del of String(text ?? "").split(",")) {
    const tagg = del.trim().replace(/^#+/, "").replace(/\s+/g, " ").trim().slice(0, 60);
    if (tagg && !taggar.some(t => t.toLowerCase() === tagg.toLowerCase())) taggar.push(tagg);
  }
  return taggar.slice(0, MAX_TAGGAR);
}
