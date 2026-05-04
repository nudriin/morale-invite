import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EventsList from './EventsList'
import { eventsService } from '@/lib/services/events.service'
import type { Event } from '@/lib/types'

// Mock the events service
vi.mock('@/lib/services/events.service', () => ({
  eventsService: {
    getEvents: vi.fn(),
    deleteEvent: vi.fn(),
  },
}))

// Mock date-fns locale
vi.mock('date-fns/locale', () => ({
  id: {},
}))

describe('EventsList', () => {
  const mockInvitationId = 'test-invitation-id'
  
  const mockEvents: Event[] = [
    {
      id: 'event-1',
      invitationId: mockInvitationId,
      name: 'Akad Nikah',
      location: 'Masjid Agung',
      fullAddress: 'Jl. Raya No. 123, Jakarta',
      eventDate: '2024-12-25',
      startTime: '08:00',
      endTime: '10:00',
      timezone: 'Asia/Jakarta',
      googleMapsLink: null,
      displayOrder: 0,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      id: 'event-2',
      invitationId: mockInvitationId,
      name: 'Resepsi',
      location: 'Gedung Serbaguna',
      fullAddress: 'Jl. Merdeka No. 456, Jakarta',
      eventDate: '2024-12-25',
      startTime: '18:00',
      endTime: '21:00',
      timezone: 'Asia/Jakarta',
      googleMapsLink: 'https://maps.google.com/?q=test',
      displayOrder: 1,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  /**
   * Requirement 4.1: Display all events for invitation
   */
  it('should display all events with name, date, and location', () => {
    render(
      <EventsList invitationId={mockInvitationId} initialEvents={mockEvents} />
    )

    // Check that both events are displayed
    expect(screen.getByText('Akad Nikah')).toBeInTheDocument()
    expect(screen.getByText('Resepsi')).toBeInTheDocument()

    // Check locations are displayed
    expect(screen.getByText('Masjid Agung')).toBeInTheDocument()
    expect(screen.getByText('Gedung Serbaguna')).toBeInTheDocument()

    // Check addresses are displayed
    expect(screen.getByText('Jl. Raya No. 123, Jakarta')).toBeInTheDocument()
    expect(screen.getByText('Jl. Merdeka No. 456, Jakarta')).toBeInTheDocument()

    // Check event count
    expect(screen.getByText('2 acara')).toBeInTheDocument()
  })

  /**
   * Requirement 4.1: Show "Add Event" button
   */
  it('should display "Add Event" button', () => {
    render(
      <EventsList invitationId={mockInvitationId} initialEvents={mockEvents} />
    )

    const addButton = screen.getByRole('button', { name: /tambah acara baru/i })
    expect(addButton).toBeInTheDocument()
  })

  /**
   * Requirement 4.5: Show edit button for each event
   */
  it('should display edit button for each event', () => {
    render(
      <EventsList invitationId={mockInvitationId} initialEvents={mockEvents} />
    )

    const editButtons = screen.getAllByRole('button', { name: /edit acara/i })
    expect(editButtons).toHaveLength(2)
  })

  /**
   * Requirement 4.6: Show delete button for each event
   */
  it('should display delete button for each event', () => {
    render(
      <EventsList invitationId={mockInvitationId} initialEvents={mockEvents} />
    )

    const deleteButtons = screen.getAllByRole('button', { name: /hapus acara/i })
    expect(deleteButtons).toHaveLength(2)
  })

  /**
   * Requirement 4.6: Show delete confirmation dialog when delete is clicked
   */
  it('should show delete confirmation dialog when delete button is clicked', async () => {
    const user = userEvent.setup()
    
    render(
      <EventsList invitationId={mockInvitationId} initialEvents={mockEvents} />
    )

    // Click delete button for first event
    const deleteButtons = screen.getAllByRole('button', { name: /hapus acara/i })
    await user.click(deleteButtons[0])

    // Check that confirmation dialog appears
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Hapus Acara')).toBeInTheDocument()
    // Check for the event name in the dialog description (more specific)
    expect(screen.getByText(/apakah anda yakin ingin menghapus acara/i)).toBeInTheDocument()
    expect(screen.getByText(/tindakan ini tidak dapat dibatalkan/i)).toBeInTheDocument()
  })

  /**
   * Requirement 4.6: Cancel delete operation
   */
  it('should close dialog when cancel button is clicked', async () => {
    const user = userEvent.setup()
    
    render(
      <EventsList invitationId={mockInvitationId} initialEvents={mockEvents} />
    )

    // Open delete dialog
    const deleteButtons = screen.getAllByRole('button', { name: /hapus acara/i })
    await user.click(deleteButtons[0])

    // Click cancel button
    const cancelButton = screen.getByRole('button', { name: /batal/i })
    await user.click(cancelButton)

    // Dialog should be closed
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  /**
   * Requirement 4.6: Delete event when confirmed
   */
  it('should delete event when confirmed', async () => {
    const user = userEvent.setup()
    
    // Mock successful delete
    vi.mocked(eventsService.deleteEvent).mockResolvedValue({
      data: null,
      error: null,
    })

    render(
      <EventsList invitationId={mockInvitationId} initialEvents={mockEvents} />
    )

    // Open delete dialog for first event
    const deleteButtons = screen.getAllByRole('button', { name: /hapus acara/i })
    await user.click(deleteButtons[0])

    // Confirm delete
    const confirmButton = screen.getByRole('button', { name: /^hapus$/i })
    await user.click(confirmButton)

    // Check that deleteEvent was called
    await waitFor(() => {
      expect(eventsService.deleteEvent).toHaveBeenCalledWith('event-1')
    })

    // Event should be removed from the list
    await waitFor(() => {
      expect(screen.queryByText('Akad Nikah')).not.toBeInTheDocument()
    })

    // Other event should still be visible
    expect(screen.getByText('Resepsi')).toBeInTheDocument()
  })

  /**
   * Requirement 4.6: Show error message when delete fails
   */
  it('should show error message when delete fails', async () => {
    const user = userEvent.setup()
    
    // Mock failed delete
    vi.mocked(eventsService.deleteEvent).mockResolvedValue({
      data: null,
      error: 'Failed to delete event',
    })

    render(
      <EventsList invitationId={mockInvitationId} initialEvents={mockEvents} />
    )

    // Open delete dialog
    const deleteButtons = screen.getAllByRole('button', { name: /hapus acara/i })
    await user.click(deleteButtons[0])

    // Confirm delete
    const confirmButton = screen.getByRole('button', { name: /^hapus$/i })
    await user.click(confirmButton)

    // Error message should appear
    await waitFor(() => {
      expect(screen.getByText(/gagal menghapus acara/i)).toBeInTheDocument()
    })

    // Event should still be in the list - check by heading role
    const eventHeadings = screen.getAllByRole('heading', { level: 3 })
    expect(eventHeadings.some(h => h.textContent === 'Akad Nikah')).toBe(true)
  })

  /**
   * Requirement 4.1: Show empty state when no events
   */
  it('should show empty state when there are no events', () => {
    render(
      <EventsList invitationId={mockInvitationId} initialEvents={[]} />
    )

    expect(screen.getByText('Belum ada acara')).toBeInTheDocument()
    expect(screen.getByText(/mulai dengan menambahkan acara pernikahan anda/i)).toBeInTheDocument()
  })

  /**
   * Requirement 4.2: Format event date and time correctly
   */
  it('should format event date and time', () => {
    render(
      <EventsList invitationId={mockInvitationId} initialEvents={mockEvents} />
    )

    // Check that times are displayed (format may vary based on locale)
    expect(screen.getByText(/08:00 - 10:00/)).toBeInTheDocument()
    expect(screen.getByText(/18:00 - 21:00/)).toBeInTheDocument()
  })
})
