import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventForm from './EventForm'
import { eventsService } from '@/lib/services/events.service'
import type { Event } from '@/lib/types'

// Mock the events service
vi.mock('@/lib/services/events.service', () => ({
  eventsService: {
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
  },
}))

describe('EventForm', () => {
  const mockInvitationId = 'test-invitation-id'
  const mockOnSuccess = vi.fn()
  const mockOnCancel = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ---------------------------------------------------------------------------
  // Requirement 4.2: Form fields
  // ---------------------------------------------------------------------------

  it('should render all required form fields', () => {
    render(
      <EventForm
        invitationId={mockInvitationId}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    // Check all required fields are present
    expect(screen.getByLabelText(/nama acara/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^lokasi/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/alamat lengkap/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/tanggal acara/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/waktu mulai/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/waktu selesai/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/zona waktu/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/link google maps/i)).toBeInTheDocument()
  })

  it('should render submit and cancel buttons', () => {
    render(
      <EventForm
        invitationId={mockInvitationId}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    expect(screen.getByRole('button', { name: /tambah acara/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /batal/i })).toBeInTheDocument()
  })

  // ---------------------------------------------------------------------------
  // Requirement 4.4: Validation
  // ---------------------------------------------------------------------------

  it('should display validation errors for empty required fields', async () => {
    const user = userEvent.setup()
    render(
      <EventForm
        invitationId={mockInvitationId}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    const submitButton = screen.getByRole('button', { name: /tambah acara/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/nama acara wajib diisi/i)).toBeInTheDocument()
      expect(screen.getByText(/lokasi wajib diisi/i)).toBeInTheDocument()
      expect(screen.getByText(/alamat lengkap wajib diisi/i)).toBeInTheDocument()
      expect(screen.getByText(/tanggal acara wajib diisi/i)).toBeInTheDocument()
      expect(screen.getByText(/waktu mulai wajib diisi/i)).toBeInTheDocument()
      expect(screen.getByText(/waktu selesai wajib diisi/i)).toBeInTheDocument()
    })
  })

  // ---------------------------------------------------------------------------
  // Requirement 4.7: Time range validation
  // ---------------------------------------------------------------------------

  it('should validate that start time is before end time', async () => {
    const user = userEvent.setup()
    render(
      <EventForm
        invitationId={mockInvitationId}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    // Fill in all required fields
    await user.type(screen.getByLabelText(/nama acara/i), 'Akad Nikah')
    await user.type(screen.getByLabelText(/^lokasi/i), 'Masjid Al-Ikhlas')
    await user.type(
      screen.getByLabelText(/alamat lengkap/i),
      'Jl. Merdeka No. 123',
    )
    await user.type(screen.getByLabelText(/tanggal acara/i), '2024-12-31')

    // Set end time before start time (invalid)
    await user.type(screen.getByLabelText(/waktu mulai/i), '14:00')
    await user.type(screen.getByLabelText(/waktu selesai/i), '12:00')

    const submitButton = screen.getByRole('button', { name: /tambah acara/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(
        screen.getByText(/waktu mulai harus lebih awal dari waktu selesai/i),
      ).toBeInTheDocument()
    })
  })

  it('should accept valid time range', async () => {
    const user = userEvent.setup()
    vi.mocked(eventsService.createEvent).mockResolvedValue({
      data: {
        id: 'new-event-id',
        invitationId: mockInvitationId,
        name: 'Akad Nikah',
        location: 'Masjid Al-Ikhlas',
        fullAddress: 'Jl. Merdeka No. 123',
        eventDate: '2024-12-31',
        startTime: '10:00',
        endTime: '12:00',
        timezone: 'Asia/Jakarta',
        googleMapsLink: null,
        displayOrder: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      error: null,
    })

    render(
      <EventForm
        invitationId={mockInvitationId}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    // Fill in all required fields with valid time range
    await user.type(screen.getByLabelText(/nama acara/i), 'Akad Nikah')
    await user.type(screen.getByLabelText(/^lokasi/i), 'Masjid Al-Ikhlas')
    await user.type(
      screen.getByLabelText(/alamat lengkap/i),
      'Jl. Merdeka No. 123',
    )
    await user.type(screen.getByLabelText(/tanggal acara/i), '2024-12-31')
    await user.type(screen.getByLabelText(/waktu mulai/i), '10:00')
    await user.type(screen.getByLabelText(/waktu selesai/i), '12:00')

    const submitButton = screen.getByRole('button', { name: /tambah acara/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(eventsService.createEvent).toHaveBeenCalledWith(mockInvitationId, {
        name: 'Akad Nikah',
        location: 'Masjid Al-Ikhlas',
        fullAddress: 'Jl. Merdeka No. 123',
        eventDate: '2024-12-31',
        startTime: '10:00',
        endTime: '12:00',
        timezone: 'Asia/Jakarta',
        googleMapsLink: null,
      })
      expect(mockOnSuccess).toHaveBeenCalled()
    })
  })

  // ---------------------------------------------------------------------------
  // Requirement 4.3: Google Maps link validation
  // ---------------------------------------------------------------------------

  it('should validate Google Maps link format', async () => {
    const user = userEvent.setup()
    render(
      <EventForm
        invitationId={mockInvitationId}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    // Fill in required fields
    await user.type(screen.getByLabelText(/nama acara/i), 'Akad Nikah')
    await user.type(screen.getByLabelText(/^lokasi/i), 'Masjid Al-Ikhlas')
    await user.type(
      screen.getByLabelText(/alamat lengkap/i),
      'Jl. Merdeka No. 123',
    )
    await user.type(screen.getByLabelText(/tanggal acara/i), '2024-12-31')
    await user.type(screen.getByLabelText(/waktu mulai/i), '10:00')
    await user.type(screen.getByLabelText(/waktu selesai/i), '12:00')

    // Enter invalid URL
    await user.type(screen.getByLabelText(/link google maps/i), 'not-a-url')

    const submitButton = screen.getByRole('button', { name: /tambah acara/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(
        screen.getByText(/masukkan url google maps yang valid/i),
      ).toBeInTheDocument()
    })
  })

  it('should accept valid Google Maps link', async () => {
    const user = userEvent.setup()
    vi.mocked(eventsService.createEvent).mockResolvedValue({
      data: {
        id: 'new-event-id',
        invitationId: mockInvitationId,
        name: 'Akad Nikah',
        location: 'Masjid Al-Ikhlas',
        fullAddress: 'Jl. Merdeka No. 123',
        eventDate: '2024-12-31',
        startTime: '10:00',
        endTime: '12:00',
        timezone: 'Asia/Jakarta',
        googleMapsLink: 'https://maps.google.com/test',
        displayOrder: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      error: null,
    })

    render(
      <EventForm
        invitationId={mockInvitationId}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    // Fill in all fields with valid Google Maps link
    await user.type(screen.getByLabelText(/nama acara/i), 'Akad Nikah')
    await user.type(screen.getByLabelText(/^lokasi/i), 'Masjid Al-Ikhlas')
    await user.type(
      screen.getByLabelText(/alamat lengkap/i),
      'Jl. Merdeka No. 123',
    )
    await user.type(screen.getByLabelText(/tanggal acara/i), '2024-12-31')
    await user.type(screen.getByLabelText(/waktu mulai/i), '10:00')
    await user.type(screen.getByLabelText(/waktu selesai/i), '12:00')
    await user.type(
      screen.getByLabelText(/link google maps/i),
      'https://maps.google.com/test',
    )

    const submitButton = screen.getByRole('button', { name: /tambah acara/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(eventsService.createEvent).toHaveBeenCalledWith(mockInvitationId, {
        name: 'Akad Nikah',
        location: 'Masjid Al-Ikhlas',
        fullAddress: 'Jl. Merdeka No. 123',
        eventDate: '2024-12-31',
        startTime: '10:00',
        endTime: '12:00',
        timezone: 'Asia/Jakarta',
        googleMapsLink: 'https://maps.google.com/test',
      })
      expect(mockOnSuccess).toHaveBeenCalled()
    })
  })

  // ---------------------------------------------------------------------------
  // Edit mode
  // ---------------------------------------------------------------------------

  it('should populate form with existing event data in edit mode', () => {
    const mockEvent: Event = {
      id: 'event-123',
      invitationId: mockInvitationId,
      name: 'Resepsi',
      location: 'Gedung Serbaguna',
      fullAddress: 'Jl. Raya No. 456',
      eventDate: '2024-12-31',
      startTime: '18:00',
      endTime: '21:00',
      timezone: 'Asia/Jakarta',
      googleMapsLink: 'https://maps.google.com/existing',
      displayOrder: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    render(
      <EventForm
        invitationId={mockInvitationId}
        event={mockEvent}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    expect(screen.getByLabelText(/nama acara/i)).toHaveValue('Resepsi')
    expect(screen.getByLabelText(/^lokasi/i)).toHaveValue('Gedung Serbaguna')
    expect(screen.getByLabelText(/alamat lengkap/i)).toHaveValue('Jl. Raya No. 456')
    expect(screen.getByLabelText(/tanggal acara/i)).toHaveValue('2024-12-31')
    expect(screen.getByLabelText(/waktu mulai/i)).toHaveValue('18:00')
    expect(screen.getByLabelText(/waktu selesai/i)).toHaveValue('21:00')
    expect(screen.getByLabelText(/link google maps/i)).toHaveValue(
      'https://maps.google.com/existing',
    )
    expect(screen.getByRole('button', { name: /perbarui/i })).toBeInTheDocument()
  })

  it('should call updateEvent when editing existing event', async () => {
    const user = userEvent.setup()
    const mockEvent: Event = {
      id: 'event-123',
      invitationId: mockInvitationId,
      name: 'Resepsi',
      location: 'Gedung Serbaguna',
      fullAddress: 'Jl. Raya No. 456',
      eventDate: '2024-12-31',
      startTime: '18:00',
      endTime: '21:00',
      timezone: 'Asia/Jakarta',
      googleMapsLink: null,
      displayOrder: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    vi.mocked(eventsService.updateEvent).mockResolvedValue({
      data: { ...mockEvent, name: 'Resepsi Updated' },
      error: null,
    })

    render(
      <EventForm
        invitationId={mockInvitationId}
        event={mockEvent}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    // Update the name
    const nameInput = screen.getByLabelText(/nama acara/i)
    await user.clear(nameInput)
    await user.type(nameInput, 'Resepsi Updated')

    const submitButton = screen.getByRole('button', { name: /perbarui/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(eventsService.updateEvent).toHaveBeenCalledWith('event-123', {
        name: 'Resepsi Updated',
        location: 'Gedung Serbaguna',
        fullAddress: 'Jl. Raya No. 456',
        eventDate: '2024-12-31',
        startTime: '18:00',
        endTime: '21:00',
        timezone: 'Asia/Jakarta',
        googleMapsLink: null,
      })
      expect(mockOnSuccess).toHaveBeenCalled()
    })
  })

  // ---------------------------------------------------------------------------
  // Error handling
  // ---------------------------------------------------------------------------

  it('should display error message when save fails', async () => {
    const user = userEvent.setup()
    vi.mocked(eventsService.createEvent).mockResolvedValue({
      data: null,
      error: 'Failed to create event',
    })

    render(
      <EventForm
        invitationId={mockInvitationId}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    // Fill in all required fields
    await user.type(screen.getByLabelText(/nama acara/i), 'Akad Nikah')
    await user.type(screen.getByLabelText(/^lokasi/i), 'Masjid Al-Ikhlas')
    await user.type(
      screen.getByLabelText(/alamat lengkap/i),
      'Jl. Merdeka No. 123',
    )
    await user.type(screen.getByLabelText(/tanggal acara/i), '2024-12-31')
    await user.type(screen.getByLabelText(/waktu mulai/i), '10:00')
    await user.type(screen.getByLabelText(/waktu selesai/i), '12:00')

    const submitButton = screen.getByRole('button', { name: /tambah acara/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/failed to create event/i)).toBeInTheDocument()
    })
  })

  // ---------------------------------------------------------------------------
  // Cancel button
  // ---------------------------------------------------------------------------

  it('should call onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <EventForm
        invitationId={mockInvitationId}
        onSuccess={mockOnSuccess}
        onCancel={mockOnCancel}
      />,
    )

    const cancelButton = screen.getByRole('button', { name: /batal/i })
    await user.click(cancelButton)

    expect(mockOnCancel).toHaveBeenCalled()
  })
})
