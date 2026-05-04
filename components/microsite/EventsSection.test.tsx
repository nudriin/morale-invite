/**
 * Tests for EventsSection microsite component
 * Requirements: 4.2, 4.3, 13.3, 13.5
 */

import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import EventsSection from './EventsSection'
import type { Event } from '@/lib/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeEvent(overrides: Partial<Event> = {}): Event {
  return {
    id: 'event-1',
    invitationId: 'inv-1',
    name: 'Akad Nikah',
    location: 'Masjid Al-Ikhlas',
    fullAddress: 'Jl. Merdeka No. 1, Jakarta Pusat, DKI Jakarta 10110',
    eventDate: '2024-12-15',
    startTime: '08:00:00',
    endTime: '10:00:00',
    timezone: 'Asia/Jakarta',
    googleMapsLink: null,
    displayOrder: 0,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('EventsSection', () => {
  it('renders nothing when events array is empty', () => {
    const { container } = render(<EventsSection events={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders event name', () => {
    render(<EventsSection events={[makeEvent()]} />)
    expect(screen.getByText('Akad Nikah')).toBeInTheDocument()
  })

  it('renders event location', () => {
    render(<EventsSection events={[makeEvent()]} />)
    expect(screen.getByText('Masjid Al-Ikhlas')).toBeInTheDocument()
  })

  it('renders full address', () => {
    render(<EventsSection events={[makeEvent()]} />)
    expect(
      screen.getByText('Jl. Merdeka No. 1, Jakarta Pusat, DKI Jakarta 10110')
    ).toBeInTheDocument()
  })

  it('renders formatted date', () => {
    render(<EventsSection events={[makeEvent()]} />)
    // Should contain the Indonesian formatted date
    expect(screen.getByText(/Desember/i)).toBeInTheDocument()
  })

  it('renders start and end time', () => {
    render(<EventsSection events={[makeEvent()]} />)
    expect(screen.getByText(/08:00/)).toBeInTheDocument()
    expect(screen.getByText(/10:00/)).toBeInTheDocument()
  })

  it('renders timezone', () => {
    render(<EventsSection events={[makeEvent()]} />)
    expect(screen.getByText(/Asia\/Jakarta/)).toBeInTheDocument()
  })

  it('renders Google Maps link when googleMapsLink is present', () => {
    const event = makeEvent({ googleMapsLink: 'https://maps.google.com/?q=Masjid+Al-Ikhlas' })
    render(<EventsSection events={[event]} />)
    const link = screen.getByRole('link', { name: /Google Maps/i })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', 'https://maps.google.com/?q=Masjid+Al-Ikhlas')
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('does not render Google Maps link when googleMapsLink is null', () => {
    render(<EventsSection events={[makeEvent({ googleMapsLink: null })]} />)
    expect(screen.queryByRole('link', { name: /Google Maps/i })).not.toBeInTheDocument()
  })

  it('renders multiple events', () => {
    const events = [
      makeEvent({ id: 'e1', name: 'Akad Nikah', displayOrder: 0 }),
      makeEvent({ id: 'e2', name: 'Resepsi', displayOrder: 1 }),
    ]
    render(<EventsSection events={events} />)
    expect(screen.getByText('Akad Nikah')).toBeInTheDocument()
    expect(screen.getByText('Resepsi')).toBeInTheDocument()
  })

  it('renders events sorted by displayOrder', () => {
    const events = [
      makeEvent({ id: 'e2', name: 'Resepsi', displayOrder: 1 }),
      makeEvent({ id: 'e1', name: 'Akad Nikah', displayOrder: 0 }),
    ]
    render(<EventsSection events={events} />)
    const headings = screen.getAllByRole('heading', { level: 3 })
    expect(headings[0]).toHaveTextContent('Akad Nikah')
    expect(headings[1]).toHaveTextContent('Resepsi')
  })

  it('renders section heading "Jadwal Acara"', () => {
    render(<EventsSection events={[makeEvent()]} />)
    expect(screen.getByRole('heading', { name: /Jadwal Acara/i })).toBeInTheDocument()
  })
})
