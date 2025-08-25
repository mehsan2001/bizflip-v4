import { UserManager, checkUserConsistency } from '../lib/user-manager';
import { db } from '../firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

/**
 * Debug script for Firebase UID to Firestore document ID mapping
 * 
 * Usage:
 * - Check specific user: npm run debug:user --uid <firebaseUid>
 * - Check all users: npm run debug:users
 * - Validate consistency: npm run debug:validate
 * - Generate migration report: npm run debug:migrate
 */

interface DebugOptions {
  uid?: string;
  validate?: boolean;
  migrate?: boolean;
  verbose?: boolean;
}

class UserMappingDebugger {
  
  /**
   * Check a specific user's document mapping
   */
  static async checkUser(firebaseUid: string, verbose: boolean = false) {
    console.log(`🔍 Checking user mapping for: ${firebaseUid}`);
    console.log('='.repeat(50));
    
    try {
      const result = await checkUserConsistency(firebaseUid);
      
      if (verbose) {
        console.log('📋 Full result:', JSON.stringify(result, null, 2));
      }
      
      if (result.exists) {
        console.log('✅ User document exists');
        
        if (result.validation) {
          if (result.validation.valid) {
            console.log('✅ Document ID mapping is valid');
            console.log(`   Document ID: ${result.validation.documentId}`);
            console.log(`   Firebase UID: ${result.validation.firebaseUid}`);
          } else {
            console.log('❌ Document ID mapping issues found:');
            result.validation.issues.forEach(issue => console.log(`   - ${issue}`));
          }
        }
      } else {
        console.log('❌ User document not found');
        
        // Check for legacy documents
        console.log('🔍 Checking for legacy documents...');
        await this.checkLegacyDocuments(firebaseUid);
      }
      
    } catch (error) {
      console.error('❌ Error checking user:', error);
    }
    
    console.log('\n');
  }

  /**
   * Check all user documents for ID mapping issues
   */
  static async checkAllUsers(verbose: boolean = false) {
    console.log('🔍 Checking all user documents for ID mapping...');
    console.log('='.repeat(50));
    
    try {
      const usersRef = collection(db, 'bizflip_users');
      const snapshot = await getDocs(usersRef);
      
      console.log(`📊 Found ${snapshot.size} user documents`);
      
      const issues: Array<{
        documentId: string;
        firebaseUid?: string;
        issues: string[];
      }> = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        const documentId = doc.id;
        const firebaseUid = data.firebaseUid;
        
        const docIssues: string[] = [];
        
        if (firebaseUid && firebaseUid !== documentId) {
          docIssues.push(`Document ID (${documentId}) does not match firebaseUid (${firebaseUid})`);
        }
        
        if (!firebaseUid) {
          docIssues.push(`Missing firebaseUid field`);
        }
        
        if (docIssues.length > 0) {
          issues.push({
            documentId,
            firebaseUid,
            issues: docIssues,
          });
        }
      });
      
      if (issues.length === 0) {
        console.log('✅ All user documents have correct ID mapping');
      } else {
        console.log(`❌ Found ${issues.length} documents with ID mapping issues:`);
        issues.forEach(issue => {
          console.log(`   Document: ${issue.documentId}`);
          issue.issues.forEach(msg => console.log(`     - ${msg}`));
        });
      }
      
