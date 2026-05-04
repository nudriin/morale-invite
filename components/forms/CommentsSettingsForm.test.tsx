import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CommentsSettingsForm from './CommentsSettingsForm'

// ---------------------------------------------------------------------------
// Mocks — use vi.hoisted so variables are available when vi.mock is hoisted
// ---------------------------------------------------------------------------

const { mockUpdateInvitation } = vi.hoisted(() => ({
  mockUpdateInvitation: vi.fn(),
}))

vi.mock('@/lib/services/invitation.service', () => ({
  invitationService: {
    updateInvitation: mockUpdateInvitation,
  },
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const defaultProps = {
  invitationId: 'inv-1',
  initialCommentsEnabled: true,
  initialCommentsPublic: true,
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('CommentsSettingsForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUpdateInvitation.mockResolvedValue({ data: {}, error: null })
  })

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  it('renders both toggle switches', () => {
    render(<CommentsSettingsForm {...defaultProps} />)

    expect(screen.getByRole('switch', { name: /aktifkan komentar/i })).toBeInTheDocument()
    expect(
      screen.getByRole('switch', { name: /tampilkan komentar secara publik/i }),
    ).toBeInTheDocument()
  })

  it('reflects initial commentsEnabled state', () => {
    render(<CommentsSettingsForm {...defaultProps} initialCommentsEnabled={true} />)

    const toggle = screen.getByRole('switch', { name: /aktifkan komentar/i })
    expect(toggle).toHaveAttribute('aria-checked', 'true')
  })

  it('reflects initial commentsEnabled=false state', () => {
    render(<CommentsSettingsForm {...defaultProps} initialCommentsEnabled={false} />)

    const toggle = screen.getByRole('switch', { name: /aktifkan komentar/i })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
  })

  it('reflects initial commentsPublic state', () => {
    render(<CommentsSettingsForm {...defaultProps} initialCommentsPublic={true} />)

    const toggle = screen.getByRole('switch', { name: /tampilkan komentar secara publik/i })
    expect(toggle).toHaveAttribute('aria-checked', 'true')
  })

  it('reflects initial commentsPublic=false state', () => {
    render(<CommentsSettingsForm {...defaultProps} initialCommentsPublic={false} />)

    const toggle = screen.getByRole('switch', { name: /tampilkan komentar secara publik/i })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
  })

  // -------------------------------------------------------------------------
  // Toggle behavior - Requirement 7.1
  // -------------------------------------------------------------------------

  it('toggles commentsEnabled and immediately saves', async () => {
    const user = userEvent.setup()
    render(<CommentsSettingsForm {...defaultProps} initialCommentsEnabled={true} />)

    const toggle = screen.getByRole('switch', { name: /aktifkan komentar/i })
    await user.click(toggle)

    await waitFor(() => {
      expect(mockUpdateInvitation).toHaveBeenCalledWith(
        'inv-1',
        expect.objectContaining({
          commentsEnabled: false,
          commentsPublic: true,
        }),
      )
    })
  })

  it('toggles commentsEnabled from false to true and saves', async () => {
    const user = userEvent.setup()
    render(<CommentsSettingsForm {...defaultProps} initialCommentsEnabled={false} />)

    const toggle = screen.getByRole('switch', { name: /aktifkan komentar/i })
    await user.click(toggle)

    await waitFor(() => {
      expect(mockUpdateInvitation).toHaveBeenCalledWith(
        'inv-1',
        expect.objectContaining({
          commentsEnabled: true,
        }),
      )
    })
  })

  // -------------------------------------------------------------------------
  // Toggle behavior - Requirement 7.2
  // -------------------------------------------------------------------------

  it('toggles commentsPublic and immediately saves', async () => {
    const user = userEvent.setup()
    render(<CommentsSettingsForm {...defaultProps} initialCommentsPublic={true} />)

    const toggle = screen.getByRole('switch', { name: /tampilkan komentar secara publik/i })
    await user.click(toggle)

    await waitFor(() => {
      expect(mockUpdateInvitation).toHaveBeenCalledWith(
        'inv-1',
        expect.objectContaining({
          commentsEnabled: true,
          commentsPublic: false,
        }),
      )
    })
  })

  it('disables commentsPublic toggle when commentsEnabled is false', () => {
    render(<CommentsSettingsForm {...defaultProps} initialCommentsEnabled={false} />)

    const toggle = screen.getByRole('switch', { name: /tampilkan komentar secara publik/i })
    expect(toggle).toBeDisabled()
  })

  it('shows warning when commentsEnabled is false', () => {
    render(<CommentsSettingsForm {...defaultProps} initialCommentsEnabled={false} />)

    expect(screen.getByText(/aktifkan komentar terlebih dahulu/i)).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Immediate save on change
  // -------------------------------------------------------------------------

  it('calls updateInvitation immediately on toggle change', async () => {
    const user = userEvent.setup()
    render(<CommentsSettingsForm {...defaultProps} />)

    const toggle = screen.getByRole('switch', { name: /aktifkan komentar/i })
    await user.click(toggle)

    // Should be called immediately, not after a delay
    expect(mockUpdateInvitation).toHaveBeenCalledTimes(1)
  })

  // -------------------------------------------------------------------------
  // Save feedback
  // -------------------------------------------------------------------------

  it('shows success message after successful save', async () => {
    const user = userEvent.setup()
    render(<CommentsSettingsForm {...defaultProps} />)

    const toggle = screen.getByRole('switch', { name: /aktifkan komentar/i })
    await user.click(toggle)

    await waitFor(() => {
      expect(screen.getByText(/pengaturan komentar berhasil disimpan/i)).toBeInTheDocument()
    })
  })

  it('shows error message when save fails', async () => {
    const user = userEvent.setup()
    mockUpdateInvitation.mockResolvedValue({ data: null, error: 'Gagal menyimpan' })

    render(<CommentsSettingsForm {...defaultProps} />)

    const toggle = screen.getByRole('switch', { name: /aktifkan komentar/i })
    await user.click(toggle)

    await waitFor(() => {
      expect(screen.getByText(/gagal menyimpan/i)).toBeInTheDocument()
    })
  })
})
