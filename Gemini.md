# Overview
# Authentication

## Provider
Firebase Auth (email only).

## Forms
### Signup Form
Name, Email, Phone, Pin (4-digit), Role dropdown (buyer/seller).

### Login Form
Email + Pin.

## Dashboards
Role-based dashboards (buyer/seller/admin).

## Dashboards

### Seller Dashboard
- Request ad packages → view admin bank details → upload transfer proof (multer) → wait for approval
- Track approvals + buyer interests
- Create/Edit/Delete Listings (business/franchise).
- Track Buyer Interest (list of offers/messages).
- Upload Payment Proof (after admin approval).

#### Premium Option
- Upgrade listing (Rs. 2,000 – 5,000 for highlighted placement).
- Auto-invoice generated for premium purchase.

#### Tools & Support
- Business Valuation Tool (Revenue × Multiple calculator).
- Auto-draft Agreement Templates (downloadable).
- Pre-filled form templates & in-app tips.



### Buyer Dashboard
- Browse/search , save listings(favourites)
- Submit interest forms
- Pay 5% fee → upload bank proof (multer) → wait for approval
- View released seller contacts once approved
- Set Alerts → Notify when new businesses match saved criteria.
- Submit Offer & Interest form.
- Dashboard Progress Tracker (Stepper UI: Interest Submitted → Fee Pending → Contacts Released).
- Trust Signals: Verified Seller Badge, optional Video Tours.

### Admin Dashboard
- Approve/reject listings/interests (bulk DataGrid view)
- Manage Buyer Interests.
- Approve Premium Listings & Auto-generate Invoice.
- Delete spam/inactive listings in bulk.
- View all users (basic KYC: name, email, phone).
- Apply “Admin-Verified” badge on credible sellers.
- Verify payment proofs
- Release seller contacts to buyers
- Manage users + payment logs
- Cron jobs → reminders for pending actions (approvals, payments).

## Workflows

### Seller Workflow
Signup/login → Create listing → Upload images (Firebase Storage) → Submit → (Optional) Request ad → Bank transfer → Upload proof (multer) → Admin approves.

### Buyer Workflow
Signup/login → Browse listings → Show interest → Admin approves → Buyer gets bank details → Bank transfer 5% fee → Upload proof (multer) → Admin verifies → Seller contact released to buyer dashboard.

### Admin Workflow
Review listings & interests → Approve/reject → Verify payments (multer) → Release seller contacts → Log in Firestore.

## Features

### Listings
Paginated + searchable; separate pages for businesses & franchises.

### Revenue
- 5% buyer transaction fee (manual transfer + proof)
- Ad packages (Rs 5k–15k)
- Add-ons (buyer verification, featured listings, seller subscriptions).

### Security
- Encrypt bank/contact info
- No direct contacts until admin releases
- Role-based Firestore rules

### Notifications
- Realtime via Firestore listeners
- Emails via NodeMailer/SendGrid

## Form Structures (with Input Types)

### 1. Business Listing Form
- Title → Text input (required)
- Category → Dropdown (options: Retail, Service, Digital, Manufacturing, Other)
- City → Dropdown (major Pakistani cities: Karachi, Lahore, Islamabad, Faisalabad, Multan, Peshawar, Quetta, etc.)
- Number of Employees → Select (options: 0–5, 6–10, 11–20, 21–50, 51+)
- Established Year → Number input (min=1900, max=current year)
- Current Condition → Radio (Running, Closed)
- Current Property → Radio (None, Owned, Rent)
- Assets Include → Checkbox (Yes/No)
- Asset Value → Number input (Rs, required if assets=Yes)
- Assets Details → Textarea (optional, required if assets=Yes)
- Number of Partners → Number input (min=0)
- Revenue Per Month → Number input (Rs, positive only)
- Monthly Profit → Number input (Rs, positive only)
- Demand Price → Number input (Rs, required, positive only)
- Address → Textarea (required)
- Description → Textarea (min 20 chars)
- Upload Images → Multi-file uploader (5–10 images, max 5MB each, JPG/PNG)
- Submit → Button (sends to admin for approval)

