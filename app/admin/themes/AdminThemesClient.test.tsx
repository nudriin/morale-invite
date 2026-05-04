import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AdminThemesClient from './AdminThemesClient'
import type { Theme } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const { mockCreateTheme, mockUpdateTheme, mockToggleThemeActive } = vi.hoisted(() => ({
  mockCreateTheme: vi.fn(),
  mockUpdateTheme: vi.fn(),
  mockToggleThemeActive: vi.fn(),
}))

vi.mock('@/lib/services/admin.service', () => ({
  adminService: {
    createTheme: mockCreateTheme,
    updateTheme: mockUpdateTheme,
    toggleThemeActive: mockToggleThemeActive,
  },
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeTheme(overrides: Partial<Theme> = {}): Theme {
  return {
    id: 'theme-1',
    name: 'Elegant Rose',
    description: 'Tema elegan dengan nuansa mawar',
    previewImageUrl: null,
    isFree: true,
    isActive: true,
    config: { primaryColor: '#be185d' },
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('AdminThemesClient', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockCreateTheme.mockResolvedValue({ data: makeTheme(), error: null })
    mockUpdateTheme.mockResolvedValue({ data: makeTheme(), error: null })
    mockToggleThemeActive.mockResolvedValue({ data: makeTheme({ isActive: false }), error: null })
  })

  // -------------------------------------------------------------------------
  // Rendering — Requirement 16.4
  // -------------------------------------------------------------------------

  it('renders theme list with name and description (Req 16.4)', () => {
    const themes = [makeTheme()]
    render(<AdminThemesClient initialThemes={themes} />)

    expect(screen.getByText('Elegant Rose')).toBeInTheDocument()
    expect(screen.getByText('Tema elegan dengan nuansa mawar')).toBeInTheDocument()
  })

  it('shows "Gratis" badge on free themes', () => {
    render(<AdminThemesClient initialThemes={[makeTheme({ isFree: true })]} />)

    expect(screen.getByText('Gratis')).toBeInTheDocument()
  })

  it('shows "Aktif" badge on active themes', () => {
    render(<AdminThemesClient initialThemes={[makeTheme({ isActive: true })]} />)

    expect(screen.getByText('Aktif')).toBeInTheDocument()
  })

  it('shows "Nonaktif" badge on inactive themes', () => {
    render(<AdminThemesClient initialThemes={[makeTheme({ isActive: false })]} />)

    expect(screen.getByText('Nonaktif')).toBeInTheDocument()
  })

  it('shows empty state when no themes', () => {
    render(<AdminThemesClient initialThemes={[]} />)

    expect(screen.getByText(/belum ada tema/i)).toBeInTheDocument()
  })

  it('renders "Tambah Tema" button (Req 16.5)', () => {
    render(<AdminThemesClient initialThemes={[]} />)

    expect(screen.getByRole('button', { name: /tambah tema baru/i })).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Add theme — Requirement 16.5
  // -------------------------------------------------------------------------

  it('shows add form when "Tambah Tema" is clicked', async () => {
    const user = userEvent.setup()
    render(<AdminThemesClient initialThemes={[]} />)

    await user.click(screen.getByRole('button', { name: /tambah tema baru/i }))

    expect(screen.getByRole('heading', { name: /tambah tema baru/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/nama tema/i)).toBeInTheDocument()
  })

  it('creates a new theme on form submit', async () => {
    const user = userEvent.setup()
    const newTheme = makeTheme({ id: 'new-1', name: 'New Theme' })
    mockCreateTheme.mockResolvedValue({ data: newTheme, error: null })

    render(<AdminThemesClient initialThemes={[]} />)

    await user.click(screen.getByRole('button', { name: /tambah tema baru/i }))

    await user.type(screen.getByLabelText(/nama tema/i), 'New Theme')

    await user.click(screen.getByRole('button', { name: /tambah tema$/i }))

    await waitFor(() => {
      expect(mockCreateTheme).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'New Theme' }),
      )
      expect(screen.getByText(/berhasil ditambahkan/i)).toBeInTheDocument()
    })
  })

  it('shows error when theme name is empty on submit', async () => {
    const user = userEvent.setup()
    render(<AdminThemesClient initialThemes={[]} />)

    await user.click(screen.getByRole('button', { name: /tambah tema baru/i }))
    await user.click(screen.getByRole('button', { name: /tambah tema$/i }))

    await waitFor(() => {
      expect(screen.getByText(/nama tema wajib diisi/i)).toBeInTheDocument()
    })
    expect(mockCreateTheme).not.toHaveBeenCalled()
  })

  it('closes form when cancel is clicked', async () => {
    const user = userEvent.setup()
    render(<AdminThemesClient initialThemes={[]} />)

    await user.click(screen.getByRole('button', { name: /tambah tema baru/i }))
    await user.click(screen.getByRole('button', { name: /batal/i }))

    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: /tambah tema baru/i })).not.toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Edit theme — Requirement 16.4
  // -------------------------------------------------------------------------

  it('shows edit form with pre-filled data when edit is clicked', async () => {
    const user = userEvent.setup()
    const themes = [makeTheme()]
    render(<AdminThemesClient initialThemes={themes} />)

    await user.click(screen.getByRole('button', { name: /edit tema elegant rose/i }))

    expect(screen.getByRole('heading', { name: /edit tema/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/nama tema/i)).toHaveValue('Elegant Rose')
  })

  it('updates theme on edit form submit', async () => {
    const user = userEvent.setup()
    const updatedTheme = makeTheme({ name: 'Updated Name' })
    mockUpdateTheme.mockResolvedValue({ data: updatedTheme, error: null })

    render(<AdminThemesClient initialThemes={[makeTheme()]} />)

    await user.click(screen.getByRole('button', { name: /edit tema elegant rose/i }))

    const nameInput = screen.getByLabelText(/nama tema/i)
    await user.clear(nameInput)
    await user.type(nameInput, 'Updated Name')

    await user.click(screen.getByRole('button', { name: /perbarui/i }))

    await waitFor(() => {
      expect(mockUpdateTheme).toHaveBeenCalledWith(
        'theme-1',
        expect.objectContaining({ name: 'Updated Name' }),
      )
      expect(screen.getByText(/berhasil diperbarui/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Toggle active — Requirement 16.4
  // -------------------------------------------------------------------------

  it('shows "Nonaktifkan" button for active themes', () => {
    render(<AdminThemesClient initialThemes={[makeTheme({ isActive: true })]} />)

    expect(screen.getByRole('button', { name: /nonaktifkan tema/i })).toBeInTheDocument()
  })

  it('shows "Aktifkan" button for inactive themes', () => {
    render(<AdminThemesClient initialThemes={[makeTheme({ isActive: false })]} />)

    expect(screen.getByRole('button', { name: /aktifkan tema/i })).toBeInTheDocument()
  })

  it('calls toggleThemeActive when toggle button is clicked', async () => {
    const user = userEvent.setup()
    render(<AdminThemesClient initialThemes={[makeTheme({ isActive: true })]} />)

    await user.click(screen.getByRole('button', { name: /nonaktifkan tema/i }))

    await waitFor(() => {
      expect(mockToggleThemeActive).toHaveBeenCalledWith('theme-1', false)
    })
  })
})
