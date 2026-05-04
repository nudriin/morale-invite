/**
 * Integration tests for InvitationService
 *
 * Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 15.1, 15.2, 15.3, 15.4
 *
 * These tests mock the Supabase browser client so no real network calls are made.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// ---------------------------------------------------------------------------
// Mock @/lib/supabase/client BEFORE importing InvitationService.
//
// vi.mock() is hoisted to the top of the file by Vitest, so we cannot
// reference variables declared with `const` in the factory (temporal dead
// zone). Instead we expose the mock functions through a shared object that
// is initialised synchronously before the factory runs.
// ---------------------------------------------------------------------------

/**
 * Creates a chainable Supabase query builder mock.
 * The `resolve` function sets what the terminal awaited call returns.
 * All chainable methods return `this` so they can be chained.
 * The builder itself is a thenable (Promise-like) so `await builder` works.
 */
function makeQueryBuilder(resolvedValue: unknown = { data: null, error: null }) {
  let _resolve = resolvedValue

  const builder: Record<string, unknown> & PromiseLike<unknown> = {
    _setResolve(val: unknown) { _resolve = val; return builder },
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockImplementation(() => Promise.resolve(_resolve)),
    single: vi.fn().mockImplementation(() => Promise.resolve(_resolve)),
    order: vi.fn().mockImplementation(() => Promise.resolve(_resolve)),
    // Make the builder itself awaitable — used when the chain ends with .eq()
    // (e.g. deleteInvitation: .delete().eq('id', id))
    then(onFulfilled: (value: unknown) => unknown, onRejected?: (reason: unknown) => unknown) {
      return Promise.resolve(_resolve).then(onFulfilled, onRejected)
    },
  }

  return builder
}

// The `from` mock returns a fresh builder each call; tests configure the
// builder's resolved value via the queue below.
const resolveQueue: unknown[] = []

const fromMock = vi.fn().mockImplementation(() => {
  const val = resolveQueue.length > 0 ? resolveQueue.shift() : { data: null, error: null }
  return makeQueryBuilder(val)
})

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: (...args: unknown[]) => fromMock(...args),
  }),
}))

// Import AFTER mocking
import { InvitationService } from '../invitation.service'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Push a resolved value onto the queue for the next `from()` call */
function queueResolve(value: unknown) {
  resolveQueue.push(value)
}

