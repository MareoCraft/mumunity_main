const APP_CONFIG = {
  firebase: {
    apiKey: "AIzaSyDzYImgy4gcYdXxPJ6dZAZuMW7IGUprK8M",
    authDomain: "mumunity2026.firebaseapp.com",
    databaseURL: "https://mumunity2026-default-rtdb.firebaseio.com",
    projectId: "mumunity2026",
    storageBucket: "mumunity2026.firebasestorage.app",
    messagingSenderId: "193968273322",
    appId: "1:193968273322:web:4e92d3788b7951025d5dd3",
    measurementId: "G-WTZ2MC9B03"
  },
  msg91: {
    widgetId: "36626f726351353133303030",
    tokenAuth: "494451TqB1hHx069920bfdP1",
    authKey: "494451AMDa2Ww8b699209a5P1",
    verifyApiUrl: "https://control.msg91.com/api/v5/widget/verifyAccessToken",
    enableClientSideAccessTokenVerification: false,
    allowWidgetSuccessFallback: true
  },
  dailyPostLimit: 3,
  maxPosts: 150,
  usersCollection: "Mumunity",
  postsNode: "Mumunity_posts",
  postsCleanupNode: "Mumunity_posts_cleanup_meta",
  notificationsNode: "Mumunity_notifications",
  appSettingsNode: "Mumunity_app_settings"
};

const OTP_SCRIPT_URLS = [
  "https://verify.msg91.com/otp-provider.js",
  "https://verify.phone91.com/otp-provider.js"
];

const BLOCKED_USER_DEFAULT_MESSAGE = "Your account is blocked by admin. You cannot post right now.";

const els = {
  authPanel: document.getElementById("authPanel"),
  postPanel: document.getElementById("postPanel"),
  notificationPanel: document.getElementById("notificationPanel"),
  changePasswordPanel: document.getElementById("changePasswordPanel"),
  openPostBtn: document.getElementById("openPostPanelBtn"),
  openLoginBtn: document.getElementById("openLoginPanelBtn"),
  openNotificationBtn: document.getElementById("openNotificationPanelBtn"),
  guestAuthBtn: document.getElementById("guestAuthBtn"),
  navMenuToggleBtn: document.getElementById("navMenuToggleBtn"),
  navMenuDropdown: document.getElementById("navMenuDropdown"),
  closeAuthPanelBtn: document.getElementById("closeAuthPanelBtn"),
  closePostPanelBtn: document.getElementById("closePostPanelBtn"),
  closeNotificationPanelBtn: document.getElementById("closeNotificationPanelBtn"),
  closeChangePasswordPanelBtn: document.getElementById("closeChangePasswordPanelBtn"),
  showLoginTabBtn: document.getElementById("showLoginTabBtn"),
  showSignupTabBtn: document.getElementById("showSignupTabBtn"),
  authTabs: document.getElementById("authTabs"),
  authStatus: document.getElementById("authStatus"),
  loginView: document.getElementById("loginView"),
  signupView: document.getElementById("signupView"),
  profileView: document.getElementById("profileView"),
  profileNameText: document.getElementById("profileNameText"),
  profileEmailText: document.getElementById("profileEmailText"),
  profilePhoneText: document.getElementById("profilePhoneText"),
  profileBlockedNotice: document.getElementById("profileBlockedNotice"),
  profileBlockedMessageText: document.getElementById("profileBlockedMessageText"),
  togglePasswordChangeBtn: document.getElementById("togglePasswordChangeBtn"),
  changePasswordForm: document.getElementById("changePasswordForm"),
  currentPasswordInput: document.getElementById("currentPasswordInput"),
  newPasswordInput: document.getElementById("newPasswordInput"),
  confirmPasswordInput: document.getElementById("confirmPasswordInput"),
  changePasswordStatus: document.getElementById("changePasswordStatus"),
  changePasswordCancelBtn: document.getElementById("changePasswordCancelBtn"),
  logoutBtn: document.getElementById("logoutBtn"),
  verifyStatus: document.getElementById("verifyStatus"),
  startOtpBtn: document.getElementById("startOtpBtn"),
  resetVerificationBtn: document.getElementById("resetVerificationBtn"),
  otpPhoneInput: document.getElementById("otpPhoneInput"),
  loginForm: document.getElementById("loginForm"),
  loginPhoneInput: document.getElementById("loginPhoneInput"),
  loginPasswordInput: document.getElementById("loginPasswordInput"),
  loginStatus: document.getElementById("loginStatus"),
  signupForm: document.getElementById("signupForm"),
  signupNameInput: document.getElementById("signupNameInput"),
  signupEmailInput: document.getElementById("signupEmailInput"),
  signupPasswordInput: document.getElementById("signupPasswordInput"),
  signupStatus: document.getElementById("signupStatus"),
  verifiedPhoneText: document.getElementById("verifiedPhoneText"),
  postForm: document.getElementById("postForm"),
  submitPostBtn: document.getElementById("submitPostBtn"),
  categoryInput: document.getElementById("categoryInput"),
  toInput: document.getElementById("toInput"),
  messageInput: document.getElementById("messageInput"),
  formStatus: document.getElementById("formStatus"),
  postRemainingStatus: document.getElementById("postRemainingStatus"),
  mainPostRemainingStatus: document.getElementById("mainPostRemainingStatus"),
  postGrid: document.getElementById("postGrid"),
  emptyState: document.getElementById("emptyState"),
  msgCount: document.getElementById("msgCount"),
  notificationStatus: document.getElementById("notificationStatus"),
  notificationList: document.getElementById("notificationList"),
  notificationEmptyState: document.getElementById("notificationEmptyState")
};

const verifiedSession = {
  isVerified: false,
  verifiedPhone: "",
  accessToken: ""
};

const authState = {
  isLoggedIn: false,
  user: null
};

const state = {
  posts: new Map(),
  notifications: new Map(),
  dailyPostCount: 0,
  dailyCountReady: false
};

let otpLoaderPromise;
let postsRef;
let notificationsRef;
let appSettingsRef;
let usersCollectionRef;
let postsCleanupMetaRef;
let activeAuthTab = "login";
let postsRenderScheduled = false;
let notificationsRenderScheduled = false;
let postsInitialLoadPending = true;
let notificationsInitialLoadPending = true;
const POST_SKELETON_COUNT = 6;
let likedPostsCache = null;
let currentUserUnsubscribe = null;
let midnightCleanupTimer = null;
let midnightCleanupInFlight = false;
let navMenuOpen = false;

// Updates a status element with message text and style class.
function setStatus(el, message, type) {
  el.textContent = message || "";
  el.className = "status-text" + (type ? " " + type : "");
}

// Sets status text for the post form area.
function setFormStatus(message, type) {
  setStatus(els.formStatus, message, type);
}

// Sets status text for the login form.
function setLoginStatus(message, type) {
  setStatus(els.loginStatus, message, type);
}

// Sets status text for the signup form.
function setSignupStatus(message, type) {
  setStatus(els.signupStatus, message, type);
}

// Sets status text for the auth panel.
function setAuthStatus(message, type) {
  setStatus(els.authStatus, message, type);
}

// Sets status text for the change-password form.
function setChangePasswordStatus(message, type) {
  setStatus(els.changePasswordStatus, message, type);
}

