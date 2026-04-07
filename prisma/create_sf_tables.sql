-- Ascend Marketing AS CRM tables (prefix: as_)
-- Run in Supabase SQL editor: https://supabase.com/dashboard/project/kvxkuxhikojdjnvgdhnu/sql

CREATE TABLE IF NOT EXISTS as_clients (
  id              text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "companyName"   text NOT NULL,
  "contactName"   text NOT NULL,
  email           text NOT NULL,
  phone           text,
  platform        text NOT NULL DEFAULT 'Shopify',
  "monthlyRetainer" int,
  "setupFee"      int,
  status          text NOT NULL DEFAULT 'ACTIVE',
  "listSize"      int,
  "revenueTarget" int,
  "startDate"     timestamptz NOT NULL DEFAULT now(),
  website         text,
  notes           text,
  "createdAt"     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS as_campaigns (
  id          text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name        text NOT NULL,
  "clientId"  text NOT NULL REFERENCES as_clients(id) ON DELETE CASCADE,
  type        text NOT NULL DEFAULT 'PROMO',
  status      text NOT NULL DEFAULT 'DRAFT',
  subject     text,
  "sendDate"  timestamptz,
  "openRate"  float,
  "clickRate" float,
  revenue     int,
  notes       text,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS as_flows (
  id                 text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name               text NOT NULL,
  "clientId"         text NOT NULL REFERENCES as_clients(id) ON DELETE CASCADE,
  type               text NOT NULL DEFAULT 'WELCOME',
  status             text NOT NULL DEFAULT 'DRAFT',
  "revenueGenerated" int,
  "emailCount"       int,
  notes              text,
  "createdAt"        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS as_leads (
  id               text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name             text NOT NULL,
  email            text,
  phone            text,
  company          text,
  platform         text,
  "monthlyRevenue" int,
  source           text,
  stage            text NOT NULL DEFAULT 'NEW',
  notes            text,
  "createdAt"      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS as_expenses (
  id          text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title       text NOT NULL,
  amount      int NOT NULL,
  purpose     text,
  month       text NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS as_agent_conversations (
  id          text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "sessionId" text NOT NULL,
  role        text NOT NULL,
  content     text NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS as_agent_conv_idx ON as_agent_conversations ("sessionId", "createdAt");

CREATE TABLE IF NOT EXISTS as_agent_memory (
  id          text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  key         text NOT NULL UNIQUE,
  value       text NOT NULL,
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS as_settings (
  id          text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  key         text NOT NULL UNIQUE,
  value       text NOT NULL,
  "updatedAt" timestamptz NOT NULL DEFAULT now()
);
