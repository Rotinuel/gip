-- ============================================
-- Forex Signal Platform — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================

create extension if not exists "uuid-ossp";

-- USERS (app-level profile; auth itself can stay on Supabase Auth
-- or your own bcrypt+JWT flow — schema below supports the custom JWT path)
create table users (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  password_hash text not null,
  phone text, -- for WhatsApp alerts, E.164 format e.g. +2348012345678
  full_name text,
  trial_ends_at timestamptz not null default (now() + interval '3 days'),
  created_at timestamptz not null default now()
);

-- SUBSCRIPTIONS
create table subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  plan text not null check (plan in ('basic','pro','premium')),
  paystack_subscription_code text,
  paystack_customer_code text,
  status text not null default 'inactive' check (status in ('active','cancelled','expired','inactive')),
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

-- CANDLES (OHLC market data)
create table candles (
  id bigserial primary key,
  pair text not null,            -- e.g. 'EURUSD'
  timeframe text not null,       -- e.g. '5m', '1h'
  open numeric not null,
  high numeric not null,
  low numeric not null,
  close numeric not null,
  volume numeric default 0,
  ts timestamptz not null,       -- candle open time
  created_at timestamptz not null default now(),
  unique (pair, timeframe, ts)
);
create index idx_candles_pair_tf_ts on candles (pair, timeframe, ts desc);

-- SIGNALS
create table signals (
  id uuid primary key default uuid_generate_v4(),
  pair text not null,
  timeframe text not null,
  direction text not null check (direction in ('BUY','SELL','HOLD')),
  entry numeric,
  take_profit numeric,
  stop_loss numeric,
  confidence int check (confidence between 0 and 100),
  rationale text,
  indicators jsonb, -- raw RSI/MACD/SMA snapshot used to generate this signal
  created_at timestamptz not null default now()
);
create index idx_signals_created_at on signals (created_at desc);

-- NOTIFICATIONS LOG (so we don't double-send WhatsApp alerts)
create table notification_log (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  signal_id uuid references signals(id) on delete cascade,
  channel text default 'whatsapp',
  status text default 'sent',
  sent_at timestamptz not null default now()
);

-- ============================================
-- Row Level Security
-- ============================================
alter table users enable row level security;
alter table subscriptions enable row level security;
alter table notification_log enable row level security;
-- candles and signals are public read (market data isn't user-specific)
alter table candles enable row level security;
alter table signals enable row level security;

-- Service role (used by your API routes with the service key) bypasses RLS by default.
-- These policies cover any direct client-side Supabase access if you add it later.

create policy "Users can view own profile" on users
  for select using (auth.uid()::text = id::text);

create policy "Users can view own subscription" on subscriptions
  for select using (auth.uid()::text = user_id::text);

create policy "Anyone can read candles" on candles
  for select using (true);

create policy "Anyone can read signals" on signals
  for select using (true);

create policy "Users can view own notification log" on notification_log
  for select using (auth.uid()::text = user_id::text);
