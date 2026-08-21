import { get, limitToLast, onChildAdded, onChildChanged, onChildRemoved, query, ref } from "firebase/database";
import { APP_CONFIG } from "../config/appConfig";
import { getFirebaseDatabase } from "./firebaseClient";

export function subscribeNotifications({ onUpsert, onRemove, onReady, onError }) {
  const database = getFirebaseDatabase();
  const notificationsRef = ref(database, APP_CONFIG.notificationsNode);
  const notificationsQuery = query(notificationsRef, limitToLast(80));

  const unsubAdded = onChildAdded(
    notificationsQuery,
    (snapshot) => onUpsert(snapshot.key, snapshot.val() || {}),
    onError
  );
  const unsubChanged = onChildChanged(
    notificationsQuery,
    (snapshot) => onUpsert(snapshot.key, snapshot.val() || {}),
    onError
  );
  const unsubRemoved = onChildRemoved(notificationsQuery, (snapshot) => onRemove(snapshot.key), onError);

  get(notificationsQuery)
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
