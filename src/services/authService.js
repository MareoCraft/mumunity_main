import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { normalizeAuthUser } from "../models/userModel";
import { hashPassword, randomSaltHex } from "../utils/crypto";
import { normalizePhone, phoneToDocId } from "../utils/phone";
import { getUsersCollectionRef } from "./firebaseClient";

function getUserDocRef(phone) {
  const docId = phoneToDocId(phone);
  const usersCollection = getUsersCollectionRef();
  return doc(usersCollection, docId);
}

export async function loginWithPhonePassword(phoneInput, passwordInput) {
  const phone = normalizePhone(phoneInput);
  const password = String(passwordInput || "");
  if (!phone || !password) {
    throw new Error("Enter phone number and password.");
  }

  const userDocRef = getUserDocRef(phone);
  const userDoc = await getDoc(userDocRef);
  if (!userDoc.exists()) {
    throw new Error("Account not found. Sign up first.");
  }

  const data = userDoc.data() || {};
  const computedHash = await hashPassword(password, data.passwordSalt || "");
  if (!data.passwordHash || computedHash !== data.passwordHash) {
    throw new Error("Wrong password.");
  }

  return normalizeAuthUser({
    name: data.name || "Student",
    email: data.email || "",
    phone: data.phone || phone,
    isBlocked: data.isBlocked === true,
    blockMessage: data.blockMessage || ""
  });
}

export async function signupWithPhonePassword({ name, email, password, verifiedPhone }) {
  const phone = normalizePhone(verifiedPhone);
  const docId = phoneToDocId(phone);
  if (!docId) {
    throw new Error("Verify phone by OTP first.");
  }

  const userDocRef = getUserDocRef(phone);
  const existing = await getDoc(userDocRef);
  if (existing.exists()) {
    throw new Error("User already exists. Please login.");
  }

  const passwordSalt = randomSaltHex();
  const passwordHash = await hashPassword(password, passwordSalt);
  await setDoc(userDocRef, {
    name: String(name || "").trim(),
    email: String(email || "").trim(),
    phone,
    passwordHash,
    passwordSalt,
    isBlocked: false,
    createdAt: serverTimestamp()
  });

  return normalizeAuthUser({ name, email, phone, isBlocked: false });
}

export async function changeUserPassword({ phone, currentPassword, newPassword }) {
  const userDocRef = getUserDocRef(phone);
  const userDoc = await getDoc(userDocRef);
  if (!userDoc.exists()) {
    throw new Error("User profile not found.");
  }

  const data = userDoc.data() || {};
  const computedCurrentHash = await hashPassword(currentPassword, data.passwordSalt || "");
  if (!data.passwordHash || computedCurrentHash !== data.passwordHash) {
    throw new Error("Current password is incorrect.");
  }

  const nextSalt = randomSaltHex();
  const nextHash = await hashPassword(newPassword, nextSalt);
  await updateDoc(userDocRef, {
    passwordHash: nextHash,
    passwordSalt: nextSalt,
    passwordUpdatedAt: serverTimestamp()
  });
}

export function subscribeUserProfile(phone, onUser, onError) {
  const userDocRef = getUserDocRef(phone);
  return onSnapshot(
    userDocRef,
    (docSnap) => {
      if (!docSnap.exists()) return;
      const data = docSnap.data() || {};
      onUser(
        normalizeAuthUser({
          name: data.name || "Student",
          email: data.email || "",
          phone: data.phone || phone,
          isBlocked: data.isBlocked === true,
          blockMessage: data.blockMessage || ""
        })
      );
    },
    onError
  );
}
