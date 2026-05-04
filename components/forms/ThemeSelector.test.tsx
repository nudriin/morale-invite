import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ThemeSelector from './ThemeSelector'
import type { Theme } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks — use vi.hoisted so variables are available when vi.mock is hoisted
// ---------------------------------------------------------------------------

const { mockGetActiveThemes, mockUpdateInvitation } = vi.hoisted(() => ({
  mockGetActiveThemes: vi.fn(),
  mockUpdateInvitation: vi.fn(),
}))

vi.mock('@/lib/services/theme.service', () => ({
  themeService: {
    getActiveThemes: mockGetActiveThemes,
  },
}))

vi.mock('@/lib/services/invitation.service', () => ({
  invitationService: {
    updateInvitation: mockUpdateInvitation,
  },
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeTheme(overrides: Partial<Theme> = {}): Theme {
  return {
    id: 'theme-1',
    name: 'Elegant Rose',
    description: 'Tema elegan dengan nuansa mawar yang romantis',
    previewImageUrl: null,
    isFree: true,
    isActive: true,
    config: {
      primaryColor: '#be185d',
    },
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

const defaultProps = {
  invitationId: 'inv-1',
  initialThemeId: null,
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ThemeSelector', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetActiveThemes.mockResolvedValue([])
    mockUpdateInvitation.mockResolvedValue({ data: {}, error: null })
  })

  // -------------------------------------------------------------------------
  // Loading state
  // -------------------------------------------------------------------------

  it('shows loading indicator while fetching themes', () => {
    // Keep the promise pending
    mockGetActiveThemes.mockReturnValue(new Promise(() => {}))

    render(<ThemeSelector {...defaultProps} />)

    expect(screen.getByRole('status', { name: /memuat tema/i })).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Theme display - Requirements 12.1, 12.2
  // -------------------------------------------------------------------------

  it('displays themes after loading', async () => {
    const themes = [
      makeTheme({ id: 'theme-1', name: 'Elegant Rose' }),
      makeTheme({ id: 'theme-2', name: 'Classic White', isFree: false }),
    ]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Elegant Rose')).toBeInTheDocument()
      expect(screen.getByText('Classic White')).toBeInTheDocument()
    })
  })

  it('shows "Gratis" badge on free themes', async () => {
    const themes = [
      makeTheme({ id: 'theme-1', name: 'Elegant Rose', isFree: true }),
      makeTheme({ id: 'theme-2', name: 'Premium Theme', isFree: false }),
    ]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Gratis')).toBeInTheDocument()
    })
  })

  it('does not show "Gratis" badge on paid themes', async () => {
    const themes = [
      makeTheme({ id: 'theme-1', name: 'Premium Theme', isFree: false }),
    ]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.queryByText('Gratis')).not.toBeInTheDocument()
    })
  })

  it('shows theme description', async () => {
    const themes = [
      makeTheme({ id: 'theme-1', description: 'Tema elegan dengan nuansa mawar' }),
    ]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText(/tema elegan dengan nuansa mawar/i)).toBeInTheDocument()
    })
  })

  it('shows empty state when no themes available', async () => {
    mockGetActiveThemes.mockResolvedValue([])

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText(/belum ada tema tersedia/i)).toBeInTheDocument()
    })
  })

  it('shows placeholder when theme has no preview image', async () => {
    const themes = [makeTheme({ previewImageUrl: null })]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      // The placeholder SVG should be rendered (no img with src)
      expect(screen.queryByRole('img', { name: /pratinjau tema/i })).not.toBeInTheDocument()
    })
  })

  it('shows preview image when theme has one', async () => {
    const themes = [
      makeTheme({ previewImageUrl: 'https://example.com/preview.jpg', name: 'Elegant Rose' }),
    ]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      const img = screen.getByAltText(/pratinjau tema elegant rose/i)
      expect(img).toBeInTheDocument()
      expect(img).toHaveAttribute('src', 'https://example.com/preview.jpg')
    })
  })

  // -------------------------------------------------------------------------
  // Theme selection - Requirement 12.3
  // -------------------------------------------------------------------------

  it('selects a theme when card is clicked', async () => {
    const user = userEvent.setup()
    const themes = [makeTheme({ id: 'theme-1', name: 'Elegant Rose' })]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Elegant Rose')).toBeInTheDocument()
    })

    const themeButton = screen.getByRole('button', { name: /pilih tema elegant rose/i })
    await user.click(themeButton)

    expect(themeButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows currently applied theme indicator', async () => {
    const themes = [makeTheme({ id: 'theme-1', name: 'Elegant Rose' })]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} initialThemeId="theme-1" />)

    await waitFor(() => {
      // The text is split across elements: <span>Tema aktif:</span> Elegant Rose
      const container = screen.getByText(/tema aktif/i).closest('div')
      expect(container).toHaveTextContent(/elegant rose/i)
    })
  })

  it('shows "Aktif" badge on currently applied theme', async () => {
    const themes = [makeTheme({ id: 'theme-1', name: 'Elegant Rose' })]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} initialThemeId="theme-1" />)

    await waitFor(() => {
      expect(screen.getByText('Aktif')).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Apply button - Requirements 12.4, 12.5
  // -------------------------------------------------------------------------

  it('renders "Terapkan Tema" button', async () => {
    mockGetActiveThemes.mockResolvedValue([])

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /terapkan tema/i })).toBeInTheDocument()
    })
  })

  it('disables apply button when no theme is selected', async () => {
    mockGetActiveThemes.mockResolvedValue([])

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      const applyButton = screen.getByRole('button', { name: /terapkan tema/i })
      expect(applyButton).toBeDisabled()
    })
  })

  it('disables apply button when selected theme is already applied', async () => {
    const themes = [makeTheme({ id: 'theme-1', name: 'Elegant Rose' })]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} initialThemeId="theme-1" />)

    await waitFor(() => {
      const applyButton = screen.getByRole('button', { name: /terapkan tema/i })
      expect(applyButton).toBeDisabled()
    })
  })

  it('enables apply button when a different theme is selected', async () => {
    const user = userEvent.setup()
    const themes = [
      makeTheme({ id: 'theme-1', name: 'Elegant Rose' }),
      makeTheme({ id: 'theme-2', name: 'Classic White', isFree: false }),
    ]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} initialThemeId="theme-1" />)

    await waitFor(() => {
      expect(screen.getByText('Classic White')).toBeInTheDocument()
    })

    const classicButton = screen.getByRole('button', { name: /pilih tema classic white/i })
    await user.click(classicButton)

    const applyButton = screen.getByRole('button', { name: /terapkan tema/i })
    expect(applyButton).not.toBeDisabled()
  })

  it('calls updateInvitation with selected themeId when apply is clicked', async () => {
    const user = userEvent.setup()
    const themes = [makeTheme({ id: 'theme-1', name: 'Elegant Rose' })]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Elegant Rose')).toBeInTheDocument()
    })

    const themeButton = screen.getByRole('button', { name: /pilih tema elegant rose/i })
    await user.click(themeButton)

    const applyButton = screen.getByRole('button', { name: /terapkan tema/i })
    await user.click(applyButton)

    await waitFor(() => {
      expect(mockUpdateInvitation).toHaveBeenCalledWith(
        'inv-1',
        expect.objectContaining({ themeId: 'theme-1' }),
      )
    })
  })

  it('shows success message after applying theme', async () => {
    const user = userEvent.setup()
    const themes = [makeTheme({ id: 'theme-1', name: 'Elegant Rose' })]
    mockGetActiveThemes.mockResolvedValue(themes)

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Elegant Rose')).toBeInTheDocument()
    })

    const themeButton = screen.getByRole('button', { name: /pilih tema elegant rose/i })
    await user.click(themeButton)

    const applyButton = screen.getByRole('button', { name: /terapkan tema/i })
    await user.click(applyButton)

    await waitFor(() => {
      expect(screen.getByText(/tema berhasil diterapkan/i)).toBeInTheDocument()
    })
  })

  it('shows error message when apply fails', async () => {
    const user = userEvent.setup()
    const themes = [makeTheme({ id: 'theme-1', name: 'Elegant Rose' })]
    mockGetActiveThemes.mockResolvedValue(themes)
    mockUpdateInvitation.mockResolvedValue({ data: null, error: 'Gagal menerapkan tema' })

    render(<ThemeSelector {...defaultProps} />)

    await waitFor(() => {
      expect(screen.getByText('Elegant Rose')).toBeInTheDocument()
    })

    const themeButton = screen.getByRole('button', { name: /pilih tema elegant rose/i })
    await user.click(themeButton)

    const applyButton = screen.getByRole('button', { name: /terapkan tema/i })
    await user.click(applyButton)

    await waitFor(() => {
      expect(screen.getByText(/gagal menerapkan tema/i)).toBeInTheDocument()
    })
  })
})
