import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import poster1 from "../../assets/img/poster-1.jpeg";
import poster2 from "../../assets/img/poster-2.jpeg";
import poster3 from "../../assets/img/poster-3.jpeg";
import PostGrid from "../components/feed/PostGrid";
import HeroSection from "../components/feed/HeroSection";
import SiteHeader from "../components/feed/SiteHeader";
import AuthPanel from "../components/panels/AuthPanel";
import ChangePasswordPanel from "../components/panels/ChangePasswordPanel";
import NotificationPanel from "../components/panels/NotificationPanel";
import PostPanel from "../components/panels/PostPanel";
import InstallAppPrompt from "../components/common/InstallAppPrompt";
import { APP_CONFIG } from "../config/appConfig";
import { normalizeNotification } from "../models/notificationModel";
import { normalizePost } from "../models/postModel";
import { isUserBlocked, normalizeAuthUser, resolveBlockedMessage } from "../models/userModel";
import { loginWithPhonePassword, signupWithPhonePassword, changeUserPassword, subscribeUserProfile } from "../services/authService";
import { subscribeDailyPostLimit } from "../services/appSettingsService";
import { isFirebaseConfigValid } from "../services/firebaseClient";
import { subscribeNotifications } from "../services/notificationService";
import {
  createPost,
  countTodayPostsFromRows,
  fetchTodayPostCount,
  incrementPostLike,
  runMidnightCleanupIfNeeded,
  subscribePosts
} from "../services/postService";
import { ensureOtpWidgetLoaded, extractPhone, extractToken, openOtpWidget, verifyTokenWithMsg91 } from "../services/otpService";
import { getMillisUntilNextMidnight, parseDateMillis } from "../utils/date";
import { maskPhone, normalizePhone, phoneToDocId } from "../utils/phone";
import {
  clearAuthUser,
  loadAuthUser,
  loadLikedPosts,
  loadThemePreference,
  saveAuthUser,
  saveLikedPosts,
  saveThemePreference
} from "../utils/storage";
import { isValidEmail } from "../utils/text";
import "../styles/feed.css";

const POSTERS = [poster1, poster2, poster3];
const EMPTY_STATUSES = {
  auth: { message: "Sign for new account.", type: "" },
  login: { message: "", type: "" },
  signup: { message: "", type: "" },
  form: { message: "Login required before posting. New signup needs OTP verification first.", type: "" },
  remaining: { message: `Daily limit: ${APP_CONFIG.dailyPostLimit} posts per day.`, type: "" },
  notification: { message: "", type: "" },
  changePassword: { message: "", type: "" }
};

