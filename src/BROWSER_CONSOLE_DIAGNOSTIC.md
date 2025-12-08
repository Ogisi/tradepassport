# Browser Console Diagnostic

## Quick Diagnosis in Browser Console

If you want to check the issue directly in your browser:

---

## 📊 Step 1: Open Browser Console

**Chrome/Edge:**
- Press `F12` or `Ctrl+Shift+J` (Windows/Linux)
- Press `Cmd+Option+J` (Mac)

**Firefox:**
- Press `F12` or `Ctrl+Shift+K` (Windows/Linux)
- Press `Cmd+Option+K` (Mac)

**Safari:**
- Press `Cmd+Option+C` (Mac)
- Enable Developer menu in Preferences first

---

## 🔍 Step 2: Copy & Paste This Script

Click in the Console tab, paste this entire script, and press Enter:

```javascript
// TradePassport Login Diagnostic
console.log('🔍 Starting Login Diagnostic...\n');

async function diagnoseLogin() {
  try {
    // Check if we have Supabase client
    if (typeof supabase === 'undefined') {
      console.error('❌ Supabase client not found. Make sure you\'re on the app page.');
      return;
    }

    // Check current session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError) {
      console.error('❌ Session Error:', sessionError);
      return;
    }

    if (!session || !session.user) {
      console.warn('⚠️ Not logged in. Please login first.');
      return;
    }

    console.log('✅ Session found for:', session.user.email);
    console.log('User ID:', session.user.id);

    // Try to fetch user data
    console.log('\n📊 Fetching user data...');
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (userError) {
      console.error('❌ Failed to fetch user data!');
      console.error('Error code:', userError.code);
      console.error('Error message:', userError.message);
      console.error('Error hint:', userError.hint);
      console.error('Error details:', userError.details);
      
      // Provide specific guidance
      if (userError.code === 'PGRST116') {
        console.log('\n🔧 FIX: User record missing. Run this SQL in Supabase:');
        console.log(`
INSERT INTO users (id, email, first_name, last_name, isSeller, isProductSeller, isBookSeller, isAdmin)
VALUES (
  '${session.user.id}',
  '${session.user.email}',
  'User',
  '',
  false,
  false,
  false,
  false
);
        `);
      } else if (userError.code === '42501') {
        console.log('\n🔧 FIX: RLS policy blocking access. Check your Row Level Security policies.');
      }
      
      console.log('\n💡 Quick Fix: Go to http://localhost:5173?page=login-diagnostic');
      return;
    }

    if (userData) {
      console.log('✅ User data fetched successfully!\n');
      console.log('📋 User Details:');
      console.table({
        'Email': userData.email,
        'First Name': userData.first_name || '❌ NULL',
        'Last Name': userData.last_name || '❌ NULL',
        'Is Seller': userData.isSeller,
        'Is Product Seller': userData.isProductSeller,
        'Is Book Seller': userData.isBookSeller,
        'Is Admin': userData.isAdmin,
        'Country': userData.country || '(empty)',
      });

      // Check for NULL values
      const issues = [];
      if (!userData.first_name) issues.push('first_name');
      if (userData.isProductSeller === null || userData.isProductSeller === undefined) issues.push('isProductSeller');
      if (userData.isBookSeller === null || userData.isBookSeller === undefined) issues.push('isBookSeller');
      if (userData.isAdmin === null || userData.isAdmin === undefined) issues.push('isAdmin');

      if (issues.length > 0) {
        console.warn('\n⚠️ WARNING: Found NULL fields:', issues.join(', '));
        console.log('\n🔧 FIX: Run this SQL in Supabase Dashboard:');
        console.log(`
UPDATE users 
SET 
  first_name = COALESCE(first_name, 'User'),
  last_name = COALESCE(last_name, ''),
  isProductSeller = COALESCE(isProductSeller, ${userData.isSeller || false}),
  isBookSeller = COALESCE(isBookSeller, false),
  isAdmin = COALESCE(isAdmin, false)
WHERE email = '${userData.email}';
        `);
        console.log('\n💡 Or use the auto-fix: http://localhost:5173?page=login-diagnostic');
      } else {
        console.log('\n✅ All required fields present. Login should work!');
      }
    }

  } catch (error) {
    console.error('❌ Diagnostic failed:', error);
  }
}

// Run the diagnostic
diagnoseLogin();
```

---

## 📖 Understanding the Results

### ✅ Good Results:

```
✅ Session found for: user@example.com
✅ User data fetched successfully!
✅ All required fields present. Login should work!
```
**Meaning:** Everything is fine!

### ⚠️ Warning Results:

```
⚠️ WARNING: Found NULL fields: isProductSeller, isBookSeller
🔧 FIX: Run this SQL...
```
**Meaning:** User exists but has NULL fields. Copy the SQL and run it in Supabase.

### ❌ Error Results:

```
❌ Failed to fetch user data!
Error code: PGRST116
```
**Meaning:** User doesn't exist in database. Copy the SQL to create it.

