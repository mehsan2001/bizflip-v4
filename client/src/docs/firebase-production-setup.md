# Firebase Production Setup Guide

## Overview

This guide explains how to configure your BizFlip-v2 application to use **real Firebase services** instead of local emulators. This will resolve the `net::ERR_CONNECTION_REFUSED` errors you're experiencing.

## Steps to Configure Real Firebase Services

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or select an existing project
3. Enable the following services:
   - **Authentication** (Email/Password provider)
   - **Firestore Database**
   - **Storage**

### 2. Get Your Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to **Your apps** section
3. Click **Web app** icon (</>)
4. Register your app with a name like "BizFlip-v2"
5. Copy the configuration object that appears

### 3. Set Up Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Replace the placeholder values in `.env` with your actual Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY=your_actual_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_actual_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

### 4. Enable Authentication Methods

1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Enable **Email/Password** authentication
3. Configure any additional providers as needed

### 5. Set Up Firestore Database

1. Go to **Firestore Database** in Firebase Console
2. Click **Create database**
3. Choose **Start in production mode** for security
4. Select your preferred region

### 6. Set Up Storage

1. Go to **Storage** in Firebase Console
2. Click **Get started**
3. Choose **Start in production mode**

## Verification Steps

### 1. Test Authentication

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `http://localhost:5173/signup`
3. Create a test account
4. Check if the account appears in Firebase Console > Authentication > Users

### 2. Test Database Operations

1. After signup, check if user data appears in Firestore
2. Go to Firebase Console > Firestore Database
3. Look for a `users` collection with your new user

## Troubleshooting

### Common Issues and Solutions

#### 1. Authentication Errors
- **Error**: "API key not valid"
  - **Solution**: Double-check your `VITE_FIREBASE_API_KEY` in `.env`

- **Error**: "Domain not authorized"
  - **Solution**: Add `localhost:5173` to authorized domains in Firebase Console > Authentication > Settings > Authorized domains

#### 2. Database Permission Errors
- **Error**: "Missing or insufficient permissions"
  - **Solution**: Update Firestore security rules in Firebase Console

#### 3. Storage Errors
- **Error**: "User does not have permission"
  - **Solution**: Update Storage security rules in Firebase Console

## Quick Commands Reference

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

## Support

If you encounter issues:
1. Check Firebase Console logs
2. Review browser console for detailed error messages
3. Verify all environment variables are correctly set
4. Ensure Firebase services are properly enabled in your project