// Sets status text for the notifications panel.
function setNotificationStatus(message, type) {
  setStatus(els.notificationStatus, message, type);
}

// Updates the remaining-posts status in both UI locations.
function setPostRemainingStatus(message, type) {
  if (els.postRemainingStatus) {
    setStatus(els.postRemainingStatus, message, type);
  }
  if (els.mainPostRemainingStatus) {
    els.mainPostRemainingStatus.textContent = message || "";
    els.mainPostRemainingStatus.className = "status-text main-post-remaining" + (type ? " " + type : "");
  }
}

// Updates OTP verification status text and style.
function setVerifyStatus(message, type) {
  els.verifyStatus.textContent = message;
  els.verifyStatus.className = "verify-status" + (type ? " " + type : "");
}

// Normalizes a phone input to digits with optional leading plus.
function normalizePhone(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const hasPlus = raw.startsWith("+");
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return hasPlus ? "+" + digits : digits;
}

// Converts a phone value into a numeric document id string.
function phoneToDocId(value) {
  return normalizePhone(value).replace(/\D/g, "");
}

// Masks a phone number for safer display in the UI.
function maskPhone(value) {
  const normalized = normalizePhone(value);
  if (!normalized) return "Unknown";
  const digits = normalized.replace(/\D/g, "");
  if (digits.length < 4) return normalized;
  return "******" + digits.slice(-4);
}

// Checks whether the current user is blocked.
function isUserBlocked(user) {
  return !!(user && user.isBlocked === true);
}

// Returns a user-specific blocked message with fallback text.
function resolveBlockedMessage(user) {
  if (!user) return BLOCKED_USER_DEFAULT_MESSAGE;
  const message = String(user.blockMessage || "").trim();
  return message || BLOCKED_USER_DEFAULT_MESSAGE;
}

// Builds a consistent auth-user object shape with defaults.
function normalizeAuthUser(user) {
  return {
    name: String((user && user.name) || "Student"),
    email: String((user && user.email) || ""),
    phone: normalizePhone((user && user.phone) || ""),
    isBlocked: !!(user && user.isBlocked === true),
    blockMessage: String((user && user.blockMessage) || "").trim()
  };
}

// Validates email format using a basic regex.
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

// Returns local start and end timestamps for today.
function getDayRangeMillis() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const startMs = start.getTime();
  return {
    startMs: startMs,
    endMs: startMs + 24 * 60 * 60 * 1000
  };
}

// Returns today as a local YYYY-MM-DD key.
function getTodayLocalDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

// Calculates milliseconds until the next local midnight.
function getMillisUntilNextMidnight() {
  const nextMidnight = new Date();
  nextMidnight.setHours(24, 0, 0, 0);
  return Math.max(1000, nextMidnight.getTime() - Date.now());
}

// Normalizes daily post limit value with a safe default.
function normalizeDailyPostLimit(value) {
  const limit = Math.floor(Number(value));
  if (!Number.isFinite(limit) || limit < 1) return 3;
  return limit;
}

// Clears daily posts and notifications once per local day.
async function runMidnightCleanupIfNeeded(trigger) {
  if (!postsRef || !notificationsRef || !postsCleanupMetaRef || midnightCleanupInFlight) return false;
  midnightCleanupInFlight = true;

  try {
    const todayKey = getTodayLocalDateKey();
    const lastCleanupSnapshot = await postsCleanupMetaRef.child("lastCleanupDay").once("value");
    const lastCleanupDay = String(lastCleanupSnapshot.val() || "");
    if (lastCleanupDay === todayKey) {
      return false;
    }

    await Promise.all([
      postsRef.remove(),
      notificationsRef.remove()
    ]);
    await postsCleanupMetaRef.set({
      lastCleanupDay: todayKey,
      lastCleanupAt: firebase.database.ServerValue.TIMESTAMP,
      trigger: String(trigger || "unknown")
    });

    state.posts.clear();
    state.notifications.clear();
    schedulePostsRender();
    scheduleNotificationsRender();
    state.dailyPostCount = 0;
    state.dailyCountReady = true;
    renderPostRemainingStatus();
    updateSubmitState();
    return true;
  } catch (error) {
    return false;
  } finally {
    midnightCleanupInFlight = false;
  }
}

// Schedules recurring midnight cleanup checks.
function scheduleMidnightCleanup() {
  if (midnightCleanupTimer) {
    clearTimeout(midnightCleanupTimer);
  }

  const waitMs = getMillisUntilNextMidnight() + 300;
  midnightCleanupTimer = setTimeout(async () => {
    await runMidnightCleanupIfNeeded("timer");
    scheduleMidnightCleanup();
  }, waitMs);
}

// Calculates how many posts the user can still create today.
function getRemainingPostsToday() {
  return Math.max(0, APP_CONFIG.dailyPostLimit - Number(state.dailyPostCount || 0));
}

// Renders daily post limit status based on auth and quota state.
function renderPostRemainingStatus() {
  if (!els.postRemainingStatus && !els.mainPostRemainingStatus) return;

  if (!authState.isLoggedIn || !authState.user) {
    setPostRemainingStatus("Daily limit: " + APP_CONFIG.dailyPostLimit + " posts per day.", "");
    return;
  }

  if (isUserBlocked(authState.user)) {
    setPostRemainingStatus(resolveBlockedMessage(authState.user), "err");
    return;
  }

  if (!state.dailyCountReady) {
    setPostRemainingStatus("Checking remaining posts...", "");
    return;
  }

  const remaining = getRemainingPostsToday();
  setPostRemainingStatus(
    "Remaining posts today: " + remaining + "/" + APP_CONFIG.dailyPostLimit,
    remaining > 0 ? "ok" : "err"
  );
}

// Counts today's posts for an author from iterable row data.
function countTodayPostsFromData(authorId, rows) {
  if (!authorId || !rows) return 0;
  const range = getDayRangeMillis();
  let count = 0;

  const inspectRow = (row) => {
    const post = row && typeof row.val === "function" ? (row.val() || {}) : (row || {});
    const createdAt = Number(post.createdAt || 0);
    if (post.authorId === authorId && createdAt >= range.startMs && createdAt < range.endMs) {
      count += 1;
    }
  };

  if (typeof rows.forEach === "function") {
    rows.forEach(inspectRow);
  } else if (typeof rows[Symbol.iterator] === "function") {
    for (const row of rows) {
      inspectRow(row);
    }
  }

  return count;
}

// Counts today's posts for an author from in-memory state.
function countTodayPostsFromLoadedState(authorId) {
  return countTodayPostsFromData(authorId, state.posts.values());
}

// Fetches today's post count for an author from realtime database.
async function fetchTodayPostCount(authorId) {
  if (!postsRef || !authorId) return 0;
  const snapshot = await postsRef.orderByChild("authorId").equalTo(authorId).once("value");
  return countTodayPostsFromData(authorId, snapshot);
}

