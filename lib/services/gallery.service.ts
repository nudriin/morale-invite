import { createClient } from '@/lib/supabase/client'
import type { Gallery } from '@/lib/types'
import type { ServiceResult } from '@/lib/services/auth.service'
import { storageService, BUCKETS } from '@/lib/services/storage.service'

// ---------------------------------------------------------------------------
// Raw DB row type (snake_case columns from Supabase)
// ---------------------------------------------------------------------------

interface GalleryRow {
  id: string
  invitation_id: string
  media_type: 'photo' | 'video'
  media_url: string | null
  youtube_video_id: string | null
  display_order: number
  created_at: string
}

// ---------------------------------------------------------------------------
// YouTube validation
// ---------------------------------------------------------------------------

/**
 * Validate a YouTube video ID.
 * YouTube video IDs are 11 characters long and contain alphanumeric chars,
 * hyphens, and underscores.
 *
 * Requirement 5.4
 */
export function validateYouTubeVideoId(videoId: string): boolean {
  if (!videoId || videoId.trim().length === 0) return false
  return /^[a-zA-Z0-9_-]{11}$/.test(videoId.trim())
}

/**
 * Extract a YouTube video ID from a full YouTube URL or return the raw ID.
 * Supports formats:
 *  - https://www.youtube.com/watch?v=VIDEO_ID
 *  - https://youtu.be/VIDEO_ID
 *  - https://www.youtube.com/embed/VIDEO_ID
 *  - Raw 11-char video ID
 *
 * Returns null if the input cannot be parsed.
 *
 * Requirement 5.4
 */
export function extractYouTubeVideoId(input: string): string | null {
  if (!input) return null

  const trimmed = input.trim()

  // Already a raw video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed

  try {
    const url = new URL(trimmed)

    // https://www.youtube.com/watch?v=VIDEO_ID
    if (url.hostname.includes('youtube.com') && url.searchParams.has('v')) {
      const id = url.searchParams.get('v')
      if (id && validateYouTubeVideoId(id)) return id
    }

    // https://youtu.be/VIDEO_ID
    if (url.hostname === 'youtu.be') {
      const id = url.pathname.slice(1)
      if (id && validateYouTubeVideoId(id)) return id
    }

    // https://www.youtube.com/embed/VIDEO_ID
    if (url.hostname.includes('youtube.com') && url.pathname.startsWith('/embed/')) {
      const id = url.pathname.split('/embed/')[1]?.split('/')[0]
      if (id && validateYouTubeVideoId(id)) return id
    }
  } catch {
    // Not a valid URL — fall through
  }

  return null
}

// ---------------------------------------------------------------------------
// GalleryService
// ---------------------------------------------------------------------------

/**
 * GalleryService handles all gallery operations for wedding invitations.
 *
 * Responsibilities:
 *  - Upload photos to Supabase Storage and create gallery records (Req 5.1, 5.2)
 *  - Add YouTube video embeds with ID validation (Req 5.3, 5.4)
 *  - Delete gallery items (records + storage files for photos) (Req 5.5)
 *  - Retrieve gallery items ordered by display_order (Req 5.6)
 */
export class GalleryService {
  private supabase = createClient()

  // -------------------------------------------------------------------------
  // Photo upload
  // -------------------------------------------------------------------------

