-- Planet Express Shipping Tracker — Database Init
-- Run this after setting up your Supabase project

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop tables if exist (for re-seed)
DROP TABLE IF EXISTS shipment_requests CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop existing types
DROP TYPE IF EXISTS userrole CASCADE;
DROP TYPE IF EXISTS packagetype CASCADE;
DROP TYPE IF EXISTS shipmentstatus CASCADE;

-- Enum types
CREATE TYPE userrole AS ENUM ('admin', 'agent', 'customer');
CREATE TYPE packagetype AS ENUM ('fragile', 'weapons', 'regular');
CREATE TYPE shipmentstatus AS ENUM ('pending', 'ready_for_transport', 'in_transit', 'delivered', 'cancelled');

-- Users table
CREATE TABLE users (
    id VARCHAR PRIMARY KEY,          -- Clerk user ID
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role userrole NOT NULL DEFAULT 'customer',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Shipment requests table
CREATE TABLE shipment_requests (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid()::text,
    customer_id VARCHAR NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    origin_galaxy VARCHAR(100) NOT NULL,
    origin_planet VARCHAR(100) NOT NULL,
    dest_galaxy VARCHAR(100) NOT NULL,
    dest_planet VARCHAR(100) NOT NULL,
    package_type packagetype NOT NULL,
    weight_kg NUMERIC(8,2) NOT NULL CHECK (weight_kg > 0),
    is_urgent BOOLEAN DEFAULT false,
    status shipmentstatus NOT NULL DEFAULT 'pending',
    assigned_route VARCHAR(150),
    shipping_price NUMERIC(10,2),
    agent_id VARCHAR REFERENCES users(id),
    cancel_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_shipment_requests_updated_at
    BEFORE UPDATE ON shipment_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- SEED DATA
-- NOTE: The IDs below are PLACEHOLDER Clerk user IDs.
-- After setting up Clerk, you MUST update these IDs to match
-- the actual Clerk user IDs from your Clerk dashboard.
-- These users must be created in Clerk first, then their
-- Clerk IDs inserted here.
-- ============================================================

-- Seed users (replace Clerk IDs with real ones from your Clerk dashboard)
INSERT INTO users (id, email, full_name, role) VALUES
    ('CLERK_ID_FARNSWORTH', 'farnsworth@planetexpress.com', 'Hubert J. Farnsworth', 'admin'),
    ('CLERK_ID_LEELA',      'leela@planetexpress.com',      'Turanga Leela',        'agent'),
    ('CLERK_ID_FRY',        'fry@customer.com',             'Philip J. Fry',        'customer'),
    ('CLERK_ID_AMY',        'amy@customer.com',             'Amy Wong',             'customer'),
    ('CLERK_ID_BENDER',     'bender@customer.com',          'Bender Bending Rodríguez', 'customer'),
    ('CLERK_ID_HERMES',     'hermes@planetexpress.com',     'Hermes Conrad',        'agent');

-- Seed shipment requests
INSERT INTO shipment_requests (
    id, customer_id, origin_galaxy, origin_planet, dest_galaxy, dest_planet,
    package_type, weight_kg, is_urgent, status, assigned_route, shipping_price, agent_id
) VALUES
    (
        gen_random_uuid()::text,
        'CLERK_ID_FRY',
        'Milky Way', 'Earth',
        'Omicron Persei', 'Omicron Persei 8',
        'regular', 12.50, false, 'delivered',
        'Corredor Omicron-7', 250.00, 'CLERK_ID_LEELA'
    ),
    (
        gen_random_uuid()::text,
        'CLERK_ID_FRY',
        'Milky Way', 'Earth',
        'Neutral Zone', 'Neutral Planet',
        'fragile', 2.30, true, 'in_transit',
        'Ruta Alfa-7', 180.00, 'CLERK_ID_LEELA'
    ),
    (
        gen_random_uuid()::text,
        'CLERK_ID_AMY',
        'Milky Way', 'Mars',
        'Milky Way', 'Decapod 10',
        'weapons', 45.00, false, 'pending',
        NULL, NULL, NULL
    ),
    (
        gen_random_uuid()::text,
        'CLERK_ID_AMY',
        'Andromeda', 'Canopus 4',
        'Milky Way', 'Earth',
        'regular', 8.75, true, 'ready_for_transport',
        'Nebulosa Express', 320.00, 'CLERK_ID_HERMES'
    ),
    (
        gen_random_uuid()::text,
        'CLERK_ID_BENDER',
        'Milky Way', 'Chapek 9',
        'Milky Way', 'Earth',
        'regular', 99.99, false, 'cancelled',
        NULL, NULL, NULL
    );
