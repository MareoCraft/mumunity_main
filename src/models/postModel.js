export function normalizePost(id, post) {
  const data = post || {};
  return {
    id,
    category: String(data.category || "General"),
    to: String(data.to || "Campus"),
    message: String(data.message || ""),
    likes: Number(data.likes || 0),
    createdAt: Number(data.createdAt || 0),
    authorId: String(data.authorId || ""),
    authorPhone: String(data.authorPhone || ""),
    authorPhoneMask: String(data.authorPhoneMask || ""),
    source: String(data.source || "web")
  };
}

export function categoryClassName(category) {
  const key = String(category || "").toLowerCase();
  if (key === "confession") return "confession";
  if (key === "question") return "question";
  if (key === "crush") return "crush";
  if (key === "shoutout") return "shoutout";
  return "";
}
