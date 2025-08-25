// Simple script to validate Firebase configuration
// Run with: node validate-firebase.js

import { readFileSync } from 'fs';
import { join } from 'path';

const envPath = join(process.cwd(), '.env');
const envContent = readFileSync(envPath, 'utf8');

console.log('🔍 Validating Firebase Configuration...\n');

// Extract Firebase variables
const firebaseVars = {};
const lines = envContent.split('\n');

lines.forEach(line => {
  if (line.startsWith('VITE_FIREBASE_')) {
    const [key, value] = line.split('=');
    if (key && value) {
      firebaseVars[key.trim()] = value.trim();
    }
  }
});

console.log('📋 Found Firebase Variables:');
Object.entries(firebaseVars).forEach(([key, value]) => {
  const maskedValue = key.includes('KEY') ? value.substring(0, 8) + '...' : value;
  console.log(`  ${key}: ${maskedValue}`);
});

// Basic validation
const requiredVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID'
];

const missingVars = requiredVars.filter(varName => !firebaseVars[varName] || firebaseVars[varName] === 'your_actual_api_key_here');

if (missingVars.length > 0) {
  console.log('\n❌ Missing or placeholder variables:');
  missingVars.forEach(varName => console.log(`  - ${varName}`));
  console.log('\n🔧 To fix:');
  console.log('1. Go to https://console.firebase.google.com/');
  console.log('2. Select your project (or create a new one)');
  console.log('3. Go to Project Settings → General → Your apps → Web app');
  console.log('4. Copy the configuration values and update your .env file');
} else {
  console.log('\n✅ All required Firebase variables are present!');
  console.log('\n⚠️  Note: If you still get "invalid-api-key", the API key itself may be incorrect or disabled.');
  console.log('   Double-check the key in your Firebase console.');
}

console.log('\n🌐 Your current Firebase config:');
console.log(JSON.stringify({
  apiKey: firebaseVars.VITE_FIREBASE_API_KEY,
  authDomain: firebaseVars.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: firebaseVars.VITE_FIREBASE_PROJECT_ID,
  storageBucket: firebaseVars.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: firebaseVars.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: firebaseVars.VITE_FIREBASE_APP_ID,
  measurementId: firebaseVars.VITE_FIREBASE_MEASUREMENT_ID
}, null, 2));