import { createClient } from '@/lib/supabase/client'
import type { Theme } from '@/lib/types'
import type { ServiceResult } from '@/lib/services/auth.service'

// ---------------------------------------------------------------------------
// Raw DB row types
// ---------------------------------------------------------------------------

interface UserRow {
  id: string
  email: string
  user_metadata: {
    plan?: string
    role?: string
  }
  created_at: string
  banned_until?: string | null
}

interface InvitationSummaryRow {
  id: string
  slug: string
  title: string
  is_published: boolean
  created_at: string
}

interface ThemeRow {
  id: string
  name: string
  description: string | null
  preview_image_url: string | null
  is_free: boolean
  is_active: boolean
  config: Record<string, unknown>
  created_at: string
  updated_at: string
}

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface AdminUser {
  id: string
  email: string
  plan: string
  role: string
  createdAt: string
  isDeactivated: boolean
}

export interface AdminUserDetails extends AdminUser {
  invitations: InvitationSummary[]
}

export interface InvitationSummary {
  id: string
  slug: string
  title: string
  isPublished: boolean
  createdAt: string
}

export interface ThemeData {
  name: string
  description?: string
  previewImageUrl?: string
  isFree?: boolean
  isActive?: boolean
  config: Record<string, unknown>
}

// ---------------------------------------------------------------------------
// AdminService
// ---------------------------------------------------------------------------

/**
 * AdminService provides user and theme management operations for admins.
 * Uses the browser Supabase client — admin RLS policies allow full access.
 *
 * Requirements: 16.2, 16.3, 16.4, 16.5, 16.6
 */
export class AdminService {
  private supabase = createClient()

  // -------------------------------------------------------------------------
  // User management
  // -------------------------------------------------------------------------

  /**
   * List all registered users.
   * Uses the admin API via Supabase auth.admin (requires service role key in production).
   * Falls back to a profiles/users view if available.
   *
   * Requirement 16.2
   */
  async getUsers(): Promise<AdminUser[]> {
    // Query auth.users via the admin API
    const { data, error } = await this.supabase.auth.admin.listUsers()

    if (error || !data) return []

    return data.users.map((u) => this.mapUser(u as unknown as UserRow))
  }

  /**
   * Get details for a specific user including their invitations.
   *
   * Requirement 16.3
   */
  async getUserDetails(userId: string): Promise<ServiceResult<AdminUserDetails>> {
    // Get user from auth
    const { data: userData, error: userError } = await this.supabase.auth.admin.getUserById(userId)

    if (userError || !userData.user) {
      return { data: null, error: userError?.message ?? 'User not found.' }
    }

    // Get user's invitations
    const { data: invitations, error: invError } = await this.supabase
      .from('invitations')
      .select('id, slug, title, is_published, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (invError) {
      return { data: null, error: invError.message }
    }

    const user = this.mapUser(userData.user as unknown as UserRow)

    return {
      data: {
        ...user,
        invitations: (invitations ?? []).map((inv: InvitationSummaryRow) => ({
          id: inv.id,
          slug: inv.slug,
          title: inv.title,
          isPublished: inv.is_published,
          createdAt: inv.created_at,
        })),
      },
      error: null,
    }
  }

  /**
   * Deactivate a user account by banning them indefinitely.
   *
   * Requirement 16.6
   */
  async deactivateUser(userId: string): Promise<ServiceResult<void>> {
    const { error } = await this.supabase.auth.admin.updateUserById(userId, {
      ban_duration: '876600h', // ~100 years = effectively permanent
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: null, error: null }
  }

  /**
   * Reactivate a previously deactivated user.
   */
  async reactivateUser(userId: string): Promise<ServiceResult<void>> {
    const { error } = await this.supabase.auth.admin.updateUserById(userId, {
      ban_duration: 'none',
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: null, error: null }
  }

  // -------------------------------------------------------------------------
  // Theme management
  // -------------------------------------------------------------------------

  /**
   * List all themes (active and inactive).
   *
   * Requirement 16.4
   */
  async getThemes(): Promise<Theme[]> {
    const { data, error } = await this.supabase
      .from('themes')
      .select('*')
      .order('created_at', { ascending: true })

    if (error || !data) return []

    return (data as ThemeRow[]).map(this.mapTheme)
  }

  /**
   * Create a new theme.
   *
   * Requirement 16.5
   */
  async createTheme(themeData: ThemeData): Promise<ServiceResult<Theme>> {
    const { data, error } = await this.supabase
      .from('themes')
      .insert({
        name: themeData.name,
        description: themeData.description ?? null,
        preview_image_url: themeData.previewImageUrl ?? null,
        is_free: themeData.isFree ?? false,
        is_active: themeData.isActive ?? true,
        config: themeData.config,
      })
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: this.mapTheme(data as ThemeRow), error: null }
  }

  /**
   * Update an existing theme.
   *
   * Requirement 16.4, 16.5
   */
  async updateTheme(id: string, themeData: Partial<ThemeData>): Promise<ServiceResult<Theme>> {
    const payload: Record<string, unknown> = {}

    if (themeData.name !== undefined) payload.name = themeData.name
    if (themeData.description !== undefined) payload.description = themeData.description
    if (themeData.previewImageUrl !== undefined) payload.preview_image_url = themeData.previewImageUrl
    if (themeData.isFree !== undefined) payload.is_free = themeData.isFree
    if (themeData.isActive !== undefined) payload.is_active = themeData.isActive
    if (themeData.config !== undefined) payload.config = themeData.config

    const { data: rows, error } = await this.supabase
      .from('themes')
      .update(payload)
      .eq('id', id)
      .select()

    if (error) {
      return { data: null, error: error.message }
    }

    if (!rows || rows.length === 0) {
      return { data: null, error: 'Tema tidak ditemukan.' }
    }

    return { data: this.mapTheme(rows[0] as ThemeRow), error: null }
  }

  /**
   * Toggle a theme's active status.
   *
   * Requirement 16.4
   */
  async toggleThemeActive(id: string, isActive: boolean): Promise<ServiceResult<Theme>> {
    return this.updateTheme(id, { isActive })
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  private mapUser(row: UserRow): AdminUser {
    const meta = row.user_metadata ?? {}
    const isDeactivated = !!(row.banned_until && new Date(row.banned_until) > new Date())

    return {
      id: row.id,
      email: row.email,
      plan: (meta.plan as string) ?? 'free',
      role: (meta.role as string) ?? 'user',
      createdAt: row.created_at,
      isDeactivated,
    }
  }

  private mapTheme(row: ThemeRow): Theme {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      previewImageUrl: row.preview_image_url,
      isFree: row.is_free,
      isActive: row.is_active,
      config: row.config,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }
}

// ---------------------------------------------------------------------------
// Singleton export
// ---------------------------------------------------------------------------

export const adminService = new AdminService()
