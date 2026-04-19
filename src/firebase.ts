import { initializeApp } from "firebase/app";
import { getDatabase, type Database } from "firebase/database";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const hasRequiredFirebaseConfig =
  Boolean(firebaseConfig.projectId) && Boolean(firebaseConfig.databaseURL);

export let db: Database | null = null;
export let firebaseDisabledReason = "";

if (hasRequiredFirebaseConfig) {
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);
} else {
  firebaseDisabledReason =
    "Firebase config missing: add VITE_FIREBASE_PROJECT_ID and VITE_FIREBASE_DATABASE_URL in .env";
  console.warn(firebaseDisabledReason);
}
