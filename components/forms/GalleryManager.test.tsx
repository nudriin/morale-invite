import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import GalleryManager from './GalleryManager'
import type { Gallery } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const { mockUploadPhoto, mockAddYouTubeVideo, mockDeleteMedia } = vi.hoisted(() => ({
  mockUploadPhoto: vi.fn(),
  mockAddYouTubeVideo: vi.fn(),
  mockDeleteMedia: vi.fn(),
}))

vi.mock('@/lib/services/gallery.service', () => ({
  galleryService: {
    uploadPhoto: mockUploadPhoto,
    addYouTubeVideo: mockAddYouTubeVideo,
    deleteMedia: mockDeleteMedia,
  },
  extractYouTubeVideoId: (input: string) => {
    if (!input) return null
    if (/^[a-zA-Z0-9_-]{11}$/.test(input.trim())) return input.trim()
    try {
      const url = new URL(input)
      if (url.searchParams.has('v')) return url.searchParams.get('v')
      if (url.hostname === 'youtu.be') return url.pathname.slice(1)
    } catch { /* not a URL */ }
    return null
  },
}))

// Mock next/image
vi.mock('next/image', () => ({
  default: ({ src, alt, onClick, ...props }: { src: string; alt: string; onClick?: () => void; [key: string]: unknown }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} onClick={onClick} data-testid="gallery-image" {...props} />
  ),
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeGalleryItem(overrides: Partial<Gallery> = {}): Gallery {
  return {
    id: 'gallery-1',
    invitationId: 'inv-1',
    mediaType: 'photo',
    mediaUrl: 'https://example.com/photo.jpg',
    youtubeVideoId: null,
    displayOrder: 0,
    createdAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

const defaultProps = {
  invitationId: 'inv-1',
  userId: 'user-1',
  initialGallery: [],
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('GalleryManager', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  it('renders the gallery manager with upload and YouTube sections', () => {
    render(<GalleryManager {...defaultProps} />)

    expect(screen.getByRole('heading', { name: /galeri foto & video/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /^unggah foto$/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /tambah video youtube/i })).toBeInTheDocument()
  })

  it('shows empty state when gallery is empty', () => {
    render(<GalleryManager {...defaultProps} />)

    expect(screen.getByText(/galeri masih kosong/i)).toBeInTheDocument()
  })

  it('renders existing gallery items', () => {
    const items = [
      makeGalleryItem({ id: 'g1', mediaUrl: 'https://example.com/photo1.jpg' }),
      makeGalleryItem({ id: 'g2', mediaUrl: 'https://example.com/photo2.jpg' }),
    ]

    render(<GalleryManager {...defaultProps} initialGallery={items} />)

    const images = screen.getAllByTestId('gallery-image')
    expect(images).toHaveLength(2)
  })

  it('renders YouTube video embeds', () => {
    const items = [
      makeGalleryItem({
        id: 'g1',
        mediaType: 'video',
        mediaUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        youtubeVideoId: 'dQw4w9WgXcQ',
      }),
    ]

    render(<GalleryManager {...defaultProps} initialGallery={items} />)

    const iframe = screen.getByTitle('YouTube video')
    expect(iframe).toBeInTheDocument()
    expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/dQw4w9WgXcQ')
  })

  // -------------------------------------------------------------------------
  // Photo upload — Requirements 5.1, 5.2
  // -------------------------------------------------------------------------

  it('uploads a photo and adds it to the gallery', async () => {
    const user = userEvent.setup()
    const newItem = makeGalleryItem({ id: 'new-1' })

    mockUploadPhoto.mockResolvedValue({ data: newItem, error: null })

    render(<GalleryManager {...defaultProps} />)

    const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText(/pilih foto untuk diunggah/i)

    await user.upload(input, file)

    await waitFor(() => {
      expect(mockUploadPhoto).toHaveBeenCalledWith('inv-1', 'user-1', file, 0)
      expect(screen.getByText(/1 foto berhasil diunggah/i)).toBeInTheDocument()
    })
  })

  it('shows error when photo upload fails', async () => {
    const user = userEvent.setup()

    mockUploadPhoto.mockResolvedValue({ data: null, error: 'File size exceeds 2MB limit.' })

    render(<GalleryManager {...defaultProps} />)

    const file = new File(['data'], 'large.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText(/pilih foto untuk diunggah/i)

    await user.upload(input, file)

    await waitFor(() => {
      expect(screen.getByText(/file size exceeds 2mb limit/i)).toBeInTheDocument()
    })
  })

  it('uploads multiple photos at once', async () => {
    const user = userEvent.setup()

    mockUploadPhoto
      .mockResolvedValueOnce({ data: makeGalleryItem({ id: 'g1' }), error: null })
      .mockResolvedValueOnce({ data: makeGalleryItem({ id: 'g2' }), error: null })

    render(<GalleryManager {...defaultProps} />)

    const files = [
      new File(['data1'], 'photo1.jpg', { type: 'image/jpeg' }),
      new File(['data2'], 'photo2.jpg', { type: 'image/jpeg' }),
    ]
    const input = screen.getByLabelText(/pilih foto untuk diunggah/i)

    await user.upload(input, files)

    await waitFor(() => {
      expect(mockUploadPhoto).toHaveBeenCalledTimes(2)
      expect(screen.getByText(/2 foto berhasil diunggah/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // YouTube video — Requirements 5.3, 5.4
  // -------------------------------------------------------------------------

  it('adds a YouTube video with a valid URL', async () => {
    const user = userEvent.setup()
    const newItem = makeGalleryItem({
      id: 'v1',
      mediaType: 'video',
      mediaUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      youtubeVideoId: 'dQw4w9WgXcQ',
    })

    mockAddYouTubeVideo.mockResolvedValue({ data: newItem, error: null })

    render(<GalleryManager {...defaultProps} />)

    const input = screen.getByLabelText(/url youtube/i)
    await user.type(input, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')

    const addButton = screen.getByRole('button', { name: /tambah video/i })
    await user.click(addButton)

    await waitFor(() => {
      expect(mockAddYouTubeVideo).toHaveBeenCalledWith(
        'inv-1',
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        0,
      )
    })
  })

  it('shows error for invalid YouTube URL', async () => {
    const user = userEvent.setup()

    render(<GalleryManager {...defaultProps} />)

    const input = screen.getByLabelText(/url youtube/i)
    await user.type(input, 'not-a-youtube-url')

    const addButton = screen.getByRole('button', { name: /tambah video/i })
    await user.click(addButton)

    await waitFor(() => {
      expect(screen.getByText(/masukkan url youtube atau video id yang valid/i)).toBeInTheDocument()
      expect(mockAddYouTubeVideo).not.toHaveBeenCalled()
    })
  })

  it('shows error when adding YouTube video fails', async () => {
    const user = userEvent.setup()

    mockAddYouTubeVideo.mockResolvedValue({ data: null, error: 'DB error' })

    render(<GalleryManager {...defaultProps} />)

    const input = screen.getByLabelText(/url youtube/i)
    await user.type(input, 'dQw4w9WgXcQ')

    const addButton = screen.getByRole('button', { name: /tambah video/i })
    await user.click(addButton)

    await waitFor(() => {
      expect(screen.getByText(/db error/i)).toBeInTheDocument()
    })
  })

  it('clears YouTube input after successful add', async () => {
    const user = userEvent.setup()
    const newItem = makeGalleryItem({
      id: 'v1',
      mediaType: 'video',
      youtubeVideoId: 'dQw4w9WgXcQ',
    })

    mockAddYouTubeVideo.mockResolvedValue({ data: newItem, error: null })

    render(<GalleryManager {...defaultProps} />)

    const input = screen.getByLabelText(/url youtube/i)
    await user.type(input, 'dQw4w9WgXcQ')

    const addButton = screen.getByRole('button', { name: /tambah video/i })
    await user.click(addButton)

    await waitFor(() => {
      expect(input).toHaveValue('')
    })
  })

  // -------------------------------------------------------------------------
  // Delete — Requirement 5.5
  // -------------------------------------------------------------------------

  it('shows delete confirmation dialog when delete button is clicked', async () => {
    const user = userEvent.setup()
    const items = [makeGalleryItem()]

    render(<GalleryManager {...defaultProps} initialGallery={items} />)

    const deleteButton = screen.getByRole('button', { name: /hapus foto/i })
    await user.click(deleteButton)

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /hapus foto/i })).toBeInTheDocument()
  })

  it('closes dialog when cancel is clicked', async () => {
    const user = userEvent.setup()
    const items = [makeGalleryItem()]

    render(<GalleryManager {...defaultProps} initialGallery={items} />)

    const deleteButton = screen.getByRole('button', { name: /hapus foto/i })
    await user.click(deleteButton)

    const cancelButton = screen.getByRole('button', { name: /batal/i })
    await user.click(cancelButton)

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('deletes gallery item when confirmed', async () => {
    const user = userEvent.setup()
    const items = [makeGalleryItem({ id: 'g1' })]

    mockDeleteMedia.mockResolvedValue({ data: null, error: null })

    render(<GalleryManager {...defaultProps} initialGallery={items} />)

    const deleteButton = screen.getByRole('button', { name: /hapus foto/i })
    await user.click(deleteButton)

    const confirmButton = screen.getByRole('button', { name: /^hapus$/i })
    await user.click(confirmButton)

    await waitFor(() => {
      expect(mockDeleteMedia).toHaveBeenCalledWith('g1')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByText(/galeri masih kosong/i)).toBeInTheDocument()
    })
  })

  it('shows error when delete fails', async () => {
    const user = userEvent.setup()
    const items = [makeGalleryItem()]

    mockDeleteMedia.mockResolvedValue({ data: null, error: 'Delete failed' })

    render(<GalleryManager {...defaultProps} initialGallery={items} />)

    const deleteButton = screen.getByRole('button', { name: /hapus foto/i })
    await user.click(deleteButton)

    const confirmButton = screen.getByRole('button', { name: /^hapus$/i })
    await user.click(confirmButton)

    await waitFor(() => {
      expect(screen.getByText(/delete failed/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Lightbox
  // -------------------------------------------------------------------------

  it('opens lightbox when photo is clicked', async () => {
    const user = userEvent.setup()
    const items = [makeGalleryItem({ mediaUrl: 'https://example.com/photo.jpg' })]

    render(<GalleryManager {...defaultProps} initialGallery={items} />)

    const image = screen.getByTestId('gallery-image')
    await user.click(image)

    expect(screen.getByRole('dialog', { name: /pratinjau foto/i })).toBeInTheDocument()
  })

  it('closes lightbox when close button is clicked', async () => {
    const user = userEvent.setup()
    const items = [makeGalleryItem({ mediaUrl: 'https://example.com/photo.jpg' })]

    render(<GalleryManager {...defaultProps} initialGallery={items} />)

    const image = screen.getByTestId('gallery-image')
    await user.click(image)

    const closeButton = screen.getByRole('button', { name: /tutup pratinjau/i })
    await user.click(closeButton)

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /pratinjau foto/i })).not.toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Gallery count display
  // -------------------------------------------------------------------------

  it('shows gallery item count', () => {
    const items = [
      makeGalleryItem({ id: 'g1' }),
      makeGalleryItem({ id: 'g2' }),
    ]

    render(<GalleryManager {...defaultProps} initialGallery={items} />)

    expect(screen.getByText(/pratinjau galeri \(2 item\)/i)).toBeInTheDocument()
  })
})
