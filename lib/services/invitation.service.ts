import { createClient } from '@/lib/supabase/client'
import type { Invitation, Statistics, GlobalSettings, MusicConfig, SocialMedia } from '@/lib/types'
import type { SectionKey } from '@/lib/utils/theme'
import type { ServiceResult } from '@/lib/services/auth.service'

// ---------------------------------------------------------------------------
// Raw DB row type (snake_case columns from Supabase)
// ---------------------------------------------------------------------------

interface InvitationRow {
  id: string
  user_id: string
  slug: string
  title: string
  theme_id: string | null
  is_published: boolean
  mempelai1_name: string
  mempelai2_name: string
  subtitle: string | null
  couple_photo_url: string | null
  mempelai1_photo_url: string | null
  mempelai2_photo_url: string | null
  mempelai1_parent: string | null
  mempelai2_parent: string | null
  mempelai1_instagram: string | null
  mempelai2_instagram: string | null
  mempelai1_role: string
  mempelai2_role: string
  social_media: SocialMedia
  settings: GlobalSettings
  music_config: MusicConfig
  comments_enabled: boolean
  comments_public: boolean
  section_order: SectionKey[] | null
  created_at: string
  updated_at: string
}

// ---------------------------------------------------------------------------
// Slug validation regex — lowercase letters, numbers, and hyphens only
// Requirement 2.2
// ---------------------------------------------------------------------------
const SLUG_REGEX = /^[a-z0-9-]+$/

/**
 * InvitationService provides CRUD operations for wedding invitations.
 * Uses the browser Supabase client for client-side operations.
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 13.1, 13.2, 18.1, 18.2,
 *               20.1, 20.2, 20.3, 20.4, 20.5
 */
export class InvitationService {
  private supabase = createClient()

  // -------------------------------------------------------------------------
  // Slug helpers
  // -------------------------------------------------------------------------

  /**
   * Validate slug format: lowercase letters, numbers, and hyphens only.
   * Must be non-empty.
   *
   * Requirement 2.2
   */
  validateSlug(slug: string): boolean {
    if (!slug || slug.trim().length === 0) return false
    return SLUG_REGEX.test(slug)
  }

  /**
   * Check whether a slug is available (not yet taken in the database).
   * Returns true when the slug is free to use.
   *
   * Requirement 2.3
   */
  async checkSlugAvailability(slug: string): Promise<boolean> {
    const { data, error } = await this.supabase
      .from('invitations')
      .select('id')
      .eq('slug', slug)
      .maybeSingle()

    if (error) {
      // If the table doesn't exist or there's a connection error,
      // treat as available so the insert can proceed (DB will enforce uniqueness)
      console.warn('checkSlugAvailability error:', error.message)
      return true
    }

    return data === null
  }

  // -------------------------------------------------------------------------
  // CRUD
  // -------------------------------------------------------------------------

  /**
   * Create a new invitation for the given user.
   * Validates slug format and uniqueness before inserting.
   *
   * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 20.1, 20.2
   */
  async createInvitation(
    userId: string,
    slug: string,
    title: string,
  ): Promise<ServiceResult<Invitation>> {
    // Requirement 2.2 — validate slug format
    if (!this.validateSlug(slug)) {
      return {
        data: null,
        error: 'Slug may only contain lowercase letters, numbers, and hyphens.',
      }
    }

    // Requirement 2.3 — verify slug uniqueness
    const available = await this.checkSlugAvailability(slug)
    if (!available) {
      // Requirement 2.4 — inform user when slug is taken
      return {
        data: null,
        error: 'This slug is already taken. Please choose a different one.',
      }
    }

    const { data, error } = await this.supabase
      .from('invitations')
      .insert({
        user_id: userId,
        slug,
        title,
        // Provide required NOT NULL columns with sensible defaults so the
        // user can fill them in via the editor later.
        mempelai1_name: '',
        mempelai2_name: '',
      })
      .select()
      .single()

    if (error) {
      // Handle unique constraint violation as a fallback (race condition)
      if (error.code === '23505') {
        return {
          data: null,
          error: 'This slug is already taken. Please choose a different one.',
        }
      }
      return { data: null, error: error.message }
    }

    return { data: this.mapRow(data as InvitationRow), error: null }
  }

