import {
  equalTo,
  get,
  limitToLast,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  orderByChild,
  push,
  query,
  ref,
  remove,
  runTransaction,
  serverTimestamp,
  set
} from "firebase/database";
import { APP_CONFIG } from "../config/appConfig";
import { getDayRangeMillis, getTodayLocalDateKey } from "../utils/date";
import { maskPhone, normalizePhone, phoneToDocId } from "../utils/phone";
import { getFirebaseDatabase } from "./firebaseClient";

export function normalizeDailyPostLimit(value) {
  const limit = Math.floor(Number(value));
  if (!Number.isFinite(limit) || limit < 1) return 3;
  return limit;
}

export function subscribePosts({ onUpsert, onRemove, onReady, onError }) {
  const database = getFirebaseDatabase();
  const postsRef = ref(database, APP_CONFIG.postsNode);
  const postsQuery = query(postsRef, limitToLast(APP_CONFIG.maxPosts));

  const unsubAdded = onChildAdded(postsQuery, (snapshot) => onUpsert(snapshot.key, snapshot.val() || {}), onError);
  const unsubChanged = onChildChanged(postsQuery, (snapshot) => onUpsert(snapshot.key, snapshot.val() || {}), onError);
  const unsubRemoved = onChildRemoved(postsQuery, (snapshot) => onRemove(snapshot.key), onError);

  get(postsQuery)
    .then(() => onReady?.())
    .catch((error) => {
      onError?.(error);
      onReady?.();
    });

  return () => {
    unsubAdded();
    unsubChanged();
    unsubRemoved();
  };
}

export function countTodayPostsFromRows(authorId, rows) {
  if (!authorId || !rows) return 0;
  const range = getDayRangeMillis();
  let count = 0;

  rows.forEach((row) => {
    const post = row || {};
    const createdAt = Number(post.createdAt || 0);
    if (post.authorId === authorId && createdAt >= range.startMs && createdAt < range.endMs) {
      count += 1;
    }
  });
  return count;
}

export async function fetchTodayPostCount(authorId) {
  if (!authorId) return 0;
  const database = getFirebaseDatabase();
  const postsRef = ref(database, APP_CONFIG.postsNode);

  const countFromSnapshot = (snapshot) => {
    if (!snapshot.exists()) return 0;
    const rows = [];
    snapshot.forEach((child) => {
      rows.push(child.val() || {});
    });
    return countTodayPostsFromRows(authorId, rows);
  };

  try {
    const authorQuery = query(postsRef, orderByChild("authorId"), equalTo(authorId));
    const snapshot = await get(authorQuery);
    return countFromSnapshot(snapshot);
  } catch (queryError) {
    // Fallback for setups where filtered queries fail (rules/index mismatch).
    const snapshot = await get(postsRef);
    return countFromSnapshot(snapshot);
  }
}

export async function createPost({ category, to, message, user }) {
  const authorId = phoneToDocId(user?.phone || "");
  if (!authorId) {
    throw new Error("Invalid user identity. Please login again.");
  }

  const database = getFirebaseDatabase();
  const postsRef = ref(database, APP_CONFIG.postsNode);
  const nextRef = push(postsRef);
  await set(nextRef, {
    category: String(category || "").trim(),
    to: String(to || "").trim(),
    message: String(message || "").trim(),
    likes: 0,
    createdAt: serverTimestamp(),
    verified: true,
    authorPhone: normalizePhone(user.phone),
    authorPhoneMask: maskPhone(user.phone),
    authorId,
    source: "react-web"
  });
}

export async function incrementPostLike(postId) {
  const database = getFirebaseDatabase();
  const likesRef = ref(database, `${APP_CONFIG.postsNode}/${postId}/likes`);
  await runTransaction(likesRef, (current) => (Number(current) || 0) + 1);
}

export async function runMidnightCleanupIfNeeded(trigger = "unknown") {
  const database = getFirebaseDatabase();
  const postsRef = ref(database, APP_CONFIG.postsNode);
  const notificationsRef = ref(database, APP_CONFIG.notificationsNode);
  const cleanupRootRef = ref(database, APP_CONFIG.postsCleanupNode);
  const cleanupDayRef = ref(database, `${APP_CONFIG.postsCleanupNode}/lastCleanupDay`);

  const todayKey = getTodayLocalDateKey();
  const lastCleanupSnapshot = await get(cleanupDayRef);
  const lastCleanupDay = String(lastCleanupSnapshot.val() || "");
  if (lastCleanupDay === todayKey) return false;

  await Promise.all([remove(postsRef), remove(notificationsRef)]);
  await set(cleanupRootRef, {
    lastCleanupDay: todayKey,
    lastCleanupAt: serverTimestamp(),
    trigger: String(trigger)
  });
  return true;
}
