/* =========================================================
   LA NUBE (Firebase, proyecto nadiapp-b44ae)
   La configuración es pública a propósito: así funciona Firebase
   en una página. Lo que protege los datos son las reglas
   (../firestore.rules), que solo dejan pasar las dos cuentas.
   ========================================================= */
import { initializeApp } from "firebase/app";
import { browserLocalPersistence, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  addDoc, collection, deleteDoc, deleteField, doc, getDoc, getDocs, increment, initializeFirestore, limit, onSnapshot, orderBy,
  persistentLocalCache, persistentMultipleTabManager, query, runTransaction, serverTimestamp, setDoc, updateDoc, where, writeBatch,
  getFirestore, type Firestore,
} from "firebase/firestore";

export const APP_ID = "1:458286198231:web:d9801e0dd6ea4fd0ae2f92";
const app = initializeApp({
  apiKey: "AIzaSyBqXPV9LA3j1MY6swbM-d4YqsuxGT37Q7g",
  authDomain: "nadiapp-b44ae.firebaseapp.com",
  projectId: "nadiapp-b44ae",
  storageBucket: "nadiapp-b44ae.firebasestorage.app",
  messagingSenderId: "458286198231",
  appId: APP_ID,
});

let base: Firestore;
try {
  // Guarda una copia en el teléfono: abre al instante y funciona sin internet
  base = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }), ignoreUndefinedProperties: true });
} catch { base = getFirestore(app); }
export const db: any = base;

/** Las funciones de Firestore que usa la app (así se pueden cambiar por unas de prueba) */
export const F = {
  addDoc, collection, deleteDoc, deleteField, doc, getDoc, getDocs, increment, limit, onSnapshot, orderBy, query,
  runTransaction, serverTimestamp, setDoc, updateDoc, where, writeBatch,
} as any;

const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
export const alCambiarCuenta = (cb: (u: { uid: string; email: string } | null) => void) =>
  onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: String(u.email ?? "").toLowerCase() } : null));
export const entrar = (correo: string, clave: string) => signInWithEmailAndPassword(auth, correo, clave).then(() => {});
export const salir = () => signOut(auth);
/** La prueba de que hay sesión, para el cartero de los avisos (avisos/cartero.ts) */
export const credencial = async () => { const u = auth.currentUser; if (!u) throw new Error("sin sesión"); return u.getIdToken(); };
export const DE_PRUEBA = false as boolean;
