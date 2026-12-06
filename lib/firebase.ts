// اتصال Firebase (قراءة فقط من التطبيق — الكتابة من لوحة الإدارة للمدير فقط وفق قواعد Firestore).
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore, initializeFirestore, type Firestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyAjdHDTVIA4C8wubuQgMPP-ngCAqeh5xmo',
  authDomain: 'wateen-app-iq.firebaseapp.com',
  projectId: 'wateen-app-iq',
  storageBucket: 'wateen-app-iq.firebasestorage.app',
  messagingSenderId: '552755632270',
  appId: '1:552755632270:web:fd93b7387f39d1c25f11df',
};

let db: Firestore | null = null;

/** يعيد Firestore (يُنشأ عند أول استخدام). الاستطلاع الطويل التلقائي ضروري لشبكات الجوال في React Native. */
export function getDb(): Firestore {
  if (db) return db;
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  try {
    db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  } catch {
    db = getFirestore(app);
  }
  return db;
}
