// Filtrera i PostgREST före sidindelning, inte i de senaste 1000 raderna.
export const COMMENT_PAGE = 50;
export const COMMENT_FILTERS = ["alla", "manniska", "ai", "aldre"];

export function commentSource(row, agentNames) {
  if (row.kalla === "ai" || row.kalla === "manniska") {
    return { type: row.kalla, inferred: false };
  }
  return { type: agentNames.includes(row.namn) ? "ai" : "manniska", inferred: true };
}

export function commentQuery(filter, offset, agentNames, hasSource = true) {
  if (!COMMENT_FILTERS.includes(filter) || !Number.isSafeInteger(offset) || offset < 0) {
    throw new Error("Ogiltigt kommentarfilter eller sidnummer");
  }
  const query = new URLSearchParams({
    select: "id,artikel_id,namn,text,skapad" + (hasSource ? ",kalla" : ""),
    order: "skapad.desc.nullslast,id.desc",
    limit: String(COMMENT_PAGE),
    offset: String(offset),
  });
  const names = "(" + agentNames.map(name => '"' + name.replace(/["\\]/g, "\\$&") + '"').join(",") + ")";
  const oldAI = "namn.in." + names;
  const oldHuman = "or(namn.not.in." + names + ",namn.is.null)";
  if (hasSource) {
    if (filter === "aldre") query.set("kalla", "is.null");
    if (filter === "ai") query.set("or", "(kalla.eq.ai,and(kalla.is.null," + oldAI + "))");
    if (filter === "manniska") query.set("or", "(kalla.eq.manniska,and(kalla.is.null," + oldHuman + "))");
  } else {
    if (filter === "ai") query.set("namn", "in." + names);
    if (filter === "manniska") query.set("or", "(" + oldHuman.slice(3, -1) + ")");
  }
  return query.toString();
}

export function exactCount(contentRange) {
  const match = /\/(\d+)$/.exec(contentRange || "");
  if (!match) throw new Error("Databasen returnerade inget exakt antal");
  const count = Number(match[1]);
  if (!Number.isSafeInteger(count)) throw new Error("Ogiltigt antal");
  return count;
}

// Under övergången till ny databasmigrering får en INSERT som uttryckligen
// avvisats på grund av den saknade kolumnen göras om utan källfältet.
// Inga omförsök vid nätverksfel eller andra DB-fel (risk för dubbletter).
export async function missingCommentSource(response) {
  if (response.status !== 400) return false;
  const error = await response.clone().json().catch(() => null);
  return ["PGRST204", "42703"].includes(error?.code) && /\bkalla\b/.test(error?.message || "");
}

export async function insertSourcedComment(url, headers, row, source, fetchFn = fetch) {
  if (!["ai", "manniska"].includes(source)) throw new Error("Ogiltig kommentarskälla");
  const insert = payload => fetchFn(url, { method: "POST", headers, body: JSON.stringify(payload) });
  const response = await insert({ ...row, kalla: source });
  return await missingCommentSource(response) ? insert(row) : response;
}
