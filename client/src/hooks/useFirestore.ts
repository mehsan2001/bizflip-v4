import { useState, useEffect, useCallback } from 'react';
import { BizFlipFirestore, COLLECTIONS } from '../lib/firestore';

// Hook for real-time Firestore data
export function useFirestore<T>(
  collectionName: string,
  docId?: string,
  filters?: any,
  orderBy?: string,
  limit?: number
) {
  const [data, setData] = useState<T | T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let result;
      if (docId) {
        result = await BizFlipFirestore.getDocument(collectionName, docId);
      } else {
        result = await BizFlipFirestore.getDocuments(collectionName, filters, orderBy, 'desc', limit);
      }

      setData(result as T | T[]);
    } catch (err) {
      setError(err as Error);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, [collectionName, docId, filters, orderBy, limit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
}

// Hook for businesses
export function useBusinesses(filters?: any) {
  return useFirestore('bizflip_businesses', undefined, filters, 'createdAt');
}

// Hook for listings
export function useListings(filters?: any) {
  return useFirestore('bizflip_listings', undefined, filters, 'createdAt');
}

// Hook for user inquiries
export function useInquiries(userId?: string) {
  const filters = userId ? [{ field: 'userId', operator: '==', value: userId }] : undefined;
  return useFirestore('bizflip_inquiries', undefined, filters, 'createdAt');
}

// Hook for form submissions
export function useFormSubmissions(formType?: string) {
  const filters = formType ? [{ field: 'type', operator: '==', value: formType }] : undefined;
  return useFirestore('bizflip_form_submissions', undefined, filters, 'submittedAt');
}

// Hook for single user - uses firebaseUid as document ID
export function useUser(firebaseUid: string) {
  return useFirestore('bizflip_users', firebaseUid);
}

// Hook for user documents
export function useUserDocuments(userId: string) {
  const filters = [{ field: 'userId', operator: '==', value: userId }];
  return useFirestore('bizflip_documents', undefined, filters, 'uploadedAt');
}

// Hook for single business
export function useBusiness(businessId: string) {
  return useFirestore('bizflip_businesses', businessId);
}

// Hook for single listing
export function useListing(listingId: string) {
  return useFirestore('bizflip_listings', listingId);
}

// Hook for form submission
export function useFormSubmission(submissionId: string) {
  return useFirestore('bizflip_form_submissions', submissionId);
}

// Hook for creating/updating data
export function useFirestoreMutations(collectionName: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const create = async (data: any, customId?: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await BizFlipFirestore.createBusiness(data); // Using createBusiness as example
      return result;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const update = async (docId: string, data: any) => {
    try {
      setLoading(true);
      setError(null);
      const result = await BizFlipFirestore.updateDocument(collectionName, docId, data);
      return result;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const remove = async (docId: string) => {
    try {
      setLoading(true);
      setError(null);
      await BizFlipFirestore.deleteDocument(collectionName, docId);
      return true;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { create, update, remove, loading, error };
}

// Specific mutation hooks
export function useBusinessMutations() {
  return useFirestoreMutations('bizflip_businesses');
}

export function useListingMutations() {
  return useFirestoreMutations('bizflip_listings');
}

export function useInquiryMutations() {
  return useFirestoreMutations('bizflip_inquiries');
}

export function useFormSubmissionMutations() {
  return useFirestoreMutations('bizflip_form_submissions');
}