  /**
   * Retrieve an invitation by its slug.
   * Used for public microsite access — no auth required (RLS allows public
   * SELECT on published invitations).
   *
   * Requirements: 13.1, 13.2
   */
  async getInvitationBySlug(slug: string): Promise<Invitation | null> {
    const { data, error } = await this.supabase
      .from('invitations')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()

    if (error || !data) return null

    return this.mapRow(data as InvitationRow)
  }

  /**
   * Retrieve an invitation by its primary key.
   * Used by the dashboard editor — RLS ensures only the owner can access it.
   *
   * Requirements: 20.3
   */
  async getInvitationById(id: string): Promise<Invitation | null> {
    const { data, error } = await this.supabase
      .from('invitations')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error || !data) return null

    return this.mapRow(data as InvitationRow)
  }

  /**
   * Retrieve all invitations belonging to the authenticated user.
   *
   * Requirements: 20.2, 20.3
   */
  async getUserInvitations(userId: string): Promise<Invitation[]> {
    const { data, error } = await this.supabase
      .from('invitations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error || !data) return []

    return (data as InvitationRow[]).map(this.mapRow)
  }

  /**
   * Update an invitation's fields.
   * Implements an optimistic-locking / last-write-wins strategy by including
   * the current `updated_at` value in the WHERE clause. If the row has been
   * modified by another session since the caller last fetched it, the update
   * will match zero rows and return a conflict error.
   *
   * When `updatedAt` is omitted the update is applied unconditionally
   * (last-write-wins), which is acceptable for single-session edits.
   *
   * Requirements: 18.1, 18.2, 20.1, 20.4
   */
  async updateInvitation(
    id: string,
    data: Partial<Invitation>,
    updatedAt?: string,
  ): Promise<ServiceResult<Invitation>> {
    // Validate slug if it is being changed
    if (data.slug !== undefined) {
      if (!this.validateSlug(data.slug)) {
        return {
          data: null,
          error: 'Slug may only contain lowercase letters, numbers, and hyphens.',
        }
      }

      const available = await this.checkSlugAvailability(data.slug)
      if (!available) {
        return {
          data: null,
          error: 'This slug is already taken. Please choose a different one.',
        }
      }
    }

    // Map camelCase fields to snake_case for the DB update payload
    const payload = this.toDbPayload(data)

    let query = this.supabase
      .from('invitations')
      .update(payload)
      .eq('id', id)

    // Optimistic locking: only update if updated_at matches what the caller
    // last saw, preventing silent overwrites of concurrent edits.
    if (updatedAt) {
      query = query.eq('updated_at', updatedAt)
    }

    const { data: rows, error } = await query.select()

    if (error) {
      if (error.code === '23505') {
        return {
          data: null,
          error: 'This slug is already taken. Please choose a different one.',
        }
      }
      return { data: null, error: error.message }
    }

    if (!rows || rows.length === 0) {
      return {
        data: null,
        error:
          'The invitation was modified by another session. Please refresh and try again.',
      }
    }

    return { data: this.mapRow(rows[0] as InvitationRow), error: null }
  }

  /**
   * Delete an invitation by ID.
   * Cascade deletion of related records (events, galleries, love_stories,
   * rsvps, comments) is handled by ON DELETE CASCADE constraints in the DB.
   *
   * Requirements: 20.1
   */
  async deleteInvitation(id: string): Promise<ServiceResult<void>> {
    const { error } = await this.supabase
      .from('invitations')
      .delete()
      .eq('id', id)

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: null, error: null }
  }

  // -------------------------------------------------------------------------
  // Statistics
  // -------------------------------------------------------------------------

  /**
   * Calculate real-time statistics for an invitation.
   *
   * Requirements: 10.1, 10.2, 10.3, 10.4
   */
  async getStatistics(invitationId: string): Promise<Statistics> {
    const [rsvpResult, commentResult] = await Promise.all([
      this.supabase
        .from('rsvps')
        .select('will_attend', { count: 'exact' })
        .eq('invitation_id', invitationId),
      this.supabase
        .from('comments')
        .select('id', { count: 'exact' })
        .eq('invitation_id', invitationId),
    ])

    const rsvps = rsvpResult.data ?? []
    const totalRSVPs = rsvpResult.count ?? 0
    const totalComments = commentResult.count ?? 0

    const attendingCount = rsvps.filter(
      (r: { will_attend: boolean }) => r.will_attend === true,
    ).length
    const notAttendingCount = rsvps.filter(
      (r: { will_attend: boolean }) => r.will_attend === false,
    ).length

    return {
      totalGuests: totalRSVPs,
      totalRSVPs,
      totalComments,
      attendingCount,
      notAttendingCount,
    }
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  /**
   * Map a raw snake_case DB row to the camelCase Invitation type.
   */
  private mapRow(row: InvitationRow): Invitation {
    return {
      id: row.id,
      userId: row.user_id,
      slug: row.slug,
      title: row.title,
      themeId: row.theme_id,
      isPublished: row.is_published,
      mempelai1Name: row.mempelai1_name,
      mempelai2Name: row.mempelai2_name,
      subtitle: row.subtitle,
      couplePhotoUrl: row.couple_photo_url,
      mempelai1PhotoUrl: row.mempelai1_photo_url ?? null,
      mempelai2PhotoUrl: row.mempelai2_photo_url ?? null,
      mempelai1Parent: row.mempelai1_parent ?? null,
      mempelai2Parent: row.mempelai2_parent ?? null,
      mempelai1Instagram: row.mempelai1_instagram ?? null,
      mempelai2Instagram: row.mempelai2_instagram ?? null,
      mempelai1Role: row.mempelai1_role ?? 'Putri dari',
      mempelai2Role: row.mempelai2_role ?? 'Putra dari',
      socialMedia: (row.social_media as SocialMedia) ?? {},
      settings: row.settings as GlobalSettings,
      musicConfig: row.music_config as MusicConfig,
      commentsEnabled: row.comments_enabled,
      commentsPublic: row.comments_public,
      sectionOrder: row.section_order ?? null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }

  /**
   * Convert a partial camelCase Invitation object to a snake_case DB payload.
   * Only includes keys that are explicitly provided (no undefined values).
   */
  private toDbPayload(data: Partial<Invitation>): Record<string, unknown> {
    const payload: Record<string, unknown> = {}

    if (data.slug !== undefined)             payload.slug = data.slug
    if (data.title !== undefined)            payload.title = data.title
    if (data.themeId !== undefined)          payload.theme_id = data.themeId
    if (data.isPublished !== undefined)      payload.is_published = data.isPublished
    if (data.mempelai1Name !== undefined)    payload.mempelai1_name = data.mempelai1Name
    if (data.mempelai2Name !== undefined)    payload.mempelai2_name = data.mempelai2Name
    if (data.subtitle !== undefined)         payload.subtitle = data.subtitle
    if (data.couplePhotoUrl !== undefined)   payload.couple_photo_url = data.couplePhotoUrl
    if (data.mempelai1PhotoUrl !== undefined) payload.mempelai1_photo_url = data.mempelai1PhotoUrl
    if (data.mempelai2PhotoUrl !== undefined) payload.mempelai2_photo_url = data.mempelai2PhotoUrl
    if (data.mempelai1Parent !== undefined)  payload.mempelai1_parent = data.mempelai1Parent
    if (data.mempelai2Parent !== undefined)  payload.mempelai2_parent = data.mempelai2Parent
    if (data.mempelai1Instagram !== undefined) payload.mempelai1_instagram = data.mempelai1Instagram
    if (data.mempelai2Instagram !== undefined) payload.mempelai2_instagram = data.mempelai2Instagram
    if (data.mempelai1Role !== undefined)    payload.mempelai1_role = data.mempelai1Role
    if (data.mempelai2Role !== undefined)    payload.mempelai2_role = data.mempelai2Role
    if (data.socialMedia !== undefined)      payload.social_media = data.socialMedia
    if (data.settings !== undefined)         payload.settings = data.settings
    if (data.musicConfig !== undefined)      payload.music_config = data.musicConfig
    if (data.commentsEnabled !== undefined)  payload.comments_enabled = data.commentsEnabled
    if (data.commentsPublic !== undefined)   payload.comments_public = data.commentsPublic
    if (data.sectionOrder !== undefined)     payload.section_order = data.sectionOrder

    return payload
  }
}

/**
 * Singleton instance for use throughout the application.
 * Import this instead of instantiating InvitationService directly.
 */
export const invitationService = new InvitationService()