// Refreshes daily post count and updates related UI state.
async function refreshDailyPostCount() {
  if (!authState.isLoggedIn || !authState.user) {
    state.dailyPostCount = 0;
    state.dailyCountReady = false;
    renderPostRemainingStatus();
    updateSubmitState();
    return;
  }

  const authorId = phoneToDocId(authState.user.phone);
  if (!authorId) {
    state.dailyPostCount = 0;
    state.dailyCountReady = true;
    renderPostRemainingStatus();
    updateSubmitState();
    return;
  }

  try {
    state.dailyPostCount = await fetchTodayPostCount(authorId);
  } catch (error) {
    state.dailyPostCount = countTodayPostsFromLoadedState(authorId);
  }

  state.dailyCountReady = true;
  renderPostRemainingStatus();
  updateSubmitState();
}

// Enables or disables post submission based on validity and limits.
function updateSubmitState() {
  const validText = els.categoryInput.value && els.toInput.value.trim() && els.messageInput.value.trim();
  const limitReady = !!state.dailyCountReady;
  const hasRemaining = getRemainingPostsToday() > 0;
  const blocked = isUserBlocked(authState.user);
  els.submitPostBtn.disabled = !authState.isLoggedIn || !validText || !limitReady || !hasRemaining || blocked;
}

// Switches auth panel tabs between login and signup views.
function setAuthTab(tabName) {
  const isLogin = tabName === "login";
  activeAuthTab = isLogin ? "login" : "signup";

  els.loginView.classList.toggle("hidden", !isLogin);
  els.signupView.classList.toggle("hidden", isLogin);
  els.showLoginTabBtn.classList.toggle("active", isLogin);
  els.showSignupTabBtn.classList.toggle("active", !isLogin);
  els.showLoginTabBtn.setAttribute("aria-selected", isLogin ? "true" : "false");
  els.showSignupTabBtn.setAttribute("aria-selected", isLogin ? "false" : "true");
}

// Renders auth panel content for logged-in or guest state.
function renderAuthPanelState() {
  const loggedIn = authState.isLoggedIn && !!authState.user;

  els.profileView.classList.toggle("hidden", !loggedIn);
  els.authTabs.classList.toggle("hidden", loggedIn);
  els.authStatus.classList.toggle("hidden", loggedIn);

  if (loggedIn) {
    const blocked = isUserBlocked(authState.user);
    els.loginView.classList.add("hidden");
    els.signupView.classList.add("hidden");
    els.profileNameText.textContent = authState.user.name || "-";
    els.profileEmailText.textContent = authState.user.email || "-";
    els.profilePhoneText.textContent = authState.user.phone || "-";
    els.profileBlockedNotice.classList.toggle("hidden", !blocked);
    els.profileBlockedMessageText.textContent = blocked ? resolveBlockedMessage(authState.user) : "";
  } else {
    els.profileNameText.textContent = "-";
    els.profileEmailText.textContent = "-";
    els.profilePhoneText.textContent = "-";
    els.profileBlockedNotice.classList.add("hidden");
    els.profileBlockedMessageText.textContent = BLOCKED_USER_DEFAULT_MESSAGE;
    resetChangePasswordForm();
    setAuthTab(activeAuthTab || "login");
  }
}

// Checks whether any modal panel is currently open.
function isAnyPanelOpen() {
  return els.authPanel.classList.contains("open")
    || els.postPanel.classList.contains("open")
    || els.changePasswordPanel.classList.contains("open")
    || els.notificationPanel.classList.contains("open");
}

// Restores body scroll when no modal panels remain open.
function restoreBodyScrollIfNoPanelOpen() {
  if (!isAnyPanelOpen()) {
    document.body.style.overflow = "";
  }
}

// Opens or closes the nav menu and updates aria state.
function setNavMenuOpen(shouldOpen) {
  const nextState = !!shouldOpen;
  navMenuOpen = nextState;
  els.navMenuToggleBtn.setAttribute("aria-expanded", nextState ? "true" : "false");
  els.navMenuDropdown.classList.toggle("hidden", !nextState);
}

// Closes the nav menu.
function closeNavMenu() {
  setNavMenuOpen(false);
}

// Toggles the nav menu open state.
function toggleNavMenu() {
  setNavMenuOpen(!navMenuOpen);
}

// Updates navbar controls based on authentication state.
function updateNavbarAuthUI() {
  const loggedIn = authState.isLoggedIn && !!authState.user;
  els.guestAuthBtn.classList.toggle("hidden", loggedIn);
  els.navMenuToggleBtn.classList.toggle("hidden", !loggedIn);
  if (!loggedIn) {
    closeNavMenu();
  }

  els.openLoginBtn.innerHTML = authState.isLoggedIn
    ? '<i class="fa-regular fa-circle-user" aria-hidden="true"></i><span>Profile</span>'
    : '<i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i><span>Profile</span>';
  els.openPostBtn.innerHTML = '<i class="fa-solid fa-file-pen" aria-hidden="true"></i><span>Post</span>';
}

// Shows or hides signup form fields after OTP verification.
function toggleSignupForm(show) {
  els.signupForm.classList.toggle("hidden", !show);
  if (show) els.signupNameInput.focus();
}

// Resets OTP verification session values and related UI.
function clearVerificationUI() {
  verifiedSession.isVerified = false;
  verifiedSession.verifiedPhone = "";
  verifiedSession.accessToken = "";
  els.verifiedPhoneText.textContent = "Verified phone: -";
  setVerifyStatus("", "");
  toggleSignupForm(false);
}

// Resets change-password inputs and status text.
function resetChangePasswordForm() {
  if (!els.changePasswordForm) return;
  els.changePasswordForm.reset();
  setChangePasswordStatus("", "");
}

// Opens change-password panel with auth guard checks.
function openChangePasswordPanel() {
  if (!authState.isLoggedIn || !authState.user) {
    setAuthTab("login");
    openAuthPanel();
    return;
  }

  closeNavMenu();
  resetChangePasswordForm();
  closeAuthPanel();
  closePostPanel();
  closeNotificationPanel();
  els.changePasswordPanel.classList.add("open");
  els.changePasswordPanel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => {
    els.currentPasswordInput.focus();
  }, 60);
}

// Closes the change-password panel.
function closeChangePasswordPanel() {
  els.changePasswordPanel.classList.remove("open");
  els.changePasswordPanel.setAttribute("aria-hidden", "true");
  restoreBodyScrollIfNoPanelOpen();
}

// Stops the active current-user snapshot listener if present.
function clearCurrentUserSubscription() {
  if (typeof currentUserUnsubscribe !== "function") return;
  currentUserUnsubscribe();
  currentUserUnsubscribe = null;
}

// Subscribes to live profile and block-status updates for auth user.
function subscribeCurrentAuthUser() {
  clearCurrentUserSubscription();
  if (!usersCollectionRef || !authState.isLoggedIn || !authState.user) return;

  const docId = phoneToDocId(authState.user.phone);
  if (!docId) return;

  currentUserUnsubscribe = usersCollectionRef.doc(docId).onSnapshot((docSnap) => {
    if (!docSnap.exists || !authState.user) return;

    const previousBlocked = isUserBlocked(authState.user);
    const data = docSnap.data() || {};
    authState.user = normalizeAuthUser({
      name: data.name || authState.user.name,
      email: data.email || authState.user.email,
      phone: data.phone || authState.user.phone,
      isBlocked: data.isBlocked === true,
      blockMessage: data.blockMessage || ""
    });

    localStorage.setItem("cw_auth_user", JSON.stringify(authState.user));
    updateNavbarAuthUI();
    renderAuthPanelState();
    renderPostRemainingStatus();
    updateSubmitState();

    const nowBlocked = isUserBlocked(authState.user);
    if (nowBlocked && !previousBlocked) {
      closePostPanel();
      setAuthStatus(resolveBlockedMessage(authState.user), "err");
      setFormStatus(resolveBlockedMessage(authState.user), "err");
    }
    if (!nowBlocked && previousBlocked) {
      setAuthStatus("Your account is unblocked. You can post again.", "ok");
      setFormStatus("Your account is unblocked. You can post now.", "ok");
      refreshDailyPostCount();
    }
  });
}

