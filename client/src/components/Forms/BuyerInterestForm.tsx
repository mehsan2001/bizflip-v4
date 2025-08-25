import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { uploadPaymentProof } from '@/lib/storage';
import type { Listing } from '@shared/schema';

const buyerInterestSchema = z.object({
  listingType: z.enum(['business', 'franchise']),
  offerPrice: z.number().min(1, 'Offer price must be greater than 0'),
  message: z.string().max(500, 'Message cannot exceed 500 characters').optional(),
});

type BuyerInterestFormData = z.infer<typeof buyerInterestSchema>;

interface BuyerInterestFormProps {
  listing: Listing;
  onSubmit: (data: BuyerInterestFormData, proofOfFunds?: File) => void;
  isSubmitting?: boolean;
}

const BuyerInterestForm: React.FC<BuyerInterestFormProps> = ({
  listing,
  onSubmit,
  isSubmitting = false,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [proofOfFunds, setProofOfFunds] = useState<File | null>(null);

  const form = useForm<BuyerInterestFormData>({
    resolver: zodResolver(buyerInterestSchema),
    defaultValues: {
      listingType: listing.type as 'business' | 'franchise',
      offerPrice: Number(listing.price),
      message: '',
    },
  });

  const handleProofOfFundsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'File must be smaller than 5MB',
        variant: 'destructive',
      });
      return;
    }

    if (!['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'File must be PDF, JPG, or PNG',
        variant: 'destructive',
      });
      return;
    }

    setProofOfFunds(file);
  };

  const handleSubmit = async (data: BuyerInterestFormData) => {
    onSubmit(data, proofOfFunds || undefined);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto" data-testid="buyer-interest-form">
      <CardHeader>
        <CardTitle>Express Interest</CardTitle>
        <CardDescription>
          Submit your interest in "{listing.title}" and provide your offer details
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Listing Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">{listing.title}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-secondary">Type:</span>
                  <span className="ml-2 font-medium capitalize">{listing.type}</span>
                </div>
                <div>
                  <span className="text-secondary">Location:</span>
                  <span className="ml-2 font-medium">{listing.city}</span>
                </div>
                <div>
                  <span className="text-secondary">Asking Price:</span>
                  <span className="ml-2 font-medium">Rs {Number(listing.price).toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-secondary">Category:</span>
                  <span className="ml-2 font-medium">{listing.category}</span>
                </div>
              </div>
            </div>

            {/* Interest Form */}
            <FormField
              control={form.control}
              name="listingType"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Listing Type</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-row space-x-6"
                      data-testid="radio-listing-type"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="business" id="business" />
                        <Label htmlFor="business">Business</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="franchise" id="franchise" />
                        <Label htmlFor="franchise">Franchise</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="offerPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Offer Price (Rs) *</FormLabel>
                  <FormControl>
                    <Input 
                      type="number"
                      min="1"
                      placeholder={Number(listing.price).toString()}
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      data-testid="input-offer-price"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message/Questions (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Any specific questions about the business, requests for additional information, or introduction about yourself..."
                      className="min-h-[100px]"
                      maxLength={500}
                      {...field}
                      data-testid="textarea-message"
                    />
                  </FormControl>
                  <p className="text-sm text-secondary">
                    {field.value?.length || 0}/500 characters
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Proof of Funds */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="proof-of-funds">Proof of Funds (Optional)</Label>
                <p className="text-sm text-secondary mb-2">
                  Upload bank statement or financial document to strengthen your offer (PDF, JPG, or PNG, max 5MB)
                </p>
                <Input
                  id="proof-of-funds"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleProofOfFundsChange}
                  data-testid="input-proof-of-funds"
                />
                {proofOfFunds && (
                  <p className="text-sm text-accent mt-2">
                    ✓ {proofOfFunds.name} selected
                  </p>
                )}
              </div>
            </div>

            {/* Important Notice */}
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Important Information</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Your interest will be reviewed by our admin team</li>
                <li>• A 5% buyer fee is required upon approval</li>
                <li>• Seller contact details will be released after payment verification</li>
                <li>• All communications are monitored for security</li>
              </ul>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isSubmitting}
              data-testid="button-submit-interest"
            >
              {isSubmitting ? 'Submitting Interest...' : 'Submit Interest'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default BuyerInterestForm;
