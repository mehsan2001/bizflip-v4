import { db } from '../firebase';
import { collection, getDocs, doc, getDoc, query, where } from 'firebase/firestore';

interface DebugInfo {
  collectionName: string;
  firebaseUid: string;
  documentExists: boolean;
  documentId: string;
  documentData?: any;
  error?: string;
}

export class FirebaseDebugger {
  /**
   * Debug user document mapping issues
   */
  static async debugUserMapping(firebaseUid: string): Promise<DebugInfo> {
    try {
      const docRef = doc(db, 'bizflip_users', firebaseUid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          collectionName: 'bizflip_users',
          firebaseUid,
          documentExists: true,
          documentId: docSnap.id,
          documentData: docSnap.data(),
        };
      } else {
        // Check if user exists with firebaseUid field instead
        const q = query(
          collection(db, 'bizflip_users'), 
          where('firebaseUid', '==', firebaseUid)
        );
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const doc = querySnapshot.docs[0];
          return {
            collectionName: 'bizflip_users',
            firebaseUid,
            documentExists: true,
            documentId: doc.id,
            documentData: doc.data(),
            error: 'WARNING: Document uses auto-generated ID with firebaseUid field instead of using firebaseUid as document ID',
          };
        }
        
        return {
          collectionName: 'bizflip_users',
          firebaseUid,
          documentExists: false,
          documentId: firebaseUid,
          error: 'User document not found',
        };
      }
    } catch (error) {
      return {
        collectionName: 'bizflip_users',
        firebaseUid,
        documentExists: false,
        documentId: firebaseUid,
        error: `Error checking user document: ${error}`,
      };
    }
  }

  /**
   * List all user documents with their IDs and firebaseUid fields
   */
  static async listAllUsers(): Promise<Array<{docId: string, firebaseUid?: string, email?: string}>> {
    try {
      const querySnapshot = await getDocs(collection(db, 'bizflip_users'));
      return querySnapshot.docs.map(doc => ({
        docId: doc.id,
        firebaseUid: doc.data().firebaseUid,
        email: doc.data().email,
      }));
    } catch (error) {
      console.error('Error listing users:', error);
      return [];
    }
  }

  /**
   * Check if any users have mismatched IDs
   */
  static async checkUserIdMismatches(): Promise<Array<{docId: string, firebaseUid?: string, hasMismatch: boolean}>> {
    const users = await this.listAllUsers();
    return users.map(user => ({
      ...user,
      hasMismatch: user.firebaseUid && user.docId !== user.firebaseUid,
    }));
  }

  /**
   * Validate document ID consistency across collections
   */
  static async validateDocumentIds(collectionName: string, expectedField: string = 'firebaseUid') {
    try {
      const querySnapshot = await getDocs(collection(db, collectionName));
      const results = [];
      
      for (const docSnap of querySnapshot.docs) {
        const data = docSnap.data();
        const expectedId = data[expectedField];
        const actualId = docSnap.id;
        
        results.push({
          docId: actualId,
          expectedId,
          matches: expectedId === actualId,
          hasExpectedField: !!data[expectedField],
        });
      }
      
      return results;
    } catch (error) {
      console.error(`Error validating ${collectionName}:`, error);
      return [];
    }
  }

  /**
   * Run comprehensive debug check
   */
  static async runFullDebug(firebaseUid?: string) {
    console.log('🔍 Firebase Debug Check Starting...');
    
    // Debug specific user if UID provided
    if (firebaseUid) {
      console.log(`\n📋 Debugging user: ${firebaseUid}`);
      const userDebug = await this.debugUserMapping(firebaseUid);
      console.log('User Debug Result:', userDebug);
    }
    
    // List all users
    console.log('\n📊 All Users:');
    const allUsers = await this.listAllUsers();
    console.table(allUsers);
    
    // Check for mismatches
    console.log('\n⚠️  Checking for ID mismatches:');
    const mismatches = await this.checkUserIdMismatches();
    const hasMismatches = mismatches.filter(m => m.hasMismatch);
    if (hasMismatches.length > 0) {
      console.error('❌ Found ID mismatches:', hasMismatches);
    } else {
      console.log('✅ No ID mismatches found');
    }
    
    // Validate user collection
    console.log('\n🔍 Validating user collection:');
    const userValidation = await this.validateDocumentIds('bizflip_users', 'firebaseUid');
    console.table(userValidation);
    
    console.log('\n✅ Debug check complete');
    
    return {
      userDebug: firebaseUid ? await this.debugUserMapping(firebaseUid) : null,
      allUsers,
      mismatches: hasMismatches,
      userValidation,
    };
  }

  /**
   * Generate migration script for fixing ID mismatches
   */
  static async generateMigrationScript() {
    const mismatches = await this.checkUserIdMismatches();
    const script = [];
    
    for (const mismatch of mismatches.filter(m => m.hasMismatch)) {
      if (mismatch.firebaseUid) {
        script.push({
          from: `bizflip_users/${mismatch.docId}`,
          to: `bizflip_users/${mismatch.firebaseUid}`,
          action: 'migrate_document',
          data: {
            originalDocId: mismatch.docId,
            targetFirebaseUid: mismatch.firebaseUid,
          },
        });
      }
    }
    
    return script;
  }
}

// Quick debug function for console usage
export const debugUser = async (firebaseUid: string) => {
  const result = await FirebaseDebugger.debugUserMapping(firebaseUid);
  console.table([result]);
  return result;
};

export const debugAllUsers = async () => {
  return await FirebaseDebugger.runFullDebug();
};

export default FirebaseDebugger;