"use client";
// Firebase project for the new storefront (pho-840f1). The legacy site + CRM use pureharvest-online-store.
// Firebase *web* config is public by design (it already ships in the legacy bundle);
// access control is enforced by Firestore/Storage security rules — see firestore.rules.
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, type Firestore } from "firebase/firestore";
import { getStorage, connectStorageEmulator, type FirebaseStorage } from "firebase/storage";
import { connectAuthEmulator } from "firebase/auth";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBsmtU8-siOAjANyhK80Lyet4pcmp4_zo8",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "pho-840f1.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "pho-840f1",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "pho-840f1.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "373328754639",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:373328754639:web:88d2dfb7754f219162c4ba",
};

const USE_EMULATOR = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true";

let app: FirebaseApp | undefined;
let _auth: Auth | undefined;
let _db: Firestore | undefined;
let _storage: FirebaseStorage | undefined;

function ensureApp() {
  if (!app) app = getApps().length ? getApp() : initializeApp(config);
  return app;
}

export function auth() {
  if (!_auth) {
    _auth = getAuth(ensureApp());
    if (USE_EMULATOR) connectAuthEmulator(_auth, "http://127.0.0.1:9099", { disableWarnings: true });
  }
  return _auth;
}

export function db() {
  if (!_db) {
    _db = getFirestore(ensureApp());
    if (USE_EMULATOR) connectFirestoreEmulator(_db, "127.0.0.1", 8080);
  }
  return _db;
}

export function storage() {
  if (!_storage) {
    _storage = getStorage(ensureApp());
    if (USE_EMULATOR) connectStorageEmulator(_storage, "127.0.0.1", 9199);
  }
  return _storage;
}

export const firebaseProjectId = config.projectId;
