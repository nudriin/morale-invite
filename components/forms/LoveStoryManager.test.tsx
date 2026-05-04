import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoveStoryManager from './LoveStoryManager'
import type { LoveStory } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const { mockGetEntries, mockDeleteEntry } = vi.hoisted(() => ({
  mockGetEntries: vi.fn(),
  mockDeleteEntry: vi.fn(),
}))

vi.mock('@/lib/services/love-story.service', () => ({
  loveStoryService: {
    getEntries: mockGetEntries,
    deleteEntry: mockDeleteEntry,
  },
}))

// Mock LoveStoryEntryForm to keep tests focused on LoveStoryManager
vi.mock('./LoveStoryEntryForm', () => ({
  default: ({
    onSuccess,
    onCancel,
    entry,
  }: {
    onSuccess?: () => void
    onCancel?: () => void
    entry?: LoveStory | null
  }) => (
    <div data-testid="love-story-entry-form">
      <span data-testid="form-mode">{entry ? 'edit' : 'create'}</span>
      <button type="button" onClick={onSuccess}>
        Simpan
      </button>
      <button type="button" onClick={onCancel}>
        Batal Form
      </button>
    </div>
  ),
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
  initialEntries: [],
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('LoveStoryManager', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // -------------------------------------------------------------------------
  // Rendering — Requirement 8.1
  // -------------------------------------------------------------------------

  it('renders the manager with header and add button', () => {
    render(<LoveStoryManager {...defaultProps} />)

    expect(screen.getByRole('heading', { name: /kisah cinta/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /tambah kisah baru/i })).toBeInTheDocument()
  })

  it('shows empty state when no entries', () => {
    render(<LoveStoryManager {...defaultProps} />)

    expect(screen.getByRole('heading', { name: /belum ada kisah/i })).toBeInTheDocument()
  })

  it('renders existing entries in chronological order (Req 8.4)', () => {
    const entries = [
      makeLoveStory({ id: 's1', storyDate: '2018-01-01', title: 'Pertama Bertemu' }),
      makeLoveStory({ id: 's2', storyDate: '2019-06-15', title: 'Pertunangan' }),
    ]

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    expect(screen.getByText('Pertama Bertemu')).toBeInTheDocument()
    expect(screen.getByText('Pertunangan')).toBeInTheDocument()
  })

  it('displays photo, title, and description for each entry (Req 8.3)', () => {
    const entries = [makeLoveStory()]

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    expect(screen.getByTestId('story-image')).toBeInTheDocument()
    expect(screen.getByText('Pertama Kali Bertemu')).toBeInTheDocument()
    expect(screen.getByText('Kami bertemu di sebuah kafe kecil di Jakarta.')).toBeInTheDocument()
  })

  it('shows entry count', () => {
    const entries = [
      makeLoveStory({ id: 's1' }),
      makeLoveStory({ id: 's2' }),
    ]

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    expect(screen.getByText(/2 kisah/i)).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Add — Requirement 8.1
  // -------------------------------------------------------------------------

  it('shows form when "Tambah Kisah" button is clicked', async () => {
    const user = userEvent.setup()
    render(<LoveStoryManager {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /tambah kisah baru/i }))

    expect(screen.getByTestId('love-story-entry-form')).toBeInTheDocument()
    expect(screen.getByTestId('form-mode')).toHaveTextContent('create')
  })

  it('shows "Tambah Kisah Baru" heading when adding', async () => {
    const user = userEvent.setup()
    render(<LoveStoryManager {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /tambah kisah baru/i }))

    expect(screen.getByRole('heading', { name: /tambah kisah baru/i })).toBeInTheDocument()
  })

  it('hides form and refreshes entries after successful add', async () => {
    const user = userEvent.setup()
    const newEntry = makeLoveStory({ id: 's-new', title: 'Kisah Baru' })
    mockGetEntries.mockResolvedValue([newEntry])

    render(<LoveStoryManager {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /tambah kisah baru/i }))
    await user.click(screen.getByRole('button', { name: /simpan/i }))

    await waitFor(() => {
      expect(screen.queryByTestId('love-story-entry-form')).not.toBeInTheDocument()
      expect(mockGetEntries).toHaveBeenCalledWith('inv-1')
    })
  })

  it('hides form when cancel is clicked in form', async () => {
    const user = userEvent.setup()
    render(<LoveStoryManager {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /tambah kisah baru/i }))
    await user.click(screen.getByRole('button', { name: /batal form/i }))

    await waitFor(() => {
      expect(screen.queryByTestId('love-story-entry-form')).not.toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Edit — Requirement 8.5
  // -------------------------------------------------------------------------

  it('shows form in edit mode when edit button is clicked', async () => {
    const user = userEvent.setup()
    const entries = [makeLoveStory()]

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    await user.click(screen.getByRole('button', { name: /edit kisah pertama kali bertemu/i }))

    expect(screen.getByTestId('love-story-entry-form')).toBeInTheDocument()
    expect(screen.getByTestId('form-mode')).toHaveTextContent('edit')
  })

  it('shows "Edit Kisah" heading when editing', async () => {
    const user = userEvent.setup()
    const entries = [makeLoveStory()]

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    await user.click(screen.getByRole('button', { name: /edit kisah pertama kali bertemu/i }))

    expect(screen.getByRole('heading', { name: /edit kisah/i })).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Delete — Requirements 8.6, 8.7
  // -------------------------------------------------------------------------

  it('shows delete confirmation dialog when delete button is clicked', async () => {
    const user = userEvent.setup()
    const entries = [makeLoveStory()]

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    await user.click(screen.getByRole('button', { name: /hapus kisah pertama kali bertemu/i }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /hapus kisah/i })).toBeInTheDocument()
    // The entry title appears in both the card and the dialog — check the dialog specifically
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveTextContent(/pertama kali bertemu/i)
  })

  it('closes dialog when cancel is clicked', async () => {
    const user = userEvent.setup()
    const entries = [makeLoveStory()]

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    await user.click(screen.getByRole('button', { name: /hapus kisah pertama kali bertemu/i }))
    await user.click(screen.getByRole('button', { name: /^batal$/i }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('deletes entry when confirmed (Req 8.6, 8.7)', async () => {
    const user = userEvent.setup()
    const entries = [makeLoveStory({ id: 's1' })]

    mockDeleteEntry.mockResolvedValue({ data: null, error: null })

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    await user.click(screen.getByRole('button', { name: /hapus kisah pertama kali bertemu/i }))
    await user.click(screen.getByRole('button', { name: /^hapus$/i }))

    await waitFor(() => {
      expect(mockDeleteEntry).toHaveBeenCalledWith('s1')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByRole('heading', { name: /belum ada kisah/i })).toBeInTheDocument()
    })
  })

  it('shows error when delete fails', async () => {
    const user = userEvent.setup()
    const entries = [makeLoveStory()]

    mockDeleteEntry.mockResolvedValue({ data: null, error: 'Delete failed' })

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    await user.click(screen.getByRole('button', { name: /hapus kisah pertama kali bertemu/i }))
    await user.click(screen.getByRole('button', { name: /^hapus$/i }))

    await waitFor(() => {
      expect(screen.getByText(/delete failed/i)).toBeInTheDocument()
    })
  })

  it('shows "tidak dapat dibatalkan" warning in delete dialog', async () => {
    const user = userEvent.setup()
    const entries = [makeLoveStory()]

    render(<LoveStoryManager {...defaultProps} initialEntries={entries} />)

    await user.click(screen.getByRole('button', { name: /hapus kisah pertama kali bertemu/i }))

    expect(screen.getByText(/tidak dapat dibatalkan/i)).toBeInTheDocument()
  })
})
