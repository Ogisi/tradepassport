-- ============================================
-- SELLER BANK ACCOUNTS SETUP
-- ============================================
-- This migration creates the seller_bank_accounts table
-- and sets up proper RLS policies for sellers to manage
-- their bank account details for receiving payouts
-- ============================================

-- Create seller_bank_accounts table if it doesn't exist
CREATE TABLE IF NOT EXISTS seller_bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_holder_name TEXT NOT NULL,
  country TEXT NOT NULL,
  currency TEXT NOT NULL,
  swift_code TEXT,
  sort_code TEXT,
  routing_number TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'failed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(seller_id) -- Each seller can only have one bank account
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_seller_bank_accounts_seller_id ON seller_bank_accounts(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_bank_accounts_verification_status ON seller_bank_accounts(verification_status);

-- Enable Row Level Security
ALTER TABLE seller_bank_accounts ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Sellers can view their own bank account" ON seller_bank_accounts;
DROP POLICY IF EXISTS "Sellers can insert their own bank account" ON seller_bank_accounts;
DROP POLICY IF EXISTS "Sellers can update their own bank account" ON seller_bank_accounts;
DROP POLICY IF EXISTS "Admins can view all bank accounts" ON seller_bank_accounts;
DROP POLICY IF EXISTS "Admins can update bank account verification" ON seller_bank_accounts;

-- RLS Policies for sellers
CREATE POLICY "Sellers can view their own bank account"
  ON seller_bank_accounts
  FOR SELECT
  USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can insert their own bank account"
  ON seller_bank_accounts
  FOR INSERT
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their own bank account"
  ON seller_bank_accounts
  FOR UPDATE
  USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

-- RLS Policies for admins
CREATE POLICY "Admins can view all bank accounts"
  ON seller_bank_accounts
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Admins can update bank account verification"
  ON seller_bank_accounts
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON seller_bank_accounts TO authenticated;
GRANT ALL ON seller_bank_accounts TO service_role;

-- ============================================
-- VERIFICATION
-- ============================================
-- Run this to verify the table was created successfully:
-- SELECT * FROM seller_bank_accounts LIMIT 1;

-- Test inserting a bank account (replace with your user ID):
-- INSERT INTO seller_bank_accounts (
--   seller_id, 
--   bank_name, 
--   account_number, 
--   account_holder_name, 
--   country, 
--   currency
-- ) VALUES (
--   auth.uid(),
--   'Test Bank',
--   '1234567890',
--   'Test Seller',
--   'NG',
--   'NGN'
-- );

COMMIT;
