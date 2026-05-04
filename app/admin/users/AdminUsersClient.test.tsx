import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AdminUsersClient from './AdminUsersClient'
import type { AdminUser } from '@/lib/services/admin.service'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const { mockGetUserDetails, mockDeactivateUser, mockReactivateUser } = vi.hoisted(() => ({
  mockGetUserDetails: vi.fn(),
  mockDeactivateUser: vi.fn(),
  mockReactivateUser: vi.fn(),
}))

vi.mock('@/lib/services/admin.service', () => ({
  adminService: {
    getUserDetails: mockGetUserDetails,
    deactivateUser: mockDeactivateUser,
    reactivateUser: mockReactivateUser,
  },
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeUser(overrides: Partial<AdminUser> = {}): AdminUser {
  return {
    id: 'user-1',
    email: 'user@example.com',
    plan: 'free',
    role: 'user',
    createdAt: '2024-01-01T00:00:00Z',
    isDeactivated: false,
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('AdminUsersClient', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUserDetails.mockResolvedValue({
      data: { invitations: [] },
      error: null,
    })
    mockDeactivateUser.mockResolvedValue({ data: null, error: null })
    mockReactivateUser.mockResolvedValue({ data: null, error: null })
  })

  // -------------------------------------------------------------------------
  // Rendering — Requirement 16.2
  // -------------------------------------------------------------------------

  it('renders user list with email, plan, and role (Req 16.2)', () => {
    const users = [
      makeUser({ email: 'alice@example.com', plan: 'free', role: 'user' }),
      makeUser({ id: 'u2', email: 'admin@example.com', plan: 'free', role: 'admin' }),
    ]

    render(<AdminUsersClient initialUsers={users} />)

    expect(screen.getByText('alice@example.com')).toBeInTheDocument()
    expect(screen.getByText('admin@example.com')).toBeInTheDocument()
    expect(screen.getAllByText('free').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('admin')).toBeInTheDocument()
  })

  it('shows empty state when no users', () => {
    render(<AdminUsersClient initialUsers={[]} />)

    expect(screen.getByText(/belum ada pengguna/i)).toBeInTheDocument()
  })

  it('shows "Aktif" status for active users', () => {
    render(<AdminUsersClient initialUsers={[makeUser({ isDeactivated: false })]} />)

    expect(screen.getByText('Aktif')).toBeInTheDocument()
  })

  it('shows "Nonaktif" status for deactivated users', () => {
    render(<AdminUsersClient initialUsers={[makeUser({ isDeactivated: true })]} />)

    expect(screen.getByText('Nonaktif')).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // View details — Requirement 16.3
  // -------------------------------------------------------------------------

  it('shows detail button for each user (Req 16.3)', () => {
    const users = [makeUser()]
    render(<AdminUsersClient initialUsers={users} />)

    expect(screen.getByRole('button', { name: /lihat detail pengguna/i })).toBeInTheDocument()
  })

  it('loads and shows user invitations when detail button is clicked', async () => {
    const user = userEvent.setup()
    mockGetUserDetails.mockResolvedValue({
      data: {
        invitations: [
          { id: 'inv-1', slug: 'budi-ani', title: 'Pernikahan Budi & Ani', isPublished: true, createdAt: '2024-01-01T00:00:00Z' },
        ],
      },
      error: null,
    })

    render(<AdminUsersClient initialUsers={[makeUser()]} />)

    await user.click(screen.getByRole('button', { name: /lihat detail pengguna/i }))

    await waitFor(() => {
      expect(mockGetUserDetails).toHaveBeenCalledWith('user-1')
      expect(screen.getByText('Pernikahan Budi & Ani')).toBeInTheDocument()
    })
  })

  it('shows empty invitations message when user has none', async () => {
    const user = userEvent.setup()
    mockGetUserDetails.mockResolvedValue({
      data: { invitations: [] },
      error: null,
    })

    render(<AdminUsersClient initialUsers={[makeUser()]} />)

    await user.click(screen.getByRole('button', { name: /lihat detail pengguna/i }))

    await waitFor(() => {
      expect(screen.getByText(/belum ada undangan/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Deactivate — Requirement 16.6
  // -------------------------------------------------------------------------

  it('shows deactivate button for active users (Req 16.6)', () => {
    render(<AdminUsersClient initialUsers={[makeUser({ isDeactivated: false })]} />)

    expect(screen.getByRole('button', { name: /nonaktifkan akun/i })).toBeInTheDocument()
  })

  it('shows activate button for deactivated users', () => {
    render(<AdminUsersClient initialUsers={[makeUser({ isDeactivated: true })]} />)

    expect(screen.getByRole('button', { name: /aktifkan akun/i })).toBeInTheDocument()
  })

  it('shows confirmation dialog when deactivate is clicked', async () => {
    const user = userEvent.setup()
    render(<AdminUsersClient initialUsers={[makeUser()]} />)

    await user.click(screen.getByRole('button', { name: /nonaktifkan akun/i }))

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /nonaktifkan akun/i })).toBeInTheDocument()
  })

  it('closes dialog when cancel is clicked', async () => {
    const user = userEvent.setup()
    render(<AdminUsersClient initialUsers={[makeUser()]} />)

    await user.click(screen.getByRole('button', { name: /nonaktifkan akun/i }))
    await user.click(screen.getByRole('button', { name: /batal/i }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('calls deactivateUser and shows success when confirmed', async () => {
    const user = userEvent.setup()
    render(<AdminUsersClient initialUsers={[makeUser()]} />)

    await user.click(screen.getByRole('button', { name: /nonaktifkan akun/i }))
    await user.click(screen.getByRole('button', { name: /konfirmasi/i }))

    await waitFor(() => {
      expect(mockDeactivateUser).toHaveBeenCalledWith('user-1')
      expect(screen.getByText(/berhasil dinonaktifkan/i)).toBeInTheDocument()
    })
  })

  it('shows error when deactivation fails', async () => {
    const user = userEvent.setup()
    mockDeactivateUser.mockResolvedValue({ data: null, error: 'Unauthorized' })

    render(<AdminUsersClient initialUsers={[makeUser()]} />)

    await user.click(screen.getByRole('button', { name: /nonaktifkan akun/i }))
    await user.click(screen.getByRole('button', { name: /konfirmasi/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(screen.getByText('Unauthorized')).toBeInTheDocument()
    })
  })
})
