import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import StatisticsCards from './StatisticsCards'
import type { Statistics } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const { mockGetStatistics } = vi.hoisted(() => ({
  mockGetStatistics: vi.fn(),
}))

vi.mock('@/lib/services/statistics.service', () => ({
  statisticsService: {
    getStatistics: mockGetStatistics,
  },
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeStats(overrides: Partial<Statistics> = {}): Statistics {
  return {
    totalGuests: 10,
    totalRSVPs: 10,
    totalComments: 5,
    attendingCount: 8,
    notAttendingCount: 2,
    ...overrides,
  }
}

const defaultProps = { invitationId: 'inv-1' }

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('StatisticsCards', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Default: resolve immediately with base stats
    mockGetStatistics.mockResolvedValue(makeStats())
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // -------------------------------------------------------------------------
  // Loading state
  // -------------------------------------------------------------------------

  it('shows loading skeleton when no initialStats provided and fetch is pending', () => {
    // Never resolves — keeps loading state
    mockGetStatistics.mockReturnValue(new Promise(() => {}))

    render(<StatisticsCards {...defaultProps} />)

    expect(screen.getByLabelText(/memuat statistik/i)).toBeInTheDocument()
  })

  it('does not show loading skeleton when initialStats is provided', () => {
    // Never resolves — but initialStats bypasses loading
    mockGetStatistics.mockReturnValue(new Promise(() => {}))

    render(<StatisticsCards {...defaultProps} initialStats={makeStats()} />)

    expect(screen.queryByLabelText(/memuat statistik/i)).not.toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Stat card labels — Requirements 10.1–10.4
  // -------------------------------------------------------------------------

  it('displays all four stat card labels after loading', async () => {
    render(<StatisticsCards {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Total RSVP')).toBeInTheDocument()
      expect(screen.getByText('Hadir')).toBeInTheDocument()
      expect(screen.getByText('Tidak Hadir')).toBeInTheDocument()
      expect(screen.getByText('Komentar')).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Stat values — Requirements 10.1, 10.2, 10.3, 10.4
  // -------------------------------------------------------------------------

  it('displays totalRSVPs count (Req 10.2)', async () => {
    mockGetStatistics.mockResolvedValue(
      makeStats({ totalRSVPs: 42, attendingCount: 35, notAttendingCount: 7, totalComments: 3 }),
    )

    render(<StatisticsCards {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('42')).toBeInTheDocument()
    })
  })

  it('displays attendingCount (Req 10.4)', async () => {
    mockGetStatistics.mockResolvedValue(
      makeStats({ totalRSVPs: 100, attendingCount: 77, notAttendingCount: 23, totalComments: 1 }),
    )

    render(<StatisticsCards {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('77')).toBeInTheDocument()
    })
  })

  it('displays notAttendingCount (Req 10.4)', async () => {
    mockGetStatistics.mockResolvedValue(
      makeStats({ totalRSVPs: 50, attendingCount: 45, notAttendingCount: 5, totalComments: 1 }),
    )

    render(<StatisticsCards {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument()
    })
  })

  it('displays totalComments count (Req 10.3)', async () => {
    mockGetStatistics.mockResolvedValue(
      makeStats({ totalRSVPs: 10, attendingCount: 8, notAttendingCount: 2, totalComments: 99 }),
    )

    render(<StatisticsCards {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('99')).toBeInTheDocument()
    })
  })

  it('renders stats from initialStats immediately (before fetch completes)', () => {
    // Fetch never resolves — but initialStats should show immediately
    mockGetStatistics.mockReturnValue(new Promise(() => {}))

    const stats = makeStats({ totalRSVPs: 25, attendingCount: 20, notAttendingCount: 5, totalComments: 3 })
    render(<StatisticsCards {...defaultProps} initialStats={stats} />)

    // Values visible immediately without waiting
    expect(screen.getByText('25')).toBeInTheDocument()
    expect(screen.getByText('20')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Auto-refresh — Requirement 10.5
  // -------------------------------------------------------------------------

  it('auto-refreshes statistics every 30 seconds (Req 10.5)', async () => {
    vi.useFakeTimers()

    mockGetStatistics
      .mockResolvedValueOnce(makeStats({ totalRSVPs: 10 }))
      .mockResolvedValueOnce(makeStats({ totalRSVPs: 15 }))

    render(<StatisticsCards {...defaultProps} />)

    // Initial fetch
    await act(async () => { await Promise.resolve() })
    expect(mockGetStatistics).toHaveBeenCalledTimes(1)

    // Advance 30 seconds to trigger auto-refresh
    await act(async () => {
      vi.advanceTimersByTime(30_000)
      await Promise.resolve()
    })

    expect(mockGetStatistics).toHaveBeenCalledTimes(2)
  })

  // -------------------------------------------------------------------------
  // Error handling
  // -------------------------------------------------------------------------

  it('shows error message when fetch fails (Req 10.5)', async () => {
    mockGetStatistics.mockRejectedValue(new Error('Network error'))

    render(<StatisticsCards {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(screen.getByText(/gagal memuat statistik/i)).toBeInTheDocument()
    })
  })

  it('calls getStatistics with the correct invitationId', async () => {
    render(<StatisticsCards invitationId="inv-abc" />)

    await waitFor(() => {
      expect(mockGetStatistics).toHaveBeenCalledWith('inv-abc')
    })
  })
})
