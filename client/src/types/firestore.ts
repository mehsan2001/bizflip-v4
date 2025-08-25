// Firestore collection types with bizflip prefix

export interface BaseDocument {
  id?: string;
  createdAt?: any;
  updatedAt?: any;
}

// User type
export interface BizFlipUser extends BaseDocument {
  email: string;
  displayName?: string;
  photoURL?: string;
  phoneNumber?: string;
  role: 'buyer' | 'seller' | 'admin';
  isVerified: boolean;
  profileComplete: boolean;
  preferences?: {
    categories: string[];
    priceRange: {
      min: number;
      max: number;
    };
    locations: string[];
  };
}

// Business type
export interface BizFlipBusiness extends BaseDocument {
  name: string;
  description: string;
  category: string;
  subcategories: string[];
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  price: number;
  priceRange?: {
    min: number;
    max: number;
  };
  revenue?: number;
  profit?: number;
  employees?: number;
  establishedYear: number;
  images: string[];
  documents: string[];
  ownerId: string;
  ownerName: string;
  contactInfo: {
    email: string;
    phone: string;
    website?: string;
  };
  financials?: {
    revenue: number;
    profit: number;
    expenses: number;
  };
  assets?: {
    inventory: number;
    equipment: number;
    realEstate: number;
  };
  status: 'active' | 'pending' | 'sold' | 'withdrawn';
  featured: boolean;
  tags: string[];
  views: number;
  inquiries: number;
}

// Listing type
export interface BizFlipListing extends BaseDocument {
  businessId: string;
  title: string;
  description: string;
  type: 'sale' | 'franchise' | 'partnership';
  price: number;
  negotiable: boolean;
  category: string;
  location: {
    city: string;
    state: string;
    country: string;
  };
  images: string[];
  documents: string[];
  sellerId: string;
  sellerName: string;
  sellerContact: {
    email: string;
    phone: string;
  };
  requirements?: {
    minInvestment?: number;
    experience?: string[];
    skills?: string[];
  };
  status: 'active' | 'pending' | 'sold' | 'expired';
  featured: boolean;
  expiresAt?: Date;
  views: number;
  inquiries: number;
  tags: string[];
}

// Inquiry type
export interface BizFlipInquiry extends BaseDocument {
  listingId: string;
  businessId: string;
  inquirerId: string;
  inquirerName: string;
  inquirerEmail: string;
  inquirerPhone: string;
  message: string;
  status: 'pending' | 'responded' | 'closed';
  response?: string;
  respondedAt?: Date;
  attachments?: string[];
}

// Review type
export interface BizFlipReview extends BaseDocument {
  businessId: string;
  listingId: string;
  reviewerId: string;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  helpful: number;
  images?: string[];
}

// Document type
export interface BizFlipDocument extends BaseDocument {
  userId: string;
  businessId?: string;
  listingId?: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  category: 'financial' | 'legal' | 'business_plan' | 'images' | 'other';
  description?: string;
  uploadedAt: Date;
  isPublic: boolean;
}

// Form submission type
export interface BizFlipFormSubmission extends BaseDocument {
  type: string;
  data: any;
  userId?: string;
  userEmail?: string;
  userName?: string;
  submittedAt: string;
  status: 'pending' | 'reviewed' | 'approved' | 'rejected';
  notes?: string;
}

// Transaction type
export interface BizFlipTransaction extends BaseDocument {
  type: 'purchase' | 'sale' | 'commission' | 'refund';
  amount: number;
  currency: string;
  buyerId: string;
  sellerId: string;
  businessId?: string;
  listingId?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentMethod: string;
  paymentId?: string;
  commission: number;
  netAmount: number;
  completedAt?: Date;
}

// Category type
export interface BizFlipCategory extends BaseDocument {
  name: string;
  slug: string;
  description: string;
  icon?: string;
  parent?: string;
  subcategories: string[];
  isActive: boolean;
  sortOrder: number;
}

// Message type
export interface BizFlipMessage extends BaseDocument {
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  attachments?: string[];
  read: boolean;
  readAt?: Date;
}

// Form data types for common forms
export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  listingId?: string;
  businessId?: string;
}

export interface BusinessRegistrationFormData {
  businessName: string;
  description: string;
  category: string;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
  askingPrice: number;
  revenue?: number;
  profit?: number;
  establishedYear: number;
  employees?: number;
  contactInfo: {
    name: string;
    email: string;
    phone: string;
  };
  images: string[];
  documents: string[];
}

export interface ListingInquiryFormData {
  listingId: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  budget?: number;
  timeline?: string;
  experience?: string;
}

// API response types
export interface FirestoreResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}