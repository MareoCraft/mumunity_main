import { onValue, ref } from "firebase/database";
import { APP_CONFIG } from "../config/appConfig";
import { getFirebaseDatabase } from "./firebaseClient";
import { normalizeDailyPostLimit } from "./postService";

export function subscribeDailyPostLimit(onChange, onError) {
  const database = getFirebaseDatabase();
  const dailyPostLimitRef = ref(database, `${APP_CONFIG.appSettingsNode}/dailyPostLimit`);
  const unsubscribe = onValue(
    dailyPostLimitRef,
    (snapshot) => onChange(normalizeDailyPostLimit(snapshot.val())),
    () => {
      onError?.();
      onChange(3);
    }
  );
  return unsubscribe;
}