// Sets authenticated user state and refreshes dependent UI/data.
function setAuthUser(user, options) {
  const opts = options || {};
  authState.isLoggedIn = true;
  authState.user = normalizeAuthUser(user);
  localStorage.setItem("cw_auth_user", JSON.stringify(authState.user));
  updateNavbarAuthUI();
  renderAuthPanelState();

  if (isUserBlocked(authState.user)) {
    const blockedMessage = resolveBlockedMessage(authState.user);
    setLoginStatus("Logged in as " + authState.user.name + ", but account is blocked.", "err");
    setAuthStatus(blockedMessage, "err");
    setFormStatus(blockedMessage, "err");
  } else {
    setLoginStatus("Logged in as " + authState.user.name + " (" + maskPhone(authState.user.phone) + ")", "ok");
    setAuthStatus("Account verified. You can post now.", "ok");
    setFormStatus("Account verified. You can post now.", "ok");
  }

  resetChangePasswordForm();
  state.dailyCountReady = false;
  renderPostRemainingStatus();
  updateSubmitState();
  refreshDailyPostCount();
  subscribeCurrentAuthUser();
  if (!isUserBlocked(authState.user) && !opts.keepPanelOpen) {
    closeAuthPanel();
  }
}

// Clears auth session and resets auth-dependent UI state.
function logoutUser() {
  clearCurrentUserSubscription();
  authState.isLoggedIn = false;
  authState.user = null;
  localStorage.removeItem("cw_auth_user");

  els.loginForm.reset();
  els.signupForm.reset();
  els.loginPasswordInput.value = "";
  clearVerificationUI();
  resetChangePasswordForm();
  state.dailyPostCount = 0;
  state.dailyCountReady = false;

  updateNavbarAuthUI();
  setAuthTab("login");
  renderAuthPanelState();
  setAuthStatus("Logged out successfully.", "ok");
  setLoginStatus("Please login again.", "");
  setFormStatus("Login required before posting. New signup needs OTP verification first.", "");
  renderPostRemainingStatus();
  updateSubmitState();
}

// Loads persisted auth user data from local storage.
function loadAuthUserFromStorage() {
  try {
    const saved = JSON.parse(localStorage.getItem("cw_auth_user") || "null");
    if (saved && saved.phone) {
      setAuthUser(saved, { keepPanelOpen: true });
    }
  } catch (error) {
  }
}

// Converts a byte array into a hexadecimal string.
function toHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Computes a lightweight fallback hash string for environments without SubtleCrypto.
function simpleHash(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

// Generates a random salt string for password hashing.
function randomSaltHex() {
  const bytes = new Uint8Array(16);
  if (window.crypto && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    return toHex(bytes);
  }
  return String(Date.now()) + String(Math.floor(Math.random() * 100000));
}

// Creates a salted password hash using SHA-256 or fallback hashing.
async function hashPassword(password, saltHex) {
  const source = String(saltHex || "") + ":" + String(password || "");
  if (window.crypto && crypto.subtle) {
    const data = new TextEncoder().encode(source);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return toHex(new Uint8Array(digest));
  }
  return "fallback_" + simpleHash(source);
}

// Formats a timestamp for compact human-readable display.
function formatTime(timestamp) {
  if (!timestamp) return "Just now";
  return new Date(timestamp).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// Escapes untrusted text before injecting into HTML.
function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = String(value || "");
  return div.innerHTML;
}

// Maps post category text to a CSS class name.
function categoryClassName(category) {
  const key = String(category || "").toLowerCase();
  if (key === "confession") return "confession";
  if (key === "question") return "question";
  if (key === "crush") return "crush";
  if (key === "shoutout") return "shoutout";
  return "";
}

// Loads cached liked-post ids from local storage.
function getLikedMap() {
  if (likedPostsCache) return likedPostsCache;
  try {
    likedPostsCache = JSON.parse(localStorage.getItem("cw_liked_posts") || "{}");
  } catch (error) {
    likedPostsCache = {};
  }
  return likedPostsCache;
}

// Marks a post id as liked in local storage cache.
function markLiked(postId) {
  const map = getLikedMap();
  map[postId] = true;
  localStorage.setItem("cw_liked_posts", JSON.stringify(map));
}

// Batches post rendering to the next animation frame.
function schedulePostsRender() {
  if (postsRenderScheduled) return;
  postsRenderScheduled = true;

  const scheduleFrame = window.requestAnimationFrame || function (cb) {
    return setTimeout(cb, 16);
  };

  scheduleFrame(() => {
    postsRenderScheduled = false;
    renderPosts();
  });
}

// Renders placeholder skeleton cards while posts are loading.
function renderPostSkeletons(count) {
  els.postGrid.innerHTML = "";

  for (let i = 0; i < count; i += 1) {
    const card = document.createElement("article");
    card.className = "post-card post-card-skeleton";
    card.setAttribute("aria-hidden", "true");
    card.innerHTML = ""
      + "<div class=\"post-top\">"
      + "<span class=\"skeleton-chip\"></span>"
      + "<span class=\"skeleton-line skeleton-line-sm\"></span>"
      + "</div>"
      + "<p class=\"to-line skeleton-line skeleton-line-md\"></p>"
      + "<div class=\"msg-line skeleton-paragraph\">"
      + "<span class=\"skeleton-line\"></span>"
      + "<span class=\"skeleton-line\"></span>"
      + "<span class=\"skeleton-line skeleton-line-lg\"></span>"
      + "</div>"
      + "<div class=\"card-foot\">"
      + "<span class=\"skeleton-line skeleton-line-sm\"></span>"
      + "<span class=\"skeleton-pill\"></span>"
      + "</div>";

    els.postGrid.appendChild(card);
  }
}

// Renders post cards from current state data.
function renderPosts() {
  const list = Array.from(state.posts.entries())
    .map(([id, post]) => ({ id, post }))
    .sort((a, b) => (b.post.createdAt || 0) - (a.post.createdAt || 0));

  els.postGrid.setAttribute("aria-busy", postsInitialLoadPending ? "true" : "false");
  if (postsInitialLoadPending) {
    renderPostSkeletons(POST_SKELETON_COUNT);
    els.emptyState.style.display = "none";
    return;
  }

  els.postGrid.innerHTML = "";
  els.emptyState.style.display = list.length ? "none" : "block";
  const likedMap = getLikedMap();

  list.forEach(({ id, post }) => {
    const card = document.createElement("article");
    card.className = "post-card";
    const likes = Number(post.likes || 0);
    const liked = likedMap[id] === true;

    card.innerHTML = ""
      + "<div class=\"post-top\">"
      + "<span class=\"badge " + categoryClassName(post.category) + "\">" + escapeHtml(post.category || "General") + "</span>"
      + "<span class=\"stamp\">" + formatTime(post.createdAt) + "</span>"
      + "</div>"
      + "<p class=\"to-line\"><strong>To:</strong>" + escapeHtml(post.to.toUpperCase() || "Campus") + "</p>"
      + "<p class=\"msg-line\">" + escapeHtml(post.message || "") + "</p>"
      + "<div class=\"card-foot\">"
      + "<span class=\"stamp\">Anonymous Student</span>"
      + "<button class=\"like-btn\" type=\"button\" data-id=\"" + id + "\" " + (liked ? "disabled" : "") + ">"
      + "<span class=\"like-emoji\">❤️‍🔥</span> (" + likes + ")"
      + "</button>"
      + "</div>";

    els.postGrid.appendChild(card);
  });
}

// Parses supported date values into millisecond timestamps.
function parseDateMillis(value) {
  if (!value && value !== 0) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : 0;
  }
  return 0;
}

