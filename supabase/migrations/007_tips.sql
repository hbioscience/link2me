-- Tips / Donations table
CREATE TABLE IF NOT EXISTS tips (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount integer NOT NULL CHECK (amount >= 100 AND amount <= 50000),
  currency text NOT NULL DEFAULT 'usd',
  donor_name text,
  donor_message text,
  stripe_checkout_session_id text UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Index for profile owner lookups
CREATE INDEX idx_tips_profile_id ON tips(profile_id);
CREATE INDEX idx_tips_stripe_session ON tips(stripe_checkout_session_id);

-- Enable RLS
ALTER TABLE tips ENABLE ROW LEVEL SECURITY;

-- Profile owner can view their tips
CREATE POLICY "Profile owner can view tips"
  ON tips FOR SELECT
  USING (
    profile_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Anyone can insert a tip (public tipping)
CREATE POLICY "Anyone can insert tips"
  ON tips FOR INSERT
  WITH CHECK (true);

-- Service role can update tip status (for webhooks)
CREATE POLICY "Service role can update tips"
  ON tips FOR UPDATE
  USING (true)
  WITH CHECK (true);
