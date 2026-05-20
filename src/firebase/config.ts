import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
// Initialize Firebase only if config is available (avoid breaking build)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let app: any, auth: any, db: any;

if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== 'your_api_key' && process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== '') {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  // Mock implementations for Next.js build time
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  app = {} as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  auth = {} as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db = {} as any;
}

export { app, auth, db };
