export const formatCurrency = (amount: number | string): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return 'Rs 0';
  
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num).replace('PKR', 'Rs');
};

export const formatNumber = (num: number | string): string => {
  const number = typeof num === 'string' ? parseFloat(num) : num;
  if (isNaN(number)) return '0';
  
  return new Intl.NumberFormat('en-PK').format(number);
};

export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatRelativeTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  
  return formatDate(d);
};

export const generateListingId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const validatePin = (pin: string): boolean => {
  return /^\d{4}$/.test(pin);
};

export const validatePhone = (phone: string): boolean => {
  return /^\+92\d{10}$/.test(phone) || /^03\d{9}$/.test(phone);
};

export const formatPhone = (phone: string): string => {
  if (phone.startsWith('03')) {
    return '+92' + phone.substring(1);
  }
  return phone;
};

export const calculateBusinessValuation = (monthlyRevenue: number, multiplier: number = 3): number => {
  return monthlyRevenue * multiplier * 12;
};

export const calculateBuyerFee = (price: number): number => {
  return price * 0.05; // 5% buyer fee
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const getListingUrl = (listingId: string): string => {
  return `/listing/${listingId}`;
};

export const getImagePlaceholder = (width: number = 400, height: number = 300): string => {
  return `https://via.placeholder.com/${width}x${height}/007BFF/FFFFFF?text=BizFlip`;
};
