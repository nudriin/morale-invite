# Supabase Storage Setup Guide

This document explains how to configure Supabase Storage buckets for the Digital Wedding Invitation SaaS application.

## Overview

The application uses four storage buckets to manage media files:

| Bucket | Purpose | Max File Size | Allowed Types |
|--------|---------|--------------|---------------|
| `couple-photos` | Couple profile photos | 2MB | JPEG, PNG, WebP |
| `gallery-photos` | Wedding gallery photos | 2MB | JPEG, PNG, WebP |
| `love-story-photos` | Love story timeline photos | 2MB | JPEG, PNG, WebP |
| `cover-images` | Invitation cover images | 2MB | JPEG, PNG, WebP |

All buckets are **public** — files can be read by anyone with the URL, but only authenticated users can upload, and users can only delete their own files.

## Migration File

The storage configuration is defined in: `supabase/migrations/003_storage_buckets.sql`

## How to Apply

### Option 1: Supabase SQL Editor (Recommended)

1. **Open Supabase Dashboard**
   - Visit: https://supabase.com/dashboard
   - Select your project

2. **Open SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run the Migration**
   - Copy the entire contents of `003_storage_buckets.sql`
   - Paste into the SQL Editor
   - Click "Run" (or press Ctrl+Enter / Cmd+Enter)

4. **Verify Buckets Were Created**
   - Click "Storage" in the left sidebar
   - You should see four buckets: `couple-photos`, `gallery-photos`, `love-story-photos`, `cover-images`
   - Each bucket should show a lock icon indicating it has policies configured

### Option 2: Supabase CLI

If you have the Supabase CLI installed and linked to your project:

```bash
supabase db push
```

Or run the migration directly:

```bash
supabase migration up
```

## Storage Policy Summary

Each bucket has four policies:

### Public Read Access
- **Who:** Anyone (anonymous and authenticated)
- **What:** Can view/download any file in the bucket
- **Why:** Invitation microsites are publicly accessible and need to display photos

### Authenticated Upload
- **Who:** Logged-in users only
- **What:** Can upload files to the bucket
- **Why:** Only registered users can create invitations and upload media

### Owner Update
- **Who:** The user whose `auth.uid()` matches the first folder segment in the file path
- **What:** Can replace/update their own files
- **Why:** Users should be able to update their own photos without affecting others

### Owner Delete
- **Who:** The user whose `auth.uid()` matches the first folder segment in the file path
- **What:** Can delete their own files
- **Why:** Users should be able to remove their own media

## File Path Convention

Files should be stored using the user's ID as the first path segment to enable ownership-based policies:

```
{bucket}/{user-id}/{invitation-id}/{filename}
```

**Examples:**
```
couple-photos/abc123/inv456/profile.jpg
gallery-photos/abc123/inv456/photo-001.webp
love-story-photos/abc123/inv456/story-001.png
cover-images/abc123/inv456/cover.jpg
```

This path structure ensures the delete/update policies work correctly — `(storage.foldername(name))[1]` extracts the first folder segment (the user ID) and compares it to `auth.uid()`.

## Requirements Satisfied

| Requirement | Description |
|-------------|-------------|
| 3.3 | Couple photo upload support |
| 3.4 | Reject uploads exceeding 2MB |
| 3.5 | Storage returns public URL after upload |
| 5.1 | Gallery photo upload to Storage |
| 5.2 | Gallery photos return public URLs |
| 8.2 | Love story photo upload support |
| 9.2 | Cover image upload to Storage |
| 9.3 | Reject cover images exceeding 2MB |
| 19.1 | Validate file type (JPEG, PNG, WebP only) |
| 19.2 | Validate file size (max 2MB) |
| 19.3 | Reject invalid file types with error message |
| 19.4 | Reject oversized files with error message |
| 19.5 | Sanitize file names before storing |
| 19.6 | Return public URL after successful upload |

> **Note:** Requirements 19.1–19.5 are enforced at both the bucket level (via `file_size_limit` and `allowed_mime_types`) and in the application's `StorageService` (Task 15). The bucket-level enforcement provides a second layer of defense.

## Verification

After applying the migration, run these queries in the SQL Editor to verify:

```sql
-- Verify all 4 buckets exist and are public
SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id IN ('couple-photos', 'gallery-photos', 'love-story-photos', 'cover-images');
```

Expected output: 4 rows, each with `public = true`, `file_size_limit = 2097152`, and `allowed_mime_types = {image/jpeg,image/png,image/webp}`.

```sql
-- Verify storage policies exist (should return 16 policies: 4 per bucket)
SELECT policyname, cmd
FROM pg_policies
WHERE tablename = 'objects' AND schemaname = 'storage'
ORDER BY policyname;
```

Expected output: 16 rows covering SELECT, INSERT, UPDATE, DELETE for each of the 4 buckets.

## Verification Checklist

After applying the migration, verify:

- [ ] `couple-photos` bucket exists and is public
- [ ] `gallery-photos` bucket exists and is public
- [ ] `love-story-photos` bucket exists and is public
- [ ] `cover-images` bucket exists and is public
- [ ] Each bucket has 4 policies (SELECT, INSERT, UPDATE, DELETE)
- [ ] File size limit is 2MB (2097152 bytes) on all buckets
- [ ] Allowed MIME types are `image/jpeg`, `image/png`, `image/webp` on all buckets

## CORS Configuration

Supabase Storage handles CORS automatically for public buckets. No additional CORS configuration is required for standard browser-based uploads from your Next.js application.

If you encounter CORS issues (e.g., when using a custom domain), configure CORS in the Supabase Dashboard:

1. Go to **Storage** → **Policies**
2. Click **Configuration** (top right)
3. Add your domain to the allowed origins list

## Common Issues and Solutions

### Issue: "new row violates row-level security policy" on upload

**Cause:** User is not authenticated when attempting to upload.

**Solution:** Ensure the user is logged in before calling the upload function. The `StorageService` should use the authenticated Supabase client.

### Issue: "Bucket not found" error

**Cause:** The migration hasn't been applied yet, or was applied to a different project.

**Solution:** Re-run `003_storage_buckets.sql` in the correct Supabase project's SQL Editor.

### Issue: File upload succeeds but public URL returns 403

**Cause:** The bucket's public read policy may not have been created correctly.

**Solution:** Verify the SELECT policy exists:
```sql
SELECT * FROM pg_policies
WHERE tablename = 'objects'
  AND schemaname = 'storage'
  AND cmd = 'SELECT';
```

### Issue: User can delete another user's files

**Cause:** Files were not uploaded using the `{user-id}/...` path convention.

**Solution:** Always prefix file paths with `auth.uid()` when uploading. See the [File Path Convention](#file-path-convention) section above.

## Next Steps

After storage is configured:
1. ✅ Task 4 is complete
2. Proceed to Task 5: Create project folder structure and Supabase client utilities
3. Implement `StorageService` in Task 15 to use these buckets

## References

- [Supabase Storage Documentation](https://supabase.com/docs/guides/storage)
- [Supabase Storage Access Control](https://supabase.com/docs/guides/storage/access-control)
- [Supabase Storage Policies](https://supabase.com/docs/guides/storage/security/access-control)
- Requirements: 3.3, 3.4, 3.5, 5.1, 5.2, 8.2, 9.2, 9.3, 19.1, 19.2, 19.3, 19.4, 19.5, 19.6
