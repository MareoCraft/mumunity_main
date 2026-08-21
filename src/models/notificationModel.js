export function normalizeNotification(id, row) {
  const data = row || {};
  return {
    id,
    adminName: String(data.adminName || "Admin"),
    message: String(data.message || ""),
    createdAt: Number(data.createdAt || 0),
    dateMs: Number(data.dateMs || 0)
  };
}