// Formats notification date from primary or fallback fields.
function formatNotificationDate(dateValue, fallbackValue) {
  const dateMs = parseDateMillis(dateValue);
  if (dateMs > 0) return formatTime(dateMs);
  const fallbackMs = parseDateMillis(fallbackValue);
  if (fallbackMs > 0) return formatTime(fallbackMs);
  return "-";
}

// Batches notification rendering to the next animation frame.
function scheduleNotificationsRender() {
  if (notificationsRenderScheduled) return;
  notificationsRenderScheduled = true;

  const scheduleFrame = window.requestAnimationFrame || function (cb) {
    return setTimeout(cb, 16);
  };

  scheduleFrame(() => {
    notificationsRenderScheduled = false;
    renderNotifications();
  });
}

// Renders placeholder items while notifications load.
function renderNotificationPlaceholders(count) {
  els.notificationList.innerHTML = "";
  for (let i = 0; i < count; i += 1) {
    const placeholder = document.createElement("article");
    placeholder.className = "notification-item notification-item-placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.innerHTML = ""
      + "<div class=\"notification-item-head\">"
      + "<span class=\"skeleton-chip\"></span>"
      + "<span class=\"skeleton-line skeleton-line-sm\"></span>"
      + "</div>"
      + "<div class=\"notification-skeleton-body\">"
      + "<span class=\"skeleton-line\"></span>"
      + "<span class=\"skeleton-line\"></span>"
      + "<span class=\"skeleton-line skeleton-line-lg\"></span>"
      + "</div>";
    els.notificationList.appendChild(placeholder);
  }
}

// Renders notification list items from current state data.
function renderNotifications() {
  if (!els.notificationList || !els.notificationEmptyState) return;
  if (notificationsInitialLoadPending) {
    els.notificationEmptyState.classList.add("hidden");
    renderNotificationPlaceholders(3);
    return;
  }

  const list = Array.from(state.notifications.entries())
    .map(([id, row]) => ({ id, row: row || {} }))
    .sort((a, b) => {
      const aSort = parseDateMillis(a.row.createdAt) || parseDateMillis(a.row.dateMs);
      const bSort = parseDateMillis(b.row.createdAt) || parseDateMillis(b.row.dateMs);
      return bSort - aSort;
    });

  els.notificationList.innerHTML = "";
  const isEmpty = list.length === 0;
  els.notificationEmptyState.classList.toggle("hidden", !isEmpty);
  if (isEmpty) return;

  const minVisibleCards = 0;
  list.forEach(({ row }) => {
    const item = document.createElement("article");
    item.className = "notification-item";
    const adminName = String(row.adminName || "Admin");
    const dateText = formatNotificationDate(row.dateMs, row.createdAt);
    const message = String(row.message || "").trim();

    item.innerHTML = ""
      + "<div class=\"notification-item-head\">"
      + "<p class=\"notification-from\">From: " + escapeHtml(adminName) + "</p>"
      + "<p class=\"notification-date\">" + escapeHtml(dateText) + "</p>"
      + "</div>"
      + "<p class=\"notification-message\">" + escapeHtml(message || "-") + "</p>";
    els.notificationList.appendChild(item);
  });

  const placeholderCount = Math.max(0, minVisibleCards - list.length);
  for (let i = 0; i < placeholderCount; i += 1) {
    const placeholder = document.createElement("article");
    placeholder.className = "notification-item notification-item-placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.innerHTML = ""
      + "<div class=\"notification-item-head\">"
      + "<span class=\"skeleton-chip\"></span>"
      + "<span class=\"skeleton-line skeleton-line-sm\"></span>"
      + "</div>"
      + "<div class=\"notification-skeleton-body\">"
      + "<span class=\"skeleton-line\"></span>"
      + "<span class=\"skeleton-line skeleton-line-lg\"></span>"
      + "</div>";
    els.notificationList.appendChild(placeholder);
  }
}

