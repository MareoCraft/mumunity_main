export const APP_CONFIG = {
  firebase: {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDzYImgy4gcYdXxPJ6dZAZuMW7IGUprK8M",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "mumunity2026.firebaseapp.com",
    databaseURL:
      import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://mumunity2026-default-rtdb.firebaseio.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "mumunity2026",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "mumunity2026.firebasestorage.app",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "193968273322",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:193968273322:web:4e92d3788b7951025d5dd3"
  },
  msg91: {
    widgetId: import.meta.env.VITE_MSG91_WIDGET_ID || "36626f726351353133303030",
    tokenAuth: import.meta.env.VITE_MSG91_TOKEN_AUTH || "494451TqB1hHx069920bfdP1",
    authKey: import.meta.env.VITE_MSG91_AUTH_KEY || "494451AMDa2Ww8b699209a5P1",
    verifyApiUrl:
      import.meta.env.VITE_MSG91_VERIFY_API_URL || "https://control.msg91.com/api/v5/widget/verifyAccessToken",
    enableClientSideAccessTokenVerification: import.meta.env.VITE_MSG91_VERIFY_TOKEN === "true",
    allowWidgetSuccessFallback: import.meta.env.VITE_MSG91_ALLOW_FALLBACK !== "false"
  },
  dailyPostLimit: Number(import.meta.env.VITE_DAILY_POST_LIMIT || 3),
  maxPosts: Number(import.meta.env.VITE_MAX_POSTS || 150),
  usersCollection: "Mumunity",
  postsNode: "Mumunity_posts",
  postsCleanupNode: "Mumunity_posts_cleanup_meta",
  notificationsNode: "Mumunity_notifications",
  appSettingsNode: "Mumunity_app_settings"
};

export const OTP_SCRIPT_URLS = ["https://verify.msg91.com/otp-provider.js", "https://verify.phone91.com/otp-provider.js"];

export const BLOCKED_USER_DEFAULT_MESSAGE = "Your account is blocked by admin. You cannot post right now.";

export const AUTH_STORAGE_KEY = "cw_auth_user";
export const LIKED_POSTS_STORAGE_KEY = "cw_liked_posts";
export const THEME_STORAGE_KEY = "cw_theme_mode";

export const POST_CATEGORIES = [
  "Confession",
  "Shoutout",
  "Question",
  "Exam Mode",
  "General",
  "College-Talk",
  "Relatable"
];
