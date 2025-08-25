export const PAKISTANI_CITIES = [
  'Karachi',
  'Lahore',
  'Faisalabad',
  'Rawalpindi',
  'Gujranwala',
  'Peshawar',
  'Multan',
  'Hyderabad',
  'Islamabad',
  'Quetta',
  'Bahawalpur',
  'Sargodha',
  'Sialkot',
  'Sukkur',
  'Larkana',
  'Sheikhupura',
  'Rahim Yar Khan',
  'Jhang',
  'Gujrat',
  'Kasur',
];

export const BUSINESS_CATEGORIES = [
  'Retail',
  'Service',
  'Digital',
  'Manufacturing',
  'Healthcare',
  'Food & Beverage',
  'Education',
  'Technology',
  'Construction',
  'Transportation',
  'Agriculture',
  'Other',
];

export const EMPLOYEE_RANGES = [
  '0-5',
  '6-10',
  '11-20',
  '21-50',
  '51+',
];

export const USER_ROLES = {
  BUYER: 'buyer',
  SELLER: 'seller',
  ADMIN: 'admin',
} as const;

export const LISTING_TYPES = {
  BUSINESS: 'business',
  FRANCHISE: 'franchise',
} as const;

export const LISTING_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SOLD: 'sold',
} as const;

export const INTEREST_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const;

export const PAYMENT_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
} as const;

export const PAYMENT_TYPES = {
  BUYER_FEE: 'buyer_fee',
  AD_PACKAGE: 'ad_package',
  PREMIUM_LISTING: 'premium_listing',
} as const;

export const AD_PACKAGES = {
  BASIC: { name: 'Basic', price: 5000, duration: 30 },
  PREMIUM: { name: 'Premium', price: 10000, duration: 60 },
  SPOTLIGHT: { name: 'Spotlight', price: 15000, duration: 90 },
};

export const BUYER_FEE_PERCENTAGE = 0.05; // 5%
