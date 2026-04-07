CREATE TABLE IF NOT EXISTS as_clients (
  id TEXT PRIMARY KEY,
  "companyName" TEXT NOT NULL,
  "contactName" TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  platform TEXT NOT NULL DEFAULT 'Shopify',
  "monthlyRetainer" INTEGER,
  "setupFee" INTEGER,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  "listSize" INTEGER,
  "revenueTarget" INTEGER,
  "startDate" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  website TEXT,
  notes TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS as_campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "clientId" TEXT NOT NULL REFERENCES as_clients(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'PROMO',
  status TEXT NOT NULL DEFAULT 'DRAFT',
  subject TEXT,
  "sendDate" TIMESTAMPTZ,
  "openRate" DOUBLE PRECISION,
  "clickRate" DOUBLE PRECISION,
  revenue INTEGER,
  notes TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS as_flows (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "clientId" TEXT NOT NULL REFERENCES as_clients(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'WELCOME',
  status TEXT NOT NULL DEFAULT 'DRAFT',
  "revenueGenerated" INTEGER,
  "emailCount" INTEGER,
  notes TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS as_leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  platform TEXT,
  "monthlyRevenue" INTEGER,
  source TEXT,
  stage TEXT NOT NULL DEFAULT 'NEW',
  notes TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS as_expenses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  amount INTEGER NOT NULL,
  purpose TEXT,
  month TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS as_agent_conversations (
  id TEXT PRIMARY KEY,
  "sessionId" TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS as_agent_conv_idx ON as_agent_conversations("sessionId", "createdAt");

CREATE TABLE IF NOT EXISTS as_agent_memory (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS as_settings (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
