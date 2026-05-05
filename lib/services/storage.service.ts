import { createClient } from '@/lib/supabase/client'
import type { ServiceResult } from '@/lib/services/auth.service'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Accepted MIME types for image uploads. Requirement 19.1 */
export const VALID_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

/** Maximum allowed file size in bytes (2 MB). Requirements 3.4, 9.3, 19.2 */
export const MAX_SIZE = 2 * 1024 * 1024

/** Storage bucket identifiers. */
export const BUCKETS = {
  COUPLE_PHOTOS: 'couple-photos',
  GALLERY_PHOTOS: 'gallery-photos',
  LOVE_STORY_PHOTOS: 'love-story-photos',
  COVER_IMAGES: 'cover-images',
  MEMPELAI_PHOTOS: 'mempelai-photos',
} as const

export type StorageBucket = (typeof BUCKETS)[keyof typeof BUCKETS]

// ---------------------------------------------------------------------------
// Retry helpers
// ---------------------------------------------------------------------------

/** Maximum number of upload attempts (initial + 2 retries). */
const MAX_ATTEMPTS = 3

/**
 * Wait for `ms` milliseconds.
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Exponential backoff delay for attempt index (0-based).
 * Attempt 0 → 1 s, attempt 1 → 2 s, attempt 2 → 4 s.
 */
function backoffMs(attempt: number): number {
  return 1000 * Math.pow(2, attempt)
}

// ---------------------------------------------------------------------------
// Validation result type
// ---------------------------------------------------------------------------

export interface ValidationResult {
  valid: boolean
  error?: string
}

// ---------------------------------------------------------------------------
// StorageService
// ---------------------------------------------------------------------------

/**
 * StorageService handles all Supabase Storage operations for media uploads.
 *
 * Responsibilities:
 *  - Validate file type and size before uploading (Requirements 19.1–19.4)
 *  - Sanitize file names before storing (Requirement 19.5)
 *  - Upload files to the correct bucket using the path convention
 *    `{userId}/{invitationId}/{sanitizedFileName}` (Requirements 3.3, 5.1, 8.2, 9.2)
 *  - Return a public URL after a successful upload (Requirements 3.5, 5.2, 19.6)
 *  - Retry failed uploads with exponential backoff (up to 3 attempts)
 *  - Delete files from storage when no longer needed
 */
export class StorageService {
  private supabase = createClient()

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  /**
   * Validate a file before uploading.
   * Checks MIME type and file size.
   *
   * Requirements 19.1, 19.2, 19.3, 19.4
   */
  validateImage(file: File): ValidationResult {
    // Requirement 19.1 / 19.3 — reject invalid file types
    if (!(VALID_TYPES as readonly string[]).includes(file.type)) {
      return {
        valid: false,
        error: `Invalid file type "${file.type}". Only JPEG, PNG, and WebP images are accepted.`,
      }
    }

    // Requirement 19.2 / 19.4 — reject files exceeding 2 MB
    if (file.size > MAX_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2)
      return {
        valid: false,
        error: `File size ${sizeMB} MB exceeds the 2 MB limit.`,
      }
    }

    return { valid: true }
  }

  /**
   * Sanitize a file name so it is safe to store in Supabase Storage.
   *
   * Steps:
   *  1. Preserve the original extension.
   *  2. Convert the base name to lowercase.
   *  3. Replace any character that is not alphanumeric, a hyphen, or an
   *     underscore with a hyphen.
   *  4. Collapse consecutive hyphens into one.
   *  5. Strip leading/trailing hyphens.
   *  6. Prepend a timestamp to guarantee uniqueness.
   *
   * Requirement 19.5
   */
  sanitizeFileName(fileName: string): string {
    const lastDot = fileName.lastIndexOf('.')
    const hasExtension = lastDot > 0 && lastDot < fileName.length - 1

    const rawBase = hasExtension ? fileName.slice(0, lastDot) : fileName
    const ext = hasExtension ? fileName.slice(lastDot).toLowerCase() : ''

    const sanitizedBase = rawBase
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
      || 'file'

    const timestamp = Date.now()
    return `${timestamp}-${sanitizedBase}${ext}`
  }

  /**
   * Build the public URL for a stored object.
   *
   * Requirements 3.5, 5.2, 19.6
   */
  getPublicUrl(bucket: string, path: string): string {
    const { data } = this.supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
  }

  /**
   * Upload an image file to the specified bucket.
   *
   * The file is stored at `{userId}/{invitationId}/{sanitizedFileName}`.
   * Validation is performed before the upload attempt.
   * Failed uploads are retried up to 3 times with exponential backoff
   * (delays: 1 s, 2 s, 4 s).
   *
   * Returns the public URL of the uploaded file on success.
   *
   * Requirements 3.3, 3.4, 3.5, 5.1, 5.2, 8.2, 9.2, 9.3, 19.1–19.6
   */
  async uploadImage(
    file: File,
    bucket: string,
    userId: string,
    invitationId: string,
  ): Promise<ServiceResult<string>> {
    // Validate before attempting any network call
    const validation = this.validateImage(file)
    if (!validation.valid) {
      return { data: null, error: validation.error ?? 'Invalid file.' }
    }

    const sanitizedName = this.sanitizeFileName(file.name)
    const storagePath = `${userId}/${invitationId}/${sanitizedName}`

    let lastError: string | null = null

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      // Wait before retrying (skip delay on the first attempt)
      if (attempt > 0) {
        await sleep(backoffMs(attempt - 1))
      }

      const { error } = await this.supabase.storage
        .from(bucket)
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type,
        })

      if (!error) {
        // Upload succeeded — return the public URL
        const publicUrl = this.getPublicUrl(bucket, storagePath)
        return { data: publicUrl, error: null }
      }

      lastError = error.message
    }

    return {
      data: null,
      error: `Upload failed after ${MAX_ATTEMPTS} attempts: ${lastError}`,
    }
  }

  /**
   * Delete a file from the specified bucket.
   *
   * `path` should be the full storage path (e.g. `userId/invitationId/file.jpg`),
   * NOT the full public URL.
   */
  async deleteImage(bucket: string, path: string): Promise<ServiceResult<void>> {
    const { error } = await this.supabase.storage.from(bucket).remove([path])

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: null, error: null }
  }
}

// ---------------------------------------------------------------------------
// Singleton export
// ---------------------------------------------------------------------------

/**
 * Singleton instance for use throughout the application.
 * Import this instead of instantiating StorageService directly.
 */
export const storageService = new StorageService()
