import { initializeApp, getApp, getApps } from "firebase/app";
import { getDatabase, ref } from "firebase/database";
import { collection, getFirestore } from "firebase/firestore";
import { APP_CONFIG } from "../config/appConfig";

let appInstance;

function getFirebaseApp() {
  if (!appInstance) {
    appInstance = getApps().length ? getApp() : initializeApp(APP_CONFIG.firebase);
  }
  return appInstance;
}

export function isFirebaseConfigValid() {
  const config = APP_CONFIG.firebase;
  return !!(config.apiKey && config.databaseURL && config.projectId) && !String(config.apiKey).includes("YOUR_");
}

export function getFirebaseDatabase() {
  return getDatabase(getFirebaseApp());
}

export function getDatabaseRefs() {
  const database = getFirebaseDatabase();
  return {
    postsRef: ref(database, APP_CONFIG.postsNode),
    notificationsRef: ref(database, APP_CONFIG.notificationsNode),
    appSettingsRef: ref(database, APP_CONFIG.appSettingsNode),
    postsCleanupRef: ref(database, APP_CONFIG.postsCleanupNode)
  };
}

export function getUsersCollectionRef() {
  return collection(getFirestore(getFirebaseApp()), APP_CONFIG.usersCollection);
}
