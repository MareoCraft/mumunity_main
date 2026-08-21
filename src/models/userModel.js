import { BLOCKED_USER_DEFAULT_MESSAGE } from "../config/appConfig";
import { normalizePhone } from "../utils/phone";

export function normalizeAuthUser(user) {
  return {
    name: String(user?.name || "Student"),
    email: String(user?.email || ""),
    phone: normalizePhone(user?.phone || ""),
    isBlocked: user?.isBlocked === true,
    blockMessage: String(user?.blockMessage || "").trim()
  };
}

export function isUserBlocked(user) {
  return !!(user && user.isBlocked === true);
}

export function resolveBlockedMessage(user) {
  const message = String(user?.blockMessage || "").trim();
  return message || BLOCKED_USER_DEFAULT_MESSAGE;
}
