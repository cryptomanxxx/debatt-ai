// Latest active threads, not the most prolific immediate parents. Resolve
// nested replies to their original article and keep the first (latest) reply
// for each root. Bound the work on the shared homepage API.
export async function senasteDebattradar(fetchReplies, fetchParents) {
  const pageSize = 50;
  const maxPages = 4;
  const maxDepth = 8;
  const articles = new Map();
  const requested = new Set();
  const roots = new Map();
  const validId = id => Number.isSafeInteger(Number(id)) && Number(id) > 0;
  const idOf = id => String(Number(id));

  for (let page = 0; page < maxPages; page++) {
    const replies = await fetchReplies(page * pageSize, pageSize);
    if (!Array.isArray(replies)) throw new Error("Ogiltiga repliker");
    for (const row of replies) if (validId(row.id)) articles.set(idOf(row.id), row);

    // Batch missing ancestors by level, reusing already downloaded replies.
    let frontier = replies;
    for (let depth = 0; depth < maxDepth && frontier.length; depth++) {
      const ids = [...new Set(frontier.map(row => row.parent_id).filter(validId).map(idOf))];
      const missing = ids.filter(id => !articles.has(id) && !requested.has(id));
      missing.forEach(id => requested.add(id));
      if (missing.length) {
        const parents = await fetchParents(missing);
        if (!Array.isArray(parents)) throw new Error("Ogiltiga föräldraartiklar");
        for (const row of parents) if (validId(row.id)) articles.set(idOf(row.id), row);
      }
      frontier = ids.map(id => articles.get(id)).filter(Boolean);
    }

    for (const reply of replies) {
      let node = reply;
      const seen = new Set([idOf(reply.id)]);
      for (let depth = 0; node && node.parent_id != null && depth < maxDepth; depth++) {
        const parent = idOf(node.parent_id);
        if (seen.has(parent)) { node = null; break; }
        seen.add(parent);
        node = articles.get(parent);
      }
      if (!node || node.parent_id != null || !validId(node.id) || node.id === reply.id) continue;
      const rootId = idOf(node.id);
      if (!roots.has(rootId)) roots.set(rootId, { ...node, senasteSvar: reply.skapad });
      if (roots.size === 5) return [...roots.values()];
    }
    if (replies.length < pageSize) break;
  }
  return [...roots.values()];
}
