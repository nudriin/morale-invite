import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AdminService } from '../admin.service'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      admin: {
        listUsers: vi.fn(),
        getUserById: vi.fn(),
        updateUserById: vi.fn(),
      },
    },
    from: vi.fn(),
  }),
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeUserRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'user-1',
    email: 'user@example.com',
    user_metadata: { plan: 'free', role: 'user' },
    created_at: '2024-01-01T00:00:00Z',
    banned_until: null,
    ...overrides,
  }
}

function makeThemeRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'theme-1',
    name: 'Elegant Rose',
    description: 'Tema elegan',
    preview_image_url: null,
    is_free: true,
    is_active: true,
    config: { primaryColor: '#be185d' },
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('AdminService', () => {
  let service: AdminService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new AdminService()
  })

  // -------------------------------------------------------------------------
  // getUsers — Requirement 16.2
  // -------------------------------------------------------------------------

  describe('getUsers()', () => {
    it('returns list of all users (Req 16.2)', async () => {
      const rows = [
        makeUserRow({ id: 'u1', email: 'alice@example.com' }),
        makeUserRow({ id: 'u2', email: 'bob@example.com', user_metadata: { plan: 'free', role: 'admin' } }),
      ]

      // @ts-expect-error accessing private
      service.supabase = {
        auth: {
          admin: {
            listUsers: () => Promise.resolve({ data: { users: rows }, error: null }),
          },
        },
      }

      const result = await service.getUsers()

      expect(result).toHaveLength(2)
      expect(result[0].email).toBe('alice@example.com')
      expect(result[1].role).toBe('admin')
    })

    it('returns empty array on error', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        auth: {
          admin: {
            listUsers: () => Promise.resolve({ data: null, error: { message: 'Unauthorized' } }),
          },
        },
      }

      const result = await service.getUsers()

      expect(result).toEqual([])
    })

    it('maps user fields correctly', async () => {
      const row = makeUserRow({
        id: 'u1',
        email: 'test@example.com',
        user_metadata: { plan: 'free', role: 'user' },
        created_at: '2024-06-01T00:00:00Z',
        banned_until: null,
      })

      // @ts-expect-error accessing private
      service.supabase = {
        auth: {
          admin: {
            listUsers: () => Promise.resolve({ data: { users: [row] }, error: null }),
          },
        },
      }

      const result = await service.getUsers()

      expect(result[0]).toMatchObject({
        id: 'u1',
        email: 'test@example.com',
        plan: 'free',
        role: 'user',
        isDeactivated: false,
      })
    })

    it('marks user as deactivated when banned_until is in the future', async () => {
      const futureDate = new Date(Date.now() + 1000 * 60 * 60 * 24 * 365).toISOString()
      const row = makeUserRow({ banned_until: futureDate })

      // @ts-expect-error accessing private
      service.supabase = {
        auth: {
          admin: {
            listUsers: () => Promise.resolve({ data: { users: [row] }, error: null }),
          },
        },
      }

      const result = await service.getUsers()

      expect(result[0].isDeactivated).toBe(true)
    })
  })

  // -------------------------------------------------------------------------
  // getUserDetails — Requirement 16.3
  // -------------------------------------------------------------------------

  describe('getUserDetails()', () => {
    it('returns user details with invitations (Req 16.3)', async () => {
      const userRow = makeUserRow()
      const invitations = [
        { id: 'inv-1', slug: 'budi-ani', title: 'Pernikahan Budi & Ani', is_published: true, created_at: '2024-01-01T00:00:00Z' },
      ]

      // @ts-expect-error accessing private
      service.supabase = {
        auth: {
          admin: {
            getUserById: () => Promise.resolve({ data: { user: userRow }, error: null }),
          },
        },
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => Promise.resolve({ data: invitations, error: null }),
            }),
          }),
        }),
      }

      const result = await service.getUserDetails('user-1')

      expect(result.error).toBeNull()
      expect(result.data?.invitations).toHaveLength(1)
      expect(result.data?.invitations[0].slug).toBe('budi-ani')
    })

    it('returns error when user not found', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        auth: {
          admin: {
            getUserById: () => Promise.resolve({ data: { user: null }, error: { message: 'User not found' } }),
          },
        },
      }

      const result = await service.getUserDetails('nonexistent')

      expect(result.data).toBeNull()
      expect(result.error).toBe('User not found')
    })
  })

  // -------------------------------------------------------------------------
  // deactivateUser — Requirement 16.6
  // -------------------------------------------------------------------------

  describe('deactivateUser()', () => {
    it('deactivates a user account (Req 16.6)', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        auth: {
          admin: {
            updateUserById: () => Promise.resolve({ data: {}, error: null }),
          },
        },
      }

      const result = await service.deactivateUser('user-1')

      expect(result.error).toBeNull()
    })

    it('returns error when deactivation fails', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        auth: {
          admin: {
            updateUserById: () => Promise.resolve({ data: null, error: { message: 'Unauthorized' } }),
          },
        },
      }

      const result = await service.deactivateUser('user-1')

      expect(result.error).toBe('Unauthorized')
    })
  })

  // -------------------------------------------------------------------------
  // getThemes — Requirement 16.4
  // -------------------------------------------------------------------------

  describe('getThemes()', () => {
    it('returns all themes including inactive ones (Req 16.4)', async () => {
      const rows = [
        makeThemeRow({ id: 't1', is_active: true }),
        makeThemeRow({ id: 't2', is_active: false }),
      ]

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            order: () => Promise.resolve({ data: rows, error: null }),
          }),
        }),
      }

      const result = await service.getThemes()

      expect(result).toHaveLength(2)
      expect(result[0].isActive).toBe(true)
      expect(result[1].isActive).toBe(false)
    })

    it('returns empty array on error', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            order: () => Promise.resolve({ data: null, error: { message: 'DB error' } }),
          }),
        }),
      }

      const result = await service.getThemes()

      expect(result).toEqual([])
    })
  })

  // -------------------------------------------------------------------------
  // createTheme — Requirement 16.5
  // -------------------------------------------------------------------------

  describe('createTheme()', () => {
    it('creates a new theme (Req 16.5)', async () => {
      const row = makeThemeRow({ name: 'New Theme' })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          insert: () => ({
            select: () => ({
              single: () => Promise.resolve({ data: row, error: null }),
            }),
          }),
        }),
      }

      const result = await service.createTheme({
        name: 'New Theme',
        config: { primaryColor: '#000' },
      })

      expect(result.error).toBeNull()
      expect(result.data?.name).toBe('New Theme')
    })

    it('returns error when DB insert fails', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          insert: () => ({
            select: () => ({
              single: () => Promise.resolve({ data: null, error: { message: 'DB error' } }),
            }),
          }),
        }),
      }

      const result = await service.createTheme({
        name: 'New Theme',
        config: {},
      })

      expect(result.data).toBeNull()
      expect(result.error).toBe('DB error')
    })
  })

  // -------------------------------------------------------------------------
  // updateTheme — Requirement 16.4
  // -------------------------------------------------------------------------

  describe('updateTheme()', () => {
    it('updates a theme (Req 16.4)', async () => {
      const row = makeThemeRow({ name: 'Updated Theme' })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          update: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: [row], error: null }),
            }),
          }),
        }),
      }

      const result = await service.updateTheme('theme-1', { name: 'Updated Theme' })

      expect(result.error).toBeNull()
      expect(result.data?.name).toBe('Updated Theme')
    })

    it('returns error when theme not found', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          update: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: [], error: null }),
            }),
          }),
        }),
      }

      const result = await service.updateTheme('nonexistent', { name: 'X' })

      expect(result.data).toBeNull()
      expect(result.error).toContain('tidak ditemukan')
    })
  })

  // -------------------------------------------------------------------------
  // toggleThemeActive — Requirement 16.4
  // -------------------------------------------------------------------------

  describe('toggleThemeActive()', () => {
    it('deactivates an active theme', async () => {
      const row = makeThemeRow({ is_active: false })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          update: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: [row], error: null }),
            }),
          }),
        }),
      }

      const result = await service.toggleThemeActive('theme-1', false)

      expect(result.error).toBeNull()
      expect(result.data?.isActive).toBe(false)
    })

    it('activates an inactive theme', async () => {
      const row = makeThemeRow({ is_active: true })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          update: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: [row], error: null }),
            }),
          }),
        }),
      }

      const result = await service.toggleThemeActive('theme-1', true)

      expect(result.error).toBeNull()
      expect(result.data?.isActive).toBe(true)
    })
  })
})
