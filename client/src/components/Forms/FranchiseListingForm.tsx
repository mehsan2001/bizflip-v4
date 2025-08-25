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
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { uploadListingImages } from '@/lib/storage';

const franchiseListingSchema = z.object({
  title: z.string().min(5, 'Brand name must be at least 5 characters'),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  franchiseFee: z.number().min(1, 'Franchise fee must be greater than 0'),
  royaltyFee: z.number().min(0, 'Royalty fee must be 0 or greater').max(100, 'Royalty fee cannot exceed 100%'),
  initialInvestment: z.string().min(5, 'Please provide investment range'),
  trainingSupport: z.string().min(10, 'Please provide training and support details'),
  contractTerm: z.string().min(3, 'Please provide contract term'),
  locations: z.array(z.string()).min(1, 'Please select at least one location'),
});

type FranchiseListingFormData = z.infer<typeof franchiseListingSchema>;

interface FranchiseListingFormProps {
  onSubmit: (data: FranchiseListingFormData, images: File[]) => void;
  isSubmitting?: boolean;
  initialData?: Partial<FranchiseListingFormData>;
}

const PAKISTANI_CITIES = [
  'Karachi', 'Lahore', 'Faisalabad', 'Rawalpindi', 'Gujranwala',
  'Peshawar', 'Multan', 'Hyderabad', 'Islamabad', 'Quetta',
  'Bahawalpur', 'Sargodha', 'Sialkot', 'Sukkur', 'Larkana'
];

const FranchiseListingForm: React.FC<FranchiseListingFormProps> = ({
  onSubmit,
  isSubmitting = false,
  initialData = {},
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>(initialData.locations || []);

  const form = useForm<FranchiseListingFormData>({
    resolver: zodResolver(franchiseListingSchema),
    defaultValues: {
      title: '',
      website: '',
      description: '',
      franchiseFee: 0,
      royaltyFee: 0,
      initialInvestment: '',
      trainingSupport: '',
      contractTerm: '',
      locations: [],
      ...initialData,
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 3) {
      toast({
        title: 'Too many images',
        description: 'Please select up to 3 images',
        variant: 'destructive',
      });
      return;
    }

    const validFiles = files.filter(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: `${file.name} is larger than 5MB`,
          variant: 'destructive',
        });
        return false;
      }
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        toast({
          title: 'Invalid file type',
          description: `${file.name} must be JPG or PNG`,
          variant: 'destructive',
        });
        return false;
      }
      return true;
    });

    setSelectedImages(validFiles);
  };

  const handleLocationToggle = (city: string) => {
    const updatedLocations = selectedLocations.includes(city)
      ? selectedLocations.filter(loc => loc !== city)
      : [...selectedLocations, city];
    
    setSelectedLocations(updatedLocations);
    form.setValue('locations', updatedLocations);
  };

  const handleSubmit = async (data: FranchiseListingFormData) => {
    if (selectedImages.length === 0) {
      toast({
        title: 'Images required',
        description: 'Please upload at least one image or logo',
        variant: 'destructive',
      });
      return;
    }

    onSubmit({ ...data, locations: selectedLocations }, selectedImages);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto" data-testid="franchise-listing-form">
      <CardHeader>
        <CardTitle>List Your Franchise</CardTitle>
        <CardDescription>
          Provide detailed information about your franchise opportunity
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Basic Information</h3>
              
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand Name *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Premium Food Franchise"
                        {...field}
                        data-testid="input-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website (Optional)</FormLabel>
                    <FormControl>
                      <Input 
                        type="url"
                        placeholder="https://www.yourbrand.com"
                        {...field}
                        data-testid="input-website"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Franchise Description *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe your franchise opportunity, business model, target market, and unique selling points..."
                        className="min-h-[120px]"
                        {...field}
                        data-testid="textarea-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Financial Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Financial Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="franchiseFee"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Franchise Fee (Rs) *</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          placeholder="1200000"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-franchise-fee"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="royaltyFee"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Royalty Fee (%) *</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          placeholder="5.0"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-royalty-fee"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="initialInvestment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Initial Investment Range *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Rs 2M - 5M"
                        {...field}
                        data-testid="input-initial-investment"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Franchise Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Franchise Details</h3>
              
              <FormField
                control={form.control}
                name="trainingSupport"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Training & Support Details *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe the training program, ongoing support, marketing assistance, and operational guidance provided..."
                        className="min-h-[100px]"
                        {...field}
                        data-testid="textarea-training-support"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contractTerm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contract Term *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., 5 years with renewal option"
                        {...field}
                        data-testid="input-contract-term"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Available Locations */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Available Locations</h3>
              <p className="text-sm text-secondary">Select cities where franchise opportunities are available</p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {PAKISTANI_CITIES.map((city) => (
                  <div key={city} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`location-${city}`}
                      checked={selectedLocations.includes(city)}
                      onChange={() => handleLocationToggle(city)}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                      data-testid={`checkbox-location-${city.toLowerCase()}`}
                    />
                    <Label htmlFor={`location-${city}`} className="text-sm font-medium">
                      {city}
                    </Label>
                  </div>
                ))}
              </div>
              {selectedLocations.length === 0 && (
                <p className="text-sm text-destructive">Please select at least one location</p>
              )}
            </div>

            {/* Images Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Brand Images/Logo</h3>
              <div>
                <Label htmlFor="images">Upload Images (1-3 images, max 5MB each) *</Label>
                <Input
                  id="images"
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleImageChange}
                  className="mt-2"
                  data-testid="input-images"
                />
                {selectedImages.length > 0 && (
                  <p className="text-sm text-secondary mt-2">
                    {selectedImages.length} image(s) selected
                  </p>
                )}
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating Listing...' : 'Create Franchise Listing'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default FranchiseListingForm;
