import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MusicConfigForm, { LIBRARY_TRACKS, YOUTUBE_ID_REGEX } from './MusicConfigForm'
import type { MusicConfig } from '@/lib/types'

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

function makeMusicConfig(overrides: Partial<MusicConfig> = {}): MusicConfig {
  return {
    source: 'library',
    libraryTrackId: LIBRARY_TRACKS[0].id,
    youtubeVideoId: null,
    ...overrides,
  }
}

const defaultProps = {
  invitationId: 'inv-1',
  initialMusicConfig: makeMusicConfig(),
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('MusicConfigForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUpdateInvitation.mockResolvedValue({ data: {}, error: null })
  })

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  it('renders source toggle buttons', () => {
    render(<MusicConfigForm {...defaultProps} />)

    expect(screen.getByRole('button', { name: /perpustakaan musik/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /youtube/i })).toBeInTheDocument()
  })

  it('shows library select when source is library', () => {
    render(<MusicConfigForm {...defaultProps} />)

    expect(screen.getByLabelText(/pilih lagu/i)).toBeInTheDocument()
  })

  it('shows YouTube input when source is youtube', () => {
    render(
      <MusicConfigForm
        {...defaultProps}
        initialMusicConfig={makeMusicConfig({ source: 'youtube', youtubeVideoId: 'dQw4w9WgXcQ' })}
      />,
    )

    expect(screen.getByLabelText(/id video youtube/i)).toBeInTheDocument()
  })

  it('renders at least 3 library track options', () => {
    render(<MusicConfigForm {...defaultProps} />)

    const select = screen.getByLabelText(/pilih lagu/i)
    const options = select.querySelectorAll('option')
    expect(options.length).toBeGreaterThanOrEqual(3)
  })

  it('renders save button', () => {
    render(<MusicConfigForm {...defaultProps} />)

    expect(screen.getByRole('button', { name: /simpan musik/i })).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Source toggle - Requirement 6.1
  // -------------------------------------------------------------------------

  it('switches to YouTube input when YouTube button is clicked', async () => {
    const user = userEvent.setup()
    render(<MusicConfigForm {...defaultProps} />)

    const youtubeButton = screen.getByRole('button', { name: /youtube/i })
    await user.click(youtubeButton)

    expect(screen.getByLabelText(/id video youtube/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/pilih lagu/i)).not.toBeInTheDocument()
  })

  it('switches back to library when library button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <MusicConfigForm
        {...defaultProps}
        initialMusicConfig={makeMusicConfig({ source: 'youtube' })}
      />,
    )

    const libraryButton = screen.getByRole('button', { name: /perpustakaan musik/i })
    await user.click(libraryButton)

    expect(screen.getByLabelText(/pilih lagu/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/id video youtube/i)).not.toBeInTheDocument()
  })

  it('highlights the active source button', () => {
    render(<MusicConfigForm {...defaultProps} />)

    const libraryButton = screen.getByRole('button', { name: /perpustakaan musik/i })
    expect(libraryButton).toHaveAttribute('aria-pressed', 'true')

    const youtubeButton = screen.getByRole('button', { name: /youtube/i })
    expect(youtubeButton).toHaveAttribute('aria-pressed', 'false')
  })

  // -------------------------------------------------------------------------
  // Library selection - Requirement 6.2
  // -------------------------------------------------------------------------

  it('allows selecting a library track', async () => {
    const user = userEvent.setup()
    render(<MusicConfigForm {...defaultProps} />)

    const select = screen.getByLabelText(/pilih lagu/i)
    await user.selectOptions(select, LIBRARY_TRACKS[1].id)

    expect(select).toHaveValue(LIBRARY_TRACKS[1].id)
  })

  it('saves library track selection on save', async () => {
    const user = userEvent.setup()
    render(<MusicConfigForm {...defaultProps} />)

    const select = screen.getByLabelText(/pilih lagu/i)
    await user.selectOptions(select, LIBRARY_TRACKS[2].id)

    const saveButton = screen.getByRole('button', { name: /simpan musik/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(mockUpdateInvitation).toHaveBeenCalledWith(
        'inv-1',
        expect.objectContaining({
          musicConfig: expect.objectContaining({
            source: 'library',
            libraryTrackId: LIBRARY_TRACKS[2].id,
            youtubeVideoId: null,
          }),
        }),
      )
    })
  })

  // -------------------------------------------------------------------------
  // YouTube ID validation - Requirements 6.3, 6.4
  // -------------------------------------------------------------------------

  it('validates YouTube ID format with regex', () => {
    // Valid IDs
    expect(YOUTUBE_ID_REGEX.test('dQw4w9WgXcQ')).toBe(true)
    expect(YOUTUBE_ID_REGEX.test('abc-def_ghi')).toBe(true)
    expect(YOUTUBE_ID_REGEX.test('12345678901')).toBe(true)

    // Invalid IDs
    expect(YOUTUBE_ID_REGEX.test('short')).toBe(false)
    expect(YOUTUBE_ID_REGEX.test('toolongvideoid')).toBe(false)
    expect(YOUTUBE_ID_REGEX.test('')).toBe(false)
    expect(YOUTUBE_ID_REGEX.test('dQw4w9WgX!@')).toBe(false)
  })

  it('shows error when YouTube ID is empty on save', async () => {
    const user = userEvent.setup()
    render(
      <MusicConfigForm
        {...defaultProps}
        initialMusicConfig={makeMusicConfig({ source: 'youtube', youtubeVideoId: null })}
      />,
    )

    const saveButton = screen.getByRole('button', { name: /simpan musik/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/id video youtube wajib diisi/i)).toBeInTheDocument()
    })
    expect(mockUpdateInvitation).not.toHaveBeenCalled()
  })

  it('shows error when YouTube ID format is invalid', async () => {
    const user = userEvent.setup()
    render(
      <MusicConfigForm
        {...defaultProps}
        initialMusicConfig={makeMusicConfig({ source: 'youtube', youtubeVideoId: null })}
      />,
    )

    const input = screen.getByLabelText(/id video youtube/i)
    await user.type(input, 'invalid-id')

    const saveButton = screen.getByRole('button', { name: /simpan musik/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/format id video youtube tidak valid/i)).toBeInTheDocument()
    })
    expect(mockUpdateInvitation).not.toHaveBeenCalled()
  })

  it('saves YouTube video ID when valid', async () => {
    const user = userEvent.setup()
    render(
      <MusicConfigForm
        {...defaultProps}
        initialMusicConfig={makeMusicConfig({ source: 'youtube', youtubeVideoId: null })}
      />,
    )

    const input = screen.getByLabelText(/id video youtube/i)
    await user.type(input, 'dQw4w9WgXcQ')

    const saveButton = screen.getByRole('button', { name: /simpan musik/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(mockUpdateInvitation).toHaveBeenCalledWith(
        'inv-1',
        expect.objectContaining({
          musicConfig: expect.objectContaining({
            source: 'youtube',
            youtubeVideoId: 'dQw4w9WgXcQ',
            libraryTrackId: null,
          }),
        }),
      )
    })
  })

  // -------------------------------------------------------------------------
  // Save feedback
  // -------------------------------------------------------------------------

  it('shows success message after successful save', async () => {
    const user = userEvent.setup()
    render(<MusicConfigForm {...defaultProps} />)

    const saveButton = screen.getByRole('button', { name: /simpan musik/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/konfigurasi musik berhasil disimpan/i)).toBeInTheDocument()
    })
  })

  it('shows error message when save fails', async () => {
    const user = userEvent.setup()
    mockUpdateInvitation.mockResolvedValue({ data: null, error: 'Gagal menyimpan' })

    render(<MusicConfigForm {...defaultProps} />)

    const saveButton = screen.getByRole('button', { name: /simpan musik/i })
    await user.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText(/gagal menyimpan/i)).toBeInTheDocument()
    })
  })
})
