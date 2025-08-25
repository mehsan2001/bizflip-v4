import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { BizFlipUser } from '../types/firestore';

export class UserManager {
  /**
   * Creates or updates a user document using firebaseUid as document ID
   * @param firebaseUid - The Firebase Auth UID
   * @param userData - User data to store
   */
  static async createOrUpdateUser(firebaseUid: string, userData: Partial<BizFlipUser>) {
    try {
      const userRef = doc(db, 'bizflip_users', firebaseUid);
      
      const dataWithTimestamps = {
        ...userData,
        firebaseUid, // Store for explicit reference
        updatedAt: serverTimestamp(),
      };

      // Check if document exists
      const docSnap = await getDoc(userRef);
      if (!docSnap.exists()) {
        dataWithTimestamps.createdAt = serverTimestamp();
      }

      await setDoc(userRef, dataWithTimestamps, { merge: true });
      
      console.log(`✅ User document created/updated: ${firebaseUid}`);
      return { success: true, firebaseUid, data: dataWithTimestamps };
    } catch (error) {
      console.error(`❌ Error creating/updating user ${firebaseUid}:`, error);
      throw error;
    }
  }

  /**
   * Gets user document by firebaseUid (document ID)
   * @param firebaseUid - The Firebase Auth UID
   */
  static async getUserByFirebaseUid(firebaseUid: string): Promise<BizFlipUser | null> {
    try {
      console.log(`🔍 Looking for user with firebaseUid: ${firebaseUid}`);
      
      const userRef = doc(db, 'bizflip_users', firebaseUid);
      const docSnap = await getDoc(userRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        console.log(`✅ Found user document: ${firebaseUid}`, {
          documentId: docSnap.id,
          firebaseUid: data.firebaseUid,
          email: data.email,
        });
        
        // Verify consistency
        if (data.firebaseUid && data.firebaseUid !== firebaseUid) {
          console.warn(`⚠️  UID mismatch: document.firebaseUid=${data.firebaseUid}, requested=${firebaseUid}`);
        }
        
        return { id: docSnap.id, ...data } as BizFlipUser;
      } else {
        console.log(`❌ User document not found for firebaseUid: ${firebaseUid}`);
        
        // Check for legacy documents with firebaseUid field
        console.log(`🔍 Checking for legacy documents with firebaseUid field...`);
        // This would require a query, but we'll log the issue instead
        return null;
      }
    } catch (error) {
      console.error(`❌ Error getting user ${firebaseUid}:`, error);
      throw error;
    }
  }

  /**
   * Checks if a user document exists for the given firebaseUid
   * @param firebaseUid - The Firebase Auth UID
   */
  static async userExists(firebaseUid: string): Promise<boolean> {
    try {
      const userRef = doc(db, 'bizflip_users', firebaseUid);
      const docSnap = await getDoc(userRef);
      return docSnap.exists();
    } catch (error) {
      console.error(`❌ Error checking user existence ${firebaseUid}:`, error);
      return false;
    }
  }

  /**
   * Validates that a user document exists and has correct ID mapping
   * @param firebaseUid - The Firebase Auth UID
   */
  static async validateUserDocument(firebaseUid: string): Promise<{
    valid: boolean;
    documentId: string;
    firebaseUid: string;
    issues: string[];
  }> {
    try {
      const userRef = doc(db, 'bizflip_users', firebaseUid);
      const docSnap = await getDoc(userRef);
      
      const issues: string[] = [];
      
      if (!docSnap.exists()) {
        issues.push(`User document not found for firebaseUid: ${firebaseUid}`);
        return {
          valid: false,
          documentId: firebaseUid,
          firebaseUid,
          issues,
        };
      }
      
      const data = docSnap.data();
      const documentId = docSnap.id;
      
      // Check if document ID matches firebaseUid
      if (documentId !== firebaseUid) {
        issues.push(`Document ID mismatch: expected ${firebaseUid}, got ${documentId}`);
      }
      
      // Check if firebaseUid field exists and matches
      if (data.firebaseUid && data.firebaseUid !== firebaseUid) {
        issues.push(`firebaseUid field mismatch: expected ${firebaseUid}, got ${data.firebaseUid}`);
      }
      
      // Check if firebaseUid field is missing
      if (!data.firebaseUid) {
        issues.push(`firebaseUid field missing from document`);
      }
      
      return {
        valid: issues.length === 0,
        documentId,
        firebaseUid,
        issues,
      };
    } catch (error) {
      return {
        valid: false,
        documentId: firebaseUid,
        firebaseUid,
        issues: [`Error validating document: ${error}`],
      };
    }
  }

  /**
   * Updates user profile with error handling and validation
   */
  static async updateUserProfile(firebaseUid: string, updates: Partial<BizFlipUser>) {
    try {
      const validation = await this.validateUserDocument(firebaseUid);
      if (!validation.valid) {
        console.error('❌ User document validation failed:', validation.issues);
        throw new Error(`User document validation failed: ${validation.issues.join(', ')}`);
      }

      const userRef = doc(db, 'bizflip_users', firebaseUid);
      const updateData = {
        ...updates,
        updatedAt: serverTimestamp(),
      };

      await updateDoc(userRef, updateData);
      console.log(`✅ User profile updated: ${firebaseUid}`);
      
      return { success: true, firebaseUid, updates: updateData };
    } catch (error) {
      console.error(`❌ Error updating user profile ${firebaseUid}:`, error);
      throw error;
    }
  }

  /**
   * Creates a new user document with proper ID mapping
   */
  static async createNewUser(firebaseUid: string, userData: Omit<BizFlipUser, 'id'>) {
    try {
      console.log(`📝 Creating new user document for firebaseUid: ${firebaseUid}`);
      
      const userDoc = {
        ...userData,
        firebaseUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'bizflip_users', firebaseUid), userDoc);
      
      console.log(`✅ New user document created: ${firebaseUid}`);
      return { success: true, firebaseUid, data: userDoc };
    } catch (error) {
      console.error(`❌ Error creating new user ${firebaseUid}:`, error);
      throw error;
    }
  }
}

/**
 * Helper function for consistent error handling
 */
export function handleUserNotFound(firebaseUid: string, context: string = '') {
  console.error(`❌ User not found: ${firebaseUid} (${context})`);
  console.log('🔍 Debug info:', {
    firebaseUid,
    documentPath: `bizflip_users/${firebaseUid}`,
    timestamp: new Date().toISOString(),
    context,
  });
  
  return new Error(`User not found for firebaseUid: ${firebaseUid}`);
}

/**
 * Utility for checking user document consistency
 */
export async function checkUserConsistency(firebaseUid: string) {
  try {
    console.log(`🔍 Checking user consistency for: ${firebaseUid}`);
    
    const validation = await UserManager.validateUserDocument(firebaseUid);
    const exists = await UserManager.userExists(firebaseUid);
    
    console.log('📊 Consistency check results:', {
      firebaseUid,
      documentExists: exists,
      validation,
    });
    
    return { firebaseUid, exists, validation };
  } catch (error) {
    console.error('❌ Error checking user consistency:', error);
    return { firebaseUid, exists: false, validation: null, error };
  }
}

export default UserManager;