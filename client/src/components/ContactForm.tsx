import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BizFlipFirestore } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';

const contactFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  listingId: z.string().optional(),
  businessId: z.string().optional(),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

interface ContactFormProps {
  listingId?: string;
  businessId?: string;
  onSuccess?: () => void;
}

export function ContactForm({ listingId, businessId, onSuccess }: ContactFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      listingId,
      businessId,
    },
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    try {
      await BizFlipFirestore.saveFormSubmission('contact', data);
      
      toast({
        title: 'Message sent successfully!',
        description: 'We\'ll get back to you as soon as possible.',
        variant: 'default',
      });
      
      reset();
      onSuccess?.();
    } catch (error) {
      console.error('Error submitting form:', error);
      toast({
        title: 'Error sending message',
        description: 'There was a problem sending your message. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            {...register('name')}
            placeholder="Your full name"
            className={errors.name ? 'border-red-500' : ''}
          />
          {errors.name && (
            <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            {...register('email')}
            placeholder="your.email@example.com"
            className={errors.email ? 'border-red-500' : ''}
          />
          {errors.email && (
            <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          type="tel"
          {...register('phone')}
          placeholder="(123) 456-7890"
        />
      </div>

      <div>
        <Label htmlFor="subject">Subject *</Label>
        <Input
          id="subject"
          {...register('subject')}
          placeholder="What is this about?"
          className={errors.subject ? 'border-red-500' : ''}
        />
        {errors.subject && (
          <p className="text-sm text-red-500 mt-1">{errors.subject.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="message">Message *</Label>
        <Textarea
          id="message"
          {...register('message')}
          placeholder="Tell us more about your inquiry..."
          rows={5}
          className={errors.message ? 'border-red-500' : ''}
        />
        {errors.message && (
          <p className="text-sm text-red-500 mt-1">{errors.message.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full"
      >
        {isSubmitting ? 'Sending...' : 'Send Message'}
      </Button>
    </form>
  );
}

// Business registration form component
export function BusinessRegistrationForm() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(z.object({
      businessName: z.string().min(2, 'Business name must be at least 2 characters'),
      description: z.string().min(50, 'Description must be at least 50 characters'),
      category: z.string().min(1, 'Please select a category'),
      askingPrice: z.number().positive('Asking price must be positive'),
      revenue: z.number().optional(),
      profit: z.number().optional(),
      establishedYear: z.number().min(1900).max(new Date().getFullYear()),
      employees: z.number().optional(),
      contactInfo: z.object({
        name: z.string().min(2, 'Contact name is required'),
        email: z.string().email('Invalid email address'),
        phone: z.string().min(10, 'Valid phone number is required'),
      }),
    })),
  });

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      await BizFlipFirestore.createBusiness({
        ...data,
        status: 'pending',
        featured: false,
        views: 0,
        inquiries: 0,
        images: [],
        documents: [],
      });

      toast({
        title: 'Business registered successfully!',
        description: 'Your business listing will be reviewed shortly.',
        variant: 'default',
      });

      reset();
    } catch (error) {
      console.error('Error registering business:', error);
      toast({
        title: 'Error registering business',
        description: 'There was a problem registering your business. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Business Name *</Label>
          <Input {...register('businessName')} placeholder="Your business name" />
        </div>
        
        <div>
          <Label>Category *</Label>
          <Input {...register('category')} placeholder="e.g., Restaurant, Retail" />
        </div>
      </div>

      <div>
        <Label>Description *</Label>
        <Textarea {...register('description')} rows={4} placeholder="Describe your business..." />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Asking Price *</Label>
          <Input type="number" {...register('askingPrice', { valueAsNumber: true })} />
        </div>
        
        <div>
          <Label>Established Year *</Label>
          <Input type="number" {...register('establishedYear', { valueAsNumber: true })} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label>Annual Revenue</Label>
          <Input type="number" {...register('revenue', { valueAsNumber: true })} />
        </div>
        
        <div>
          <Label>Annual Profit</Label>
          <Input type="number" {...register('profit', { valueAsNumber: true })} />
        </div>
        
        <div>
          <Label>Number of Employees</Label>
          <Input type="number" {...register('employees', { valueAsNumber: true })} />
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Registering...' : 'Register Business'}
      </Button>
    </form>
  );
}