import { useState } from 'react';
import { AlertTriangle, RefreshCw, Database, CheckCircle2, Copy, Check, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export function FreshStartPanel({ onPageChange }: { onPageChange: (page: string) => void }) {
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const oneClickSQL = `-- SAFE FRESH START - Auto-skips missing tables

-- Delete all data from existing tables only
DO $$
DECLARE
    table_name text;
    tables_to_clean text[] := ARRAY['order_items','orders','cart_items','reviews','wishlists','digital_products','products','seller_profiles','user_addresses','categories','users'];
BEGIN
    SET session_replication_role = replica;
    FOREACH table_name IN ARRAY tables_to_clean
    LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = table_name) THEN
            EXECUTE format('DELETE FROM public.%I', table_name);
        END IF;
    END LOOP;
    SET session_replication_role = DEFAULT;
END $$;

DELETE FROM auth.users;

-- Drop auth_id column if exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'auth_id') THEN
        ALTER TABLE public.users DROP COLUMN auth_id;
    END IF;
END $$;

-- Drop all policies
DO $$ 
DECLARE pol record;
BEGIN
    FOR pol IN SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', pol.policyname, pol.schemaname, pol.tablename);
    END LOOP;
END $$;

-- Enable RLS on existing tables
DO $$
DECLARE
    table_name text;
    tables_for_rls text[] := ARRAY['users','products','categories','orders','order_items','cart_items','seller_profiles','user_addresses','digital_products'];
BEGIN
    FOREACH table_name IN ARRAY tables_for_rls
    LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = table_name) THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
        END IF;
    END LOOP;
END $$;

-- Create trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, role, created_at, updated_at)
    VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), 
            COALESCE(NEW.raw_user_meta_data->>'role', 'customer'), NOW(), NOW())
    ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Users policies
CREATE POLICY "users_select_own" ON public.users FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "users_select_admin" ON public.users FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "users_insert_own" ON public.users FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own" ON public.users FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Products policies
CREATE POLICY "products_select_all" ON public.products FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "products_insert_seller" ON public.products FOR INSERT TO authenticated WITH CHECK (seller_id = auth.uid());
CREATE POLICY "products_update_own" ON public.products FOR UPDATE TO authenticated USING (seller_id = auth.uid());
CREATE POLICY "products_delete_own" ON public.products FOR DELETE TO authenticated USING (seller_id = auth.uid());

-- Categories policies
CREATE POLICY "categories_select_all" ON public.categories FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "categories_insert_admin" ON public.categories FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));

-- Orders policies
CREATE POLICY "orders_select_own" ON public.orders FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "orders_insert_own" ON public.orders FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "orders_update_own" ON public.orders FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- Order items policies
CREATE POLICY "order_items_select_all" ON public.order_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "order_items_insert_all" ON public.order_items FOR INSERT TO authenticated WITH CHECK (true);

-- Cart items policies
CREATE POLICY "cart_items_select_own" ON public.cart_items FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_items_insert_own" ON public.cart_items FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "cart_items_update_own" ON public.cart_items FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "cart_items_delete_own" ON public.cart_items FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Seller profiles policies
CREATE POLICY "seller_profiles_select_all" ON public.seller_profiles FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "seller_profiles_insert_own" ON public.seller_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "seller_profiles_update_own" ON public.seller_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- User addresses policies
CREATE POLICY "user_addresses_select_own" ON public.user_addresses FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "user_addresses_insert_own" ON public.user_addresses FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "user_addresses_update_own" ON public.user_addresses FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "user_addresses_delete_own" ON public.user_addresses FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Grant permissions
GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

SELECT '✅ Fresh start complete! Try signing up now.' as result;`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(oneClickSQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full">
            <RefreshCw className="size-8 text-orange-600" />
          </div>
          <h1 className="text-gray-900">Fresh Start - Reset Database</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Can't sign up because emails are "already taken"? This will delete all existing accounts and start fresh.
          </p>
        </div>

        {/* Warning */}
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>⚠️ Warning: This Will Delete Everything</AlertTitle>
          <AlertDescription>
            This will permanently delete:
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>All user accounts (auth.users and public.users)</li>
              <li>All products, orders, and cart items</li>
              <li>All seller profiles and addresses</li>
              <li>All categories and reviews</li>
            </ul>
            <strong className="block mt-2">Only use this in development or if you want to start completely fresh!</strong>
          </AlertDescription>
        </Alert>

        {/* The Problem */}
        <Card>
          <CardHeader>
            <CardTitle>What's Happening?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-6 h-6 bg-red-100 rounded-full text-red-600 text-sm mt-0.5">
                  1
                </div>
                <div>
                  <div className="text-sm text-gray-900">Email "already taken" errors</div>
                  <div className="text-xs text-gray-600">
                    Orphaned auth records exist but no matching public.users records
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-6 h-6 bg-red-100 rounded-full text-red-600 text-sm mt-0.5">
                  2
                </div>
                <div>
                  <div className="text-sm text-gray-900">Foreign key violations</div>
                  <div className="text-xs text-gray-600">
                    The auth_id column is causing database constraint errors
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex items-center justify-center w-6 h-6 bg-red-100 rounded-full text-red-600 text-sm mt-0.5">
                  3
                </div>
                <div>
                  <div className="text-sm text-gray-900">Mismatched data between tables</div>
                  <div className="text-xs text-gray-600">
                    Auth users and public users are out of sync
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* The Solution */}
        <Card>
          <CardHeader>
            <CardTitle>The Solution: One-Click Fresh Start</CardTitle>
            <CardDescription>
              Copy the SQL below and run it in Supabase SQL Editor. This will:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <Trash2 className="size-5 text-blue-600 mt-0.5" />
                <div>
                  <div className="text-sm text-gray-900">Delete all data</div>
                  <div className="text-xs text-gray-600">Clean slate for fresh start</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                <Database className="size-5 text-green-600 mt-0.5" />
                <div>
                  <div className="text-sm text-gray-900">Remove auth_id column</div>
                  <div className="text-xs text-gray-600">Fixes FK violations</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                <RefreshCw className="size-5 text-purple-600 mt-0.5" />
                <div>
                  <div className="text-sm text-gray-900">Reset all RLS policies</div>
                  <div className="text-xs text-gray-600">Proper security rules</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                <CheckCircle2 className="size-5 text-orange-600 mt-0.5" />
                <div>
                  <div className="text-sm text-gray-900">Configure triggers</div>
                  <div className="text-xs text-gray-600">Auto-create user records</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Confirmation */}
        <Card className="border-orange-200">
          <CardHeader>
            <CardTitle>⚠️ Confirm You Understand</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="confirm"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-1"
              />
              <label htmlFor="confirm" className="text-sm text-gray-700 cursor-pointer">
                I understand this will <strong>permanently delete all user accounts and data</strong> from my database. 
                I am using this in development or I have backed up my data.
              </label>
            </div>

            {confirmed && (
              <Alert>
                <CheckCircle2 className="size-4" />
                <AlertDescription>
                  Great! Now copy the SQL below and paste it into Supabase SQL Editor.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* SQL Code */}
        {confirmed && (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Copy This SQL</CardTitle>
              <CardDescription>
                This is a complete one-click solution. Copy the entire block below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs overflow-x-auto max-h-96 overflow-y-auto">
                  {oneClickSQL}
                </pre>
                <Button
                  onClick={copyToClipboard}
                  className="absolute top-2 right-2"
                  size="sm"
                  variant="secondary"
                >
                  {copied ? (
                    <>
                      <Check className="size-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="size-4 mr-2" />
                      Copy All
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        {confirmed && (
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-900">Step 2: Run in Supabase</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-xs mt-0.5">
                    1
                  </div>
                  <div>
                    <strong>Open Supabase Dashboard</strong>
                    <div className="text-xs text-gray-600">Go to app.supabase.com and open your project</div>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-xs mt-0.5">
                    2
                  </div>
                  <div>
                    <strong>Navigate to SQL Editor</strong>
                    <div className="text-xs text-gray-600">Click "SQL Editor" in the left sidebar</div>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-xs mt-0.5">
                    3
                  </div>
                  <div>
                    <strong>Paste the SQL</strong>
                    <div className="text-xs text-gray-600">Paste the entire copied SQL into the editor</div>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-xs mt-0.5">
                    4
                  </div>
                  <div>
                    <strong>Click "Run"</strong>
                    <div className="text-xs text-gray-600">Press the Run button or Cmd/Ctrl + Enter</div>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-xs mt-0.5">
                    5
                  </div>
                  <div>
                    <strong>Wait for completion</strong>
                    <div className="text-xs text-gray-600">Should take 5-10 seconds. You'll see "✅ Fresh start complete!"</div>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-6 h-6 bg-green-600 text-white rounded-full text-xs mt-0.5">
                    6
                  </div>
                  <div>
                    <strong>Try signing up!</strong>
                    <div className="text-xs text-gray-600">Any email should work now - no more "already taken" errors</div>
                  </div>
                </li>
              </ol>
            </CardContent>
          </Card>
        )}

        {/* Alternative Files */}
        <Card>
          <CardHeader>
            <CardTitle>Alternative: Manual Approach</CardTitle>
            <CardDescription>If you prefer to run SQL files separately</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <div className="text-sm text-gray-900">FRESH_START_CLEANUP.sql</div>
                <div className="text-xs text-gray-600">Delete all data (with safety checks)</div>
              </div>
              <code className="text-xs text-gray-600">/supabase/</code>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <div className="text-sm text-gray-900">COMPLETE_FRESH_SETUP.sql</div>
                <div className="text-xs text-gray-600">Set up policies and triggers</div>
              </div>
              <code className="text-xs text-gray-600">/supabase/</code>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <div className="text-sm text-gray-900">ONE_CLICK_FRESH_START.sql</div>
                <div className="text-xs text-gray-600">Everything in one file (same as above)</div>
              </div>
              <code className="text-xs text-gray-600">/supabase/</code>
            </div>
          </CardContent>
        </Card>

        {/* Back button */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => onPageChange('home')}
          >
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}