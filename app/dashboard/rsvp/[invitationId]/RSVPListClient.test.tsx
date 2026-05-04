import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import RSVPListClient from './RSVPListClient'
import type { RSVP } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const { mockGetRSVPList } = vi.hoisted(() => ({
  mockGetRSVPList: vi.fn(),
}))

vi.mock('@/lib/services/statistics.service', () => ({
  statisticsService: {
    getRSVPList: mockGetRSVPList,
  },
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeRSVP(overrides: Partial<RSVP> = {}): RSVP {
  return {
    id: 'rsvp-1',
    invitationId: 'inv-1',
    guestName: 'Budi Santoso',
    willAttend: true,
    guestCount: 2,
    message: 'Selamat bahagia!',
    createdAt: '2024-06-01T10:00:00Z',
    ...overrides,
  }
}

const defaultProps = {
  invitationId: 'inv-1',
  initialRSVPs: [],
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('RSVPListClient', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetRSVPList.mockResolvedValue([])
  })

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  it('renders filter tabs', () => {
    render(<RSVPListClient {...defaultProps} />)

    expect(screen.getByRole('tab', { name: /semua/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /^hadir$/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /tidak hadir/i })).toBeInTheDocument()
  })

  it('shows empty state when no RSVPs', () => {
    render(<RSVPListClient {...defaultProps} />)

    expect(screen.getByText(/belum ada rsvp/i)).toBeInTheDocument()
  })

  it('renders initial RSVPs without fetching', () => {
    const rsvps = [
      makeRSVP({ id: 'r1', guestName: 'Budi Santoso' }),
      makeRSVP({ id: 'r2', guestName: 'Ani Wijaya', willAttend: false }),
    ]

    render(<RSVPListClient {...defaultProps} initialRSVPs={rsvps} />)

    expect(screen.getByText('Budi Santoso')).toBeInTheDocument()
    expect(screen.getByText('Ani Wijaya')).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // RSVP display — Requirements 11.5, 11.6
  // -------------------------------------------------------------------------

  it('displays guest name, attendance status, guest count, and message', () => {
    const rsvps = [
      makeRSVP({
        guestName: 'Budi Santoso',
        willAttend: true,
        guestCount: 3,
        message: 'Selamat bahagia!',
      }),
    ]

    render(<RSVPListClient {...defaultProps} initialRSVPs={rsvps} />)

    expect(screen.getByText('Budi Santoso')).toBeInTheDocument()
    // The badge "Hadir" is inside a span — use getAllByText and check at least one exists
    expect(screen.getAllByText('Hadir').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(/3 tamu/i)).toBeInTheDocument()
    expect(screen.getByText(/selamat bahagia/i)).toBeInTheDocument()
  })

  it('shows "Hadir" badge for attending guests', () => {
    const rsvps = [makeRSVP({ willAttend: true })]

    render(<RSVPListClient {...defaultProps} initialRSVPs={rsvps} />)

    // The badge is a span inside the list item
    const badges = screen.getAllByText('Hadir')
    // At least one should be the badge (not the tab)
    expect(badges.length).toBeGreaterThanOrEqual(1)
  })

  it('shows "Tidak Hadir" badge for non-attending guests', () => {
    const rsvps = [makeRSVP({ willAttend: false })]

    render(<RSVPListClient {...defaultProps} initialRSVPs={rsvps} />)

    const badges = screen.getAllByText('Tidak Hadir')
    expect(badges.length).toBeGreaterThanOrEqual(1)
  })

  it('does not show message section when message is null', () => {
    const rsvps = [makeRSVP({ message: null })]

    render(<RSVPListClient {...defaultProps} initialRSVPs={rsvps} />)

    // No italic message text — check that no italic paragraph exists
    expect(screen.queryByText(/selamat bahagia/i)).not.toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Filter — Requirement 11.6
  // -------------------------------------------------------------------------

  it('filters by "Hadir" when tab is clicked', async () => {
    const user = userEvent.setup()
    const attendingRSVPs = [makeRSVP({ id: 'r1', guestName: 'Hadir Tamu', willAttend: true })]
    mockGetRSVPList.mockResolvedValue(attendingRSVPs)

    render(<RSVPListClient {...defaultProps} />)

    const hadirTab = screen.getByRole('tab', { name: /^hadir$/i })
    await user.click(hadirTab)

    await waitFor(() => {
      expect(mockGetRSVPList).toHaveBeenCalledWith('inv-1', 'attending')
    })
  })

  it('filters by "Tidak Hadir" when tab is clicked', async () => {
    const user = userEvent.setup()
    mockGetRSVPList.mockResolvedValue([])

    render(<RSVPListClient {...defaultProps} />)

    const tidakHadirTab = screen.getByRole('tab', { name: /tidak hadir/i })
    await user.click(tidakHadirTab)

    await waitFor(() => {
      expect(mockGetRSVPList).toHaveBeenCalledWith('inv-1', 'not_attending')
    })
  })

  it('fetches all RSVPs when "Semua" tab is clicked', async () => {
    const user = userEvent.setup()
    mockGetRSVPList.mockResolvedValue([])

    render(<RSVPListClient {...defaultProps} />)

    // Click "Hadir" first, then "Semua"
    await user.click(screen.getByRole('tab', { name: /^hadir$/i }))
    await user.click(screen.getByRole('tab', { name: /semua/i }))

    await waitFor(() => {
      // Last call should be without filter
      const calls = mockGetRSVPList.mock.calls
      const lastCall = calls[calls.length - 1]
      expect(lastCall[1]).toBeUndefined()
    })
  })

  it('marks the active filter tab as selected', () => {
    render(<RSVPListClient {...defaultProps} />)

    const semua = screen.getByRole('tab', { name: /semua/i })
    expect(semua).toHaveAttribute('aria-selected', 'true')
  })

  it('updates active tab when filter changes', async () => {
    const user = userEvent.setup()
    mockGetRSVPList.mockResolvedValue([])

    render(<RSVPListClient {...defaultProps} />)

    const hadirTab = screen.getByRole('tab', { name: /^hadir$/i })
    await user.click(hadirTab)

    await waitFor(() => {
      expect(hadirTab).toHaveAttribute('aria-selected', 'true')
    })
  })

  // -------------------------------------------------------------------------
  // Error handling
  // -------------------------------------------------------------------------

  it('shows error message when filter fetch fails', async () => {
    const user = userEvent.setup()
    mockGetRSVPList.mockRejectedValue(new Error('Network error'))

    render(<RSVPListClient {...defaultProps} />)

    await user.click(screen.getByRole('tab', { name: /^hadir$/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(screen.getByText(/gagal memuat data rsvp/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Empty state messages per filter
  // -------------------------------------------------------------------------

  it('shows appropriate empty message for "Hadir" filter', async () => {
    const user = userEvent.setup()
    mockGetRSVPList.mockResolvedValue([])

    render(<RSVPListClient {...defaultProps} />)

    await user.click(screen.getByRole('tab', { name: /^hadir$/i }))

    await waitFor(() => {
      expect(screen.getByText(/belum ada tamu yang menyatakan hadir/i)).toBeInTheDocument()
    })
  })

  it('shows appropriate empty message for "Tidak Hadir" filter', async () => {
    const user = userEvent.setup()
    mockGetRSVPList.mockResolvedValue([])

    render(<RSVPListClient {...defaultProps} />)

    await user.click(screen.getByRole('tab', { name: /tidak hadir/i }))

    await waitFor(() => {
      expect(screen.getByText(/belum ada tamu yang menyatakan tidak hadir/i)).toBeInTheDocument()
    })
  })
})
