function toHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function simpleHash(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

export function randomSaltHex() {
  const bytes = new Uint8Array(16);
  if (window.crypto && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    return toHex(bytes);
  }
  return `${Date.now()}${Math.floor(Math.random() * 100000)}`;
}

export async function hashPassword(password, saltHex) {
  const source = `${String(saltHex || "")}:${String(password || "")}`;
  if (window.crypto && crypto.subtle) {
    const data = new TextEncoder().encode(source);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return toHex(new Uint8Array(digest));
  }
  return `fallback_${simpleHash(source)}`;
}