// Recursively searches nested objects for a matching non-empty string value.
function findStringValueDeep(input, allowedKeys, seen) {
  if (!input || typeof input !== "object") return "";
  const visited = seen || new Set();
  if (visited.has(input)) return "";
  visited.add(input);

  const keys = Object.keys(input);
  for (const key of keys) {
    const value = input[key];
    if (allowedKeys.includes(String(key).toLowerCase()) && typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  for (const key of keys) {
    const value = input[key];
    if (value && typeof value === "object") {
      const nested = findStringValueDeep(value, allowedKeys, visited);
      if (nested) return nested;
    }
  }
  return "";
}

// Extracts token-like fields from OTP response payloads.
function extractToken(obj) {
  return findStringValueDeep(obj, [
    "token",
    "accesstoken",
    "access_token",
    "jwt",
    "jwttoken",
    "auth_token",
    "verificationtoken",
    "access-token"
  ]);
}

// Extracts phone-like fields from OTP response payloads.
function extractPhone(obj) {
  return findStringValueDeep(obj, [
    "mobile",
    "phone",
    "identifier",
    "number",
    "mobile_number",
    "phone_number"
  ]);
}

// Loads OTP widget script URLs until a provider initializes successfully.
function loadOtpScript() {
  if (typeof window.initSendOTP === "function") return Promise.resolve();
  if (otpLoaderPromise) return otpLoaderPromise;

  otpLoaderPromise = new Promise((resolve, reject) => {
    let index = 0;
    function next() {
      if (index >= OTP_SCRIPT_URLS.length) {
        reject(new Error("Unable to load MSG91 OTP widget."));
        return;
      }
      const script = document.createElement("script");
      script.src = OTP_SCRIPT_URLS[index];
      script.async = true;
      script.onload = () => {
        if (typeof window.initSendOTP === "function") {
          resolve();
        } else {
          index += 1;
          next();
        }
      };
      script.onerror = () => {
        index += 1;
        next();
      };
      document.head.appendChild(script);
    }
    next();
  });

  return otpLoaderPromise;
}

// Verifies an OTP access token against MSG91 API.
async function verifyTokenWithMsg91(accessToken) {
  const response = await fetch(APP_CONFIG.msg91.verifyApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify({
      authkey: APP_CONFIG.msg91.authKey,
      "access-token": accessToken
    })
  });

  const raw = await response.text();
  const json = raw ? JSON.parse(raw) : {};
  if (!response.ok || json.type === "error") {
    throw new Error(json.message || "MSG91 verification failed.");
  }
  return json;
}

// Starts OTP verification flow and applies verification results.
async function startOtpVerification() {
  const enteredPhone = normalizePhone(els.otpPhoneInput.value);
  if (!enteredPhone) {
    setAuthStatus("Enter phone number with country code before OTP verification.", "err");
    return;
  }

  setVerifyStatus("Opening OTP widget...", "");
  setAuthStatus("", "");
  setSignupStatus("", "");
  els.startOtpBtn.disabled = true;

  try {
    if (typeof window.initSendOTP !== "function") {
      await loadOtpScript();
      setVerifyStatus("OTP widget ready", "ok");
      setAuthStatus("Tap Verify again to open OTP.", "ok");
      els.startOtpBtn.disabled = false;
      return;
    }

    window.initSendOTP({
      widgetId: APP_CONFIG.msg91.widgetId,
      tokenAuth: APP_CONFIG.msg91.tokenAuth,
      identifier: enteredPhone,
      success: async (widgetData) => {
        try {
          const accessToken = extractToken(widgetData);
          let verifyData = null;

          if (accessToken && APP_CONFIG.msg91.enableClientSideAccessTokenVerification) {
            verifyData = await verifyTokenWithMsg91(accessToken);
          }
          if (!accessToken && !APP_CONFIG.msg91.allowWidgetSuccessFallback) {
            throw new Error("OTP succeeded but access token is missing.");
          }

          verifiedSession.isVerified = true;
          verifiedSession.accessToken = accessToken || "";
          verifiedSession.verifiedPhone = normalizePhone(
            extractPhone(verifyData) || extractPhone(widgetData) || enteredPhone
          );

          if (!verifiedSession.verifiedPhone) {
            throw new Error("Phone number not available. Please retry OTP.");
          }

          setVerifyStatus("Verified: " + maskPhone(verifiedSession.verifiedPhone), "ok");
          els.verifiedPhoneText.textContent = "Verified phone: " + verifiedSession.verifiedPhone;
          toggleSignupForm(true);
          setAuthStatus("Mobile verified. Complete signup to continue.", "ok");
        } catch (error) {
          clearVerificationUI();
          setVerifyStatus("Verification failed", "err");
          setAuthStatus(String(error.message || error), "err");
        } finally {
          els.startOtpBtn.disabled = false;
        }
      },
      failure: (error) => {
        clearVerificationUI();
        els.startOtpBtn.disabled = false;
        setVerifyStatus("OTP cancelled or failed", "err");
        setAuthStatus(String((error && error.message) || "OTP flow failed."), "err");
      }
    });
  } catch (error) {
    els.startOtpBtn.disabled = false;
    setVerifyStatus("OTP unavailable", "err");
    setAuthStatus(String(error.message || error), "err");
  }
}

// Opens auth panel and focuses the most relevant input.
function openAuthPanel() {
  closeNavMenu();
  els.authPanel.classList.add("open");
  els.authPanel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => {
    if (authState.isLoggedIn) {
      els.logoutBtn.focus();
    } else if (activeAuthTab === "signup") {
      els.otpPhoneInput.focus();
    } else {
      els.loginPhoneInput.focus();
    }
  }, 60);
}

// Closes the auth panel.
function closeAuthPanel() {
  els.authPanel.classList.remove("open");
  els.authPanel.setAttribute("aria-hidden", "true");
  restoreBodyScrollIfNoPanelOpen();
}

// Opens post panel with login, block, and quota checks.
function openPostPanel() {
  closeNavMenu();
  if (!authState.isLoggedIn) {
    setAuthTab("login");
    openAuthPanel();
    return;
  }

  if (isUserBlocked(authState.user)) {
    const blockedMessage = resolveBlockedMessage(authState.user);
    setAuthStatus(blockedMessage, "err");
    setFormStatus(blockedMessage, "err");
    openAuthPanel();
    return;
  }

  state.dailyCountReady = false;
  renderPostRemainingStatus();
  updateSubmitState();
  refreshDailyPostCount();
  closeNotificationPanel();
  els.postPanel.classList.add("open");
  els.postPanel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  setTimeout(() => {
    els.categoryInput.focus();
  }, 60);
}

// Closes the post panel.
function closePostPanel() {
  els.postPanel.classList.remove("open");
  els.postPanel.setAttribute("aria-hidden", "true");
  restoreBodyScrollIfNoPanelOpen();
}