      if (verbose) {
        console.log('\n📋 All documents:');
        snapshot.forEach((doc) => {
          const data = doc.data();
          console.log(`   ${doc.id} -> ${data.firebaseUid || 'MISSING'} (${data.email || 'no email'})`);
        });
      }
      
    } catch (error) {
      console.error('❌ Error checking all users:', error);
    }
    
    console.log('\n');
  }

  /**
   * Check for legacy documents with firebaseUid field
   */
  static async checkLegacyDocuments(firebaseUid: string) {
    try {
      const usersRef = collection(db, 'bizflip_users');
      const q = query(usersRef, where('firebaseUid', '==', firebaseUid));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        console.log('⚠️  Found legacy documents with firebaseUid field:');
        snapshot.forEach((doc) => {
          console.log(`   Document ID: ${doc.id} (should be ${firebaseUid})`);
          console.log(`   Data:`, doc.data());
        });
      } else {
        console.log('ℹ️  No legacy documents found');
      }
    } catch (error) {
      console.error('❌ Error checking legacy documents:', error);
    }
  }

  /**
   * Generate migration script for fixing ID mapping issues
   */
  static async generateMigrationScript() {
    console.log('📝 Generating migration script...');
    console.log('='.repeat(50));
    
    try {
      const usersRef = collection(db, 'bizflip_users');
      const snapshot = await getDocs(usersRef);
      
      const migrations: Array<{
        oldId: string;
        newId: string;
        data: any;
        needsMigration: boolean;
      }> = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        const documentId = doc.id;
        const firebaseUid = data.firebaseUid;
        
        const needsMigration = firebaseUid && firebaseUid !== documentId;
        
        migrations.push({
          oldId: documentId,
          newId: firebaseUid || documentId,
          data: { ...data, firebaseUid: firebaseUid || documentId },
          needsMigration,
        });
      });
      
      const needsMigration = migrations.filter(m => m.needsMigration);
      
      if (needsMigration.length === 0) {
        console.log('✅ No migrations needed');
        return;
      }
      
      console.log(`📝 Generated migration script for ${needsMigration.length} documents:`);
      console.log('\n// Migration script generated by UserMappingDebugger');
      console.log('// Run this in your Firebase Admin environment');
      console.log('import { adminDb } from "./admin-firebase";');
      console.log('import { FieldValue } from "firebase-admin/firestore";');
      console.log('\nasync function migrateUserDocuments() {');
      console.log('  const migrations = [');
      
      needsMigration.forEach(migration => {
        console.log(`    {`);
        console.log(`      from: '${migration.oldId}',`);
        console.log(`      to: '${migration.newId}',`);
        console.log(`      data: ${JSON.stringify(migration.data, null, 8).replace(/\n/g, '\n      ')}`);
        console.log(`    },`);
      });
      
      console.log('  ];');
      console.log('\n  for (const migration of migrations) {');
      console.log('    try {');
      console.log('      // Create new document with correct ID');
      console.log('      await adminDb.collection("bizflip_users").doc(migration.to).set({');
      console.log('        ...migration.data,');
      console.log('        migratedAt: FieldValue.serverTimestamp(),');
      console.log('      });');
      console.log('\n      // Delete old document');
      console.log('      await adminDb.collection("bizflip_users").doc(migration.from).delete();');
      console.log('      console.log(`✅ Migrated ${migration.from} -> ${migration.to}`);');
      console.log('    } catch (error) {');
      console.log('      console.error(`❌ Failed to migrate ${migration.from}:`, error);');
      console.log('    }');
      console.log('  }');
      console.log('}');
      console.log('\nmigrateUserDocuments();');
      
    } catch (error) {
      console.error('❌ Error generating migration script:', error);
    }
    
    console.log('\n');
  }

  /**
   * Run a comprehensive validation check
   */
  static async runValidation() {
    console.log('🔍 Running comprehensive validation...');
    console.log('='.repeat(50));
    
    try {
      const usersRef = collection(db, 'bizflip_users');
      const snapshot = await getDocs(usersRef);
      
      console.log(`📊 Total user documents: ${snapshot.size}`);
      
      let validCount = 0;
      let invalidCount = 0;
      const errors: string[] = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        const documentId = doc.id;
        const firebaseUid = data.firebaseUid;
        
        let isValid = true;
        
        if (!firebaseUid) {
          errors.push(`Document ${documentId}: Missing firebaseUid field`);
          isValid = false;
        } else if (firebaseUid !== documentId) {
          errors.push(`Document ${documentId}: ID mismatch (doc=${documentId}, firebaseUid=${firebaseUid})`);
          isValid = false;
        }
        
        if (isValid) {
          validCount++;
        } else {
          invalidCount++;
        }
      });
      
      console.log(`✅ Valid documents: ${validCount}`);
      console.log(`❌ Invalid documents: ${invalidCount}`);
      
      if (errors.length > 0) {
        console.log('\n📋 Issues found:');
        errors.forEach(error => console.log(`   ${error}`));
      } else {
        console.log('✅ All documents are valid');
      }
      
    } catch (error) {
      console.error('❌ Error running validation:', error);
    }
    
    console.log('\n');
  }
}

// CLI interface
async function main() {
  const args = process.argv.slice(2);
  const options: DebugOptions = {};
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case '--uid':
      case '-u':
        options.uid = args[++i];
        break;
      case '--validate':
      case '-v':
        options.validate = true;
        break;
      case '--migrate':
      case '-m':
        options.migrate = true;
        break;
      case '--verbose':
        options.verbose = true;
        break;
      default:
        console.log(`Unknown option: ${arg}`);
        break;
    }
  }
  
  try {
    if (options.uid) {
      await UserMappingDebugger.checkUser(options.uid, options.verbose);
    } else if (options.validate) {
      await UserMappingDebugger.runValidation();
    } else if (options.migrate) {
      await UserMappingDebugger.generateMigrationScript();
    } else {
      await UserMappingDebugger.checkAllUsers(options.verbose);
    }
  } catch (error) {
    console.error('❌ Error running debugger:', error);
  }
}

// Export for programmatic use
export { UserMappingDebugger };

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}