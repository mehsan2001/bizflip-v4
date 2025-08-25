import { randomUUID } from "crypto";
import type { 
  User, 
  InsertUser, 
  Listing, 
  InsertListing, 
  Interest, 
  InsertInterest, 
  Payment, 
  InsertPayment, 
  Notification, 
  InsertNotification 
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Listing methods
  getListings(filters?: {
    type?: string;
    category?: string;
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    status?: string;
    sellerId?: string;
  }): Promise<Listing[]>;
  getListing(id: string): Promise<Listing | undefined>;
  createListing(listing: InsertListing): Promise<Listing>;
  updateListing(id: string, updates: Partial<InsertListing>): Promise<Listing | undefined>;
  deleteListing(id: string): Promise<boolean>;
  searchListings(query: string, filters?: {
    type?: string;
    category?: string;
    city?: string;
  }): Promise<Listing[]>;

  // Interest methods
  getInterests(filters?: {
    buyerId?: string;
    sellerId?: string;
    listingId?: string;
    status?: string;
  }): Promise<Interest[]>;
  getInterest(id: string): Promise<Interest | undefined>;
  createInterest(interest: InsertInterest): Promise<Interest>;
  updateInterest(id: string, updates: Partial<InsertInterest>): Promise<Interest | undefined>;

  // Payment methods
  getPayments(filters?: {
    userId?: string;
    type?: string;
    status?: string;
  }): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, updates: Partial<InsertPayment>): Promise<Payment | undefined>;

  // Notification methods
  getNotifications(userId: string, unreadOnly?: boolean): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<Notification | undefined>;

  // Analytics methods
  getDashboardStats(): Promise<{
    totalUsers: number;
    totalListings: number;
    pendingListings: number;
    pendingInterests: number;
    pendingPayments: number;
    totalRevenue: number;
    activeListings: number;
    approvedListings: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private listings: Map<string, Listing>;
  private interests: Map<string, Interest>;
  private payments: Map<string, Payment>;
  private notifications: Map<string, Notification>;

  constructor() {
    this.users = new Map();
    this.listings = new Map();
    this.interests = new Map();
    this.payments = new Map();
    this.notifications = new Map();

    // Initialize with some sample data for development
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample admin user
    const adminUser: User = {
      id: randomUUID(),
      firebaseUid: 'admin-firebase-uid',
      email: 'admin@bizflip.pk',
      name: 'Admin User',
      phone: '+92 300 1234567',
      pin: '1234',
      role: 'admin',
      isVerified: true,
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);

    // Sample seller user
    const sellerUser: User = {
      id: randomUUID(),
      firebaseUid: 'seller-firebase-uid',
      email: 'seller@example.com',
      name: 'Ahmad Hassan',
      phone: '+92 300 2345678',
      pin: '2345',
      role: 'seller',
      isVerified: true,
      createdAt: new Date(),
    };
    this.users.set(sellerUser.id, sellerUser);

    // Sample buyer user
    const buyerUser: User = {
      id: randomUUID(),
      firebaseUid: 'buyer-firebase-uid',
      email: 'buyer@example.com',
      name: 'Sara Khan',
      phone: '+92 300 3456789',
      pin: '3456',
      role: 'buyer',
      isVerified: true,
      createdAt: new Date(),
    };
    this.users.set(buyerUser.id, buyerUser);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === username);
  }

  async getUserByFirebaseUid(firebaseUid: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.firebaseUid === firebaseUid);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      role: insertUser.role || 'buyer',
      isVerified: insertUser.isVerified || false,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Listing methods
  async getListings(filters?: {
    type?: string;
    category?: string;
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    status?: string;
    sellerId?: string;
  }): Promise<Listing[]> {
    let listings = Array.from(this.listings.values());

    if (filters) {
      if (filters.type) {
        listings = listings.filter(l => l.type === filters.type);
      }
      if (filters.category) {
        listings = listings.filter(l => l.category === filters.category);
      }
      if (filters.city) {
        listings = listings.filter(l => l.city === filters.city);
      }
      if (filters.minPrice) {
        listings = listings.filter(l => Number(l.price) >= filters.minPrice!);
      }
      if (filters.maxPrice) {
        listings = listings.filter(l => Number(l.price) <= filters.maxPrice!);
      }
      if (filters.status) {
        listings = listings.filter(l => l.status === filters.status);
      }
      if (filters.sellerId) {
        listings = listings.filter(l => l.sellerId === filters.sellerId);
      }
    }

    return listings.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getListing(id: string): Promise<Listing | undefined> {
    return this.listings.get(id);
  }

  async createListing(insertListing: InsertListing): Promise<Listing> {
    const id = randomUUID();
    const listing: Listing = {
      ...insertListing,
      id,
      status: 'pending',
      monthlyRevenue: insertListing.monthlyRevenue || null,
      monthlyProfit: insertListing.monthlyProfit || null,
      establishedYear: insertListing.establishedYear || null,
      employees: insertListing.employees || null,
      currentCondition: insertListing.currentCondition || null,
      propertyType: insertListing.propertyType || null,
      includesAssets: insertListing.includesAssets || false,
      assetValue: insertListing.assetValue || null,
      assetDetails: insertListing.assetDetails || null,
      numberOfPartners: insertListing.numberOfPartners || 0,
      images: insertListing.images || null,
      franchiseFee: insertListing.franchiseFee || null,
      royaltyFee: insertListing.royaltyFee || null,
      initialInvestment: insertListing.initialInvestment || null,
      trainingSupport: insertListing.trainingSupport || null,
      contractTerm: insertListing.contractTerm || null,
      website: insertListing.website || null,
      locations: insertListing.locations || null,
      isPremium: insertListing.isPremium || false,
      premiumExpiresAt: insertListing.premiumExpiresAt || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.listings.set(id, listing);
    return listing;
  }

  async updateListing(id: string, updates: Partial<InsertListing>): Promise<Listing | undefined> {
    const listing = this.listings.get(id);
    if (!listing) return undefined;

    const updatedListing = {
      ...listing,
      ...updates,
      updatedAt: new Date(),
    };
    this.listings.set(id, updatedListing);
    return updatedListing;
  }

  async deleteListing(id: string): Promise<boolean> {
    return this.listings.delete(id);
  }

  async searchListings(query: string, filters?: {
    type?: string;
    category?: string;
    city?: string;
  }): Promise<Listing[]> {
    const searchTerm = query.toLowerCase();
    let listings = Array.from(this.listings.values()).filter(l => 
      l.status === 'approved' && (
        l.title.toLowerCase().includes(searchTerm) ||
        l.description.toLowerCase().includes(searchTerm) ||
        l.category.toLowerCase().includes(searchTerm)
      )
    );

    if (filters) {
      if (filters.type) {
        listings = listings.filter(l => l.type === filters.type);
      }
      if (filters.category) {
        listings = listings.filter(l => l.category === filters.category);
      }
      if (filters.city) {
        listings = listings.filter(l => l.city === filters.city);
      }
    }

    return listings;
  }

  // Interest methods
  async getInterests(filters?: {
    buyerId?: string;
    sellerId?: string;
    listingId?: string;
    status?: string;
  }): Promise<Interest[]> {
    let interests = Array.from(this.interests.values());

    if (filters) {
      if (filters.buyerId) {
        interests = interests.filter(i => i.buyerId === filters.buyerId);
      }
      if (filters.sellerId) {
        // Need to join with listings to filter by seller
        const sellerListings = Array.from(this.listings.values())
          .filter(l => l.sellerId === filters.sellerId)
          .map(l => l.id);
        interests = interests.filter(i => sellerListings.includes(i.listingId));
      }
      if (filters.listingId) {
        interests = interests.filter(i => i.listingId === filters.listingId);
      }
      if (filters.status) {
        interests = interests.filter(i => i.status === filters.status);
      }
    }

    return interests.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getInterest(id: string): Promise<Interest | undefined> {
    return this.interests.get(id);
  }

  async createInterest(insertInterest: InsertInterest): Promise<Interest> {
    const id = randomUUID();
    const interest: Interest = {
      ...insertInterest,
      id,
      status: 'pending',
      offerPrice: insertInterest.offerPrice || null,
      message: insertInterest.message || null,
      proofOfFundsUrl: insertInterest.proofOfFundsUrl || null,
      paymentProofUrl: insertInterest.paymentProofUrl || null,
      paymentAmount: insertInterest.paymentAmount || null,
      paymentReference: insertInterest.paymentReference || null,
      contactsReleased: false,
      createdAt: new Date(),
    };
    this.interests.set(id, interest);
    return interest;
  }

  async updateInterest(id: string, updates: Partial<InsertInterest>): Promise<Interest | undefined> {
    const interest = this.interests.get(id);
    if (!interest) return undefined;

    const updatedInterest = { ...interest, ...updates };
    this.interests.set(id, updatedInterest);
    return updatedInterest;
  }

  // Payment methods
  async getPayments(filters?: {
    userId?: string;
    type?: string;
    status?: string;
  }): Promise<Payment[]> {
    let payments = Array.from(this.payments.values());

    if (filters) {
      if (filters.userId) {
        payments = payments.filter(p => p.userId === filters.userId);
      }
      if (filters.type) {
        payments = payments.filter(p => p.type === filters.type);
      }
      if (filters.status) {
        payments = payments.filter(p => p.status === filters.status);
      }
    }

    return payments.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      ...insertPayment,
      id,
      status: 'pending',
      proofUrl: insertPayment.proofUrl || null,
      referenceNumber: insertPayment.referenceNumber || null,
      packageType: insertPayment.packageType || null,
      listingId: insertPayment.listingId || null,
      createdAt: new Date(),
    };
    this.payments.set(id, payment);
    return payment;
  }

  async updatePayment(id: string, updates: Partial<InsertPayment>): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (!payment) return undefined;

    const updatedPayment = { ...payment, ...updates };
    this.payments.set(id, updatedPayment);
    return updatedPayment;
  }

  // Notification methods
  async getNotifications(userId: string, unreadOnly?: boolean): Promise<Notification[]> {
    let notifications = Array.from(this.notifications.values())
      .filter(n => n.userId === userId);

    if (unreadOnly) {
      notifications = notifications.filter(n => !n.isRead);
    }

    return notifications.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...insertNotification,
      id,
      isRead: false,
      data: insertNotification.data || null,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<Notification | undefined> {
    const notification = this.notifications.get(id);
    if (!notification) return undefined;

    const updatedNotification = { ...notification, isRead: true };
    this.notifications.set(id, updatedNotification);
    return updatedNotification;
  }

  // Analytics methods
  async getDashboardStats(): Promise<{
    totalUsers: number;
    totalListings: number;
    pendingListings: number;
    pendingInterests: number;
    pendingPayments: number;
    totalRevenue: number;
    activeListings: number;
    approvedListings: number;
  }> {
    const listings = Array.from(this.listings.values());
    const interests = Array.from(this.interests.values());
    const payments = Array.from(this.payments.values());

    // Calculate total revenue from verified payments
    const totalRevenue = payments
      .filter(p => p.status === 'verified')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    return {
      totalUsers: this.users.size,
      totalListings: listings.length,
      pendingListings: listings.filter(l => l.status === 'pending').length,
      pendingInterests: interests.filter(i => i.status === 'pending').length,
      pendingPayments: payments.filter(p => p.status === 'pending').length,
      totalRevenue,
      activeListings: listings.filter(l => l.status === 'approved').length,
      approvedListings: listings.filter(l => l.status === 'approved').length,
    };
  }
}

export const storage = new MemStorage();
