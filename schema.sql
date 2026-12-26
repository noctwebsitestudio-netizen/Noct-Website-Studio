-- ============================================================================
-- NOCT WEBSITES - Supabase Database Schema Migration
-- Table: project_requests
-- 
-- Instructions:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard
-- 2. Select your project and navigate to the "SQL Editor" in the left sidebar.
-- 3. Click "New query", paste the contents of this file, and click "Run".
-- ============================================================================

-- Enable pgcrypto extension if not already enabled (for UUIDs if needed)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Create project_requests table
CREATE TABLE IF NOT EXISTS public.project_requests (
  -- System & Metadata
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'In Review', 'Contacted', 'Quoted', 'Won', 'Closed')),

  -- Section A — Business Information
  business_name TEXT NOT NULL CHECK (char_length(trim(business_name)) > 0),
  business_type TEXT NOT NULL,
  business_type_other TEXT DEFAULT '',
  services_or_products TEXT DEFAULT '',
  number_of_pages TEXT NOT NULL DEFAULT 'You decide',

  -- Section B — Branding
  has_logo TEXT NOT NULL DEFAULT 'Need Help',
  logo_file_name TEXT DEFAULT '',
  logo_preview_url TEXT DEFAULT '',
  brand_colors TEXT DEFAULT '',
  main_colors TEXT DEFAULT '',

  -- Section C — Contact & Online Presence
  contact_number TEXT DEFAULT '',
  whatsapp_number TEXT DEFAULT '',
  address TEXT DEFAULT '',
  google_maps_location TEXT DEFAULT '',
  social_media_links JSONB DEFAULT '[]'::jsonb,

  -- Section D — Website Features
  need_online_booking TEXT NOT NULL DEFAULT 'No',
  want_animations TEXT NOT NULL DEFAULT 'Yes',
  want_moving_background TEXT NOT NULL DEFAULT 'No',
  want_mouse_effects TEXT NOT NULL DEFAULT 'You decide',

  -- Section E — Legal Compliance
  terms_accepted BOOLEAN NOT NULL DEFAULT false CHECK (terms_accepted = true)
);

-- 2. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_project_requests_created_at ON public.project_requests (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_requests_status ON public.project_requests (status);
CREATE INDEX IF NOT EXISTS idx_project_requests_business_name ON public.project_requests (business_name);

-- 3. Automatic Updated-At Trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_project_requests_updated_at ON public.project_requests;
CREATE TRIGGER set_project_requests_updated_at
BEFORE UPDATE ON public.project_requests
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- Strict Security: Customer submissions are NEVER publicly readable.
-- Public anon visitors can ONLY insert valid requests.
-- Only authenticated users (agency admins) can view, update, or delete.
-- ============================================================================

-- Enable RLS
ALTER TABLE public.project_requests ENABLE ROW LEVEL SECURITY;

-- Drop any existing conflicting policies to allow clean re-runs
DROP POLICY IF EXISTS "Public can insert project requests" ON public.project_requests;
DROP POLICY IF EXISTS "Authenticated users can read project requests" ON public.project_requests;
DROP POLICY IF EXISTS "Authenticated users can update project requests" ON public.project_requests;
DROP POLICY IF EXISTS "Authenticated users can delete project requests" ON public.project_requests;

-- Policy 1: Public INSERT Policy
-- Anonymous customers can submit inquiries as long as terms are accepted and business name is provided
CREATE POLICY "Public can insert project requests"
ON public.project_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (
  terms_accepted = true 
  AND char_length(trim(business_name)) > 0
);

-- Policy 2: Authenticated SELECT Policy
-- Only signed-in administrators can view customer submissions
CREATE POLICY "Authenticated users can read project requests"
ON public.project_requests
FOR SELECT
TO authenticated
USING (true);

-- Policy 3: Authenticated UPDATE Policy
-- Only signed-in administrators can update statuses and project details
CREATE POLICY "Authenticated users can update project requests"
ON public.project_requests
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Policy 4: Authenticated DELETE Policy
-- Only signed-in administrators can delete inquiries
CREATE POLICY "Authenticated users can delete project requests"
ON public.project_requests
FOR DELETE
TO authenticated
USING (true);
