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
  apiKey: 'TU_API_KEY',
  authDomain: 'TU_PROYECTO.firebaseapp.com',
  projectId: 'TU_PROYECTO',
  storageBucket: 'TU_PROYECTO.firebasestorage.app',
  messagingSenderId: 'TU_SENDER_ID',
  appId: 'TU_APP_ID'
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
