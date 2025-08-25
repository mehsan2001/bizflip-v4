import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';

// Collection names with bizflip prefix
const COLLECTIONS = {
  BUSINESSES: 'bizflip_businesses',
  USERS: 'bizflip_users',
  LISTINGS: 'bizflip_listings',
  INQUIRIES: 'bizflip_inquiries',
  REVIEWS: 'bizflip_reviews',
  CATEGORIES: 'bizflip_categories',
  TRANSACTIONS: 'bizflip_transactions',
  DOCUMENTS: 'bizflip_documents',
  MESSAGES: 'bizflip_messages',
  FORM_SUBMISSIONS: 'bizflip_form_submissions'
} as const;

// Helper function to add timestamps to data
const addTimestamps = (data: any, isUpdate = false) => {
  const now = serverTimestamp();
  if (isUpdate) {
    return {
      ...data,
      updatedAt: now,
    };
  }
  return {
    ...data,
    createdAt: now,
    updatedAt: now,
  };
};

// Generic CRUD operations
export class FirestoreService {
  static async createDocument(collectionName: string, data: any, customId?: string) {
    try {
      const dataWithTimestamps = addTimestamps(data);
      
      if (customId) {
        const docRef = doc(db, collectionName, customId);
        await setDoc(docRef, dataWithTimestamps);
        return { id: customId, ...dataWithTimestamps };
      } else {
        const docRef = await addDoc(collection(db, collectionName), dataWithTimestamps);
        return { id: docRef.id, ...dataWithTimestamps };
      }
    } catch (error) {
      console.error('Error creating document:', error);
      throw error;
    }
  }

