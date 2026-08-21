import { AUTH_STORAGE_KEY, LIKED_POSTS_STORAGE_KEY, THEME_STORAGE_KEY } from "../config/appConfig";

export function loadAuthUser() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || "null");
  } catch (error) {
    return null;
  }
}

export function saveAuthUser(user) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
}

export function clearAuthUser() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function loadLikedPosts() {
  try {
    return JSON.parse(localStorage.getItem(LIKED_POSTS_STORAGE_KEY) || "{}");
  } catch (error) {
    return {};
  }
}

export function saveLikedPosts(likedMap) {
  localStorage.setItem(LIKED_POSTS_STORAGE_KEY, JSON.stringify(likedMap || {}));
}

export function loadThemePreference() {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "dark") return true;
    if (savedTheme === "light") return false;
  } catch (error) {
  }

  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  return false;
}

export function saveThemePreference(isDarkTheme) {
  localStorage.setItem(THEME_STORAGE_KEY, isDarkTheme ? "dark" : "light");
}
