import { createClient } from '@/lib/supabase/client'
import type { LoveStory } from '@/lib/types'
import type { ServiceResult } from '@/lib/services/auth.service'
import { storageService, BUCKETS } from '@/lib/services/storage.service'

// ---------------------------------------------------------------------------
// Raw DB row type (snake_case columns from Supabase)
// ---------------------------------------------------------------------------

interface LoveStoryRow {
  id: string
  invitation_id: string
  photo_url: string
  story_date: string
  title: string
  description: string
  display_order: number
  created_at: string
  updated_at: string
}

// ---------------------------------------------------------------------------
// LoveStory data for creation/update
// ---------------------------------------------------------------------------

export interface LoveStoryData {
  storyDate: string
  title: string
  description: string
  photoUrl?: string
  displayOrder?: number
}

// ---------------------------------------------------------------------------
// LoveStoryService
// ---------------------------------------------------------------------------

/**
 * LoveStoryService provides CRUD operations for love story timeline entries.
 * Uses the browser Supabase client for client-side operations.
 *
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7
 */
export class LoveStoryService {
  private supabase = createClient()

  // -------------------------------------------------------------------------
  // CRUD operations
  // -------------------------------------------------------------------------

  /**
   * Create a new love story entry for an invitation.
   * Optionally uploads a photo to storage before inserting the record.
   *
   * Requirements: 8.1, 8.2, 8.3
   */
  async createEntry(
    invitationId: string,
    userId: string,
    data: LoveStoryData,
    photoFile?: File,
  ): Promise<ServiceResult<LoveStory>> {
    let photoUrl = data.photoUrl ?? ''

    // Upload photo if provided
    if (photoFile) {
      const uploadResult = await storageService.uploadImage(
        photoFile,
        BUCKETS.LOVE_STORY_PHOTOS,
        userId,
        invitationId,
      )

      if (uploadResult.error || !uploadResult.data) {
        return { data: null, error: uploadResult.error ?? 'Photo upload failed.' }
      }

      photoUrl = uploadResult.data
    }

    const { data: row, error } = await this.supabase
      .from('love_stories')
      .insert({
        invitation_id: invitationId,
        photo_url: photoUrl,
        story_date: data.storyDate,
        title: data.title,
        description: data.description,
        display_order: data.displayOrder ?? 0,
      })
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: this.mapRow(row as LoveStoryRow), error: null }
  }

  /**
   * Update an existing love story entry.
   * Optionally uploads a new photo to storage before updating the record.
   *
   * Requirements: 8.4, 8.5
   */
  async updateEntry(
    id: string,
    data: Partial<LoveStoryData>,
    photoFile?: File,
    userId?: string,
    invitationId?: string,
  ): Promise<ServiceResult<LoveStory>> {
    let photoUrl = data.photoUrl

    // Upload new photo if provided
    if (photoFile && userId && invitationId) {
      const uploadResult = await storageService.uploadImage(
        photoFile,
        BUCKETS.LOVE_STORY_PHOTOS,
        userId,
        invitationId,
      )

      if (uploadResult.error || !uploadResult.data) {
        return { data: null, error: uploadResult.error ?? 'Photo upload failed.' }
      }

      photoUrl = uploadResult.data
    }

    // Build update payload
    const payload = this.toDbPayload({ ...data, photoUrl })

    const { data: rows, error } = await this.supabase
      .from('love_stories')
      .update(payload)
      .eq('id', id)
      .select()

    if (error) {
      return { data: null, error: error.message }
    }

    if (!rows || rows.length === 0) {
      return { data: null, error: 'Love story entry not found.' }
    }

    return { data: this.mapRow(rows[0] as LoveStoryRow), error: null }
  }

  /**
   * Delete a love story entry by ID.
   * Also cleans up the associated photo from storage.
   *
   * Requirements: 8.6, 8.7
   */
  async deleteEntry(id: string): Promise<ServiceResult<void>> {
    // Fetch the record first to get the photo URL for storage cleanup
    const { data: row, error: fetchError } = await this.supabase
      .from('love_stories')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (fetchError) {
      return { data: null, error: fetchError.message }
    }

    if (!row) {
      return { data: null, error: 'Love story entry not found.' }
    }

    const storyRow = row as LoveStoryRow

    // Delete the database record
    const { error: deleteError } = await this.supabase
      .from('love_stories')
      .delete()
      .eq('id', id)

    if (deleteError) {
      return { data: null, error: deleteError.message }
    }

    // Clean up storage photo if present
    if (storyRow.photo_url) {
      const storagePath = this.extractStoragePath(storyRow.photo_url, BUCKETS.LOVE_STORY_PHOTOS)
      if (storagePath) {
        // Best-effort deletion — don't fail if storage cleanup fails
        await storageService.deleteImage(BUCKETS.LOVE_STORY_PHOTOS, storagePath)
      }
    }

    return { data: null, error: null }
  }

  /**
   * Retrieve all love story entries for an invitation, ordered by story_date ASC.
   *
   * Requirements: 8.1, 8.4
   */
  async getEntries(invitationId: string): Promise<LoveStory[]> {
    const { data, error } = await this.supabase
      .from('love_stories')
      .select('*')
      .eq('invitation_id', invitationId)
      .order('story_date', { ascending: true })

    if (error || !data) return []

    return (data as LoveStoryRow[]).map(this.mapRow)
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  /**
   * Map a raw snake_case DB row to the camelCase LoveStory type.
   */
  private mapRow(row: LoveStoryRow): LoveStory {
    return {
      id: row.id,
      invitationId: row.invitation_id,
      photoUrl: row.photo_url,
      storyDate: row.story_date,
      title: row.title,
      description: row.description,
      displayOrder: row.display_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }

  /**
   * Convert a partial camelCase LoveStoryData object to a snake_case DB payload.
   * Only includes keys that are explicitly provided (no undefined values).
   */
  private toDbPayload(data: Partial<LoveStoryData>): Record<string, unknown> {
    const payload: Record<string, unknown> = {}

    if (data.storyDate !== undefined) payload.story_date = data.storyDate
    if (data.title !== undefined) payload.title = data.title
    if (data.description !== undefined) payload.description = data.description
    if (data.photoUrl !== undefined) payload.photo_url = data.photoUrl
    if (data.displayOrder !== undefined) payload.display_order = data.displayOrder

    return payload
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

/**
 * Singleton instance for use throughout the application.
 * Import this instead of instantiating LoveStoryService directly.
 */
export const loveStoryService = new LoveStoryService()
