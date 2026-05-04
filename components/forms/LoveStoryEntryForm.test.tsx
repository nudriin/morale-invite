import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoveStoryEntryForm from './LoveStoryEntryForm'
import type { LoveStory } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const { mockCreateEntry, mockUpdateEntry } = vi.hoisted(() => ({
  mockCreateEntry: vi.fn(),
  mockUpdateEntry: vi.fn(),
}))

vi.mock('@/lib/services/love-story.service', () => ({
  loveStoryService: {
    createEntry: mockCreateEntry,
    updateEntry: mockUpdateEntry,
  },
}))

// Mock next/image
vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    ...props
  }: {
    src: string
    alt: string
    [key: string]: unknown
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} data-testid="story-image" {...props} />
  ),
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeLoveStory(overrides: Partial<LoveStory> = {}): LoveStory {
  return {
    id: 'story-1',
    invitationId: 'inv-1',
    photoUrl: 'https://example.com/photo.jpg',
    storyDate: '2020-06-15',
    title: 'Pertama Kali Bertemu',
    description: 'Kami bertemu di sebuah kafe kecil di Jakarta.',
    displayOrder: 0,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

const defaultProps = {
  invitationId: 'inv-1',
  userId: 'user-1',
  entry: null,
  onSuccess: vi.fn(),
  onCancel: vi.fn(),
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('LoveStoryEntryForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  it('renders all form fields for a new entry', () => {
    render(<LoveStoryEntryForm {...defaultProps} />)

    expect(screen.getByLabelText(/unggah foto kisah/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/tanggal kisah/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/judul/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/deskripsi/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /tambah kisah/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /batal/i })).toBeInTheDocument()
  })

  it('renders with existing entry values when editing', () => {
    const entry = makeLoveStory()
    render(<LoveStoryEntryForm {...defaultProps} entry={entry} />)

    expect(screen.getByDisplayValue('2020-06-15')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Pertama Kali Bertemu')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Kami bertemu di sebuah kafe kecil di Jakarta.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /perbarui/i })).toBeInTheDocument()
  })

  it('shows existing photo preview when editing', () => {
    const entry = makeLoveStory()
    render(<LoveStoryEntryForm {...defaultProps} entry={entry} />)

    const img = screen.getByTestId('story-image')
    expect(img).toHaveAttribute('src', 'https://example.com/photo.jpg')
  })

  it('shows photo as required for new entry', () => {
    render(<LoveStoryEntryForm {...defaultProps} />)

    // The photo label should have a required asterisk (no "opsional" text)
    expect(screen.queryByText(/opsional/i)).not.toBeInTheDocument()
  })

  it('shows photo as optional when editing', () => {
    const entry = makeLoveStory()
    render(<LoveStoryEntryForm {...defaultProps} entry={entry} />)

    expect(screen.getByText(/opsional/i)).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Validation — Requirements 8.1, 8.3
  // -------------------------------------------------------------------------

  it('shows validation errors when submitting empty form', async () => {
    const user = userEvent.setup()
    render(<LoveStoryEntryForm {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /tambah kisah/i }))

    await waitFor(() => {
      expect(screen.getByText(/tanggal kisah wajib diisi/i)).toBeInTheDocument()
      expect(screen.getByText(/judul wajib diisi/i)).toBeInTheDocument()
      expect(screen.getByText(/deskripsi wajib diisi/i)).toBeInTheDocument()
    })
  })

  it('shows photo required error when creating without a photo', async () => {
    const user = userEvent.setup()
    render(<LoveStoryEntryForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/tanggal kisah/i), '2020-06-15')
    await user.type(screen.getByLabelText(/judul/i), 'Pertama Bertemu')
    await user.type(screen.getByLabelText(/deskripsi/i), 'Kami bertemu.')

    await user.click(screen.getByRole('button', { name: /tambah kisah/i }))

    await waitFor(() => {
      expect(screen.getByText(/foto wajib diunggah/i)).toBeInTheDocument()
    })

    expect(mockCreateEntry).not.toHaveBeenCalled()
  })

  it('shows error for invalid photo type', async () => {
    render(<LoveStoryEntryForm {...defaultProps} />)

    const file = new File(['data'], 'photo.gif', { type: 'image/gif' })
    const input = screen.getByLabelText(/unggah foto kisah/i)

    // Use fireEvent to bypass userEvent's accept attribute filtering
    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    fireEvent.change(input)

    await waitFor(() => {
      expect(screen.getByText(/format foto tidak valid/i)).toBeInTheDocument()
    })
  })

  it('shows error for photo exceeding 2 MB', async () => {
    render(<LoveStoryEntryForm {...defaultProps} />)

    // Create a file larger than 2 MB
    const largeData = new Uint8Array(3 * 1024 * 1024)
    const file = new File([largeData], 'large.jpg', { type: 'image/jpeg' })
    const input = screen.getByLabelText(/unggah foto kisah/i)

    // Use fireEvent to bypass userEvent's size limitations
    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    fireEvent.change(input)

    await waitFor(() => {
      expect(screen.getByText(/ukuran foto melebihi batas 2 mb/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Create — Requirement 8.1, 8.2
  // -------------------------------------------------------------------------

  it('calls createEntry with correct data and photo file', async () => {
    const user = userEvent.setup()
    mockCreateEntry.mockResolvedValue({ data: makeLoveStory(), error: null })

    render(<LoveStoryEntryForm {...defaultProps} />)

    const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })
    await user.upload(screen.getByLabelText(/unggah foto kisah/i), file)

    await user.type(screen.getByLabelText(/tanggal kisah/i), '2020-06-15')
    await user.type(screen.getByLabelText(/judul/i), 'Pertama Bertemu')
    await user.type(screen.getByLabelText(/deskripsi/i), 'Kami bertemu.')

    await user.click(screen.getByRole('button', { name: /tambah kisah/i }))

    await waitFor(() => {
      expect(mockCreateEntry).toHaveBeenCalledWith(
        'inv-1',
        'user-1',
        expect.objectContaining({
          storyDate: '2020-06-15',
          title: 'Pertama Bertemu',
          description: 'Kami bertemu.',
        }),
        file,
      )
    })
  })

  it('calls onSuccess after successful create', async () => {
    const user = userEvent.setup()
    const onSuccess = vi.fn()
    mockCreateEntry.mockResolvedValue({ data: makeLoveStory(), error: null })

    render(<LoveStoryEntryForm {...defaultProps} onSuccess={onSuccess} />)

    const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })
    await user.upload(screen.getByLabelText(/unggah foto kisah/i), file)
    await user.type(screen.getByLabelText(/tanggal kisah/i), '2020-06-15')
    await user.type(screen.getByLabelText(/judul/i), 'Pertama Bertemu')
    await user.type(screen.getByLabelText(/deskripsi/i), 'Kami bertemu.')

    await user.click(screen.getByRole('button', { name: /tambah kisah/i }))

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled()
    })
  })

  it('shows save error when createEntry fails', async () => {
    const user = userEvent.setup()
    mockCreateEntry.mockResolvedValue({ data: null, error: 'DB error' })

    render(<LoveStoryEntryForm {...defaultProps} />)

    const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })
    await user.upload(screen.getByLabelText(/unggah foto kisah/i), file)
    await user.type(screen.getByLabelText(/tanggal kisah/i), '2020-06-15')
    await user.type(screen.getByLabelText(/judul/i), 'Pertama Bertemu')
    await user.type(screen.getByLabelText(/deskripsi/i), 'Kami bertemu.')

    await user.click(screen.getByRole('button', { name: /tambah kisah/i }))

    await waitFor(() => {
      expect(screen.getByText(/db error/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Update — Requirement 8.4, 8.5
  // -------------------------------------------------------------------------

  it('calls updateEntry when editing an existing entry', async () => {
    const user = userEvent.setup()
    const entry = makeLoveStory()
    mockUpdateEntry.mockResolvedValue({ data: entry, error: null })

    render(<LoveStoryEntryForm {...defaultProps} entry={entry} />)

    // Clear and retype title
    const titleInput = screen.getByLabelText(/judul/i)
    await user.clear(titleInput)
    await user.type(titleInput, 'Judul Baru')

    await user.click(screen.getByRole('button', { name: /perbarui/i }))

    await waitFor(() => {
      expect(mockUpdateEntry).toHaveBeenCalledWith(
        'story-1',
        expect.objectContaining({ title: 'Judul Baru' }),
        undefined,
        'user-1',
        'inv-1',
      )
    })
  })

  it('allows editing without uploading a new photo (Req 8.5)', async () => {
    const user = userEvent.setup()
    const entry = makeLoveStory()
    mockUpdateEntry.mockResolvedValue({ data: entry, error: null })

    render(<LoveStoryEntryForm {...defaultProps} entry={entry} />)

    await user.click(screen.getByRole('button', { name: /perbarui/i }))

    await waitFor(() => {
      expect(mockUpdateEntry).toHaveBeenCalled()
    })
  })

  it('calls onSuccess after successful update', async () => {
    const user = userEvent.setup()
    const entry = makeLoveStory()
    const onSuccess = vi.fn()
    mockUpdateEntry.mockResolvedValue({ data: entry, error: null })

    render(<LoveStoryEntryForm {...defaultProps} entry={entry} onSuccess={onSuccess} />)

    await user.click(screen.getByRole('button', { name: /perbarui/i }))

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled()
    })
  })

  // -------------------------------------------------------------------------
  // Cancel
  // -------------------------------------------------------------------------

  it('calls onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()

    render(<LoveStoryEntryForm {...defaultProps} onCancel={onCancel} />)

    await user.click(screen.getByRole('button', { name: /batal/i }))

    expect(onCancel).toHaveBeenCalled()
  })

  // -------------------------------------------------------------------------
  // Photo preview
  // -------------------------------------------------------------------------

  it('shows photo preview after selecting a valid file', async () => {
    const user = userEvent.setup()
    render(<LoveStoryEntryForm {...defaultProps} />)

    const file = new File(['data'], 'photo.jpg', { type: 'image/jpeg' })
    await user.upload(screen.getByLabelText(/unggah foto kisah/i), file)

    await waitFor(() => {
      expect(screen.getByTestId('story-image')).toBeInTheDocument()
    })
  })

  it('removes photo preview when remove button is clicked', async () => {
    const user = userEvent.setup()
    const entry = makeLoveStory()
    render(<LoveStoryEntryForm {...defaultProps} entry={entry} />)

    // Photo preview should be visible
    expect(screen.getByTestId('story-image')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /hapus foto/i }))

    await waitFor(() => {
      expect(screen.queryByTestId('story-image')).not.toBeInTheDocument()
    })
  })
})
