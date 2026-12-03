CREATE TYPE lead_source AS ENUM ('web','agent','order','portfolio','referral');
CREATE TYPE order_status AS ENUM ('draft','review','accepted','in_progress','delivered','cancelled');
CREATE TYPE payment_status AS ENUM ('pending_advance','pending_verification','verified','failed','refunded');
CREATE TYPE milestone_status AS ENUM ('pending','in_progress','testing','approved','released','blocked');
CREATE TYPE project_status AS ENUM ('draft','approved','in_progress','testing','commissioning','delivered','maintenance','paused','cancelled');

CREATE TABLE leads (
  id serial PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  company text,
  locale text NOT NULL DEFAULT 'es',
  service text,
  message text,
  source lead_source NOT NULL DEFAULT 'web',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  id serial PRIMARY KEY,
  order_number text NOT NULL,
  lead_id integer REFERENCES leads(id),
  name text NOT NULL,
  email text NOT NULL,
  company text,
  locale text NOT NULL DEFAULT 'es',
  project_type text NOT NULL,
  service text NOT NULL,
  scope text NOT NULL,
  stack text,
  budget_model text NOT NULL DEFAULT 'unknown',
  budget text,
  timeline text,
  message text,
  status order_status NOT NULL DEFAULT 'draft',
  proprietary_terms text NOT NULL DEFAULT 'VERTEX proprietary terms; client terms not accepted.',
  accepted_terms boolean NOT NULL DEFAULT false,
  accepted_payment boolean NOT NULL DEFAULT false,
  accepted_commissioning boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX orders_order_number_idx ON orders(order_number);

CREATE TABLE payments (
  id serial PRIMARY KEY,
  order_id integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  provider text NOT NULL DEFAULT 'manual_verification',
  status payment_status NOT NULL DEFAULT 'pending_advance',
  amount text,
  currency text,
  external_id text,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE contract_acceptances (
  id serial PRIMARY KEY,
  order_id integer NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  accepted_terms boolean NOT NULL,
  accepted_payment boolean NOT NULL,
  accepted_commissioning boolean NOT NULL,
  terms_version text NOT NULL DEFAULT 'VERTEX-2026-01',
  ip_address text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE projects (
  id serial PRIMARY KEY,
  order_id integer REFERENCES orders(id),
  name text NOT NULL,
  status project_status NOT NULL DEFAULT 'draft',
  scope text NOT NULL,
  acceptance_criteria jsonb NOT NULL DEFAULT '[]'::jsonb,
  exclusions jsonb NOT NULL DEFAULT '[]'::jsonb,
  deadline timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE milestones (
  id serial PRIMARY KEY,
  project_id integer NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  status milestone_status NOT NULL DEFAULT 'pending',
  due_at timestamptz,
  payment_required boolean NOT NULL DEFAULT false,
  testing_required boolean NOT NULL DEFAULT true,
  evidence_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE modules (
  id serial PRIMARY KEY,
  project_id integer NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  requested_by text,
  status text NOT NULL DEFAULT 'requested',
  scope text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE feature_flags (
  id serial PRIMARY KEY,
  project_id integer NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  key text NOT NULL,
  module_id integer REFERENCES modules(id),
  enabled boolean NOT NULL DEFAULT false,
  requires_testing boolean NOT NULL DEFAULT true,
  testing_evidence_url text,
  approved_by text,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX feature_flags_project_key_idx ON feature_flags(project_id, key);

CREATE TABLE audit_logs (
  id serial PRIMARY KEY,
  actor_type text NOT NULL,
  actor_id text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  before jsonb,
  after jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
