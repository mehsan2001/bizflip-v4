import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firebaseUid: text("firebase_uid").notNull().unique(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  pin: text("pin").notNull(), // 4-digit PIN (hashed)
  role: text("role").notNull().default("buyer"), // buyer, seller, admin
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const listings = pgTable("listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sellerId: text("seller_id").notNull(),
  type: text("type").notNull(), // business, franchise
  status: text("status").notNull().default("pending"), // pending, approved, rejected, sold
  title: text("title").notNull(),
  category: text("category").notNull(),
  city: text("city").notNull(),
  description: text("description").notNull(),
  price: decimal("price").notNull(),
  monthlyRevenue: decimal("monthly_revenue"),
  monthlyProfit: decimal("monthly_profit"),
  establishedYear: integer("established_year"),
  employees: text("employees"),
  currentCondition: text("current_condition"), // running, closed
  propertyType: text("property_type"), // none, owned, rent
  includesAssets: boolean("includes_assets").default(false),
  assetValue: decimal("asset_value"),
  assetDetails: text("asset_details"),
  numberOfPartners: integer("number_of_partners").default(0),
  address: text("address").notNull(),
  images: jsonb("images"), // array of image URLs
  franchiseFee: decimal("franchise_fee"),
  royaltyFee: decimal("royalty_fee"),
  initialInvestment: text("initial_investment"),
  trainingSupport: text("training_support"),
  contractTerm: text("contract_term"),
  website: text("website"),
  locations: jsonb("locations"), // array of cities for franchises
  isPremium: boolean("is_premium").default(false),
  premiumExpiresAt: timestamp("premium_expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const interests = pgTable("interests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  listingId: text("listing_id").notNull(),
  buyerId: text("buyer_id").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  offerPrice: decimal("offer_price"),
  message: text("message"),
  proofOfFundsUrl: text("proof_of_funds_url"),
  paymentProofUrl: text("payment_proof_url"),
  paymentAmount: decimal("payment_amount"),
  paymentReference: text("payment_reference"),
  contactsReleased: boolean("contacts_released").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  type: text("type").notNull(), // buyer_fee, ad_package, premium_listing
  amount: decimal("amount").notNull(),
  status: text("status").notNull().default("pending"), // pending, verified, rejected
  proofUrl: text("proof_url"),
  referenceNumber: text("reference_number"),
  packageType: text("package_type"), // basic, premium, spotlight
  listingId: text("listing_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // listing_approved, interest_received, payment_verified, etc.
  isRead: boolean("is_read").default(false),
  data: jsonb("data"), // additional data like listing ID, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertListingSchema = createInsertSchema(listings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInterestSchema = createInsertSchema(interests).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listings.$inferSelect;
export type InsertInterest = z.infer<typeof insertInterestSchema>;
export type Interest = typeof interests.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
