import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  setDoc,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBUr2walWdf0NPuQKzV_utBqa2iBMku8GQ",
  authDomain: "luli-aventura-leer.firebaseapp.com",
  projectId: "luli-aventura-leer",
  storageBucket: "luli-aventura-leer.firebasestorage.app",
  messagingSenderId: "785783799065",
  appId: "1:785783799065:web:8aff6da17908b240501988",
  measurementId: "G-H486SEG2L8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

const estadoRef = doc(db, 'familias', 'fatima', 'estado', 'actual');

export const iniciarSesionPadre = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const cerrarSesionPadre = () => signOut(auth);

export const observarSesion = (callback) =>
  onAuthStateChanged(auth, callback);

export const guardarEstadoFamilia = (datos) =>
  setDoc(
    estadoRef,
    { ...datos, actualizadoEn: serverTimestamp() },
    { merge: true }
  );

export const escucharEstadoFamilia = (callback, onError) =>
  onSnapshot(estadoRef, (snap) => {
    if (snap.exists()) callback(snap.data());
  }, onError);
