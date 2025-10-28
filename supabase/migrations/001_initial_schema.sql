/*
  # GIFTMAGIC Initial Schema Migration

  1. New Tables
    - `user_profiles` - Extends auth.users with plan tier
    - `receivers` - Gift recipients (friends, family, etc.)
    - `saved_items` - Wishlist items for each receiver
    - `events` - Birthdays, anniversaries, custom events with reminders
    - `affiliate_products` - Cached affiliate product catalog
    - `llm_cache` - Cache for LLM-generated recommendations (Pro tier)

  2. Security
    - Enable RLS on all tables
    - Policies restrict access to own data
    - Admin role for exports
    - Public read for affiliate products

  3. Functions & Triggers
    - Auto-create user_profile on signup
    - Auto-update updated_at timestamps
    - Cleanup expired LLM cache
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_tier TEXT DEFAULT 'free' CHECK (plan_tier IN ('free', 'pro', 'business')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Receivers
CREATE TABLE IF NOT EXISTS receivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  relationship TEXT,
  birthdate DATE,
  other_dates JSONB DEFAULT '[]'::jsonb,
  preferences JSONB DEFAULT '[]'::jsonb,
  budget_min INTEGER,
  budget_max INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_receivers_user_id ON receivers(user_id);
CREATE INDEX IF NOT EXISTS idx_receivers_birthdate ON receivers(birthdate) WHERE birthdate IS NOT NULL;

-- Saved Items / Wishlist
CREATE TABLE IF NOT EXISTS saved_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receiver_id UUID NOT NULL REFERENCES receivers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  affiliate_link TEXT,
  price_estimated NUMERIC(10,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_saved_items_receiver ON saved_items(receiver_id);
CREATE INDEX IF NOT EXISTS idx_saved_items_user ON saved_items(user_id);

-- Events / Reminders
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receiver_id UUID NOT NULL REFERENCES receivers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('birthday', 'anniversary', 'custom')),
  event_date DATE NOT NULL,
  reminder_offset_days INTEGER DEFAULT 7,
  channel TEXT DEFAULT 'email' CHECK (channel IN ('email', 'sms')),
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_user ON events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_pending ON events(event_date, sent_at) WHERE sent_at IS NULL;

-- Affiliate Products Cache
CREATE TABLE IF NOT EXISTS affiliate_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  product_id TEXT,
  title TEXT NOT NULL,
  thumbnail TEXT,
  price NUMERIC(10,2),
  affiliate_url TEXT,
  tags JSONB DEFAULT '[]'::jsonb,
  stored_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_affiliate_products_source ON affiliate_products(source);
CREATE INDEX IF NOT EXISTS idx_affiliate_products_tags ON affiliate_products USING gin(tags);

-- LLM Cache (for Pro tier recommendations)
CREATE TABLE IF NOT EXISTS llm_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receiver_id UUID NOT NULL REFERENCES receivers(id) ON DELETE CASCADE,
  prompt_hash TEXT NOT NULL,
  response JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days')
);

CREATE INDEX IF NOT EXISTS idx_llm_cache_receiver ON llm_cache(receiver_id);
CREATE INDEX IF NOT EXISTS idx_llm_cache_hash ON llm_cache(prompt_hash);
CREATE INDEX IF NOT EXISTS idx_llm_cache_expires ON llm_cache(expires_at);

-- Row Level Security Policies

-- user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

-- receivers
ALTER TABLE receivers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can CRUD own receivers" ON receivers;
CREATE POLICY "Users can CRUD own receivers" ON receivers
  FOR ALL USING (auth.uid() = user_id);

-- saved_items
ALTER TABLE saved_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can CRUD own saved items" ON saved_items;
CREATE POLICY "Users can CRUD own saved items" ON saved_items
  FOR ALL USING (auth.uid() = user_id);

-- events
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can CRUD own events" ON events;
CREATE POLICY "Users can CRUD own events" ON events
  FOR ALL USING (auth.uid() = user_id);

-- affiliate_products (public read)
ALTER TABLE affiliate_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view affiliate products" ON affiliate_products;
CREATE POLICY "Anyone can view affiliate products" ON affiliate_products
  FOR SELECT USING (true);

-- llm_cache
ALTER TABLE llm_cache ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view cache for own receivers" ON llm_cache;
CREATE POLICY "Users can view cache for own receivers" ON llm_cache
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM receivers
      WHERE receivers.id = llm_cache.receiver_id
      AND receivers.user_id = auth.uid()
    )
  );

-- Functions

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_receivers_updated_at ON receivers;
CREATE TRIGGER update_receivers_updated_at
  BEFORE UPDATE ON receivers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create user_profile on signup
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, plan_tier)
  VALUES (NEW.id, 'free')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_user_profile();

-- Cleanup expired LLM cache (run via cron)
CREATE OR REPLACE FUNCTION cleanup_expired_llm_cache()
RETURNS void AS $$
BEGIN
  DELETE FROM llm_cache WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;