### 2. Franchise Listing Form
- Brand Name → Text input (required)
- Website → URL input (optional)
- Location(s) → Multiselect dropdown (major Pakistani cities)
- Description → Textarea (min 20 chars)
- Franchise Fee → Number input (Rs, required)
- Royalty Fee → Number input (% value, 0–100)
- Initial Investment Range → Text input (e.g., "Rs 1M – 2M")
- Training/Support Details → Textarea
- Contract Term → Text input (e.g., "5 years")
- Upload Images/Logo → File uploader (1–3 files, JPG/PNG, max 5MB each)
- Submit → Button

### 3. Buyer Interest Form
- Listing Type → Radio (Business / Franchise)
- Listing ID → Auto-filled (hidden, from page)
- Offer Price → Number input (Rs, positive only)
- Message/Questions → Textarea (optional, max 500 chars)
- Proof of Funds → Optional file upload (PDF/JPG/PNG, ≤5MB)
- Submit → Button

### 4. Payment Proof Upload Form
- Upload Proof → File uploader (PDF/JPG/PNG, ≤5MB)
- Amount Paid → Number input (Rs, required)
- Bank Reference Number → Text input (required)

- Submit → Button (sends to admin for verification)

### 5. Signup & Login Forms
#### Signup
- Name → Text input (required)
- Email → Email input (required, unique)
- Phone → Number input (Pakistani format, +92...)
- Pin → Number input (4-digit, required)
- Role → Dropdown (Buyer, Seller; Admin role created manually)
- Submit → Button

#### Login
- Email → Email input (required)
- Pin → Number input (4-digit, required)
- Submit → Button

✅ With this version, your prompt now has unambiguous field definitions, input types, and rules, so any AI assistant (like Replit, v0, Copilot) can directly scaffold React + MUI forms without guessing.

## Firebase Structure
- /users/{firebaseUid} → {role, name, phone, …}
- /listings/{listingId} → {sellerId, details…}
- /interests/{interestId} → {listingId, buyerId, status}
- /payments/{paymentId} → {proofUrl, amount, status}

Best practice: Always use firebaseUid as /users doc ID. Store firebaseUid in other collections for joins.

## Backend APIs
- /api/auth
- /api/listings (CRUD + approval)
- /api/interests
- /api/payments (multer proof upload, verification)

### Multer Setup Example

## Multer Usage for CORS Issues

Use Express.js with Multer for handling image uploads.

Store uploaded images in a local `/uploads` folder at the project root.

Create an `/upload` POST API endpoint that accepts multiple images.

Use Multer middleware to save files locally with unique filenames.

Ensure CORS is properly enabled (`cors` package in Express) so requests from `http://localhost:5000` are allowed.

Return the uploaded file paths (or URLs) in the response JSON.

Example: when a user uploads from React frontend, the backend saves the images locally and responds with `http://localhost:5000/uploads/<filename>`.

Do not upload directly to Firebase Storage (to avoid CORS errors). Instead, only upload locally for now.

This prompt tells the AI to:

- Set up Multer correctly.
- Enable Express CORS middleware (`app.use(cors())`).
- Expose static `/uploads` folder via `app.use('/uploads', express.static('uploads'))`.
- Return file URLs to the frontend so you can display images without CORS issues.
```javascript
const multer = require('multer');
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

app.post('/api/payments/upload', upload.single('proof'), (req, res) => {
  // Upload to Firebase Storage → save URL in Firestore
  res.send({ url: proofUrl });
});
```
✅ This structure keeps everything clear, modular, and implementation-ready.



## BizFlip Visual Workflow
This diagram illustrates the user flow and system interactions within the BizFlip application.

[Pasted image 20240529175610.png]

### User Authentication & Profile Management
1. User arrives at BizFlip website/app.
2. User can choose to:
   a. Sign Up: New users provide details (name, email, phone, role - Buyer/Seller) and create a PIN. This creates a Firebase Authentication user and a corresponding Firestore document in the `/users` collection.
   b. Login: Existing users enter email and PIN to authenticate via Firebase. Upon successful authentication, their user profile from Firestore is loaded.
3. User Profile: Both buyers and sellers have a profile. Sellers have additional fields for business details.

### Listing Creation & Management (Seller Workflow)
1. Seller logs in and navigates to their dashboard.
2. Seller selects “Create New Listing”:
   a. Business Listing Form: Seller fills out details like business name, industry, description, financials, asking price, images, etc. (as defined in the “Business Listing Form” section).
   b. Franchise Listing Form: Seller fills out details specific to a franchise opportunity (as defined in the “Franchise Listing Form” section).
