import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import multer from "multer";
import path from "path";
import { type Request } from "express";
import { storage } from "./storage";
import { insertUserSchema, insertListingSchema, insertInterestSchema, insertPaymentSchema } from "@shared/schema";

// Multer configuration for file uploads
const uploadStorage = multer.diskStorage({
  destination: './uploads/',
  filename: (req: any, file: any, cb: any) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage: uploadStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid user data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  // Listing routes
  app.get("/api/listings", async (req, res) => {
    try {
      const { type, category, city, minPrice, maxPrice, status = 'approved' } = req.query;
      
      const filters = {
        type: type as string,
        category: category as string,
        city: city as string,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        status: status as string
      };

      const listings = await storage.getListings(filters);
      res.json(listings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch listings" });
    }
  });

  app.get("/api/listings/:id", async (req, res) => {
    try {
      const listing = await storage.getListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      res.json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch listing" });
    }
  });

  app.post("/api/listings", async (req, res) => {
    // Image upload route
  app.post('/api/upload', upload.array('images'), (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded.' });
    }

    const filePaths = (req.files as Express.Multer.File[]).map(file => `/uploads/${file.filename}`);
    res.json({ filePaths });
  });
    try {
      const listingData = insertListingSchema.parse(req.body);
      const listing = await storage.createListing(listingData);
      res.status(201).json(listing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid listing data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create listing" });
    }
  });

  app.put("/api/listings/:id", async (req, res) => {
    try {
      const listingData = insertListingSchema.partial().parse(req.body);
      const listing = await storage.updateListing(req.params.id, listingData);
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      res.json(listing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid listing data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update listing" });
    }
  });

  app.delete("/api/listings/:id", async (req, res) => {
    try {
      const success = await storage.deleteListing(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Listing not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete listing" });
    }
  });

  // Admin routes for listing approval
  app.put("/api/admin/listings/:id/approve", async (req, res) => {
    try {
      const listing = await storage.updateListing(req.params.id, { status: 'approved' });
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }
      
      // Create notification for seller
      await storage.createNotification({
        userId: listing.sellerId,
        title: 'Listing Approved',
        message: `Your listing "${listing.title}" has been approved and is now live.`,
        type: 'listing_approved',
        data: { listingId: listing.id }
      });

      res.json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to approve listing" });
    }
  });

  app.put("/api/admin/listings/:id/reject", async (req, res) => {
    try {
      const { reason } = req.body;
      const listing = await storage.updateListing(req.params.id, { status: 'rejected' });
      if (!listing) {
        return res.status(404).json({ error: "Listing not found" });
      }

      // Create notification for seller
      await storage.createNotification({
        userId: listing.sellerId,
        title: 'Listing Rejected',
        message: `Your listing "${listing.title}" was rejected. ${reason ? `Reason: ${reason}` : ''}`,
        type: 'listing_rejected',
        data: { listingId: listing.id, reason }
      });

      res.json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to reject listing" });
    }
  });

  // Interest routes
  app.get("/api/interests", async (req, res) => {
    try {
      const { buyerId, sellerId, listingId, status } = req.query;
      
      const filters = {
        buyerId: buyerId as string,
        sellerId: sellerId as string,
        listingId: listingId as string,
        status: status as string
      };

      const interests = await storage.getInterests(filters);
      res.json(interests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch interests" });
    }
  });

  app.post("/api/interests", async (req, res) => {
    try {
      const interestData = insertInterestSchema.parse(req.body);
      const interest = await storage.createInterest(interestData);
      
      // Get listing details to notify seller
      const listing = await storage.getListing(interestData.listingId);
      if (listing) {
        await storage.createNotification({
          userId: listing.sellerId,
          title: 'New Buyer Interest',
          message: `Someone has expressed interest in your listing "${listing.title}".`,
          type: 'interest_received',
          data: { listingId: listing.id, interestId: interest.id }
        });
      }

      res.status(201).json(interest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid interest data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create interest" });
    }
  });

  // Admin routes for interest approval
  app.put("/api/admin/interests/:id/approve", async (req, res) => {
    try {
      const interest = await storage.updateInterest(req.params.id, { status: 'approved' });
      if (!interest) {
        return res.status(404).json({ error: "Interest not found" });
      }

      // Create notification for buyer with payment instructions
      await storage.createNotification({
        userId: interest.buyerId,
        title: 'Interest Approved',
        message: 'Your interest has been approved. Please pay the 5% buyer fee to access seller contact details.',
        type: 'interest_approved',
        data: { interestId: interest.id }
      });

      res.json(interest);
    } catch (error) {
      res.status(500).json({ error: "Failed to approve interest" });
    }
  });

  app.put("/api/admin/interests/:id/reject", async (req, res) => {
    try {
      const { reason } = req.body;
      const interest = await storage.updateInterest(req.params.id, { status: 'rejected' });
      if (!interest) {
        return res.status(404).json({ error: "Interest not found" });
      }

      // Create notification for buyer
      await storage.createNotification({
        userId: interest.buyerId,
        title: 'Interest Rejected',
        message: `Your interest was not approved. ${reason ? `Reason: ${reason}` : ''}`,
        type: 'interest_rejected',
        data: { interestId: interest.id, reason }
      });

      res.json(interest);
    } catch (error) {
      res.status(500).json({ error: "Failed to reject interest" });
    }
  });

  // Payment routes
  app.get("/api/payments", async (req, res) => {
    try {
      const { userId, type, status } = req.query;
      
      const filters = {
        userId: userId as string,
        type: type as string,
        status: status as string
      };

      const payments = await storage.getPayments(filters);
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const paymentData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(paymentData);
      res.status(201).json(payment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid payment data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create payment" });
    }
  });

  // File upload for payment proofs
  app.post("/api/payments/upload-proof", upload.single('proof'), async (req: Request & { file?: Express.Multer.File }, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const { paymentId, amount, referenceNumber } = req.body;
      
      if (!paymentId || !amount || !referenceNumber) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // In a real app, you would upload to Firebase Storage here
      const proofUrl = `/uploads/${req.file.filename}`;
      
      // Update payment with proof details
      const payment = await storage.updatePayment(paymentId, {
        proofUrl,
        referenceNumber,
        amount: amount.toString()
      });

      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }

      res.json({ 
        success: true, 
        proofUrl,
        message: "Payment proof uploaded successfully"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to upload payment proof" });
    }
  });

  app.post("/api/upload", upload.array('images', 10), async (req: Request & { files?: Express.Multer.File[] }, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const filePaths = (req.files as Express.Multer.File[]).map(file => `/uploads/${file.filename}`);

      res.json({ 
        success: true, 
        filePaths,
        message: "Files uploaded successfully"
      });
    } catch (error: any) {
      console.error("File upload error:", error);
      res.status(500).json({ error: "Failed to upload files", details: error.message });
    }
  });

  // Admin routes for payment verification
  app.put("/api/admin/payments/:id/verify", async (req, res) => {
    try {
      const payment = await storage.updatePayment(req.params.id, { status: 'verified' });
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }

      // If this is a buyer fee payment, release seller contacts
      if (payment.type === 'buyer_fee') {
        // Find related interest and update contact release status
        const interests = await storage.getInterests({ buyerId: payment.userId });
        const relatedInterest = interests.find(i => i.status === 'approved');
        
        if (relatedInterest) {
          await storage.updateInterest(relatedInterest.id, { contactsReleased: true });
          
          // Notify buyer that contacts are released
          await storage.createNotification({
            userId: payment.userId,
            title: 'Seller Contacts Released',
            message: 'Your payment has been verified. You now have access to seller contact details.',
            type: 'contacts_released',
            data: { interestId: relatedInterest.id }
          });
        }
      }

      // Create notification for user
      await storage.createNotification({
        userId: payment.userId,
        title: 'Payment Verified',
        message: `Your payment of Rs ${payment.amount} has been verified and processed.`,
        type: 'payment_verified',
        data: { paymentId: payment.id }
      });

      res.json(payment);
    } catch (error) {
      res.status(500).json({ error: "Failed to verify payment" });
    }
  });

  app.put("/api/admin/payments/:id/reject", async (req, res) => {
    try {
      const { reason } = req.body;
      const payment = await storage.updatePayment(req.params.id, { status: 'rejected' });
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }

      // Create notification for user
      await storage.createNotification({
        userId: payment.userId,
        title: 'Payment Rejected',
        message: `Your payment was rejected. ${reason ? `Reason: ${reason}` : 'Please resubmit with correct details.'}`,
        type: 'payment_rejected',
        data: { paymentId: payment.id, reason }
      });

      res.json(payment);
    } catch (error) {
      res.status(500).json({ error: "Failed to reject payment" });
    }
  });

  // Notification routes
  app.get("/api/notifications/:userId", async (req, res) => {
    try {
      const notifications = await storage.getNotifications(req.params.userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.put("/api/notifications/:id/read", async (req, res) => {
    try {
      const notification = await storage.markNotificationAsRead(req.params.id);
      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }
      res.json(notification);
    } catch (error) {
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  // Statistics routes for admin dashboard
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Search route
  app.get("/api/search", async (req, res) => {
    try {
      const { q, type, category, city } = req.query;
      
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: "Search query is required" });
      }

      const results = await storage.searchListings(q, {
        type: type as string,
        category: category as string,
        city: city as string
      });

      res.json(results);
    } catch (error) {
      res.status(500).json({ error: "Failed to perform search" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
