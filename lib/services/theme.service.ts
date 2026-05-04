import { createClient } from '@/lib/supabase/client'
import type { Theme } from '@/lib/types'
import type { ServiceResult } from '@/lib/services/auth.service'

// ---------------------------------------------------------------------------
// Raw DB row type (snake_case columns from Supabase)
// ---------------------------------------------------------------------------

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
// ThemeService
// ---------------------------------------------------------------------------

/**
 * ThemeService provides read operations for wedding invitation themes.
 * Uses the browser Supabase client for client-side operations.
 *
 * Requirements: 12.1, 12.2
 */
export class ThemeService {
  private supabase = createClient()

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------

  /**
   * Retrieve all active themes.
   *
   * Requirements: 12.1, 12.2
   */
  async getActiveThemes(): Promise<Theme[]> {
    const { data, error } = await this.supabase
      .from('themes')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: true })

    if (error || !data) return []

    return (data as ThemeRow[]).map(this.mapRow)
  }

  /**
   * Retrieve all free active themes.
   *
   * Requirements: 12.1, 12.2
   */
  async getFreeThemes(): Promise<Theme[]> {
    const { data, error } = await this.supabase
      .from('themes')
      .select('*')
      .eq('is_active', true)
      .eq('is_free', true)
      .order('created_at', { ascending: true })

    if (error || !data) return []

    return (data as ThemeRow[]).map(this.mapRow)
  }

  /**
   * Retrieve a single theme by ID.
   *
   * Requirements: 12.1, 12.2
   */
  async getThemeById(id: string): Promise<ServiceResult<Theme>> {
    const { data, error } = await this.supabase
      .from('themes')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) {
      return { data: null, error: error.message }
    }

    if (!data) {
      return { data: null, error: 'Tema tidak ditemukan.' }
    }

    return { data: this.mapRow(data as ThemeRow), error: null }
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  /**
   * Map a raw snake_case DB row to the camelCase Theme type.
   */
  private mapRow(row: ThemeRow): Theme {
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

/**
 * Singleton instance for use throughout the application.
 * Import this instead of instantiating ThemeService directly.
 */
export const themeService = new ThemeService()