3. Upon submission, the listing is saved to the `/listings` collection in Firestore with a `pending` status.
4. Admin Review: An admin reviews the submitted listing. They can:
   a. Approve: Changes listing status to `active`. The listing becomes publicly visible.
   b. Reject: Changes listing status to `rejected`. Seller is notified.
5. Seller can view, edit (if pending/rejected), or delete their listings from their dashboard.

### Buyer Interest & Communication (Buyer Workflow)
1. Buyer browses active listings on the platform.
2. Buyer finds a listing of interest and clicks “Express Interest”:
   a. Buyer Interest Form: Buyer fills out their contact details and a message (as defined in the “Buyer Interest Form” section).
3. Upon submission, an interest record is created in the `/interests` collection in Firestore.
4. Notification: The seller of the listing receives a notification (in-app/email) about the new buyer interest.
5. Seller Dashboard: Seller can view all interests for their listings, including buyer contact details and messages.
6. Communication: Seller can directly contact the buyer using the provided details to discuss further.

### Payment Proof Upload & Verification (Seller Workflow - Premium)
1. Seller opts for a premium feature (e.g., featured listing, extended visibility).
2. System prompts for payment.
3. Seller makes payment offline (e.g., bank transfer) and obtains a transaction proof.
4. Seller navigates to “Upload Payment Proof”:
   a. Payment Proof Upload Form: Seller uploads an image/PDF of the payment proof and enters transaction details (as defined in the “Payment Proof Upload Form” section).
5. Upon submission, the proof is uploaded to Firebase Storage (via Multer on backend) and a record is created in the `/payments` collection with a `pending` status.
6. Admin Verification: An admin reviews the payment proof. They can:
   a. Verify: Changes payment status to `verified`. Activates the premium feature.
   b. Reject: Changes payment status to `rejected`. Seller is notified.

### Admin Operations
1. Admin logs in and accesses the Admin Dashboard.
2. Admin can:
   a. Manage Users: View, edit, or deactivate user accounts (buyers/sellers).
   b. Manage Listings: View all listings (active, pending, rejected), approve/reject listings, edit listing details.
   c. Manage Interests: View all buyer interests.
   d. Verify Payments: Review and verify/reject payment proofs.
   e. System Settings: Configure platform-wide settings (e.g., categories, fees).

## Firebase UID and ID Mismatch Issue
Problem: When a user signs up with Firebase Authentication, Firebase generates a unique `uid`. If you then create a separate document for this user in Firestore (e.g., in a `/users` collection) and use a different ID (e.g., an auto-generated Firestore ID), you create a mismatch.

Consequences:

1.  **Data Inconsistency**: It becomes difficult to link the Firebase Auth user record with their Firestore profile. You'd need to query the `/users` collection by a field (e.g., `email` or `firebaseUid`) to find the corresponding document, which is less efficient and prone to errors.
2.  **Security Risks**: If you rely on the Firestore document ID for access control or data retrieval, and it doesn't match the authenticated `uid`, you might inadvertently expose data or grant incorrect permissions.
3.  **Complex Queries**: Joining user data across Firebase Auth and Firestore becomes more complex, requiring extra steps to ensure you're working with the correct user profile.

Best Practice: Always use the Firebase Authentication `uid` as the document ID for the user's profile in Firestore.

Example:

```javascript
When a user signs up:

import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";

const auth = getAuth();
const db = getFirestore();

async function signUpUser(email, password, userData) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Use the Firebase Auth UID as the Firestore document ID
    await setDoc(doc(db, "users", user.uid), {
      email: user.email,
      ...userData, // e.g., name, role, phone
      createdAt: new Date()
    });

    console.log("User signed up and profile created:", user.uid);
  } catch (error) {
    console.error("Error signing up:", error.message);
  }
}
```

```javascript
When retrieving user data:

import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";

const auth = getAuth();
const db = getFirestore();

async function getUserProfile() {
  const user = auth.currentUser;
  if (user) {
    // Use the Firebase Auth UID to directly access the Firestore document
    const userDocRef = doc(db, "users", user.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      console.log("User profile:", userDocSnap.data());
      return userDocSnap.data();
    } else {
      console.log("No such user profile!");
      return null;
    }
  } else {
    console.log("No user is signed in.");
    return null;
  }
}
```

By consistently using the Firebase `uid` as the Firestore document ID for user profiles, you ensure a direct, efficient, and secure link between authentication and user data, simplifying queries and maintaining data integrity.