# Firebase UID to Firestore Document ID Mapping

This document outlines the implementation of proper mapping between Firebase Authentication UIDs and Firestore document IDs in the BizFlip-v2 project.

## Overview

The implementation ensures that user documents are stored with Firebase Authentication UID as the document ID, preventing common issues with user lookups and authentication mismatches.

## Key Rules Implemented

1. **Document ID Consistency**: User documents use Firebase UID as document ID (`/users/{firebaseUid}`)
2. **Backward Compatibility**: All user documents include a `firebaseUid` field for reference
3. **Error Prevention**: Comprehensive error checking and logging for UID/ID mismatches
4. **Debug Utilities**: Built-in tools for validating and debugging ID mapping issues

## File Structure

### Core Files

- `client/src/lib/user-manager.ts` - Primary user management class
- `client/src/scripts/debug-user-mapping.ts` - Debugging utilities
- `client/src/lib/firestore.ts` - Updated Firestore utilities
- `client/src/hooks/useFirestore.ts` - Updated React hooks

### Usage Examples

#### Creating a New User

```typescript
import { UserManager } from "../lib/user-manager";

// Using firebaseUid as document ID
const firebaseUid = auth.currentUser?.uid;
const userData = {
  email: "user@example.com",
  displayName: "John Doe",
  // ... other user data
};

await UserManager.createNewUser(firebaseUid, userData);
```

#### Getting User Data

```typescript
import { UserManager } from "../lib/user-manager";

const firebaseUid = auth.currentUser?.uid;
const user = await UserManager.getUserByFirebaseUid(firebaseUid);

if (!user) {
  console.error("User not found:", firebaseUid);
  // Handle error appropriately
}
```

#### Using React Hooks

```typescript
import { useUser } from "../hooks/useFirestore";

function UserProfile() {
  const { user } = useAuth(); // Your auth context
  const { data: userDoc, loading, error } = useUser(user?.uid);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!userDoc) return <div>User not found</div>;

  return <div>Welcome, {userDoc.displayName}</div>;
}
```

## Debugging Tools

### Command Line Usage

The project includes comprehensive debugging utilities accessible via npm scripts:

#### Check Specific User

```bash
npm run debug:user --uid <firebase-uid>
```

#### Validate All Users

```bash
npm run debug:validate
```

#### Generate Migration Script

```bash
npm run debug:migrate
```

#### Check All Users (Verbose)

```bash
npm run debug:user --verbose
```

### Programmatic Usage

```typescript
import { UserMappingDebugger } from "../scripts/debug-user-mapping";

// Check specific user
await UserMappingDebugger.checkUser("firebase-uid-123", true);

// Validate all users
await UserMappingDebugger.runValidation();

// Generate migration script
await UserMappingDebugger.generateMigrationScript();
```

## Error Handling

### Common Error Patterns

1. **"User not found" errors**

   - Check if document exists with correct firebaseUid
   - Verify firebaseUid field is present in document
   - Use debugging tools to identify issues

2. **ID mismatches**
   - Document ID should equal firebaseUid
   - firebaseUid field should match document ID

### Debug Output Examples

```bash
# Successful user check
🔍 Checking user mapping for: abc123xyz
==================================================
✅ User document exists
✅ Document ID mapping is valid
   Document ID: abc123xyz
   Firebase UID: abc123xyz

# User not found
🔍 Checking user mapping for: missing-user
==================================================
❌ User document not found
🔍 Checking for legacy documents...
ℹ️  No legacy documents found

# ID mismatch found
🔍 Checking all user documents for ID mapping...
==================================================
📊 Found 5 user documents
❌ Found 2 documents with ID mapping issues:
   Document: old-id-123
     - Document ID (old-id-123) does not match firebaseUid (correct-uid-123)
   Document: another-old-id
     - Missing firebaseUid field
```

## Migration Guide

### For Existing Projects

