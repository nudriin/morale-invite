/**
 * Tests for RSVPForm microsite component
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import RSVPForm from './RSVPForm'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const { mockInsert, mockFrom } = vi.hoisted(() => {
  const mockInsert = vi.fn()
  const mockFrom = vi.fn()
  return { mockInsert, mockFrom }
})

vi.mock('@/lib/supabase/client', () => ({
  createClient: vi.fn(() => ({
    from: mockFrom,
  })),
}))

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeEach(() => {
  vi.clearAllMocks()
  // Default: successful insert
  mockInsert.mockResolvedValue({ error: null })
  mockFrom.mockReturnValue({ insert: mockInsert })
})

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('RSVPForm', () => {
  const defaultProps = { invitationId: 'inv-1' }

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  it('renders guest name input', () => {
    render(<RSVPForm {...defaultProps} />)
    expect(screen.getByLabelText(/Nama Tamu/i)).toBeInTheDocument()
  })

  it('renders attendance radio buttons', () => {
    render(<RSVPForm {...defaultProps} />)
    expect(screen.getByLabelText(/^Hadir$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Tidak Hadir/i)).toBeInTheDocument()
  })

  it('renders guest count input', () => {
    render(<RSVPForm {...defaultProps} />)
    expect(screen.getByLabelText(/Jumlah Tamu/i)).toBeInTheDocument()
  })

  it('renders message textarea', () => {
    render(<RSVPForm {...defaultProps} />)
    expect(screen.getByLabelText(/Pesan/i)).toBeInTheDocument()
  })

  it('renders submit button', () => {
    render(<RSVPForm {...defaultProps} />)
    expect(screen.getByRole('button', { name: /Kirim Konfirmasi/i })).toBeInTheDocument()
  })

  // -------------------------------------------------------------------------
  // Validation
  // -------------------------------------------------------------------------

  it('shows error when guest name is empty on submit', async () => {
    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(screen.getByText(/Nama tamu wajib diisi/i)).toBeInTheDocument()
    })
  })

  it('shows error when attendance is not selected on submit', async () => {
    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/Nama Tamu/i), 'Budi Santoso')
    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(screen.getByText(/Konfirmasi kehadiran wajib dipilih/i)).toBeInTheDocument()
    })
  })

  it('does not submit when validation fails', async () => {
    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(mockInsert).not.toHaveBeenCalled()
    })
  })

  // -------------------------------------------------------------------------
  // Submission
  // -------------------------------------------------------------------------

  it('submits to Supabase rsvps table with correct data', async () => {
    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/Nama Tamu/i), 'Budi Santoso')
    await user.click(screen.getByLabelText(/^Hadir$/i))
    fireEvent.change(screen.getByLabelText(/Jumlah Tamu/i), { target: { value: '2' } })
    await user.type(screen.getByLabelText(/Pesan/i), 'Selamat bahagia!')

    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(mockFrom).toHaveBeenCalledWith('rsvps')
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          invitation_id: 'inv-1',
          guest_name: 'Budi Santoso',
          will_attend: true,
          guest_count: 2,
          message: 'Selamat bahagia!',
        })
      )
    })
  })

  it('submits will_attend as false when "Tidak Hadir" is selected', async () => {
    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/Nama Tamu/i), 'Ani Rahayu')
    await user.click(screen.getByLabelText(/Tidak Hadir/i))

    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          will_attend: false,
        })
      )
    })
  })

  it('submits null message when message is empty', async () => {
    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/Nama Tamu/i), 'Budi Santoso')
    await user.click(screen.getByLabelText(/^Hadir$/i))

    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          message: null,
        })
      )
    })
  })

  // -------------------------------------------------------------------------
  // Success state
  // -------------------------------------------------------------------------

  it('displays success message after successful submission', async () => {
    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/Nama Tamu/i), 'Budi Santoso')
    await user.click(screen.getByLabelText(/^Hadir$/i))
    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(screen.getByText(/Terima Kasih/i)).toBeInTheDocument()
    })
  })

  it('hides form after successful submission', async () => {
    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/Nama Tamu/i), 'Budi Santoso')
    await user.click(screen.getByLabelText(/^Hadir$/i))
    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Kirim Konfirmasi/i })).not.toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Error state
  // -------------------------------------------------------------------------

  it('displays error message when submission fails', async () => {
    mockInsert.mockResolvedValue({ error: { message: 'Database error' } })

    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/Nama Tamu/i), 'Budi Santoso')
    await user.click(screen.getByLabelText(/^Hadir$/i))
    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(screen.getByText(/Gagal mengirim konfirmasi/i)).toBeInTheDocument()
    })
  })

  // -------------------------------------------------------------------------
  // Loading state
  // -------------------------------------------------------------------------

  it('shows loading state during submission', async () => {
    mockInsert.mockImplementation(() => new Promise(() => {})) // never resolves

    const user = userEvent.setup()
    render(<RSVPForm {...defaultProps} />)

    await user.type(screen.getByLabelText(/Nama Tamu/i), 'Budi Santoso')
    await user.click(screen.getByLabelText(/^Hadir$/i))
    await user.click(screen.getByRole('button', { name: /Kirim Konfirmasi/i }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Mengirim\.\.\./i })).toBeInTheDocument()
    })
  })
})
