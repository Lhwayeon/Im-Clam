import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyBt3tLO-5U6cEQYMJGwxNDiD2e0Zz2mVpo",
  authDomain: "im-clam.firebaseapp.com",
  projectId: "im-clam",
  storageBucket: "im-clam.firebasestorage.app",
  messagingSenderId: "321184011423",
  appId: "1:321184011423:web:0d4a7af105ecf01fd23eaa"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export async function loginStudent() {
  await auth.authStateReady();

  if (auth.currentUser) {
    return auth.currentUser;
  }

  const credential = await signInAnonymously(auth);
  return credential.user;
}

export async function saveEnding(ending) {
  const user = await loginStudent();

  await setDoc(doc(db, "results", user.uid), {
    ending: ending,
    updatedAt: serverTimestamp()
  });

  console.log("엔딩 결과 전송 성공:", ending);
}

export async function shareJournal(name, memo, ending) {
  const user = await loginStudent();

  await setDoc(doc(db, "journals", user.uid), {
    name: name.trim(),
    memo: memo.trim(),
    ending: ending,
    updatedAt: serverTimestamp()
  });

  console.log("생태환경 기록장 공유 성공:", name);
}