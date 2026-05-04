-- Migration: Configure Supabase Storage Buckets
-- Task 4: Configure Supabase Storage buckets
-- Requirements: 3.3, 3.4, 3.5, 5.1, 5.2, 8.2, 9.2, 9.3, 19.1, 19.2, 19.3, 19.4, 19.5, 19.6
-- Description: Creates storage buckets for couple photos, gallery photos, love story photos, and cover images
--              with public read access policies

-- ============================================================================
-- STORAGE BUCKETS CREATION
-- ============================================================================

-- 1. Create bucket for couple photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'couple-photos',
  'couple-photos',
  true,
  2097152, -- 2MB in bytes
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 2. Create bucket for gallery photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'gallery-photos',
  'gallery-photos',
  true,
  2097152, -- 2MB in bytes
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 3. Create bucket for love story photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'love-story-photos',
  'love-story-photos',
  true,
  2097152, -- 2MB in bytes
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 4. Create bucket for cover images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'cover-images',
  'cover-images',
  true,
  2097152, -- 2MB in bytes
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- STORAGE POLICIES
-- ============================================================================

-- Enable RLS on storage.objects table (if not already enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- COUPLE-PHOTOS BUCKET POLICIES
-- ============================================================================

-- Policy: Public can view couple photos
CREATE POLICY "Public can view couple photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'couple-photos');

-- Policy: Authenticated users can upload couple photos
CREATE POLICY "Authenticated users can upload couple photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'couple-photos' AND
  auth.role() = 'authenticated'
);

-- Policy: Users can update their own couple photos
CREATE POLICY "Users can update own couple photos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'couple-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'couple-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Users can delete their own couple photos
CREATE POLICY "Users can delete own couple photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'couple-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- ============================================================================
-- GALLERY-PHOTOS BUCKET POLICIES
-- ============================================================================

-- Policy: Public can view gallery photos
CREATE POLICY "Public can view gallery photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'gallery-photos');

-- Policy: Authenticated users can upload gallery photos
CREATE POLICY "Authenticated users can upload gallery photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'gallery-photos' AND
  auth.role() = 'authenticated'
);

-- Policy: Users can update their own gallery photos
CREATE POLICY "Users can update own gallery photos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'gallery-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'gallery-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Users can delete their own gallery photos
CREATE POLICY "Users can delete own gallery photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'gallery-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- ============================================================================
-- LOVE-STORY-PHOTOS BUCKET POLICIES
-- ============================================================================

-- Policy: Public can view love story photos
CREATE POLICY "Public can view love story photos"
ON storage.objects FOR SELECT
USING (bucket_id = 'love-story-photos');

-- Policy: Authenticated users can upload love story photos
CREATE POLICY "Authenticated users can upload love story photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'love-story-photos' AND
  auth.role() = 'authenticated'
);

-- Policy: Users can update their own love story photos
CREATE POLICY "Users can update own love story photos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'love-story-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'love-story-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Users can delete their own love story photos
CREATE POLICY "Users can delete own love story photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'love-story-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- ============================================================================
-- COVER-IMAGES BUCKET POLICIES
-- ============================================================================

-- Policy: Public can view cover images
CREATE POLICY "Public can view cover images"
ON storage.objects FOR SELECT
USING (bucket_id = 'cover-images');

-- Policy: Authenticated users can upload cover images
CREATE POLICY "Authenticated users can upload cover images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'cover-images' AND
  auth.role() = 'authenticated'
);

-- Policy: Users can update their own cover images
CREATE POLICY "Users can update own cover images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'cover-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'cover-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Users can delete their own cover images
CREATE POLICY "Users can delete own cover images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'cover-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Verify buckets were created
-- SELECT * FROM storage.buckets WHERE id IN ('couple-photos', 'gallery-photos', 'love-story-photos', 'cover-images');

-- Verify policies were created
-- SELECT * FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';