  /**
   * Upload a photo to Supabase Storage and create a gallery record.
   *
   * Requirements: 5.1, 5.2
   */
  async uploadPhoto(
    invitationId: string,
    userId: string,
    file: File,
    displayOrder?: number,
  ): Promise<ServiceResult<Gallery>> {
    // Upload to storage
    const uploadResult = await storageService.uploadImage(
      file,
      BUCKETS.GALLERY_PHOTOS,
      userId,
      invitationId,
    )

    if (uploadResult.error || !uploadResult.data) {
      return { data: null, error: uploadResult.error ?? 'Upload failed.' }
    }

    const mediaUrl = uploadResult.data

    // Create gallery record
    const { data: row, error } = await this.supabase
      .from('galleries')
      .insert({
        invitation_id: invitationId,
        media_type: 'photo',
        media_url: mediaUrl,
        youtube_video_id: null,
        display_order: displayOrder ?? 0,
      })
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: this.mapRow(row as GalleryRow), error: null }
  }

  // -------------------------------------------------------------------------
  // YouTube video
  // -------------------------------------------------------------------------

  /**
   * Add a YouTube video embed to the gallery.
   * Accepts a full YouTube URL or a raw video ID.
   *
   * Requirements: 5.3, 5.4
   */
  async addYouTubeVideo(
    invitationId: string,
    videoInput: string,
    displayOrder?: number,
  ): Promise<ServiceResult<Gallery>> {
    // Extract and validate video ID
    const videoId = extractYouTubeVideoId(videoInput)

    if (!videoId) {
      return {
        data: null,
        error: 'Invalid YouTube URL or video ID. Please provide a valid YouTube link.',
      }
    }

    // Create gallery record
    const { data: row, error } = await this.supabase
      .from('galleries')
      .insert({
        invitation_id: invitationId,
        media_type: 'video',
        media_url: `https://www.youtube.com/embed/${videoId}`,
        youtube_video_id: videoId,
        display_order: displayOrder ?? 0,
      })
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: this.mapRow(row as GalleryRow), error: null }
  }

  // -------------------------------------------------------------------------
  // Delete
  // -------------------------------------------------------------------------

  /**
   * Delete a gallery item.
   * For photos, also removes the file from Supabase Storage.
   *
   * Requirement 5.5
   */
  async deleteMedia(id: string): Promise<ServiceResult<void>> {
    // Fetch the record first to get the media URL for storage cleanup
    const { data: row, error: fetchError } = await this.supabase
      .from('galleries')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (fetchError) {
      return { data: null, error: fetchError.message }
    }

    if (!row) {
      return { data: null, error: 'Gallery item not found.' }
    }

    const galleryRow = row as GalleryRow

    // Delete the database record first
    const { error: deleteError } = await this.supabase
      .from('galleries')
      .delete()
      .eq('id', id)

    if (deleteError) {
      return { data: null, error: deleteError.message }
    }

    // For photos, also clean up the storage file
    if (galleryRow.media_type === 'photo' && galleryRow.media_url) {
      const storagePath = this.extractStoragePath(galleryRow.media_url, BUCKETS.GALLERY_PHOTOS)
      if (storagePath) {
        // Best-effort deletion — don't fail if storage cleanup fails
        await storageService.deleteImage(BUCKETS.GALLERY_PHOTOS, storagePath)
      }
    }

    return { data: null, error: null }
  }

  // -------------------------------------------------------------------------
  // Read
  // -------------------------------------------------------------------------

  /**
   * Retrieve all gallery items for an invitation, ordered by display_order.
   *
   * Requirement 5.6
   */
  async getGallery(invitationId: string): Promise<Gallery[]> {
    const { data, error } = await this.supabase
      .from('galleries')
      .select('*')
      .eq('invitation_id', invitationId)
      .order('display_order', { ascending: true })

    if (error || !data) return []

    return (data as GalleryRow[]).map(this.mapRow)
  }

  /**
   * Retrieve a single gallery item by ID.
   */
  async getGalleryItemById(id: string): Promise<Gallery | null> {
    const { data, error } = await this.supabase
      .from('galleries')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error || !data) return null

    return this.mapRow(data as GalleryRow)
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  /**
   * Map a raw snake_case DB row to the camelCase Gallery type.
   */
  private mapRow(row: GalleryRow): Gallery {
    return {
      id: row.id,
      invitationId: row.invitation_id,
      mediaType: row.media_type,
      mediaUrl: row.media_url,
      youtubeVideoId: row.youtube_video_id,
      displayOrder: row.display_order,
      createdAt: row.created_at,
    }
  }

  /**
   * Extract the storage path from a public URL.
   * Returns null if the path cannot be determined.
   */
  private extractStoragePath(publicUrl: string, bucket: string): string | null {
    try {
      const url = new URL(publicUrl)
      // Supabase public URL format: .../storage/v1/object/public/{bucket}/{path}
      const marker = `/storage/v1/object/public/${bucket}/`
      const idx = url.pathname.indexOf(marker)
      if (idx === -1) return null
      return decodeURIComponent(url.pathname.slice(idx + marker.length))
    } catch {
      return null
    }
  }
}

// ---------------------------------------------------------------------------
// Singleton export
// ---------------------------------------------------------------------------

export const galleryService = new GalleryService()
