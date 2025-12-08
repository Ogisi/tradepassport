# OAuth Provider Setup Guide

## Issue
When clicking Google or Facebook login, you're getting this error:
```json
{
  "code": 400,
  "error_code": "validation_failed",
  "msg": "Unsupported provider: provider is not enabled"
}
```

This means the OAuth providers need to be enabled in your Supabase project settings.

## Solution: Enable OAuth Providers in Supabase

### Step 1: Access Supabase Dashboard
1. Go to https://supabase.com/dashboard
2. Sign in to your account
3. Select your **TradePassport** project

### Step 2: Enable Google OAuth

#### 2.1: Navigate to Authentication Settings
1. In the left sidebar, click on **Authentication** (shield icon)
2. Click on **Providers** tab
3. Find **Google** in the list of providers

#### 2.2: Get Google OAuth Credentials
Before enabling, you need Google OAuth credentials:

**Option A: Quick Test (Development Only)**
- Toggle Google to **Enabled**
- Supabase provides test credentials for development
- This allows basic testing but has limitations

**Option B: Production Setup (Recommended)**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Navigate to **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth 2.0 Client ID**
5. Configure consent screen if prompted:
   - User Type: External
   - App name: TradePassport
   - User support email: your email
   - Developer contact: your email
6. For Application type, select **Web application**
7. Add Authorized redirect URIs:
   ```
   https://[YOUR-PROJECT-REF].supabase.co/auth/v1/callback
   ```
   Replace `[YOUR-PROJECT-REF]` with your actual Supabase project reference
8. Click **Create**
9. Copy your **Client ID** and **Client Secret**

#### 2.3: Configure in Supabase
1. Back in Supabase Dashboard > Authentication > Providers > Google
2. Toggle **Google Enabled** to ON
3. Paste your **Client ID** (if using production credentials)
4. Paste your **Client Secret** (if using production credentials)
5. Click **Save**

### Step 3: Enable Facebook OAuth

#### 3.1: Get Facebook OAuth Credentials

**Option A: Quick Test (Development Only)**
- Toggle Facebook to **Enabled** in Supabase
- Supabase provides test credentials for development

**Option B: Production Setup (Recommended)**
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click **My Apps** > **Create App**
3. Select **Consumer** as app type
4. Fill in app details:
   - App name: TradePassport
   - Contact email: your email
5. In app dashboard, go to **Settings** > **Basic**
6. Copy your **App ID** and **App Secret**
7. Add **App Domains**: your domain (e.g., `yourdomain.com`)
8. Click **+ Add Platform** > **Website**
9. Add your Site URL
10. Go to **Products** > **Facebook Login** > **Settings**
11. Add Valid OAuth Redirect URIs:
    ```
    https://[YOUR-PROJECT-REF].supabase.co/auth/v1/callback
    ```
12. Save changes

#### 3.2: Configure in Supabase
1. In Supabase Dashboard > Authentication > Providers > Facebook
2. Toggle **Facebook Enabled** to ON
3. Paste your **Client ID** (App ID from Facebook)
4. Paste your **Client Secret** (App Secret from Facebook)
5. Click **Save**

### Step 4: Update Redirect URLs (Important!)

For both providers, ensure your redirect URL is correct:

1. In Supabase Dashboard > Authentication > URL Configuration
2. Add your site URLs to **Redirect URLs**:
   ```
   http://localhost:5173
   https://yourdomain.com
   ```
3. Set **Site URL** to your production domain
4. Click **Save**

### Step 5: Test OAuth Login

1. Clear your browser cache/cookies
2. Go to your TradePassport login page
3. Click **Continue with Google** or **Continue with Facebook**
4. You should be redirected to the provider's login page
5. After authentication, you'll be redirected back to your app

## Development vs Production

### Development (Local Testing)
- Use Supabase's built-in test credentials
- Add `http://localhost:5173` to redirect URLs
- Google/Facebook may show "unverified app" warnings

### Production
- Use your own OAuth app credentials
- Submit apps for verification (Google/Facebook)
- Add your production domain to redirect URLs
- Configure proper privacy policies and terms of service

## Troubleshooting

### Error: "redirect_uri_mismatch"
- Double-check redirect URIs match exactly in both provider console and Supabase
- Format: `https://[project-ref].supabase.co/auth/v1/callback`

### Error: "Access blocked: App is in development mode"
- Add test users in Google Cloud Console or Facebook App
- Or submit app for verification

### Error: "Invalid client"
- Verify Client ID and Client Secret are correct
- Ensure there are no extra spaces when pasting

### OAuth works but user not created
- Check Supabase logs: Dashboard > Logs > Auth Logs
- Verify your `users` table RLS policies allow inserts
- Check the AuthContext code handles OAuth user creation (already implemented)

## Quick Enable for Testing Only

If you just want to test quickly without setting up Google/Facebook apps:

1. Go to Supabase Dashboard > Authentication > Providers
2. Enable **Email** provider (should already be enabled)
3. Optionally, you can temporarily remove the OAuth buttons from the UI until you set up the providers properly

## Current Implementation Status

✅ **Code Implementation**: OAuth login is fully implemented in:
- `/lib/AuthContext.tsx` - `loginWithProvider` function
- `/components/Login.tsx` - OAuth buttons and error handling
- Automatic user creation for OAuth users
- Profile image support from OAuth providers

❌ **Supabase Configuration**: Needs to be set up in Supabase Dashboard

## Alternative: Remove OAuth Buttons Temporarily

If you want to remove OAuth buttons until providers are configured:

Edit `/components/Login.tsx` and comment out lines 152-173:

```tsx
{/* Social Login - Temporarily disabled until OAuth is configured */}
{/* 
<div className="space-y-3">
  <Button 
    variant="outline" 
    className="w-full" 
    type="button"
    onClick={() => handleOAuthLogin('google')}
    disabled={loading}
  >
    <Chrome className="h-5 w-5 mr-2" />
    Continue with Google
  </Button>
  <Button 
    variant="outline" 
    className="w-full" 
    type="button"
    onClick={() => handleOAuthLogin('facebook')}
    disabled={loading}
  >
    <Facebook className="h-5 w-5 mr-2" />
    Continue with Facebook
  </Button>
</div>

<div className="relative">
  <div className="absolute inset-0 flex items-center">
    <Separator />
  </div>
  <div className="relative flex justify-center text-xs uppercase">
    <span className="bg-white px-2 text-gray-500">Or continue with email</span>
  </div>
</div>
*/}
```

## Next Steps

1. **For Development**: Enable providers with Supabase test credentials
2. **For Production**: Set up proper OAuth apps and get credentials
3. **Test thoroughly**: Try login with both providers
4. **Monitor**: Check Supabase Auth Logs for any issues

## Resources

- [Supabase OAuth Documentation](https://supabase.com/docs/guides/auth/social-login)
- [Google OAuth Setup](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Facebook OAuth Setup](https://supabase.com/docs/guides/auth/social-login/auth-facebook)