```
❌ Failed to fetch user data!
Error code: 42501
```
**Meaning:** RLS (Row Level Security) policy is blocking access.

---

## 🛠️ Common Error Codes

| Code | Meaning | Fix |
|------|---------|-----|
| `PGRST116` | User not found in database | Create user record (SQL provided above) |
| `42501` | Permission denied | Check RLS policies in Supabase |
| `PGRST301` | Connection error | Check Supabase connection |
| `23505` | Duplicate entry | User already exists |

---

## 🎯 Quick Actions

### If Script Shows NULL Fields:

1. **Copy the SQL** from console output
2. **Open** https://supabase.com/dashboard
3. **Go to** SQL Editor
4. **Paste** the SQL command
5. **Run** it
6. **Try login** again

### If Script Shows Missing User:

1. **Copy the INSERT SQL** from console
2. **Open** Supabase SQL Editor
3. **Paste and run** the SQL
4. **Try login** again

### If Script Shows Permission Error:

1. **Go to** Supabase Dashboard
2. **Click** Authentication → Policies
3. **Check** users table policies
4. **Ensure** SELECT policy allows `auth.uid() = id`

---

## 🔄 Alternative: Check Current Auth State

Simpler script to just check if you're logged in:

```javascript
// Check auth state
const { data: { session } } = await supabase.auth.getSession();
if (session) {
  console.log('✅ Logged in as:', session.user.email);
  console.log('User ID:', session.user.id);
} else {
  console.log('❌ Not logged in');
}
```

---

## 📊 Check Specific User by Email

If you want to check a specific user:

```javascript
// Replace with your email
const email = 'your@email.com';

const { data, error } = await supabase
  .from('users')
  .select('*')
  .eq('email', email)
  .single();

if (error) {
  console.error('❌ Error:', error);
} else if (data) {
  console.log('✅ User found:');
  console.table(data);
  
  // Check for NULL fields
  const nullFields = Object.entries(data)
    .filter(([key, value]) => value === null)
    .map(([key]) => key);
  
  if (nullFields.length > 0) {
    console.warn('⚠️ NULL fields:', nullFields.join(', '));
  }
} else {
  console.log('❌ User not found');
}
```

---

## 🎓 Understanding the Output

### Session Check:
```javascript
session.user.email    // Email from auth
session.user.id       // User ID (UUID)
```

### User Data Check:
```javascript
userData.email           // Email from database
userData.first_name      // Should not be NULL
userData.isProductSeller // Should be true/false, not NULL
userData.isBookSeller    // Should be true/false, not NULL
userData.isAdmin         // Should be true/false, not NULL
```

### Error Check:
```javascript
error.code     // Error code (e.g., PGRST116)
error.message  // Human-readable message
error.hint     // Suggestion from database
error.details  // Additional details
```

---

## 💡 Pro Tips

### Tip 1: Save the Diagnostic Script
Bookmark this page or save the script somewhere. You can run it anytime to check login status.

### Tip 2: Check After Every SQL Change
After running any UPDATE/INSERT on users table, run the diagnostic to verify.

### Tip 3: Compare Auth vs Database
The script shows both auth data and database data. They should match!

### Tip 4: Use Tables for Clarity
```javascript
console.table(data)  // Shows data in a nice table format
```

---

## 🚀 Even Faster: One-Liner Checks

### Check if logged in:
```javascript
(await supabase.auth.getSession()).data.session?.user.email || 'Not logged in'
```

### Count users:
```javascript
(await supabase.from('users').select('*', { count: 'exact', head: true })).count
```

### Get your user data:
```javascript
const session = (await supabase.auth.getSession()).data.session;
if (session) {
  const user = (await supabase.from('users').select('*').eq('id', session.user.id).single()).data;
  console.table(user);
}
```

---

## 📱 Mobile Browser Console

### iOS Safari:
1. Connect device to Mac
2. Safari → Develop → [Your Device] → [Your Page]
3. Use console

### Android Chrome:
1. Enable USB debugging
2. Chrome → `chrome://inspect`
3. Inspect your page

Or just use the diagnostic tool:
```
http://localhost:5173?page=login-diagnostic
```

---

## ✅ Success Output

When everything is working, you should see:

```
🔍 Starting Login Diagnostic...

✅ Session found for: user@example.com
User ID: abc123-def456-...

📊 Fetching user data...
✅ User data fetched successfully!

📋 User Details:
┌─────────────────┬──────────────┐
│ Email           │ user@...     │
│ First Name      │ User         │
│ Last Name       │ Name         │
│ Is Seller       │ false        │
│ Is Product Seller│ false       │
│ Is Book Seller  │ false        │
│ Is Admin        │ true         │
└─────────────────┴──────────────┘

✅ All required fields present. Login should work!
```

---

## 🎯 Bottom Line

1. **Open browser console** (F12)
2. **Paste the diagnostic script**
3. **Read the output**
4. **Copy and run the suggested SQL** (if any)
5. **Try login again**

Or just use the visual tool:
```
http://localhost:5173?page=login-diagnostic
```

---

**Happy debugging!** 🐛🔨