function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;

  const isFeedRoute = path === "/";
  const isAuthRoute = path === "/auth";
  const isPostRoute = path === "/post";
  const isProfileRoute = path === "/profile";
  const isNotificationsRoute = path === "/notifications";

  const [authState, setAuthState] = useState({ isLoggedIn: false, user: null });
  const [authTab, setAuthTab] = useState("login");
  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(() => loadThemePreference());

  const [statuses, setStatuses] = useState(EMPTY_STATUSES);
  const [verifyStatus, setVerifyStatus] = useState({ message: "", type: "" });

  const [loginForm, setLoginForm] = useState({ phone: "", password: "" });
  const [signupForm, setSignupForm] = useState({ otpPhone: "", name: "", email: "", password: "" });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [postForm, setPostForm] = useState({ category: "", to: "", message: "" });

  const [verifiedSession, setVerifiedSession] = useState({
    isVerified: false,
    verifiedPhone: "",
    accessToken: ""
  });
  const [otpBusy, setOtpBusy] = useState(false);
  const [showPasswordCard, setShowPasswordCard] = useState(false);

  const [dailyPostLimit, setDailyPostLimit] = useState(APP_CONFIG.dailyPostLimit);
  const [dailyPostCount, setDailyPostCount] = useState(0);
  const [dailyCountReady, setDailyCountReady] = useState(false);

  const [postsMap, setPostsMap] = useState(new Map());
  const [postsLoading, setPostsLoading] = useState(true);
  const [notificationsMap, setNotificationsMap] = useState(new Map());
  const [notificationsLoading, setNotificationsLoading] = useState(true);

  const [likedMap, setLikedMap] = useState(() => loadLikedPosts());
  const [posterIndex, setPosterIndex] = useState(0);
  const [posterVisible, setPosterVisible] = useState(true);

  const authUserRef = useRef(null);
  const midnightCleanupTimerRef = useRef(null);
  const themeTransitionBusyRef = useRef(false);

  const setStatus = useCallback((key, message = "", type = "") => {
    setStatuses((prev) => ({
      ...prev,
      [key]: { message, type }
    }));
  }, []);

  const clearVerificationUI = useCallback(() => {
    setVerifiedSession({
      isVerified: false,
      verifiedPhone: "",
      accessToken: ""
    });
    setVerifyStatus({ message: "", type: "" });
  }, []);

  const resetChangePasswordForm = useCallback(() => {
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    });
    setStatus("changePassword", "", "");
  }, [setStatus]);

  const refreshDailyPostCount = useCallback(
    async (userArg) => {
      const user = userArg || authUserRef.current;
      if (!user) {
        setDailyPostCount(0);
        setDailyCountReady(false);
        return;
      }

      const authorId = phoneToDocId(user.phone);
      if (!authorId) {
        setDailyPostCount(0);
        setDailyCountReady(true);
        return;
      }

      try {
        const count = await fetchTodayPostCount(authorId);
        setDailyPostCount(count);
      } catch (error) {
        const fallbackCount = countTodayPostsFromRows(authorId, Array.from(postsMap.values()));
        setDailyPostCount(fallbackCount);
      }
      setDailyCountReady(true);
    },
    [postsMap]
  );

  const applyAuthUser = useCallback(
    (user, options = {}) => {
      const normalized = normalizeAuthUser(user);
      authUserRef.current = normalized;
      setAuthState({ isLoggedIn: true, user: normalized });
      saveAuthUser(normalized);
      setNavMenuOpen(false);
      resetChangePasswordForm();
      setDailyCountReady(false);

      if (isUserBlocked(normalized)) {
        const blockedMessage = resolveBlockedMessage(normalized);
        setStatus("login", `Logged in as ${normalized.name}, but account is blocked.`, "err");
        setStatus("auth", blockedMessage, "err");
        setStatus("form", blockedMessage, "err");
      } else {
        setStatus("login", `Logged in as ${normalized.name} (${maskPhone(normalized.phone)})`, "ok");
        setStatus("auth", "Account verified. You can post now.", "ok");
        setStatus("form", "Account verified. You can post now.", "ok");
      }

      refreshDailyPostCount(normalized);
      if (!isUserBlocked(normalized) && !options.keepRoute) {
        navigate("/", { replace: true });
      }
    },
    [navigate, refreshDailyPostCount, resetChangePasswordForm, setStatus]
  );

  const logoutUser = useCallback(() => {
    authUserRef.current = null;
    setAuthState({ isLoggedIn: false, user: null });
    clearAuthUser();

    setLoginForm({ phone: "", password: "" });
    setSignupForm({ otpPhone: "", name: "", email: "", password: "" });
    clearVerificationUI();
    resetChangePasswordForm();
    setPostForm({ category: "", to: "", message: "" });
    setShowPasswordCard(false);

    setDailyPostCount(0);
    setDailyCountReady(false);
    setAuthTab("login");
    setNavMenuOpen(false);
    setStatus("auth", "Logged out successfully.", "ok");
    setStatus("login", "Please login again.", "");
    setStatus("form", "Login required before posting. New signup needs OTP verification first.", "");
    navigate("/", { replace: true });
  }, [clearVerificationUI, navigate, resetChangePasswordForm, setStatus]);

  useEffect(() => {
    authUserRef.current = authState.user;
  }, [authState.user]);

  useEffect(() => {
    let transitionTimer;
    const interval = setInterval(() => {
      setPosterVisible(false);
      transitionTimer = window.setTimeout(() => {
        setPosterIndex((prev) => (prev + 1) % POSTERS.length);
        setPosterVisible(true);
      }, 600);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(transitionTimer);
    };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigValid()) {
      setPostsLoading(false);
      setNotificationsLoading(false);
      setStatus("form", "Add Firebase config first, then reload.", "err");
      setStatus("auth", "Add Firebase config first, then reload.", "err");
      setStatus("login", "Firebase config missing.", "err");
      setStatus("notification", "Notifications unavailable: Firebase config missing.", "err");
      return;
    }

    const unsubscribePosts = subscribePosts({
      onUpsert: (id, post) => {
        setPostsMap((prev) => {
          const next = new Map(prev);
          next.set(id, normalizePost(id, post));
          return next;
        });
      },
      onRemove: (id) => {
        setPostsMap((prev) => {
          const next = new Map(prev);
          next.delete(id);
          return next;
        });
      },
      onReady: () => setPostsLoading(false),
      onError: () => setStatus("form", "Realtime sync failed. Please refresh.", "err")
    });

    const unsubscribeNotifications = subscribeNotifications({
      onUpsert: (id, row) => {
        setNotificationsMap((prev) => {
          const next = new Map(prev);
          next.set(id, normalizeNotification(id, row));
          return next;
        });
      },
      onRemove: (id) => {
        setNotificationsMap((prev) => {
          const next = new Map(prev);
          next.delete(id);
          return next;
        });
      },
      onReady: () => {
        setNotificationsLoading(false);
        setStatus("notification", "", "");
      },
      onError: () => {
        setNotificationsLoading(false);
        setStatus("notification", "Could not load notifications. Please refresh.", "err");
      }
    });

    const unsubscribeLimit = subscribeDailyPostLimit((limit) => {
      setDailyPostLimit(limit);
    });

    return () => {
      unsubscribePosts();
      unsubscribeNotifications();
      unsubscribeLimit();
    };
  }, [setStatus]);

  useEffect(() => {
    const savedUser = loadAuthUser();
    if (savedUser?.phone) {
      applyAuthUser(savedUser, { keepRoute: true });
    }
  }, [applyAuthUser]);

  useEffect(() => {
    if (!authState.isLoggedIn || !authState.user?.phone) return undefined;
    const unsubscribe = subscribeUserProfile(
      authState.user.phone,
      (latestUser) => {
        const previousBlocked = isUserBlocked(authUserRef.current);
        authUserRef.current = latestUser;
        setAuthState({ isLoggedIn: true, user: latestUser });
        saveAuthUser(latestUser);

        const nowBlocked = isUserBlocked(latestUser);
        if (nowBlocked && !previousBlocked) {
          const message = resolveBlockedMessage(latestUser);
          setStatus("auth", message, "err");
          setStatus("form", message, "err");
        }
        if (!nowBlocked && previousBlocked) {
          setStatus("auth", "Your account is unblocked. You can post again.", "ok");
          setStatus("form", "Your account is unblocked. You can post now.", "ok");
          refreshDailyPostCount(latestUser);
        }
      },
      () => {}
    );

    return () => unsubscribe();
  }, [authState.isLoggedIn, authState.user?.phone, refreshDailyPostCount, setStatus]);

  useEffect(() => {
    if (!isFirebaseConfigValid()) return undefined;
    let cancelled = false;

    const runCleanup = async (trigger) => {
      try {
        const cleaned = await runMidnightCleanupIfNeeded(trigger);
        if (cleaned && !cancelled) {
          setPostsMap(new Map());
          setNotificationsMap(new Map());
          setDailyPostCount(0);
          setDailyCountReady(true);
        }
      } catch (error) {
      }
    };

    const scheduleNext = () => {
      const timeoutMs = getMillisUntilNextMidnight() + 300;
      midnightCleanupTimerRef.current = setTimeout(async () => {
        await runCleanup("timer");
        scheduleNext();
      }, timeoutMs);
    };

    runCleanup("startup");
    scheduleNext();

    return () => {
      cancelled = true;
      clearTimeout(midnightCleanupTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!authState.isLoggedIn || !authState.user) {
      setDailyPostCount(0);
      setDailyCountReady(false);
      return;
    }
    setDailyCountReady(false);
    refreshDailyPostCount(authState.user);
  }, [authState.isLoggedIn, authState.user?.phone, refreshDailyPostCount]);

  useEffect(() => {
    if (!authState.isLoggedIn || !authState.user) {
      setStatus("remaining", `Daily limit: ${dailyPostLimit} posts per day.`, "");
      return;
    }
    if (isUserBlocked(authState.user)) {
      setStatus("remaining", resolveBlockedMessage(authState.user), "err");
      return;
    }
    if (!dailyCountReady) {
      setStatus("remaining", "Checking remaining posts...", "");
      return;
    }
    const remaining = Math.max(0, dailyPostLimit - dailyPostCount);
    setStatus("remaining", `Remaining posts today: ${remaining}/${dailyPostLimit}`, remaining > 0 ? "ok" : "err");
  }, [authState, dailyCountReady, dailyPostCount, dailyPostLimit, setStatus]);

  useEffect(() => {
    const onDocumentKeyDown = (event) => {
      if (event.key === "Escape") {
        setNavMenuOpen(false);
      }
    };
    document.addEventListener("keydown", onDocumentKeyDown);
    return () => document.removeEventListener("keydown", onDocumentKeyDown);
  }, []);

  useEffect(() => {
    if (!isProfileRoute) {
      setShowPasswordCard(false);
    }
  }, [isProfileRoute]);

  useEffect(() => {
    if (isAuthRoute && authState.isLoggedIn) {
      navigate("/profile", { replace: true });
      return;
    }
    if ((isPostRoute || isProfileRoute) && !authState.isLoggedIn) {
      setAuthTab("login");
      navigate("/auth", { replace: true });
    }
  }, [authState.isLoggedIn, isAuthRoute, isPostRoute, isProfileRoute, navigate]);

  const posts = useMemo(
    () =>
      Array.from(postsMap.values()).sort((a, b) => {
        return Number(b.createdAt || 0) - Number(a.createdAt || 0);
      }),
    [postsMap]
  );

  const notifications = useMemo(
    () =>
      Array.from(notificationsMap.values()).sort((a, b) => {
        const aSort = parseDateMillis(a.createdAt) || parseDateMillis(a.dateMs);
        const bSort = parseDateMillis(b.createdAt) || parseDateMillis(b.dateMs);
        return bSort - aSort;
      }),
    [notificationsMap]
  );

  const isBlocked = isUserBlocked(authState.user);
  const remainingPosts = Math.max(0, dailyPostLimit - dailyPostCount);
  const canSubmitPost =
    authState.isLoggedIn &&
    !!postForm.category &&
    !!postForm.to.trim() &&
    !!postForm.message.trim() &&
    dailyCountReady &&
    remainingPosts > 0 &&
    !isBlocked;

  const goToAuth = useCallback(
    (tab = "login") => {
      setNavMenuOpen(false);
      setAuthTab(tab);
      navigate("/auth");
    },
    [navigate]
  );

  const goToPost = useCallback(() => {
    setNavMenuOpen(false);
    if (!authState.isLoggedIn || !authState.user) {
      setAuthTab("login");
      navigate("/auth");
      return;
    }
    if (isUserBlocked(authState.user)) {
      const blockedMessage = resolveBlockedMessage(authState.user);
      setStatus("auth", blockedMessage, "err");
      setStatus("form", blockedMessage, "err");
      navigate("/profile");
      return;
    }
    setDailyCountReady(false);
    refreshDailyPostCount(authState.user);
    navigate("/post");
  }, [authState.isLoggedIn, authState.user, navigate, refreshDailyPostCount, setStatus]);

  const goToProfile = useCallback(() => {
    setNavMenuOpen(false);
    if (!authState.isLoggedIn) {
      setAuthTab("login");
      navigate("/auth");
      return;
    }
    navigate("/profile");
  }, [authState.isLoggedIn, navigate]);

  const goToNotifications = useCallback(() => {
    setNavMenuOpen(false);
    navigate("/notifications");
  }, [navigate]);

  const toggleTheme = useCallback(
    (event) => {
      const nextThemeIsDark = !isDarkTheme;
      saveThemePreference(nextThemeIsDark);

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const canUseViewTransition =
        typeof document !== "undefined" &&
        typeof document.startViewTransition === "function" &&
        !prefersReducedMotion;

      if (!canUseViewTransition || themeTransitionBusyRef.current) {
        setIsDarkTheme(nextThemeIsDark);
        return;
      }

      const buttonRect = event?.currentTarget?.getBoundingClientRect?.();
      const originX = buttonRect ? buttonRect.left + buttonRect.width / 2 : window.innerWidth / 2;
      const originY = buttonRect ? buttonRect.top + buttonRect.height / 2 : window.innerHeight / 2;

      const maxX = Math.max(originX, window.innerWidth - originX);
      const maxY = Math.max(originY, window.innerHeight - originY);
      const endRadius = Math.hypot(maxX, maxY);
      const clipStart = `circle(0px at ${originX}px ${originY}px)`;
      const clipEnd = `circle(${endRadius}px at ${originX}px ${originY}px)`;

      themeTransitionBusyRef.current = true;
      const transition = document.startViewTransition(() => {
        flushSync(() => {
          setIsDarkTheme(nextThemeIsDark);
        });
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [clipStart, clipEnd]
            },
            {
              duration: 620,
              easing: "cubic-bezier(0.2, 0.9, 0.2, 1)",
              pseudoElement: "::view-transition-new(root)"
            }
          );
        })
        .catch(() => {})
        .finally(() => {
          transition.finished.finally(() => {
            themeTransitionBusyRef.current = false;
          });
        });
    },
    [isDarkTheme]
  );

  const handleStartOtp = useCallback(async () => {
    const enteredPhone = normalizePhone(signupForm.otpPhone);
    if (!enteredPhone) {
      setStatus("auth", "Enter phone number with country code before OTP verification.", "err");
      return;
    }

    setOtpBusy(true);
    setVerifyStatus({ message: "Opening OTP widget...", type: "" });
    setStatus("auth", "", "");
    setStatus("signup", "", "");

    try {
      if (typeof window.initSendOTP !== "function") {
        await ensureOtpWidgetLoaded();
        setVerifyStatus({ message: "OTP widget ready", type: "ok" });
        setStatus("auth", "Tap Verify again to open OTP.", "ok");
        setOtpBusy(false);
        return;
      }

      openOtpWidget(
        enteredPhone,
        async (widgetData) => {
          try {
            const accessToken = extractToken(widgetData);
            let verifyData = null;

            if (accessToken && APP_CONFIG.msg91.enableClientSideAccessTokenVerification) {
              verifyData = await verifyTokenWithMsg91(accessToken);
            }
            if (!accessToken && !APP_CONFIG.msg91.allowWidgetSuccessFallback) {
              throw new Error("OTP succeeded but access token is missing.");
            }

            const verifiedPhone = normalizePhone(extractPhone(verifyData) || extractPhone(widgetData) || enteredPhone);
            if (!verifiedPhone) {
              throw new Error("Phone number not available. Please retry OTP.");
            }

            setVerifiedSession({
              isVerified: true,
              verifiedPhone,
              accessToken: accessToken || ""
            });
            setSignupForm((prev) => ({ ...prev, otpPhone: verifiedPhone }));
            setVerifyStatus({ message: `Verified: ${maskPhone(verifiedPhone)}`, type: "ok" });
            setStatus("auth", "Mobile verified. Complete signup to continue.", "ok");
          } catch (error) {
            clearVerificationUI();
            setVerifyStatus({ message: "Verification failed", type: "err" });
            setStatus("auth", String(error?.message || error), "err");
          } finally {
            setOtpBusy(false);
          }
        },
        (error) => {
          clearVerificationUI();
          setOtpBusy(false);
          setVerifyStatus({ message: "OTP cancelled or failed", type: "err" });
          setStatus("auth", String(error?.message || "OTP flow failed."), "err");
        }
      );
    } catch (error) {
      setOtpBusy(false);
      setVerifyStatus({ message: "OTP unavailable", type: "err" });
      setStatus("auth", String(error?.message || error), "err");
    }
  }, [clearVerificationUI, setStatus, signupForm.otpPhone]);

  const handleSubmitSignup = useCallback(async () => {
    setStatus("signup", "", "");

    if (!verifiedSession.isVerified || !verifiedSession.verifiedPhone) {
      setStatus("signup", "Verify phone by OTP first.", "err");
      return;
    }

    const name = signupForm.name.trim();
    const email = signupForm.email.trim();
    const password = signupForm.password;

    if (!name || !email || !password) {
      setStatus("signup", "Fill Name, Email, and Password.", "err");
      return;
    }
    if (!isValidEmail(email)) {
      setStatus("signup", "Enter a valid email address.", "err");
      return;
    }
    if (password.length < 6) {
      setStatus("signup", "Password must be at least 6 characters.", "err");
      return;
    }

    try {
      const user = await signupWithPhonePassword({
        name,
        email,
        password,
        verifiedPhone: verifiedSession.verifiedPhone
      });
      setStatus("signup", "Signup successful.", "ok");
      setSignupForm({ otpPhone: "", name: "", email: "", password: "" });
      clearVerificationUI();
      applyAuthUser(user);
    } catch (error) {
      setStatus("signup", String(error?.message || "Signup failed."), "err");
    }
  }, [applyAuthUser, clearVerificationUI, setStatus, signupForm, verifiedSession]);

  const handleSubmitLogin = useCallback(async () => {
    setStatus("login", "", "");
    try {
      const user = await loginWithPhonePassword(loginForm.phone, loginForm.password);
      setLoginForm((prev) => ({ ...prev, password: "" }));
      applyAuthUser(user);
    } catch (error) {
      setStatus("login", String(error?.message || "Login failed."), "err");
    }
  }, [applyAuthUser, loginForm.password, loginForm.phone, setStatus]);

  const handleChangePassword = useCallback(async () => {
    setStatus("changePassword", "", "");
    if (!authState.isLoggedIn || !authState.user) {
      setStatus("changePassword", "Login is required.", "err");
      return;
    }

    const currentPassword = String(passwordForm.currentPassword || "");
    const newPassword = String(passwordForm.newPassword || "");
    const confirmPassword = String(passwordForm.confirmPassword || "");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setStatus("changePassword", "Fill all password fields.", "err");
      return;
    }
    if (newPassword.length < 6) {
      setStatus("changePassword", "New password must be at least 6 characters.", "err");
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus("changePassword", "New and confirm password do not match.", "err");
      return;
    }
    if (currentPassword === newPassword) {
      setStatus("changePassword", "New password must be different from current password.", "err");
      return;
    }

    try {
      await changeUserPassword({
        phone: authState.user.phone,
        currentPassword,
        newPassword
      });
      resetChangePasswordForm();
      setStatus("changePassword", "Password changed successfully.", "ok");
      setStatus("auth", "Password updated successfully.", "ok");
      setShowPasswordCard(false);
    } catch (error) {
      setStatus("changePassword", String(error?.message || "Could not change password."), "err");
    }
  }, [authState.isLoggedIn, authState.user, passwordForm, resetChangePasswordForm, setStatus]);

  const handleSubmitPost = useCallback(async () => {
    setStatus("form", "", "");
    if (!authState.isLoggedIn || !authState.user) {
      setStatus("form", "Login or signup is required before posting.", "err");
      navigate("/auth");
      return;
    }
    if (isUserBlocked(authState.user)) {
      setStatus("form", resolveBlockedMessage(authState.user), "err");
      return;
    }

    const category = postForm.category.trim();
    const to = postForm.to.trim();
    const message = postForm.message.trim();
    const authorId = phoneToDocId(authState.user.phone);

    if (!category || !to || !message) {
      setStatus("form", "Please fill category, To, and message.", "err");
      return;
    }
    if (!authorId) {
      setStatus("form", "Invalid user identity. Please login again.", "err");
      return;
    }

    let todayPostCount = 0;
    try {
      todayPostCount = await fetchTodayPostCount(authorId);
    } catch (error) {
      if (postsLoading) {
        setDailyCountReady(false);
        setStatus("form", "Could not verify daily post limit yet. Please wait and try again.", "err");
        return;
      }
      todayPostCount = countTodayPostsFromRows(authorId, Array.from(postsMap.values()));
    }

    setDailyPostCount(todayPostCount);
    setDailyCountReady(true);

    if (todayPostCount >= dailyPostLimit) {
      setStatus("form", `Daily limit reached. You can post only ${dailyPostLimit} times today.`, "err");
      return;
    }

    try {
      await createPost({
        category,
        to,
        message,
        user: authState.user
      });
      setDailyPostCount(todayPostCount + 1);
      setStatus("form", "Posted successfully.", "ok");
      setPostForm({ category: "", to: "", message: "" });
      navigate("/");
    } catch (error) {
      setStatus("form", "Could not post. Please retry.", "err");
    }
  }, [authState.isLoggedIn, authState.user, countTodayPostsFromRows, dailyPostLimit, navigate, postForm, postsLoading, postsMap, setStatus]);

  const handleLikePost = useCallback(
    async (postId) => {
      if (!authState.isLoggedIn || !authState.user) {
        setAuthTab("login");
        setStatus("auth", "Login or signup is required before liking a post.", "err");
        navigate("/auth");
        return;
      }
      if (likedMap[postId]) return;

      try {
        await incrementPostLike(postId);
        setLikedMap((prev) => {
          const next = { ...prev, [postId]: true };
          saveLikedPosts(next);
          return next;
        });
      } catch (error) {
        setStatus("form", "Could not update like. Try again.", "err");
      }
    },
    [authState.isLoggedIn, authState.user, likedMap, navigate, setStatus]
  );

  return (
    <div className={`feed-app ${isDarkTheme ? "theme-dark" : ""}`}>
      <InstallAppPrompt />
      <SiteHeader
        isLoggedIn={authState.isLoggedIn}
        isDarkTheme={isDarkTheme}
        navMenuOpen={navMenuOpen}
        setNavMenuOpen={setNavMenuOpen}
        onToggleTheme={toggleTheme}
        onOpenAuth={() => goToAuth("login")}
        onOpenProfile={goToProfile}
        onOpenPost={goToPost}
        onOpenNotifications={goToNotifications}
      />

      <main className="content" onClick={() => setNavMenuOpen(false)}>
        <div key={path} className="route-view page-enter">
          {isFeedRoute && (
            <>
              <HeroSection posterSrc={POSTERS[posterIndex]} posterVisible={posterVisible} />
              <PostGrid posts={posts} loading={postsLoading} likedMap={likedMap} onLike={handleLikePost} />
            </>
          )}

          {isAuthRoute && (
            <AuthPanel
              asPage
              open
              onClose={() => navigate("/")}
              authTab={authTab}
              setAuthTab={setAuthTab}
              statuses={statuses}
              loginForm={loginForm}
              setLoginForm={setLoginForm}
              signupForm={signupForm}
              setSignupForm={setSignupForm}
              verifiedSession={verifiedSession}
              verifyStatus={verifyStatus}
              onStartOtp={handleStartOtp}
              onResetVerification={() => {
                clearVerificationUI();
                setStatus("auth", "OTP verification reset.", "");
              }}
              onSubmitLogin={handleSubmitLogin}
              onSubmitSignup={handleSubmitSignup}
              authState={authState}
              onLogout={logoutUser}
              onOpenChangePassword={() => setShowPasswordCard(true)}
              otpBusy={otpBusy}
            />
          )}

          {isProfileRoute && (
            <>
              <AuthPanel
                asPage
                open
                onClose={() => navigate("/")}
                authTab={authTab}
                setAuthTab={setAuthTab}
                statuses={statuses}
                loginForm={loginForm}
                setLoginForm={setLoginForm}
                signupForm={signupForm}
                setSignupForm={setSignupForm}
                verifiedSession={verifiedSession}
                verifyStatus={verifyStatus}
                onStartOtp={handleStartOtp}
                onResetVerification={() => {
                  clearVerificationUI();
                  setStatus("auth", "OTP verification reset.", "");
                }}
                onSubmitLogin={handleSubmitLogin}
                onSubmitSignup={handleSubmitSignup}
                authState={authState}
                onLogout={logoutUser}
                onOpenChangePassword={() => setShowPasswordCard(true)}
                otpBusy={otpBusy}
              />

              {showPasswordCard && (
                <ChangePasswordPanel
                  open
                  onClose={() => setShowPasswordCard(false)}
                  form={passwordForm}
                  setForm={setPasswordForm}
                  status={statuses.changePassword}
                  onSubmit={handleChangePassword}
                />
              )}
            </>
          )}

          {isPostRoute && (
            <PostPanel
              asPage
              open
              onClose={() => navigate("/")}
              form={postForm}
              setForm={setPostForm}
              onSubmit={handleSubmitPost}
              formStatus={statuses.form}
              remainingStatus={statuses.remaining}
              canSubmit={canSubmitPost}
            />
          )}

          {isNotificationsRoute && (
            <NotificationPanel
              asPage
              open
              onClose={() => navigate("/")}
              status={statuses.notification}
              loading={notificationsLoading}
              notifications={notifications}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default HomePage;
