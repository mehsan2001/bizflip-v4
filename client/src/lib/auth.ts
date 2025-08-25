import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  User as FirebaseUser
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { COLLECTIONS } from "./firestore";
import type { User, InsertUser } from "@shared/schema";

export interface AuthUser extends User {
  firebaseUser: FirebaseUser;
}

export const signUp = async (userData: { name: string; email: string; phone: string; pin: string; role: string }): Promise<AuthUser> => {
  try {
    // Generate a secure password by combining email and PIN (Firebase requires 6+ chars)
    const firebasePassword = `${userData.email.split('@')[0]}_${userData.pin}`;
    
    // Create Firebase user
    const userCredential = await createUserWithEmailAndPassword(auth, userData.email, firebasePassword);
    const firebaseUser = userCredential.user;

    // Create user document in Firestore
    const userDoc: Omit<User, 'id'> = {
      firebaseUid: firebaseUser.uid,
      email: userData.email,
      name: userData.name,
      phone: userData.phone,
      pin: userData.pin, // In production, this should be hashed
      role: userData.role || 'buyer',
      isVerified: false,
      createdAt: new Date(),
    };

    await setDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid), userDoc);

    return {
      ...userDoc,
      id: firebaseUser.uid,
      firebaseUser,
    };
  } catch (error: any) {
    throw new Error(error.message || 'Failed to create account');
  }
};

export const signIn = async (email: string, pin: string): Promise<AuthUser> => {
  try {
    // Generate the same secure password used during signup
    const firebasePassword = `${email.split('@')[0]}_${pin}`;
    
    const userCredential = await signInWithEmailAndPassword(auth, email, firebasePassword);
    const firebaseUser = userCredential.user;

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid));
    if (!userDoc.exists()) {
      throw new Error('User data not found');
    }

    const userData = userDoc.data() as Omit<User, 'id'>;
    
    return {
      ...userData,
      id: firebaseUser.uid,
      firebaseUser,
    };
  } catch (error: any) {
    throw new Error(error.message || 'Failed to sign in');
  }
};

export const signOut = async (): Promise<void> => {
  try {
    await firebaseSignOut(auth);
  } catch (error: any) {
    throw new Error(error.message || 'Failed to sign out');
  }
};

export const getCurrentUser = async (): Promise<AuthUser | null> => {
  const firebaseUser = auth.currentUser;
  if (!firebaseUser) return null;

  try {
    const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, firebaseUser.uid));
    if (!userDoc.exists()) return null;

    const userData = userDoc.data() as Omit<User, 'id'>;
    
    return {
      ...userData,
      id: firebaseUser.uid,
      firebaseUser,
    };
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};
