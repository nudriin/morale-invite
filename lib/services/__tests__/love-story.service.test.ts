/**
 * Unit tests for LoveStoryService
 *
 * Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7
 *
 * These tests mock the Supabase browser client and storage service so no
 * real network calls are made.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// ---------------------------------------------------------------------------
// Mocks — use vi.hoisted so variables are available when vi.mock is hoisted
// ---------------------------------------------------------------------------

const { mockUploadImage, mockDeleteImage } = vi.hoisted(() => ({
  mockUploadImage: vi.fn(),
  mockDeleteImage: vi.fn(),
}))

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: vi.fn(),
  }),
}))

vi.mock('@/lib/services/storage.service', () => ({
  storageService: {
    uploadImage: mockUploadImage,
    deleteImage: mockDeleteImage,
  },
  BUCKETS: {
    LOVE_STORY_PHOTOS: 'love-story-photos',
  },
}))

// Import AFTER mocking
import { LoveStoryService } from '../love-story.service'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeLoveStoryRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'story-1',
    invitation_id: 'inv-1',
    photo_url: 'https://example.com/photo.jpg',
    story_date: '2020-06-15',
    title: 'Pertama Kali Bertemu',
    description: 'Kami bertemu di sebuah kafe kecil di Jakarta.',
    display_order: 0,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('LoveStoryService', () => {
  let service: LoveStoryService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new LoveStoryService()
  })

  // -------------------------------------------------------------------------
  // createEntry()
  // -------------------------------------------------------------------------

  describe('createEntry()', () => {
    it('creates an entry without a photo file and returns mapped data (Req 8.1, 8.3)', async () => {
      const row = makeLoveStoryRow()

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

      const result = await service.createEntry('inv-1', 'user-1', {
        storyDate: '2020-06-15',
        title: 'Pertama Kali Bertemu',
        description: 'Kami bertemu di sebuah kafe kecil di Jakarta.',
        photoUrl: 'https://example.com/photo.jpg',
      })

      expect(result.error).toBeNull()
      expect(result.data).not.toBeNull()
      expect(result.data!.id).toBe('story-1')
      expect(result.data!.invitationId).toBe('inv-1')
      expect(result.data!.title).toBe('Pertama Kali Bertemu')
      expect(result.data!.storyDate).toBe('2020-06-15')
      expect(result.data!.description).toBe('Kami bertemu di sebuah kafe kecil di Jakarta.')
      expect(result.data!.photoUrl).toBe('https://example.com/photo.jpg')
      expect(mockUploadImage).not.toHaveBeenCalled()
    })

    it('uploads photo when photoFile is provided (Req 8.2)', async () => {
      const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })
      const row = makeLoveStoryRow({ photo_url: 'https://example.com/uploaded.jpg' })

      mockUploadImage.mockResolvedValue({
        data: 'https://example.com/uploaded.jpg',
        error: null,
      })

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

      const result = await service.createEntry(
        'inv-1',
        'user-1',
        {
          storyDate: '2020-06-15',
          title: 'Pertama Kali Bertemu',
          description: 'Kami bertemu di sebuah kafe kecil di Jakarta.',
        },
        file,
      )

      expect(result.error).toBeNull()
      expect(mockUploadImage).toHaveBeenCalledWith(
        file,
        'love-story-photos',
        'user-1',
        'inv-1',
      )
      expect(result.data!.photoUrl).toBe('https://example.com/uploaded.jpg')
    })

    it('returns error when photo upload fails (Req 8.2)', async () => {
      const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })

      mockUploadImage.mockResolvedValue({ data: null, error: 'Upload failed.' })

      const result = await service.createEntry(
        'inv-1',
        'user-1',
        {
          storyDate: '2020-06-15',
          title: 'Pertama Kali Bertemu',
          description: 'Kami bertemu.',
        },
        file,
      )

      expect(result.data).toBeNull()
      expect(result.error).toBe('Upload failed.')
    })

    it('returns error on DB insert failure (Req 8.1)', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          insert: () => ({
            select: () => ({
              single: () =>
                Promise.resolve({ data: null, error: { message: 'DB insert failed' } }),
            }),
          }),
        }),
      }

      const result = await service.createEntry('inv-1', 'user-1', {
        storyDate: '2020-06-15',
        title: 'Pertama Kali Bertemu',
        description: 'Kami bertemu.',
        photoUrl: 'https://example.com/photo.jpg',
      })

      expect(result.data).toBeNull()
      expect(result.error).toBe('DB insert failed')
    })
  })

  // -------------------------------------------------------------------------
  // updateEntry()
  // -------------------------------------------------------------------------

  describe('updateEntry()', () => {
    it('updates an entry without a new photo (Req 8.4, 8.5)', async () => {
      const updatedRow = makeLoveStoryRow({ title: 'Judul Baru' })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          update: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: [updatedRow], error: null }),
            }),
          }),
        }),
      }

      const result = await service.updateEntry('story-1', { title: 'Judul Baru' })

      expect(result.error).toBeNull()
      expect(result.data!.title).toBe('Judul Baru')
      expect(mockUploadImage).not.toHaveBeenCalled()
    })

    it('uploads new photo when photoFile is provided (Req 8.5)', async () => {
      const file = new File(['data'], 'new-photo.jpg', { type: 'image/jpeg' })
      const updatedRow = makeLoveStoryRow({ photo_url: 'https://example.com/new.jpg' })

      mockUploadImage.mockResolvedValue({
        data: 'https://example.com/new.jpg',
        error: null,
      })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          update: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: [updatedRow], error: null }),
            }),
          }),
        }),
      }

      const result = await service.updateEntry(
        'story-1',
        { title: 'Judul Baru' },
        file,
        'user-1',
        'inv-1',
      )

      expect(result.error).toBeNull()
      expect(mockUploadImage).toHaveBeenCalledWith(
        file,
        'love-story-photos',
        'user-1',
        'inv-1',
      )
      expect(result.data!.photoUrl).toBe('https://example.com/new.jpg')
    })

    it('returns error when photo upload fails during update (Req 8.5)', async () => {
      const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })

      mockUploadImage.mockResolvedValue({ data: null, error: 'Upload failed.' })

      const result = await service.updateEntry(
        'story-1',
        { title: 'Judul Baru' },
        file,
        'user-1',
        'inv-1',
      )

      expect(result.data).toBeNull()
      expect(result.error).toBe('Upload failed.')
    })

    it('returns error when entry not found (Req 8.5)', async () => {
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

      const result = await service.updateEntry('nonexistent', { title: 'Judul Baru' })

      expect(result.data).toBeNull()
      expect(result.error).toContain('not found')
    })

    it('returns error on DB update failure (Req 8.5)', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          update: () => ({
            eq: () => ({
              select: () =>
                Promise.resolve({ data: null, error: { message: 'DB update failed' } }),
            }),
          }),
        }),
      }

      const result = await service.updateEntry('story-1', { title: 'Judul Baru' })

      expect(result.data).toBeNull()
      expect(result.error).toBe('DB update failed')
    })
  })

  // -------------------------------------------------------------------------
  // deleteEntry()
  // -------------------------------------------------------------------------

  describe('deleteEntry()', () => {
    it('deletes an entry and cleans up storage photo (Req 8.6, 8.7)', async () => {
      const row = makeLoveStoryRow({
        photo_url:
          'https://project.supabase.co/storage/v1/object/public/love-story-photos/user-1/inv-1/photo.jpg',
      })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: () => Promise.resolve({ data: row, error: null }),
            }),
          }),
          delete: () => ({
            eq: () => Promise.resolve({ error: null }),
          }),
        }),
      }

      mockDeleteImage.mockResolvedValue({ data: null, error: null })

      const result = await service.deleteEntry('story-1')

      expect(result.error).toBeNull()
      expect(mockDeleteImage).toHaveBeenCalled()
    })

    it('deletes entry without storage cleanup when photo_url is empty (Req 8.6)', async () => {
      const row = makeLoveStoryRow({ photo_url: '' })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: () => Promise.resolve({ data: row, error: null }),
            }),
          }),
          delete: () => ({
            eq: () => Promise.resolve({ error: null }),
          }),
        }),
      }

      const result = await service.deleteEntry('story-1')

      expect(result.error).toBeNull()
      expect(mockDeleteImage).not.toHaveBeenCalled()
    })

    it('returns error when entry not found (Req 8.6)', async () => {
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

      const result = await service.deleteEntry('nonexistent')

      expect(result.data).toBeNull()
      expect(result.error).toContain('not found')
    })

    it('returns error when fetch fails (Req 8.6)', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: () =>
                Promise.resolve({ data: null, error: { message: 'Fetch error' } }),
            }),
          }),
        }),
      }

      const result = await service.deleteEntry('story-1')

      expect(result.data).toBeNull()
      expect(result.error).toBe('Fetch error')
    })

    it('returns error when DB delete fails (Req 8.6)', async () => {
      const row = makeLoveStoryRow()

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              maybeSingle: () => Promise.resolve({ data: row, error: null }),
            }),
          }),
          delete: () => ({
            eq: () => Promise.resolve({ error: { message: 'Delete failed' } }),
          }),
        }),
      }

      const result = await service.deleteEntry('story-1')

      expect(result.data).toBeNull()
      expect(result.error).toBe('Delete failed')
    })
  })

  // -------------------------------------------------------------------------
  // getEntries()
  // -------------------------------------------------------------------------

  describe('getEntries()', () => {
    it('returns entries ordered by story_date ASC (Req 8.1, 8.4)', async () => {
      const rows = [
        makeLoveStoryRow({ id: 's1', story_date: '2018-01-01', title: 'Pertama Bertemu' }),
        makeLoveStoryRow({ id: 's2', story_date: '2019-06-15', title: 'Pertunangan' }),
        makeLoveStoryRow({ id: 's3', story_date: '2020-12-31', title: 'Pernikahan' }),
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

      const result = await service.getEntries('inv-1')

      expect(result).toHaveLength(3)
      expect(result[0].id).toBe('s1')
      expect(result[1].id).toBe('s2')
      expect(result[2].id).toBe('s3')
    })

    it('returns empty array when invitation has no entries (Req 8.1)', async () => {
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

      const result = await service.getEntries('inv-1')

      expect(result).toEqual([])
    })

    it('returns empty array on DB error (Req 8.1)', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () =>
                Promise.resolve({ data: null, error: { message: 'DB error' } }),
            }),
          }),
        }),
      }

      const result = await service.getEntries('inv-1')

      expect(result).toEqual([])
    })

    it('maps all fields correctly (Req 8.3)', async () => {
      const row = makeLoveStoryRow({
        id: 's1',
        invitation_id: 'inv-1',
        photo_url: 'https://example.com/photo.jpg',
        story_date: '2020-06-15',
        title: 'Pertama Kali Bertemu',
        description: 'Kami bertemu di sebuah kafe.',
        display_order: 2,
        created_at: '2024-01-01T00:00:00Z',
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

      const result = await service.getEntries('inv-1')

      expect(result[0]).toEqual({
        id: 's1',
        invitationId: 'inv-1',
        photoUrl: 'https://example.com/photo.jpg',
        storyDate: '2020-06-15',
        title: 'Pertama Kali Bertemu',
        description: 'Kami bertemu di sebuah kafe.',
        displayOrder: 2,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-06-01T00:00:00Z',
      })
    })
  })
})
