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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { uploadListingImages } from '@/lib/storage';
import { PAKISTANI_CITIES, BUSINESS_CATEGORIES, EMPLOYEE_RANGES } from '@/utils/constants';

const businessListingSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  category: z.string().min(1, 'Please select a category'),
  city: z.string().min(1, 'Please select a city'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.number().min(1, 'Price must be greater than 0'),
  monthlyRevenue: z.number().min(0, 'Monthly revenue must be 0 or greater'),
  monthlyProfit: z.number().min(0, 'Monthly profit must be 0 or greater'),
  establishedYear: z.number().min(1900, 'Invalid year').max(new Date().getFullYear(), 'Year cannot be in the future'),
  employees: z.string().min(1, 'Please select employee range'),
  currentCondition: z.enum(['running', 'closed']),
  propertyType: z.enum(['none', 'owned', 'rent']),
  includesAssets: z.boolean(),
  assetValue: z.number().optional(),
  assetDetails: z.string().optional(),
  numberOfPartners: z.number().min(0, 'Number of partners must be 0 or greater'),
  address: z.string().min(10, 'Address must be at least 10 characters'),
}).refine((data) => {
  if (data.includesAssets && !data.assetValue) {
    return false;
  }
  return true;
}, {
  message: 'Asset value is required when assets are included',
  path: ['assetValue'],
}).refine((data) => {
  if (data.includesAssets && !data.assetDetails) {
    return false;
  }
  return true;
}, {
  message: 'Asset details are required when assets are included',
  path: ['assetDetails'],
});

type BusinessListingFormData = z.infer<typeof businessListingSchema>;

interface BusinessListingFormProps {
  onSubmit: (data: BusinessListingFormData, images: File[]) => void;
  isSubmitting?: boolean;
  initialData?: Partial<BusinessListingFormData>;
}

const BusinessListingForm: React.FC<BusinessListingFormProps> = ({
  onSubmit,
  isSubmitting = false,
  initialData = {},
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedImages, setSelectedImages] = useState<File[]>([]);

  const form = useForm<BusinessListingFormData>({
    resolver: zodResolver(businessListingSchema),
    defaultValues: {
      title: '',
      category: '',
      city: '',
      description: '',
      price: 0,
      monthlyRevenue: 0,
      monthlyProfit: 0,
      establishedYear: new Date().getFullYear(),
      employees: '',
      currentCondition: 'running',
      propertyType: 'none',
      includesAssets: false,
      assetValue: 0,
      assetDetails: '',
      numberOfPartners: 0,
      address: '',
      ...initialData,
    },
  });

  const includesAssets = form.watch('includesAssets');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 10) {
      toast({
        title: 'Too many images',
        description: 'Please select up to 10 images',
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

  const handleSubmit = async (data: BusinessListingFormData) => {
    if (selectedImages.length === 0) {
      toast({
        title: 'Images required',
        description: 'Please upload at least one image of your business',
        variant: 'destructive',
      });
      return;
    }

    onSubmit(data, selectedImages);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto" data-testid="business-listing-form">
      <CardHeader>
        <CardTitle>List Your Business</CardTitle>
        <CardDescription>
          Provide detailed information about your business to attract serious buyers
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
                    <FormLabel>Business Title *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Profitable E-commerce Store"
                        {...field}
                        data-testid="input-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {BUSINESS_CATEGORIES.map((category) => (
                            <SelectItem key={category} value={category} data-testid={`option-category-${category.toLowerCase()}`}>
                              {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-city">
                            <SelectValue placeholder="Select city" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PAKISTANI_CITIES.map((city) => (
                            <SelectItem key={city} value={city} data-testid={`option-city-${city.toLowerCase()}`}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe your business, its operations, customer base, and unique selling points..."
                        className="min-h-[120px]"
                        {...field}
                        data-testid="textarea-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Address *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Complete business address including area, landmarks"
                        {...field}
                        data-testid="textarea-address"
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
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Asking Price (Rs) *</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          placeholder="2500000"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-price"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="monthlyRevenue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Revenue (Rs) *</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          placeholder="450000"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-monthly-revenue"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="monthlyProfit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Profit (Rs) *</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          placeholder="180000"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-monthly-profit"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Business Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Business Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="establishedYear"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Established Year *</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          min="1900"
                          max={new Date().getFullYear()}
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-established-year"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="employees"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Employees *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-employees">
                            <SelectValue placeholder="Select range" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {EMPLOYEE_RANGES.map((range) => (
                            <SelectItem key={range} value={range} data-testid={`option-employees-${range}`}>
                              {range}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="numberOfPartners"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Partners *</FormLabel>
                      <FormControl>
                        <Input 
                          type="number"
                          min="0"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          data-testid="input-number-of-partners"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="currentCondition"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Current Condition *</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-1"
                          data-testid="radio-current-condition"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="running" id="running" />
                            <Label htmlFor="running">Running</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="closed" id="closed" />
                            <Label htmlFor="closed">Closed</Label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="propertyType"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Property Type *</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-1"
                          data-testid="radio-property-type"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="none" id="none" />
                            <Label htmlFor="none">No Property</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="owned" id="owned" />
                            <Label htmlFor="owned">Owned</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="rent" id="rent" />
                            <Label htmlFor="rent">Rented</Label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Assets Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Assets Information</h3>
              
              <FormField
                control={form.control}
                name="includesAssets"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-includes-assets"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Business includes assets (equipment, inventory, etc.)
                      </FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              {includesAssets && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="assetValue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Asset Value (Rs) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            placeholder="500000"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            data-testid="input-asset-value"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="assetDetails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Asset Details *</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="List equipment, inventory, furniture, etc."
                            {...field}
                            data-testid="textarea-asset-details"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </div>

            {/* Images Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Business Images</h3>
              <div>
                <Label htmlFor="images">Upload Images (5-10 images, max 5MB each) *</Label>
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
              {isSubmitting ? 'Creating Listing...' : 'Create Business Listing'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default BusinessListingForm;
