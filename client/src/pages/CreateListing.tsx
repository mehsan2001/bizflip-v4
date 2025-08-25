import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { BizFlipFirestore } from '@/lib/firestore';
import { useToast } from '@/hooks/use-toast';
import { uploadListingImages } from '@/lib/storage';
import BusinessListingForm from '@/components/Forms/BusinessListingForm';
import FranchiseListingForm from '@/components/Forms/FranchiseListingForm';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { doc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const CreateListing: React.FC = () => {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBusinessSubmit = async (data: any, images: File[]) => {
    if (!user || !user.id) {
      toast({ title: 'Authentication Error', description: 'You must be logged in.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const imageUrls = await uploadListingImages(images);
      const listingRef = doc(collection(db, 'bizflip_listings'));
      const listingId = listingRef.id;
      const listingData = { ...data, id: listingId, imageUrls, sellerId: user.id, type: 'business', status: 'pending', createdAt: new Date() };
      await BizFlipFirestore.createListing(listingData);
      toast({ title: 'Success', description: 'Business listing submitted for review.' });
      setLocation('/dashboard');
    } catch (error) {
      console.error('Error creating business listing:', error);
      toast({ title: 'Submission Error', description: 'Failed to create listing.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFranchiseSubmit = async (data: any, images: File[]) => {
    if (!user || !user.id) {
      toast({ title: 'Authentication Error', description: 'You must be logged in.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const imageUrls = await uploadListingImages(images);
      const listingRef = doc(collection(db, 'bizflip_listings'));
      const listingId = listingRef.id;
      const listingData = { ...data, id: listingId, imageUrls, sellerId: user.id, type: 'franchise', status: 'pending', createdAt: new Date() };
      await BizFlipFirestore.createListing(listingData);
      toast({ title: 'Success', description: 'Franchise listing submitted for review.' });
      setLocation('/dashboard');
    } catch (error) {
      console.error('Error creating franchise listing:', error);
      toast({ title: 'Submission Error', description: 'Failed to create listing.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Create a New Listing</h1>
        <p className="text-secondary mb-6">Choose the type of listing you want to create.</p>
        
        <Tabs defaultValue="business" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="business">Business for Sale</TabsTrigger>
            <TabsTrigger value="franchise">Franchise Opportunity</TabsTrigger>
          </TabsList>
          <TabsContent value="business">
            <BusinessListingForm onSubmit={handleBusinessSubmit} isSubmitting={isSubmitting} />
          </TabsContent>
          <TabsContent value="franchise">
            <FranchiseListingForm onSubmit={handleFranchiseSubmit} isSubmitting={isSubmitting} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CreateListing;