/** Build a minimal raw DB invitation row */
function makeInvitationRow(overrides: Partial<{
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
  social_media: Record<string, unknown>
  settings: Record<string, unknown>
  music_config: Record<string, unknown>
  comments_enabled: boolean
  comments_public: boolean
  created_at: string
  updated_at: string
}> = {}) {
  return {
    id: 'inv-123',
    user_id: 'user-456',
    slug: 'john-jane-2024',
    title: 'John & Jane Wedding',
    theme_id: null,
    is_published: false,
    mempelai1_name: 'John',
    mempelai2_name: 'Jane',
    subtitle: null,
    couple_photo_url: null,
    social_media: {},
    settings: {
      language: 'id',
      headingFont: 'serif',
      contentFont: 'sans-serif',
      fontSize: 'medium',
      coverImageUrl: '',
      openingMessage: '',
      closingMessage: '',
      whatsappTemplate: '',
    },
    music_config: {
      source: 'library',
      libraryTrackId: null,
      youtubeVideoId: null,
    },
    comments_enabled: true,
    comments_public: true,
    created_at: '2024-01-01T00:00:00.000Z',
    updated_at: '2024-01-01T00:00:00.000Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('InvitationService', () => {
  let service: InvitationService

  beforeEach(() => {
    vi.clearAllMocks()
    resolveQueue.length = 0
    service = new InvitationService()
  })

  // -------------------------------------------------------------------------
  // validateSlug()
  // -------------------------------------------------------------------------
  describe('validateSlug()', () => {
    it('returns true for a valid lowercase slug (Req 2.2)', () => {
      expect(service.validateSlug('john-jane-2024')).toBe(true)
    })

    it('returns true for a slug with only lowercase letters', () => {
      expect(service.validateSlug('johnjane')).toBe(true)
    })

    it('returns true for a slug with only numbers', () => {
      expect(service.validateSlug('20241231')).toBe(true)
    })

    it('returns true for a slug with letters, numbers, and hyphens', () => {
      expect(service.validateSlug('wedding-2024-john')).toBe(true)
    })

    it('returns false for a slug with uppercase letters (Req 2.2)', () => {
      expect(service.validateSlug('John-Jane')).toBe(false)
    })

    it('returns false for a slug with spaces (Req 2.2)', () => {
      expect(service.validateSlug('john jane')).toBe(false)
    })

    it('returns false for a slug with special characters (Req 2.2)', () => {
      expect(service.validateSlug('john_jane!')).toBe(false)
    })

    it('returns false for an empty string (Req 2.2)', () => {
      expect(service.validateSlug('')).toBe(false)
    })

    it('returns false for a whitespace-only string (Req 2.2)', () => {
      expect(service.validateSlug('   ')).toBe(false)
    })

    it('returns false for a slug with underscores (Req 2.2)', () => {
      expect(service.validateSlug('john_jane')).toBe(false)
    })
  })

  // -------------------------------------------------------------------------
  // checkSlugAvailability()
  // -------------------------------------------------------------------------
  describe('checkSlugAvailability()', () => {
    it('returns true when slug is available (no existing row) (Req 2.3)', async () => {
      // checkSlugAvailability: .from().select().eq().maybeSingle()
      queueResolve({ data: null, error: null })

      const result = await service.checkSlugAvailability('new-slug')

      expect(result).toBe(true)
      expect(fromMock).toHaveBeenCalledWith('invitations')
    })

    it('returns false when slug is already taken (Req 2.3, 2.4)', async () => {
      queueResolve({ data: { id: 'existing-inv' }, error: null })

      const result = await service.checkSlugAvailability('taken-slug')

      expect(result).toBe(false)
    })

    it('returns false when a DB error occurs (safe fallback)', async () => {
      queueResolve({ data: null, error: { message: 'connection error' } })

      const result = await service.checkSlugAvailability('some-slug')

      expect(result).toBe(false)
    })
  })

  // -------------------------------------------------------------------------
  // createInvitation()
  // -------------------------------------------------------------------------
  describe('createInvitation()', () => {
    it('creates an invitation and returns mapped data on success (Req 2.1, 2.5)', async () => {
      const row = makeInvitationRow()
      // 1st from(): checkSlugAvailability → maybeSingle
      queueResolve({ data: null, error: null })
      // 2nd from(): insert → single
      queueResolve({ data: row, error: null })

      const result = await service.createInvitation('user-456', 'john-jane-2024', 'John & Jane Wedding')

      expect(result.error).toBeNull()
      expect(result.data).not.toBeNull()
      expect(result.data!.id).toBe('inv-123')
      expect(result.data!.slug).toBe('john-jane-2024')
      expect(result.data!.title).toBe('John & Jane Wedding')
      expect(result.data!.userId).toBe('user-456')
    })

    it('returns error for invalid slug format (Req 2.2)', async () => {
      const result = await service.createInvitation('user-456', 'Invalid Slug!', 'My Wedding')

      expect(result.data).toBeNull()
      expect(result.error).toContain('lowercase letters, numbers, and hyphens')
      // Should not hit the DB at all
      expect(fromMock).not.toHaveBeenCalled()
    })

    it('returns error when slug is already taken (Req 2.4)', async () => {
      // checkSlugAvailability → slug is taken
      queueResolve({ data: { id: 'other-inv' }, error: null })

      const result = await service.createInvitation('user-456', 'taken-slug', 'My Wedding')

      expect(result.data).toBeNull()
      expect(result.error).toContain('already taken')
    })

    it('returns error on DB insert failure', async () => {
      // checkSlugAvailability → available
      queueResolve({ data: null, error: null })
      // insert → DB error
      queueResolve({ data: null, error: { message: 'insert failed', code: '99999' } })

      const result = await service.createInvitation('user-456', 'valid-slug', 'My Wedding')

      expect(result.data).toBeNull()
      expect(result.error).toBe('insert failed')
    })

    it('returns "already taken" error on unique constraint violation (race condition) (Req 2.3)', async () => {
      // checkSlugAvailability → available (race condition: another request inserts first)
      queueResolve({ data: null, error: null })
      // insert → unique constraint violation
      queueResolve({ data: null, error: { message: 'duplicate key', code: '23505' } })

      const result = await service.createInvitation('user-456', 'raced-slug', 'My Wedding')

      expect(result.data).toBeNull()
      expect(result.error).toContain('already taken')
    })
  })

  // -------------------------------------------------------------------------
  // getInvitationBySlug()
  // -------------------------------------------------------------------------
  describe('getInvitationBySlug()', () => {
    it('returns an invitation when slug is found (Req 13.1, 15.3)', async () => {
      const row = makeInvitationRow({ slug: 'john-jane-2024' })
      queueResolve({ data: row, error: null })

      const result = await service.getInvitationBySlug('john-jane-2024')

      expect(result).not.toBeNull()
      expect(result!.slug).toBe('john-jane-2024')
      expect(result!.id).toBe('inv-123')
    })

    it('returns null when slug is not found (Req 13.2)', async () => {
      queueResolve({ data: null, error: null })

      const result = await service.getInvitationBySlug('nonexistent-slug')

      expect(result).toBeNull()
    })

    it('returns null on DB error', async () => {
      queueResolve({ data: null, error: { message: 'query error' } })

      const result = await service.getInvitationBySlug('some-slug')

      expect(result).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // getInvitationById()
  // -------------------------------------------------------------------------
  describe('getInvitationById()', () => {
    it('returns an invitation when ID is found (Req 15.2)', async () => {
      const row = makeInvitationRow({ id: 'inv-123' })
      queueResolve({ data: row, error: null })

      const result = await service.getInvitationById('inv-123')

      expect(result).not.toBeNull()
      expect(result!.id).toBe('inv-123')
      expect(result!.userId).toBe('user-456')
    })

    it('returns null when ID is not found', async () => {
      queueResolve({ data: null, error: null })

      const result = await service.getInvitationById('nonexistent-id')

      expect(result).toBeNull()
    })

    it('returns null on DB error (RLS rejection simulated) (Req 15.4)', async () => {
      queueResolve({ data: null, error: { message: 'permission denied', code: '42501' } })

      const result = await service.getInvitationById('other-users-inv')

      expect(result).toBeNull()
    })
  })

  // -------------------------------------------------------------------------
  // getUserInvitations()
  // -------------------------------------------------------------------------
  describe('getUserInvitations()', () => {
    it('returns a list of invitations for the user (Req 15.2)', async () => {
      const rows = [
        makeInvitationRow({ id: 'inv-1', slug: 'wedding-one' }),
        makeInvitationRow({ id: 'inv-2', slug: 'wedding-two' }),
      ]
      queueResolve({ data: rows, error: null })

      const result = await service.getUserInvitations('user-456')

      expect(result).toHaveLength(2)
      expect(result[0].id).toBe('inv-1')
      expect(result[1].id).toBe('inv-2')
    })

    it('returns an empty array when user has no invitations', async () => {
      queueResolve({ data: [], error: null })

      const result = await service.getUserInvitations('user-456')

      expect(result).toEqual([])
    })

    it('returns an empty array on DB error', async () => {
      queueResolve({ data: null, error: { message: 'query error' } })

      const result = await service.getUserInvitations('user-456')

      expect(result).toEqual([])
    })
  })

  // -------------------------------------------------------------------------
  // updateInvitation()
  // -------------------------------------------------------------------------
  describe('updateInvitation()', () => {
    it('updates an invitation and returns the updated data on success (Req 15.2)', async () => {
      const updatedRow = makeInvitationRow({ title: 'Updated Title' })
      // No slug change → no availability check; update → select resolves with rows
      queueResolve({ data: [updatedRow], error: null })

      const result = await service.updateInvitation('inv-123', { title: 'Updated Title' })

      expect(result.error).toBeNull()
      expect(result.data).not.toBeNull()
      expect(result.data!.title).toBe('Updated Title')
    })

    it('validates slug format when slug is being updated (Req 2.2)', async () => {
      const result = await service.updateInvitation('inv-123', { slug: 'INVALID SLUG' })

      expect(result.data).toBeNull()
      expect(result.error).toContain('lowercase letters, numbers, and hyphens')
    })

    it('returns error when new slug is already taken (Req 2.4)', async () => {
      // checkSlugAvailability → slug is taken
      queueResolve({ data: { id: 'other-inv' }, error: null })

      const result = await service.updateInvitation('inv-123', { slug: 'taken-slug' })

      expect(result.data).toBeNull()
      expect(result.error).toContain('already taken')
    })

    it('returns conflict error when optimistic locking detects concurrent edit (Req 20.4)', async () => {
      // No slug change, but updatedAt is stale → update matches 0 rows
      queueResolve({ data: [], error: null })

      const result = await service.updateInvitation(
        'inv-123',
        { title: 'Stale Update' },
        '2024-01-01T00:00:00.000Z',
      )

      expect(result.data).toBeNull()
      expect(result.error).toContain('modified by another session')
    })

    it('returns error on DB update failure', async () => {
      queueResolve({ data: null, error: { message: 'update failed', code: '99999' } })

      const result = await service.updateInvitation('inv-123', { title: 'New Title' })

      expect(result.data).toBeNull()
      expect(result.error).toBe('update failed')
    })
  })

  // -------------------------------------------------------------------------
  // deleteInvitation()
  // -------------------------------------------------------------------------
  describe('deleteInvitation()', () => {
    it('deletes an invitation and returns no error on success (Req 15.2)', async () => {
      // deleteInvitation: .from().delete().eq('id', id) — builder is awaited directly
      queueResolve({ error: null })

      const result = await service.deleteInvitation('inv-123')

      expect(result.error).toBeNull()
      expect(fromMock).toHaveBeenCalledWith('invitations')
    })

    it('returns error message when delete fails', async () => {
      queueResolve({ error: { message: 'delete failed' } })

      const result = await service.deleteInvitation('inv-123')

      expect(result.error).toBe('delete failed')
    })
  })

  // -------------------------------------------------------------------------
  // getStatistics()
  // -------------------------------------------------------------------------
  describe('getStatistics()', () => {
    it('returns correct counts from rsvps and comments tables (Req 10.1, 10.2, 10.3)', async () => {
      // getStatistics uses Promise.all with two separate from() calls.
      // Each from() call returns a builder; the chain ends with .eq() which is awaited.
      // Queue two resolved values: one for rsvps, one for comments.
      queueResolve({
        data: [
          { will_attend: true },
          { will_attend: true },
          { will_attend: false },
        ],
        count: 3,
        error: null,
      })
      queueResolve({
        data: [{ id: 'c1' }, { id: 'c2' }],
        count: 2,
        error: null,
      })

      const stats = await service.getStatistics('inv-123')

      expect(stats.totalRSVPs).toBe(3)
      expect(stats.totalGuests).toBe(3)
      expect(stats.totalComments).toBe(2)
      expect(stats.attendingCount).toBe(2)
      expect(stats.notAttendingCount).toBe(1)
    })

    it('returns zero counts when there are no rsvps or comments', async () => {
      queueResolve({ data: [], count: 0, error: null })
      queueResolve({ data: [], count: 0, error: null })

      const stats = await service.getStatistics('inv-123')

      expect(stats.totalRSVPs).toBe(0)
      expect(stats.totalGuests).toBe(0)
      expect(stats.totalComments).toBe(0)
      expect(stats.attendingCount).toBe(0)
      expect(stats.notAttendingCount).toBe(0)
    })
  })
})
