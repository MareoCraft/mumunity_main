export function getDayRangeMillis() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const startMs = start.getTime();
  return { startMs, endMs: startMs + 24 * 60 * 60 * 1000 };
}

export function getTodayLocalDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getMillisUntilNextMidnight() {
  const nextMidnight = new Date();
  nextMidnight.setHours(24, 0, 0, 0);
  return Math.max(1000, nextMidnight.getTime() - Date.now());
}

export function formatTime(timestamp) {
  if (!timestamp) return "Just now";
  return new Date(timestamp).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function parseDateMillis(value) {
  if (!value && value !== 0) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : 0;
  }
  return 0;
}

export function formatNotificationDate(dateValue, fallbackValue) {
  const dateMs = parseDateMillis(dateValue);
  if (dateMs > 0) return formatTime(dateMs);
  const fallbackMs = parseDateMillis(fallbackValue);
  if (fallbackMs > 0) return formatTime(fallbackMs);
  return "-";
}