// Opens notification panel and refreshes its rendered content.
function openNotificationPanel() {
  closeNavMenu();
  closeAuthPanel();
  closePostPanel();
  closeChangePasswordPanel();
  if (!notificationsRef) {
    setNotificationStatus("Notifications are not available right now.", "err");
  }
  renderNotifications();
  els.notificationPanel.classList.add("open");
  els.notificationPanel.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

// Closes the notification panel.
function closeNotificationPanel() {
  els.notificationPanel.classList.remove("open");
  els.notificationPanel.setAttribute("aria-hidden", "true");
  restoreBodyScrollIfNoPanelOpen();
}

// Closes all panels and restores default page scroll.
function closeAllPanels() {
  closeAuthPanel();
  closePostPanel();
  closeNotificationPanel();
  closeChangePasswordPanel();
  closeNavMenu();
  document.body.style.overflow = "";
}

// Subscribes to app settings changes like daily post limit.
function subscribeAppSettings() {
  if (!appSettingsRef) return;
  appSettingsRef.child("dailyPostLimit").on("value", (snapshot) => {
    APP_CONFIG.dailyPostLimit = normalizeDailyPostLimit(snapshot.val());
    renderPostRemainingStatus();
    updateSubmitState();
  }, () => {
    APP_CONFIG.dailyPostLimit = 3;
    renderPostRemainingStatus();
    updateSubmitState();
  });
}

// Subscribes to realtime notification changes and loading state.
function subscribeNotifications() {
  if (!notificationsRef) return;
  state.notifications.clear();
  notificationsInitialLoadPending = true;
  scheduleNotificationsRender();
  setNotificationStatus("Loading notifications...", "");

  const notificationsQuery = notificationsRef.limitToLast(80);
  const onError = () => {
    notificationsInitialLoadPending = false;
    setNotificationStatus("Could not load notifications. Please refresh.", "err");
    scheduleNotificationsRender();
  };

  const onUpsert = (snapshot) => {
    state.notifications.set(snapshot.key, snapshot.val() || {});
    scheduleNotificationsRender();
  };

  notificationsQuery.on("child_added", onUpsert, onError);
  notificationsQuery.on("child_changed", onUpsert, onError);
  notificationsQuery.on("child_removed", (snapshot) => {
    state.notifications.delete(snapshot.key);
    scheduleNotificationsRender();
  }, onError);

  notificationsQuery.once("value").then(() => {
    notificationsInitialLoadPending = false;
    setNotificationStatus("", "");
    scheduleNotificationsRender();
  }).catch(onError);
}

// Validates that required Firebase config keys are present.
function validateFirebaseConfig() {
  const f = APP_CONFIG.firebase;
  return !!(f.apiKey && f.databaseURL && f.projectId) && !String(f.apiKey).includes("YOUR_");
}

// Initializes Firebase references and realtime subscriptions.
function setupRealtimeFeed() {
  if (!validateFirebaseConfig()) {
    postsInitialLoadPending = false;
    notificationsInitialLoadPending = false;
    setFormStatus("Add Firebase config first, then reload.", "err");
    setAuthStatus("Add Firebase config first, then reload.", "err");
    setLoginStatus("Firebase config missing.", "err");
    setNotificationStatus("Notifications unavailable: Firebase config missing.", "err");
    return;
  }

  if (!firebase.apps.length) {
    firebase.initializeApp(APP_CONFIG.firebase);
  }

  postsRef = firebase.database().ref(APP_CONFIG.postsNode);
  notificationsRef = firebase.database().ref(APP_CONFIG.notificationsNode);
  appSettingsRef = firebase.database().ref(APP_CONFIG.appSettingsNode);
  postsCleanupMetaRef = firebase.database().ref(APP_CONFIG.postsCleanupNode);
  usersCollectionRef = firebase.firestore().collection(APP_CONFIG.usersCollection);

  const postsQuery = postsRef.limitToLast(APP_CONFIG.maxPosts);
  const onPostsError = () => {
    setFormStatus("Realtime sync failed. Please refresh.", "err");
  };

  postsInitialLoadPending = true;
  schedulePostsRender();

  postsQuery.on("child_added", (snapshot) => {
    state.posts.set(snapshot.key, snapshot.val() || {});
    schedulePostsRender();
  }, onPostsError);

  postsQuery.on("child_changed", (snapshot) => {
    state.posts.set(snapshot.key, snapshot.val() || {});
    schedulePostsRender();
  }, onPostsError);

  postsQuery.on("child_removed", (snapshot) => {
    state.posts.delete(snapshot.key);
    schedulePostsRender();
  }, onPostsError);

  postsQuery.once("value").then(() => {
    postsInitialLoadPending = false;
    schedulePostsRender();
  }).catch(() => {
    postsInitialLoadPending = false;
    schedulePostsRender();
    onPostsError();
  });

  if (authState.isLoggedIn) {
    subscribeCurrentAuthUser();
  }

  subscribeAppSettings();
  subscribeNotifications();
  runMidnightCleanupIfNeeded("startup");
  scheduleMidnightCleanup();
}

// Adds a like to a post with auth and duplicate-like checks.
async function likePost(postId) {
  if (!postsRef) {
    setFormStatus("Firebase is not configured yet.", "err");
    return;
  }
  if (!authState.isLoggedIn || !authState.user) {
    setAuthTab("login");
    setAuthStatus("Login or signup is required before liking a post.", "err");
    openAuthPanel();
    return;
  }
  if (getLikedMap()[postId]) return;

  try {
    await postsRef.child(postId).child("likes").transaction((current) => (Number(current) || 0) + 1);
    markLiked(postId);
  } catch (error) {
    setFormStatus("Could not update like. Try again.", "err");
  }
}

// Handles signup form submission and creates a new user account.
async function signupUser(event) {
  event.preventDefault();
  setSignupStatus("", "");

  if (!usersCollectionRef) {
    setSignupStatus("Firestore is not configured.", "err");
    return;
  }
  if (!verifiedSession.isVerified || !verifiedSession.verifiedPhone) {
    setSignupStatus("Verify phone by OTP first.", "err");
    return;
  }

  const name = els.signupNameInput.value.trim();
  const email = els.signupEmailInput.value.trim();
  const password = els.signupPasswordInput.value;
  const phone = normalizePhone(verifiedSession.verifiedPhone);
  const docId = phoneToDocId(phone);

  if (!name || !email || !password) {
    setSignupStatus("Fill Name, Email, and Password.", "err");
    return;
  }
  if (!isValidEmail(email)) {
    setSignupStatus("Enter a valid email address.", "err");
    return;
  }
  if (password.length < 6) {
    setSignupStatus("Password must be at least 6 characters.", "err");
    return;
  }

  try {
    const userDocRef = usersCollectionRef.doc(docId);
    const existing = await userDocRef.get();
    if (existing.exists) {
      setSignupStatus("User already exists. Please login.", "err");
      return;
    }

    const passwordSalt = randomSaltHex();
    const passwordHash = await hashPassword(password, passwordSalt);
    await userDocRef.set({
      name: name,
      email: email,
      phone: phone,
      passwordHash: passwordHash,
      passwordSalt: passwordSalt,
      isBlocked: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    setAuthUser({ name: name, email: email, phone: phone });
    setSignupStatus("Signup successful.", "ok");
    els.signupForm.reset();
    clearVerificationUI();
  } catch (error) {
    setSignupStatus(String(error.message || "Signup failed."), "err");
  }
}

// Handles login form submission and credential verification.
async function loginUser(event) {
  event.preventDefault();
  setLoginStatus("", "");

  if (!usersCollectionRef) {
    setLoginStatus("Firestore is not configured.", "err");
    return;
  }

  const phone = normalizePhone(els.loginPhoneInput.value);
  const password = els.loginPasswordInput.value;
  const docId = phoneToDocId(phone);

  if (!phone || !password) {
    setLoginStatus("Enter phone number and password.", "err");
    return;
  }

  try {
    const userDoc = await usersCollectionRef.doc(docId).get();
    if (!userDoc.exists) {
      setLoginStatus("Account not found. Sign up first.", "err");
      return;
    }

    const data = userDoc.data() || {};
    const computedHash = await hashPassword(password, data.passwordSalt || "");
    if (!data.passwordHash || computedHash !== data.passwordHash) {
      setLoginStatus("Wrong password.", "err");
      return;
    }

    setAuthUser({
      name: data.name || "Student",
      email: data.email || "",
      phone: data.phone || phone,
      isBlocked: data.isBlocked === true,
      blockMessage: data.blockMessage || ""
    });
    els.loginPasswordInput.value = "";
  } catch (error) {
    setLoginStatus(String(error.message || "Login failed."), "err");
  }
}

// Handles password-change submission for the logged-in user.
async function changePassword(event) {
  event.preventDefault();
  setChangePasswordStatus("", "");

  if (!authState.isLoggedIn || !authState.user) {
    setChangePasswordStatus("Login is required.", "err");
    return;
  }
  if (!usersCollectionRef) {
    setChangePasswordStatus("Firestore is not configured.", "err");
    return;
  }

  const currentPassword = String(els.currentPasswordInput.value || "");
  const newPassword = String(els.newPasswordInput.value || "");
  const confirmPassword = String(els.confirmPasswordInput.value || "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    setChangePasswordStatus("Fill all password fields.", "err");
    return;
  }
  if (newPassword.length < 6) {
    setChangePasswordStatus("New password must be at least 6 characters.", "err");
    return;
  }
  if (newPassword !== confirmPassword) {
    setChangePasswordStatus("New and confirm password do not match.", "err");
    return;
  }
  if (currentPassword === newPassword) {
    setChangePasswordStatus("New password must be different from current password.", "err");
    return;
  }

  const docId = phoneToDocId(authState.user.phone);

  try {
    const userDocRef = usersCollectionRef.doc(docId);
    const userDoc = await userDocRef.get();
    if (!userDoc.exists) {
      setChangePasswordStatus("User profile not found.", "err");
      return;
    }

    const data = userDoc.data() || {};
    const computedCurrentHash = await hashPassword(currentPassword, data.passwordSalt || "");
    if (!data.passwordHash || computedCurrentHash !== data.passwordHash) {
      setChangePasswordStatus("Current password is incorrect.", "err");
      return;
    }

    const newSalt = randomSaltHex();
    const newHash = await hashPassword(newPassword, newSalt);
    await userDocRef.update({
      passwordHash: newHash,
      passwordSalt: newSalt,
      passwordUpdatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    els.currentPasswordInput.value = "";
    els.newPasswordInput.value = "";
    els.confirmPasswordInput.value = "";
    setChangePasswordStatus("Password changed successfully.", "ok");
    setAuthStatus("Password updated successfully.", "ok");
    setTimeout(() => {
      closeChangePasswordPanel();
    }, 450);
  } catch (error) {
    setChangePasswordStatus(String(error.message || "Could not change password."), "err");
  }
}

// Handles post submission with validation and daily-limit enforcement.
async function submitPost(event) {
  event.preventDefault();
  setFormStatus("", "");

  if (!postsRef) {
    setFormStatus("Firebase is not configured yet.", "err");
    return;
  }
  if (!authState.isLoggedIn || !authState.user) {
    setFormStatus("Login or signup is required before posting.", "err");
    return;
  }
  if (isUserBlocked(authState.user)) {
    setFormStatus(resolveBlockedMessage(authState.user), "err");
    return;
  }

  const category = els.categoryInput.value.trim();
  const to = els.toInput.value.trim();
  const message = els.messageInput.value.trim();
  const authorId = phoneToDocId(authState.user.phone);
  if (!category || !to || !message) {
    setFormStatus("Please fill category, To, and message.", "err");
    return;
  }

  if (!authorId) {
    setFormStatus("Invalid user identity. Please login again.", "err");
    return;
  }

  els.submitPostBtn.disabled = true;

  let todayPostCount = 0;
  try {
    todayPostCount = await fetchTodayPostCount(authorId);
  } catch (error) {
    state.dailyCountReady = false;
    renderPostRemainingStatus();
    setFormStatus("Could not verify daily post limit. Please try again.", "err");
    updateSubmitState();
    return;
  }

  state.dailyPostCount = todayPostCount;
  state.dailyCountReady = true;
  renderPostRemainingStatus();

  if (todayPostCount >= APP_CONFIG.dailyPostLimit) {
    setFormStatus("Daily limit reached. You can post only " + APP_CONFIG.dailyPostLimit + " times today.", "err");
    updateSubmitState();
    return;
  }

  try {
    await postsRef.push({
      category: category,
      to: to,
      message: message,
      likes: 0,
      createdAt: firebase.database.ServerValue.TIMESTAMP,
      verified: true,
      authorPhone: normalizePhone(authState.user.phone),
      authorPhoneMask: maskPhone(authState.user.phone),
      authorId: authorId,
      source: "web"
    });
    state.dailyPostCount = todayPostCount + 1;
    renderPostRemainingStatus();
    setFormStatus("Posted successfully.", "ok");
    els.postForm.reset();
    els.msgCount.textContent = "0";
    updateSubmitState();
    setTimeout(closePostPanel, 400);
  } catch (error) {
    setFormStatus("Could not post. Please retry.", "err");
    updateSubmitState();
  }
}

openNotificationPanel();

// Binds all UI event listeners for panels, forms, and interactions.
function bindEvents() {
  els.navMenuToggleBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleNavMenu();
  });

  els.navMenuDropdown.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  els.openPostBtn.addEventListener("click", () => {
    openPostPanel();
  });
  els.guestAuthBtn.addEventListener("click", () => {
    setAuthTab("login");
    openAuthPanel();
  });
  els.openLoginBtn.addEventListener("click", () => {
    if (!authState.isLoggedIn) {
      setAuthTab("login");
    }
    openAuthPanel();
  });
  els.openNotificationBtn.addEventListener("click", () => {
    openNotificationPanel();
  });
  els.closeAuthPanelBtn.addEventListener("click", closeAuthPanel);
  els.closePostPanelBtn.addEventListener("click", closePostPanel);
  els.closeNotificationPanelBtn.addEventListener("click", closeNotificationPanel);
  els.closeChangePasswordPanelBtn.addEventListener("click", closeChangePasswordPanel);

  els.authPanel.addEventListener("click", (event) => {
    if (event.target === els.authPanel) closeAuthPanel();
  });
  els.postPanel.addEventListener("click", (event) => {
    if (event.target === els.postPanel) closePostPanel();
  });
  els.notificationPanel.addEventListener("click", (event) => {
    if (event.target === els.notificationPanel) closeNotificationPanel();
  });
  els.changePasswordPanel.addEventListener("click", (event) => {
    if (event.target === els.changePasswordPanel) closeChangePasswordPanel();
  });

  els.showLoginTabBtn.addEventListener("click", () => {
    setAuthTab("login");
  });
  els.showSignupTabBtn.addEventListener("click", () => {
    setAuthTab("signup");
  });

  els.startOtpBtn.addEventListener("click", startOtpVerification);
  els.resetVerificationBtn.addEventListener("click", () => {
    clearVerificationUI();
    setAuthStatus("OTP verification reset.", "");
  });
  els.signupForm.addEventListener("submit", signupUser);
  els.loginForm.addEventListener("submit", loginUser);
  els.changePasswordForm.addEventListener("submit", changePassword);
  els.togglePasswordChangeBtn.addEventListener("click", () => {
    openChangePasswordPanel();
  });
  els.changePasswordCancelBtn.addEventListener("click", () => {
    closeChangePasswordPanel();
  });
  els.logoutBtn.addEventListener("click", logoutUser);
  els.postForm.addEventListener("submit", submitPost);
  els.postGrid.addEventListener("click", (event) => {
    const likeBtn = event.target.closest(".like-btn");
    if (!likeBtn) return;
    const postId = likeBtn.getAttribute("data-id");
    if (!postId) return;
    likePost(postId);
  });

  [els.categoryInput, els.toInput, els.messageInput].forEach((el) => {
    el.addEventListener("input", updateSubmitState);
  });

  els.messageInput.addEventListener("input", () => {
    els.msgCount.textContent = String(els.messageInput.value.length);
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!target) return;
    if (!els.navMenuToggleBtn.contains(target) && !els.navMenuDropdown.contains(target)) {
      closeNavMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNavMenu();
    }
    if (event.key === "Escape" && isAnyPanelOpen()) {
      closeAllPanels();
    }
  });
}

// Initializes the app UI, subscriptions, and default state.
function init() {
  bindEvents();
  closeNavMenu();
  setFormStatus("Login required before posting. New signup needs OTP verification first.", "");
  setAuthStatus("Sign for new account.", "");
  setLoginStatus("", "");
  setSignupStatus("", "");
  updateNavbarAuthUI();
  setAuthTab("login");
  renderAuthPanelState();
  clearVerificationUI();
  setupRealtimeFeed();
  loadAuthUserFromStorage();
  renderPostRemainingStatus();
  updateSubmitState();
  renderPosts();
  renderNotifications();
}

init();
