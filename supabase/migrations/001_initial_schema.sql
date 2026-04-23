-- ============================================================
-- DMP Inventory 2026 — Initial Schema
-- Run this in the Supabase SQL editor
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================
-- Table: roller_configs
-- Physical spool/roller types and their weights
-- ============================================================
create table if not exists roller_configs (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  weight_grams decimal(8,2) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Seed roller configs
insert into roller_configs (name, weight_grams, notes) values
  ('Bambu White',   212, 'Standard Bambu white cardboard spool'),
  ('Bambu Gray',    223, 'Bambu gray heavier spool'),
  ('Jayo',          130, 'Jayo standard spool'),
  ('3D Printed',    128, 'Custom printed spool'),
  ('Refill / None',   0, 'Refill filament with no spool, or cardboard removed')
on conflict (name) do nothing;

-- ============================================================
-- Table: roll_number_sequences
-- Tracks last used sequence number per filament type
-- ============================================================
create table if not exists roll_number_sequences (
  type text primary key,
  last_sequence integer not null default 0
);

-- ============================================================
-- Table: filaments
-- Main filament inventory
-- ============================================================
create table if not exists filaments (
  id uuid primary key default gen_random_uuid(),
  roll_number text not null unique,
  brand text not null default 'Generic',
  type text not null,
  color text not null,
  color_hex text,
  batch_code text,
  gross_weight_grams decimal(8,2) not null,
  roller_config_id uuid references roller_configs(id) on delete set null,
  roller_weight_grams decimal(8,2) not null default 0,
  actual_filament_weight_grams decimal(8,2) generated always as (gross_weight_grams - roller_weight_grams) stored,
  status text not null default 'partial' check (status in ('sealed','partial','low','empty')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists filaments_type_color_idx on filaments(type, color);
create index if not exists filaments_status_idx on filaments(status);

-- ============================================================
-- Table: stock_thresholds
-- Low-stock alert thresholds per type+color combination
-- combined actual weight across all spools vs min_grams
-- ============================================================
create table if not exists stock_thresholds (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  color text not null,
  min_grams decimal(8,2) not null default 500,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(type, color)
);

-- ============================================================
-- updated_at trigger function
-- ============================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger roller_configs_updated_at
  before update on roller_configs
  for each row execute procedure set_updated_at();

create trigger filaments_updated_at
  before update on filaments
  for each row execute procedure set_updated_at();

create trigger stock_thresholds_updated_at
  before update on stock_thresholds
  for each row execute procedure set_updated_at();
