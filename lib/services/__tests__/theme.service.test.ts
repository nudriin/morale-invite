import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ThemeService } from '../theme.service'

// ---------------------------------------------------------------------------
// Mocks — use vi.hoisted so variables are available when vi.mock is hoisted
// ---------------------------------------------------------------------------

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: vi.fn(),
  }),
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeThemeRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'theme-1',
    name: 'Elegant Rose',
    description: 'Tema elegan dengan nuansa mawar yang romantis',
    preview_image_url: null,
    is_free: true,
    is_active: true,
    config: {
      primaryColor: '#be185d',
      secondaryColor: '#fdf2f8',
      accentColor: '#f9a8d4',
      headingFont: 'Playfair Display',
      contentFont: 'Inter',
      backgroundStyle: 'light',
      layout: 'classic',
    },
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// ThemeService
// ---------------------------------------------------------------------------

describe('ThemeService', () => {
  let service: ThemeService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new ThemeService()
  })

  // -------------------------------------------------------------------------
  // getActiveThemes
  // -------------------------------------------------------------------------

  describe('getActiveThemes', () => {
    it('returns all active themes', async () => {
      const rows = [
        makeThemeRow({ id: 'theme-1', name: 'Elegant Rose' }),
        makeThemeRow({ id: 'theme-2', name: 'Classic White', is_free: false }),
      ]

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => Promise.resolve({ data: rows, error: null }),
            }),
          }),
        }),
      }

      const result = await service.getActiveThemes()

      expect(result).toHaveLength(2)
      expect(result[0].id).toBe('theme-1')
      expect(result[1].id).toBe('theme-2')
    })

    it('returns empty array when no active themes exist', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => Promise.resolve({ data: [], error: null }),
            }),
          }),
        }),
      }

      const result = await service.getActiveThemes()

      expect(result).toEqual([])
    })

    it('returns empty array on DB error', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => Promise.resolve({ data: null, error: { message: 'DB error' } }),
            }),
          }),
        }),
      }

      const result = await service.getActiveThemes()

      expect(result).toEqual([])
    })

    it('maps all theme fields correctly', async () => {
      const row = makeThemeRow({
        id: 'theme-1',
        name: 'Elegant Rose',
        description: 'Tema elegan',
        preview_image_url: 'https://example.com/preview.jpg',
        is_free: true,
        is_active: true,
        created_at: '2024-06-01T00:00:00Z',
        updated_at: '2024-06-01T00:00:00Z',
      })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => Promise.resolve({ data: [row], error: null }),
            }),
          }),
        }),
      }

      const result = await service.getActiveThemes()

      expect(result[0]).toEqual({
        id: 'theme-1',
        name: 'Elegant Rose',
        description: 'Tema elegan',
        previewImageUrl: 'https://example.com/preview.jpg',
        isFree: true,
        isActive: true,
        config: row.config,
        createdAt: '2024-06-01T00:00:00Z',
        updatedAt: '2024-06-01T00:00:00Z',
      })
    })
  })

  // -------------------------------------------------------------------------
  // getFreeThemes
  // -------------------------------------------------------------------------

  describe('getFreeThemes', () => {
    it('returns only free active themes', async () => {
      const rows = [
        makeThemeRow({ id: 'theme-1', name: 'Elegant Rose', is_free: true }),
      ]

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              eq: () => ({
                order: () => Promise.resolve({ data: rows, error: null }),
              }),
            }),
          }),
        }),
      }

      const result = await service.getFreeThemes()

      expect(result).toHaveLength(1)
      expect(result[0].isFree).toBe(true)
    })

    it('returns empty array when no free themes exist', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              eq: () => ({
                order: () => Promise.resolve({ data: [], error: null }),
              }),
            }),
          }),
        }),
      }

      const result = await service.getFreeThemes()

      expect(result).toEqual([])
    })

    it('returns empty array on DB error', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              eq: () => ({
                order: () => Promise.resolve({ data: null, error: { message: 'DB error' } }),
              }),
            }),
          }),
        }),
      }

      const result = await service.getFreeThemes()

      expect(result).toEqual([])
    })
  })

  // -------------------------------------------------------------------------
  // getThemeById
  // -------------------------------------------------------------------------

  describe('getThemeById', () => {
    it('returns a theme when found', async () => {
      const row = makeThemeRow({ id: 'theme-1' })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: () => Promise.resolve({ data: row, error: null }),
            }),
          }),
        }),
      }

      const result = await service.getThemeById('theme-1')

      expect(result.error).toBeNull()
      expect(result.data).toMatchObject({
        id: 'theme-1',
        name: 'Elegant Rose',
        isFree: true,
        isActive: true,
      })
    })

    it('returns error when theme not found', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: () => Promise.resolve({ data: null, error: null }),
            }),
          }),
        }),
      }

      const result = await service.getThemeById('nonexistent')

      expect(result.data).toBeNull()
      expect(result.error).toBe('Tema tidak ditemukan.')
    })

    it('returns error on DB error', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: () =>
                Promise.resolve({ data: null, error: { message: 'DB error' } }),
            }),
          }),
        }),
      }

      const result = await service.getThemeById('theme-1')

      expect(result.data).toBeNull()
      expect(result.error).toBe('DB error')
    })
  })
})
