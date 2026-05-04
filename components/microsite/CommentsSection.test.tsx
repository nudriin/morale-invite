/**
 * Tests for CommentsSection microsite component
 * Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CommentsSection from './CommentsSection'
import type { Invitation } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const { mockInsert, mockSelect, mockEq, mockOrder, mockFrom } = vi.hoisted(() => {
  const mockOrder = vi.fn()
  const mockEq = vi.fn()
  const mockSelect = vi.fn()
  const mockInsert = vi.fn()
  const mockFrom = vi.fn()
  return { mockInsert, mockSelect, mockEq, mockOrder, mockFrom }
})

vi.mock('@/lib/supabase/client', () => ({
  createClient: vi.fn(() => ({
    from: mockFrom,
  })),
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeInvitation(overrides: Partial<Invitation> = {}): Invitation {
  return {
    id: 'inv-1',
    userId: 'user-1',
    slug: 'budi-ani',
    title: 'Pernikahan Budi & Ani',
    themeId: null,
    isPublished: true,
    mempelai1Name: 'Budi Santoso',
    mempelai2Name: 'Ani Rahayu',
    subtitle: null,
    couplePhotoUrl: null,
    socialMedia: {},
    settings: {
      language: 'id',
      headingFont: 'Playfair Display',
      contentFont: 'Inter',
      fontSize: 'medium',
      coverImageUrl: '',
      openingMessage: '',
      closingMessage: '',
      whatsappTemplate: '',
    },
    musicConfig: { source: 'library', libraryTrackId: null, youtubeVideoId: null },
    commentsEnabled: true,
    commentsPublic: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeEach(() => {
  vi.clearAllMocks()

  // Default: empty comments list
  mockOrder.mockResolvedValue({ data: [], error: null })
  mockEq.mockReturnValue({ order: mockOrder, eq: mockEq })
  mockSelect.mockReturnValue({ eq: mockEq })
  mockInsert.mockResolvedValue({ error: null })
  mockFrom.mockReturnValue({ select: mockSelect, insert: mockInsert })
})

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('CommentsSection', () => {
  // -------------------------------------------------------------------------
  // Visibility based on commentsEnabled
  // -------------------------------------------------------------------------

  it('renders nothing when commentsEnabled is false', () => {
    const { container } = render(
      <CommentsSection invitation={makeInvitation({ commentsEnabled: false })} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders comment form when commentsEnabled is true', () => {
    render(<CommentsSection invitation={makeInvitation({ commentsEnabled: true })} />)
    expect(screen.getByLabelText(/Nama/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Ucapan & Doa/i)).toBeInTheDocument()
  })

  it('renders section heading', () => {
    render(<CommentsSection invitation={makeInvitation()} />)
    expect(screen.getByRole('heading', { name: /Ucapan/i })).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Form validation
  // -------------------------------------------------------------------------

  it('shows error when name is empty on submit', async () => {
    const user = userEvent.setup()
    render(<CommentsSection invitation={makeInvitation()} />)

    await user.click(screen.getByRole('button', { name: /Kirim Ucapan/i }))

    await waitFor(() => {
      expect(screen.getByText(/Nama wajib diisi/i)).toBeInTheDocument()
    })
  })

  it('shows error when message is empty on submit', async () => {
    const user = userEvent.setup()
    render(<CommentsSection invitation={makeInvitation()} />)

    await user.type(screen.getByLabelText(/^Nama/i), 'Budi Santoso')
    await user.click(screen.getByRole('button', { name: /Kirim Ucapan/i }))

    await waitFor(() => {
      expect(screen.getByText(/Pesan wajib diisi/i)).toBeInTheDocument()
    })
  })

  it('does not submit when validation fails', async () => {
    const user = userEvent.setup()
    render(<CommentsSection invitation={makeInvitation()} />)

    await user.click(screen.getByRole('button', { name: /Kirim Ucapan/i }))

    await waitFor(() => {
      expect(mockInsert).not.toHaveBeenCalled()
    })
  })

  // -------------------------------------------------------------------------
  // Form submission
  // -------------------------------------------------------------------------

  it('submits to Supabase comments table with correct data', async () => {
    const user = userEvent.setup()
    render(<CommentsSection invitation={makeInvitation()} />)

    await user.type(screen.getByLabelText(/^Nama/i), 'Budi Santoso')
    await user.type(screen.getByLabelText(/Ucapan & Doa/i), 'Semoga bahagia selalu!')
    await user.click(screen.getByRole('button', { name: /Kirim Ucapan/i }))

    await waitFor(() => {
      expect(mockFrom).toHaveBeenCalledWith('comments')
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          invitation_id: 'inv-1',
          guest_name: 'Budi Santoso',
          message: 'Semoga bahagia selalu!',
        })
      )
    })
  })

  it('shows success message after successful submission', async () => {
    const user = userEvent.setup()
    render(<CommentsSection invitation={makeInvitation()} />)

    await user.type(screen.getByLabelText(/^Nama/i), 'Budi Santoso')
    await user.type(screen.getByLabelText(/Ucapan & Doa/i), 'Semoga bahagia selalu!')
    await user.click(screen.getByRole('button', { name: /Kirim Ucapan/i }))

    await waitFor(() => {
      expect(screen.getByText(/berhasil dikirim/i)).toBeInTheDocument()
    })
  })

  it('shows error message when submission fails', async () => {
    mockInsert.mockResolvedValue({ error: { message: 'DB error' } })

    const user = userEvent.setup()
    render(<CommentsSection invitation={makeInvitation()} />)

    await user.type(screen.getByLabelText(/^Nama/i), 'Budi Santoso')
    await user.type(screen.getByLabelText(/Ucapan & Doa/i), 'Semoga bahagia!')
    await user.click(screen.getByRole('button', { name: /Kirim Ucapan/i }))

    await waitFor(() => {
      expect(screen.getByText(/Gagal mengirim ucapan/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Comments display
  // -------------------------------------------------------------------------

  it('loads and displays approved comments when commentsPublic is true', async () => {
    mockOrder.mockResolvedValue({
      data: [
        {
          id: 'c1',
          invitation_id: 'inv-1',
          guest_name: 'Ani Wijaya',
          message: 'Selamat menempuh hidup baru!',
          is_approved: true,
          created_at: '2024-06-01T10:00:00Z',
        },
      ],
      error: null,
    })

    render(<CommentsSection invitation={makeInvitation({ commentsPublic: true })} />)

    await waitFor(() => {
      expect(screen.getByText('Ani Wijaya')).toBeInTheDocument()
      expect(screen.getByText('Selamat menempuh hidup baru!')).toBeInTheDocument()
    })
  })

  it('does not show comments list when commentsPublic is false', async () => {
    mockOrder.mockResolvedValue({
      data: [
        {
          id: 'c1',
          invitation_id: 'inv-1',
          guest_name: 'Ani Wijaya',
          message: 'Selamat!',
          is_approved: true,
          created_at: '2024-06-01T10:00:00Z',
        },
      ],
      error: null,
    })

    render(
      <CommentsSection
        invitation={makeInvitation({ commentsEnabled: true, commentsPublic: false })}
      />
    )

    // Wait a tick to ensure any async effects have run
    await waitFor(() => {
      expect(screen.queryByText('Ani Wijaya')).not.toBeInTheDocument()
    })
  })

  it('shows comment count when commentsPublic is true', async () => {
    mockOrder.mockResolvedValue({
      data: [
        {
          id: 'c1',
          invitation_id: 'inv-1',
          guest_name: 'Tamu 1',
          message: 'Ucapan 1',
          is_approved: true,
          created_at: '2024-06-01T10:00:00Z',
        },
        {
          id: 'c2',
          invitation_id: 'inv-1',
          guest_name: 'Tamu 2',
          message: 'Ucapan 2',
          is_approved: true,
          created_at: '2024-06-01T11:00:00Z',
        },
      ],
      error: null,
    })

    render(<CommentsSection invitation={makeInvitation({ commentsPublic: true })} />)

    await waitFor(() => {
      expect(screen.getByText(/2 ucapan/i)).toBeInTheDocument()
    })
  })

  it('shows empty state when no comments', async () => {
    render(<CommentsSection invitation={makeInvitation({ commentsPublic: true })} />)

    await waitFor(() => {
      expect(screen.getByText(/Belum ada ucapan/i)).toBeInTheDocument()
    })
  })
})