  static async getDocument(collectionName: string, docId: string) {
    try {
      const docRef = doc(db, collectionName, docId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      console.error('Error getting document:', error);
      throw error;
    }
  }

  static async updateDocument(collectionName: string, docId: string, data: any) {
    try {
      const dataWithTimestamps = addTimestamps(data, true);
      const docRef = doc(db, collectionName, docId);
      await updateDoc(docRef, dataWithTimestamps);
      return { id: docId, ...dataWithTimestamps };
    } catch (error) {
      console.error('Error updating document:', error);
      throw error;
    }
  }

  static async deleteDocument(collectionName: string, docId: string) {
    try {
      const docRef = doc(db, collectionName, docId);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  }

  static async getDocuments(
    collectionName: string, 
    conditions?: { field: string; operator: any; value: any }[],
    orderByField?: string,
    orderDirection?: 'asc' | 'desc',
    limitCount?: number
  ) {
    try {
      let q = collection(db, collectionName);
      const constraints = [];

      if (conditions) {
        conditions.forEach(condition => {
          constraints.push(where(condition.field, condition.operator, condition.value));
        });
      }

      if (orderByField) {
        constraints.push(orderBy(orderByField, orderDirection || 'asc'));
      }

      if (limitCount) {
        constraints.push(limit(limitCount));
      }

      const querySnapshot = await getDocs(query(q, ...constraints));
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error getting documents:', error);
      throw error;
    }
  }
}

// Business-specific operations
export class BizFlipFirestore {
  // User operations - Using firebaseUid as document ID
  static async createUser(firebaseUid: string, userData: any) {
    const dataWithUid = {
      ...userData,
      firebaseUid, // Ensure firebaseUid is stored for reference
    };
    return FirestoreService.createDocument(COLLECTIONS.USERS, dataWithUid, firebaseUid);
  }

  static async getUser(firebaseUid: string) {
    return FirestoreService.getDocument(COLLECTIONS.USERS, firebaseUid);
  }

  static async updateUser(firebaseUid: string, userData: any) {
    return FirestoreService.updateDocument(COLLECTIONS.USERS, firebaseUid, userData);
  }

  static async getUserByFirebaseUid(firebaseUid: string) {
    return FirestoreService.getDocument(COLLECTIONS.USERS, firebaseUid);
  }

  // Business operations
  static async createBusiness(businessData: any) {
    return FirestoreService.createDocument(COLLECTIONS.BUSINESSES, businessData);
  }

  static async getBusiness(businessId: string) {
    return FirestoreService.getDocument(COLLECTIONS.BUSINESSES, businessId);
  }

  static async getBusinesses(filters?: any) {
    return FirestoreService.getDocuments(
      COLLECTIONS.BUSINESSES,
      filters?.category ? [{ field: 'category', operator: '==', value: filters.category }] : undefined,
      'createdAt',
      'desc'
    );
  }

  // Listing operations
  static async createListing(listingData: any) {
    return FirestoreService.createDocument(COLLECTIONS.LISTINGS, listingData);
  }

  static async getListings(filters?: any) {
    return FirestoreService.getDocuments(
      COLLECTIONS.LISTINGS,
      filters?.status ? [{ field: 'status', operator: '==', value: filters.status }] : undefined,
      'createdAt',
      'desc'
    );
  }

  static async getUserListings(sellerId: string, includePending: boolean = true) {
    const conditions = [{ field: 'sellerId', operator: '==', value: sellerId }];
    
    if (!includePending) {
      conditions.push({ field: 'status', operator: '==', value: 'active' });
    }
    
    return FirestoreService.getDocuments(
      COLLECTIONS.LISTINGS,
      conditions,
      'createdAt',
      'desc'
    );
  }

  // Form submissions
  static async saveFormSubmission(formType: string, formData: any) {
    const submissionData = {
      type: formType,
      data: formData,
      submittedAt: new Date().toISOString()
    };
    return FirestoreService.createDocument(COLLECTIONS.FORM_SUBMISSIONS, submissionData);
  }

  // Inquiry/Interest operations
  static async createInquiry(inquiryData: any) {
    return FirestoreService.createDocument(COLLECTIONS.INQUIRIES, inquiryData);
  }

  static async getInquiries(filters?: any) {
    return FirestoreService.getDocuments(
      COLLECTIONS.INQUIRIES,
      filters?.userId ? [{ field: 'userId', operator: '==', value: filters.userId }] : undefined,
      'createdAt',
      'desc'
    );
  }

  static async getBuyerInterests(buyerId: string) {
    return FirestoreService.getDocuments(
      COLLECTIONS.INQUIRIES,
      [{ field: 'buyerId', operator: '==', value: buyerId }],
      'createdAt',
      'desc'
    );
  }

  static async getPendingListings() {
    return FirestoreService.getDocuments(
      COLLECTIONS.LISTINGS,
      [{ field: 'status', operator: '==', value: 'pending' }],
      'createdAt',
      'desc'
    );
  }

  static async getPendingInterests() {
    return FirestoreService.getDocuments(
      COLLECTIONS.INQUIRIES,
      [{ field: 'status', operator: '==', value: 'pending' }],
      'createdAt',
      'desc'
    );
  }

  static async getPendingPayments() {
    return FirestoreService.getDocuments(
      COLLECTIONS.TRANSACTIONS,
      [{ field: 'status', operator: '==', value: 'pending' }],
      'createdAt',
      'desc'
    );
  }

  static async getAllUsers() {
    return FirestoreService.getDocuments(
      COLLECTIONS.USERS,
      undefined,
      'createdAt',
      'desc'
    );
  }

  static async getAllListings() {
    return FirestoreService.getDocuments(
      COLLECTIONS.LISTINGS,
      undefined,
      'createdAt',
      'desc'
    );
  }

  static async getAllTransactions() {
    return FirestoreService.getDocuments(
      COLLECTIONS.TRANSACTIONS,
      undefined,
      'createdAt',
      'desc'
    );
  }

  // Document operations
  static async uploadDocument(documentData: any) {
    return FirestoreService.createDocument(COLLECTIONS.DOCUMENTS, documentData);
  }

  static async getUserDocuments(userId: string) {
    return FirestoreService.getDocuments(
      COLLECTIONS.DOCUMENTS,
      [{ field: 'userId', operator: '==', value: userId }],
      'uploadedAt',
      'desc'
    );
  }
}

// Export collections for direct access if needed
export { COLLECTIONS };
export default FirestoreService;