export function normalizePhone(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const hasPlus = raw.startsWith("+");
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return hasPlus ? `+${digits}` : digits;
}

export function phoneToDocId(value) {
  return normalizePhone(value).replace(/\D/g, "");
}

export function maskPhone(value) {
  const normalized = normalizePhone(value);
  if (!normalized) return "Unknown";
  const digits = normalized.replace(/\D/g, "");
  if (digits.length < 4) return normalized;
  return `******${digits.slice(-4)}`;
}