If you have existing user documents with incorrect ID mapping:

1. **Run validation**:

   ```bash
   npm run debug:validate
   ```

2. **Generate migration script**:

   ```bash
   npm run debug:migrate
   ```

3. **Review and apply migration**:
   - The migration script will be printed to console
   - Copy and adapt for your Firebase Admin environment
   - Test with a small subset first

### Migration Script Example

```javascript
// Generated migration script
import { adminDb } from "./admin-firebase";
import { FieldValue } from "firebase-admin/firestore";

async function migrateUserDocuments() {
  const migrations = [
    {
      from: "old-id-123",
      to: "correct-uid-123",
      data: {
        /* user data */
      },
    },
  ];

  for (const migration of migrations) {
    try {
      await adminDb
        .collection("bizflip_users")
        .doc(migration.to)
        .set({
          ...migration.data,
          migratedAt: FieldValue.serverTimestamp(),
        });

      await adminDb.collection("bizflip_users").doc(migration.from).delete();
      console.log(`✅ Migrated ${migration.from} -> ${migration.to}`);
    } catch (error) {
      console.error(`❌ Failed to migrate ${migration.from}:`, error);
    }
  }
}

migrateUserDocuments();
```

## Best Practices

### When Creating Users

1. **Always use firebaseUid as document ID**:

   ```typescript
   await UserManager.createNewUser(firebaseUid, userData);
   ```

2. **Include firebaseUid field for reference**:
   ```typescript
   const userData = {
     firebaseUid, // Always include this
     email: user.email,
     // ... other fields
   };
   ```

### When Querying Users

1. **Use getUserByFirebaseUid method**:

   ```typescript
   const user = await UserManager.getUserByFirebaseUid(firebaseUid);
   ```

2. **Handle "not found" errors appropriately**:
   ```typescript
   if (!user) {
     // Log debug info
     console.error("User not found:", firebaseUid);
     // Use debugging tools
     await UserMappingDebugger.checkUser(firebaseUid);
   }
   ```

### Server Routes

Ensure server routes consistently expect firebaseUid as the identifier:

```typescript
// Correct: using firebaseUid
app.get("/api/users/:firebaseUid", async (req, res) => {
  const { firebaseUid } = req.params;
  const user = await UserManager.getUserByFirebaseUid(firebaseUid);
  // ...
});
```

## Testing

### Unit Tests

Create tests to verify ID mapping:

```typescript
import { UserManager } from "../lib/user-manager";

describe("User ID Mapping", () => {
  it("should create user with firebaseUid as document ID", async () => {
    const firebaseUid = "test-uid-123";
    const userData = { email: "test@example.com" };

    await UserManager.createNewUser(firebaseUid, userData);

    const user = await UserManager.getUserByFirebaseUid(firebaseUid);
    expect(user.id).toBe(firebaseUid);
    expect(user.firebaseUid).toBe(firebaseUid);
  });
});
```

## Troubleshooting

### Common Issues and Solutions

1. **"User not found" but user exists in Auth**

   - Run: `npm run debug:user --uid <firebase-uid>`
   - Check if document exists with correct ID
   - Verify firebaseUid field is present

2. **Document ID doesn't match firebaseUid**

   - Run: `npm run debug:validate`
   - Use migration script to fix

3. **Missing firebaseUid field**
   - Update user creation code to include field
   - Use migration script to add field to existing documents

### Debug Commands Reference

| Command                          | Purpose                      |
| -------------------------------- | ---------------------------- |
| `npm run debug:user --uid <uid>` | Check specific user mapping  |
| `npm run debug:user --verbose`   | Check all users with details |
| `npm run debug:validate`         | Validate all user documents  |
| `npm run debug:migrate`          | Generate migration script    |

## Support

For issues with UID/document ID mapping:

1. Run the appropriate debug command
2. Check the error messages and logs
3. Use the generated migration script if needed
4. Refer to this documentation for implementation details
