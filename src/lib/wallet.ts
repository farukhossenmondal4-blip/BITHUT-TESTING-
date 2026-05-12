import { doc, setDoc, increment, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, auth } from "./firebase";
import { handleFirestoreError, OperationType } from "./firestoreErrorHandler";

export const addUSDTToWallet = async (amount: number) => {
  if (!auth.currentUser) throw new Error("No user authenticated");

  const userRef = doc(db, "users", auth.currentUser.uid);
  
  try {
    // 1. Update user balance
    console.log("Updating wallet balance...");
    await setDoc(userRef, {
      walletBalance: increment(amount)
    }, { merge: true });
    console.log("Wallet balance updated.");

    // 2. Add transaction record
    console.log("Adding transaction record...");
    await addDoc(collection(db, "transactions"), {
      userId: auth.currentUser.uid,
      amount: amount,
      type: "deposit",
      status: "success",
      createdAt: serverTimestamp()
    });
    console.log("Transaction record added.");
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser.uid} or transactions`);
  }
};
