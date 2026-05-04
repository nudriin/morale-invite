import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  GalleryService,
  validateYouTubeVideoId,
  extractYouTubeVideoId,
} from '../gallery.service'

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
    GALLERY_PHOTOS: 'gallery-photos',
  },
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeGalleryRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'gallery-1',
    invitation_id: 'inv-1',
    media_type: 'photo',
    media_url: 'https://example.com/photo.jpg',
    youtube_video_id: null,
    display_order: 0,
    created_at: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// validateYouTubeVideoId
// ---------------------------------------------------------------------------

describe('validateYouTubeVideoId', () => {
  it('returns true for a valid 11-char video ID', () => {
    expect(validateYouTubeVideoId('dQw4w9WgXcQ')).toBe(true)
  })

  it('returns true for IDs with hyphens and underscores', () => {
    expect(validateYouTubeVideoId('abc-def_ghi')).toBe(true) // 11 chars
  })

  it('returns false for IDs shorter than 11 chars', () => {
    expect(validateYouTubeVideoId('short')).toBe(false)
  })

  it('returns false for IDs longer than 11 chars', () => {
    expect(validateYouTubeVideoId('toolongvideoid')).toBe(false)
  })

  it('returns false for empty string', () => {
    expect(validateYouTubeVideoId('')).toBe(false)
  })

  it('returns false for IDs with invalid characters', () => {
    expect(validateYouTubeVideoId('dQw4w9WgX!@')).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// extractYouTubeVideoId
// ---------------------------------------------------------------------------

describe('extractYouTubeVideoId', () => {
  it('returns the raw ID when given a valid 11-char video ID', () => {
    expect(extractYouTubeVideoId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('extracts ID from youtube.com/watch?v= URL', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('extracts ID from youtu.be short URL', () => {
    expect(extractYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('extracts ID from youtube.com/embed/ URL', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('returns null for an invalid URL', () => {
    expect(extractYouTubeVideoId('not-a-url')).toBeNull()
  })

  it('returns null for empty string', () => {
    expect(extractYouTubeVideoId('')).toBeNull()
  })

  it('returns null for a URL without a valid video ID', () => {
    expect(extractYouTubeVideoId('https://www.youtube.com/watch?v=short')).toBeNull()
  })
})

// ---------------------------------------------------------------------------
// GalleryService
// ---------------------------------------------------------------------------

describe('GalleryService', () => {
  let service: GalleryService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new GalleryService()
  })

  // -------------------------------------------------------------------------
  // uploadPhoto
  // -------------------------------------------------------------------------

  describe('uploadPhoto', () => {
    it('uploads photo and creates gallery record on success', async () => {
      const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })
      const row = makeGalleryRow()

      mockUploadImage.mockResolvedValue({ data: 'https://example.com/photo.jpg', error: null })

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

      const result = await service.uploadPhoto('inv-1', 'user-1', file)

      expect(result.error).toBeNull()
      expect(result.data).toMatchObject({
        id: 'gallery-1',
        invitationId: 'inv-1',
        mediaType: 'photo',
        mediaUrl: 'https://example.com/photo.jpg',
        youtubeVideoId: null,
      })
      expect(mockUploadImage).toHaveBeenCalledWith(file, 'gallery-photos', 'user-1', 'inv-1')
    })

    it('returns error when storage upload fails', async () => {
      const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })

      mockUploadImage.mockResolvedValue({ data: null, error: 'Upload failed.' })

      const result = await service.uploadPhoto('inv-1', 'user-1', file)

      expect(result.data).toBeNull()
      expect(result.error).toBe('Upload failed.')
    })

    it('returns error when DB insert fails', async () => {
      const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })

      mockUploadImage.mockResolvedValue({ data: 'https://example.com/photo.jpg', error: null })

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

      const result = await service.uploadPhoto('inv-1', 'user-1', file)

      expect(result.data).toBeNull()
      expect(result.error).toBe('DB error')
    })
  })

  // -------------------------------------------------------------------------
  // addYouTubeVideo
  // -------------------------------------------------------------------------

  describe('addYouTubeVideo', () => {
    it('adds YouTube video with a valid video ID', async () => {
      const row = makeGalleryRow({
        media_type: 'video',
        media_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        youtube_video_id: 'dQw4w9WgXcQ',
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

      const result = await service.addYouTubeVideo('inv-1', 'dQw4w9WgXcQ')

      expect(result.error).toBeNull()
      expect(result.data).toMatchObject({
        mediaType: 'video',
        youtubeVideoId: 'dQw4w9WgXcQ',
      })
    })

    it('adds YouTube video with a full youtube.com URL', async () => {
      const row = makeGalleryRow({
        media_type: 'video',
        media_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        youtube_video_id: 'dQw4w9WgXcQ',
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

      const result = await service.addYouTubeVideo(
        'inv-1',
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      )

      expect(result.error).toBeNull()
      expect(result.data?.youtubeVideoId).toBe('dQw4w9WgXcQ')
    })

    it('adds YouTube video with a youtu.be short URL', async () => {
      const row = makeGalleryRow({
        media_type: 'video',
        media_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        youtube_video_id: 'dQw4w9WgXcQ',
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

      const result = await service.addYouTubeVideo('inv-1', 'https://youtu.be/dQw4w9WgXcQ')

      expect(result.error).toBeNull()
      expect(result.data?.youtubeVideoId).toBe('dQw4w9WgXcQ')
    })

    it('returns error for invalid YouTube URL', async () => {
      const result = await service.addYouTubeVideo('inv-1', 'not-a-youtube-url')

      expect(result.data).toBeNull()
      expect(result.error).toContain('Invalid YouTube URL')
    })

    it('returns error for empty input', async () => {
      const result = await service.addYouTubeVideo('inv-1', '')

      expect(result.data).toBeNull()
      expect(result.error).toContain('Invalid YouTube URL')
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

      const result = await service.addYouTubeVideo('inv-1', 'dQw4w9WgXcQ')

      expect(result.data).toBeNull()
      expect(result.error).toBe('DB error')
    })
  })

  // -------------------------------------------------------------------------
  // deleteMedia
  // -------------------------------------------------------------------------

  describe('deleteMedia', () => {
    it('deletes a photo record and attempts storage cleanup', async () => {
      const row = makeGalleryRow({
        media_url:
          'https://project.supabase.co/storage/v1/object/public/gallery-photos/user-1/inv-1/photo.jpg',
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

      const result = await service.deleteMedia('gallery-1')

      expect(result.error).toBeNull()
      expect(mockDeleteImage).toHaveBeenCalled()
    })

    it('deletes a video record without storage cleanup', async () => {
      const row = makeGalleryRow({
        media_type: 'video',
        media_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        youtube_video_id: 'dQw4w9WgXcQ',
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

      const result = await service.deleteMedia('gallery-1')

      expect(result.error).toBeNull()
      expect(mockDeleteImage).not.toHaveBeenCalled()
    })

    it('returns error when gallery item not found', async () => {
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

      const result = await service.deleteMedia('nonexistent')

      expect(result.data).toBeNull()
      expect(result.error).toBe('Gallery item not found.')
    })

    it('returns error when fetch fails', async () => {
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

      const result = await service.deleteMedia('gallery-1')

      expect(result.data).toBeNull()
      expect(result.error).toBe('Fetch error')
    })
  })

  // -------------------------------------------------------------------------
  // getGallery
  // -------------------------------------------------------------------------

  describe('getGallery', () => {
    it('returns gallery items ordered by display_order', async () => {
      const rows = [
        makeGalleryRow({ id: 'g1', display_order: 0 }),
        makeGalleryRow({ id: 'g2', display_order: 1 }),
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

      const result = await service.getGallery('inv-1')

      expect(result).toHaveLength(2)
      expect(result[0].id).toBe('g1')
      expect(result[1].id).toBe('g2')
    })

    it('returns empty array when invitation has no gallery items', async () => {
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

      const result = await service.getGallery('inv-1')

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

      const result = await service.getGallery('inv-1')

      expect(result).toEqual([])
    })

    it('maps all gallery fields correctly', async () => {
      const row = makeGalleryRow({
        id: 'g1',
        invitation_id: 'inv-1',
        media_type: 'photo',
        media_url: 'https://example.com/photo.jpg',
        youtube_video_id: null,
        display_order: 2,
        created_at: '2024-06-01T00:00:00Z',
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

      const result = await service.getGallery('inv-1')

      expect(result[0]).toEqual({
        id: 'g1',
        invitationId: 'inv-1',
        mediaType: 'photo',
        mediaUrl: 'https://example.com/photo.jpg',
        youtubeVideoId: null,
        displayOrder: 2,
        createdAt: '2024-06-01T00:00:00Z',
      })
    })
  })
})
