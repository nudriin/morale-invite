/**
 * Integration tests for EventsService
 *
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7
 *
 * These tests mock the Supabase browser client so no real network calls are made.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'

// ---------------------------------------------------------------------------
// Mock @/lib/supabase/client BEFORE importing EventsService.
// ---------------------------------------------------------------------------

/**
 * Creates a chainable Supabase query builder mock.
 * The `resolve` function sets what the terminal awaited call returns.
 * All chainable methods return `this` so they can be chained.
 * The builder itself is a thenable (Promise-like) so `await builder` works.
 */
function makeQueryBuilder(resolvedValue: unknown = { data: null, error: null }) {
  let _resolve = resolvedValue

  const builder: Record<string, unknown> & PromiseLike<unknown> = {
    _setResolve(val: unknown) { _resolve = val; return builder },
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockImplementation(() => Promise.resolve(_resolve)),
    single: vi.fn().mockImplementation(() => Promise.resolve(_resolve)),
    // Make the builder itself awaitable
    then(onFulfilled: (value: unknown) => unknown, onRejected?: (reason: unknown) => unknown) {
      return Promise.resolve(_resolve).then(onFulfilled, onRejected)
    },
  }

  return builder
}

// The `from` mock returns a fresh builder each call
const resolveQueue: unknown[] = []

const fromMock = vi.fn().mockImplementation(() => {
  const val = resolveQueue.length > 0 ? resolveQueue.shift() : { data: null, error: null }
  return makeQueryBuilder(val)
})

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: (...args: unknown[]) => fromMock(...args),
  }),
}))

// Import AFTER mocking
import { EventsService, type EventData } from '../events.service'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Push a resolved value onto the queue for the next `from()` call */
function queueResolve(value: unknown) {
  resolveQueue.push(value)
}

/** Build a minimal raw DB event row */
function makeEventRow(overrides: Partial<{
  id: string
  invitation_id: string
  name: string
  location: string
  full_address: string
  event_date: string
  start_time: string
  end_time: string
  timezone: string
  google_maps_link: string | null
  display_order: number
  created_at: string
  updated_at: string
}> = {}) {
  return {
    id: 'event-123',
    invitation_id: 'inv-456',
    name: 'Wedding Ceremony',
    location: 'Grand Ballroom',
    full_address: '123 Main St, City, State 12345',
    event_date: '2024-12-31',
    start_time: '14:00:00',
    end_time: '16:00:00',
    timezone: 'Asia/Jakarta',
    google_maps_link: 'https://maps.google.com/?q=123+Main+St',
    display_order: 0,
    created_at: '2024-01-01T00:00:00.000Z',
    updated_at: '2024-01-01T00:00:00.000Z',
    ...overrides,
  }
}

/** Build valid event data for creation */
function makeEventData(overrides: Partial<EventData> = {}): EventData {
  return {
    name: 'Wedding Ceremony',
    location: 'Grand Ballroom',
    fullAddress: '123 Main St, City, State 12345',
    eventDate: '2024-12-31',
    startTime: '14:00:00',
    endTime: '16:00:00',
    timezone: 'Asia/Jakarta',
    googleMapsLink: 'https://maps.google.com/?q=123+Main+St',
    displayOrder: 0,
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('EventsService', () => {
  let service: EventsService

  beforeEach(() => {
    vi.clearAllMocks()
    resolveQueue.length = 0
    service = new EventsService()
  })

  // -------------------------------------------------------------------------
  // validateTimeRange()
  // -------------------------------------------------------------------------
  describe('validateTimeRange()', () => {
    it('returns true when start time is before end time (Req 4.7)', () => {
      expect(service.validateTimeRange('10:00:00', '12:00:00')).toBe(true)
      expect(service.validateTimeRange('09:00:00', '17:00:00')).toBe(true)
      expect(service.validateTimeRange('00:00:00', '23:59:59')).toBe(true)
    })

    it('returns false when start time is after end time (Req 4.7)', () => {
      expect(service.validateTimeRange('12:00:00', '10:00:00')).toBe(false)
      expect(service.validateTimeRange('17:00:00', '09:00:00')).toBe(false)
    })

    it('returns false when start time equals end time (Req 4.7)', () => {
      expect(service.validateTimeRange('10:00:00', '10:00:00')).toBe(false)
    })

    it('returns false when either time is empty', () => {
      expect(service.validateTimeRange('', '12:00:00')).toBe(false)
      expect(service.validateTimeRange('10:00:00', '')).toBe(false)
      expect(service.validateTimeRange('', '')).toBe(false)
    })
  })

  // -------------------------------------------------------------------------
  // createEvent()
  // -------------------------------------------------------------------------
  describe('createEvent()', () => {
    it('creates an event and returns mapped data on success (Req 4.1, 4.2)', async () => {
      const row = makeEventRow()
      queueResolve({ data: row, error: null })

      const eventData = makeEventData()
      const result = await service.createEvent('inv-456', eventData)

      expect(result.error).toBeNull()
      expect(result.data).not.toBeNull()
      expect(result.data!.id).toBe('event-123')
      expect(result.data!.invitationId).toBe('inv-456')
      expect(result.data!.name).toBe('Wedding Ceremony')
      expect(result.data!.location).toBe('Grand Ballroom')
      expect(result.data!.fullAddress).toBe('123 Main St, City, State 12345')
      expect(result.data!.startTime).toBe('14:00:00')
      expect(result.data!.endTime).toBe('16:00:00')
    })

    it('returns error when name is empty (Req 4.2)', async () => {
      const eventData = makeEventData({ name: '' })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toContain('Event name is required')
      expect(fromMock).not.toHaveBeenCalled()
    })

    it('returns error when name is whitespace only (Req 4.2)', async () => {
      const eventData = makeEventData({ name: '   ' })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toContain('Event name is required')
    })

    it('returns error when location is empty (Req 4.2)', async () => {
      const eventData = makeEventData({ location: '' })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toContain('Location is required')
    })

    it('returns error when full address is empty (Req 4.2)', async () => {
      const eventData = makeEventData({ fullAddress: '' })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toContain('Full address is required')
    })

    it('returns error when event date is missing (Req 4.2)', async () => {
      const eventData = makeEventData({ eventDate: '' })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toContain('Event date is required')
    })

    it('returns error when start time is missing (Req 4.2)', async () => {
      const eventData = makeEventData({ startTime: '' })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toContain('Start time is required')
    })

    it('returns error when end time is missing (Req 4.2)', async () => {
      const eventData = makeEventData({ endTime: '' })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toContain('End time is required')
    })

    it('returns error when start time is after end time (Req 4.7)', async () => {
      const eventData = makeEventData({
        startTime: '16:00:00',
        endTime: '14:00:00',
      })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toContain('Start time must be before end time')
    })

    it('returns error when start time equals end time (Req 4.7)', async () => {
      const eventData = makeEventData({
        startTime: '14:00:00',
        endTime: '14:00:00',
      })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toContain('Start time must be before end time')
    })

    it('uses default timezone when not provided (Req 4.2)', async () => {
      const row = makeEventRow({ timezone: 'Asia/Jakarta' })
      queueResolve({ data: row, error: null })

      const eventData = makeEventData()
      delete eventData.timezone
      const result = await service.createEvent('inv-456', eventData)

      expect(result.error).toBeNull()
      expect(result.data!.timezone).toBe('Asia/Jakarta')
    })

    it('allows null google maps link (Req 4.3)', async () => {
      const row = makeEventRow({ google_maps_link: null })
      queueResolve({ data: row, error: null })

      const eventData = makeEventData({ googleMapsLink: null })
      const result = await service.createEvent('inv-456', eventData)

      expect(result.error).toBeNull()
      expect(result.data!.googleMapsLink).toBeNull()
    })

    it('returns error on DB insert failure', async () => {
      queueResolve({ data: null, error: { message: 'insert failed' } })

      const eventData = makeEventData()
      const result = await service.createEvent('inv-456', eventData)

      expect(result.data).toBeNull()
      expect(result.error).toBe('insert failed')
    })
  })

  // -------------------------------------------------------------------------
  // updateEvent()
  // -------------------------------------------------------------------------
  describe('updateEvent()', () => {
    it('updates an event and returns the updated data on success (Req 4.5)', async () => {
      const updatedRow = makeEventRow({ name: 'Updated Ceremony' })
      queueResolve({ data: [updatedRow], error: null })

      const result = await service.updateEvent('event-123', { name: 'Updated Ceremony' })

      expect(result.error).toBeNull()
      expect(result.data).not.toBeNull()
      expect(result.data!.name).toBe('Updated Ceremony')
    })

    it('validates time range when updating start time (Req 4.7)', async () => {
      // First query: fetch current event
      queueResolve({
        data: { start_time: '14:00:00', end_time: '16:00:00' },
        error: null,
      })

      const result = await service.updateEvent('event-123', {
        startTime: '17:00:00', // After current end time
      })

      expect(result.data).toBeNull()
      expect(result.error).toContain('Start time must be before end time')
    })

    it('validates time range when updating end time (Req 4.7)', async () => {
      // First query: fetch current event
      queueResolve({
        data: { start_time: '14:00:00', end_time: '16:00:00' },
        error: null,
      })

      const result = await service.updateEvent('event-123', {
        endTime: '13:00:00', // Before current start time
      })

      expect(result.data).toBeNull()
      expect(result.error).toContain('Start time must be before end time')
    })

    it('validates time range when updating both times (Req 4.7)', async () => {
      // First query: fetch current event
      queueResolve({
        data: { start_time: '14:00:00', end_time: '16:00:00' },
        error: null,
      })

      const result = await service.updateEvent('event-123', {
        startTime: '18:00:00',
        endTime: '17:00:00', // Before new start time
      })

      expect(result.data).toBeNull()
      expect(result.error).toContain('Start time must be before end time')
    })

    it('allows valid time range update (Req 4.5, 4.7)', async () => {
      // First query: fetch current event
      queueResolve({
        data: { start_time: '14:00:00', end_time: '16:00:00' },
        error: null,
      })
      // Second query: update
      const updatedRow = makeEventRow({
        start_time: '15:00:00',
        end_time: '17:00:00',
      })
      queueResolve({ data: [updatedRow], error: null })

      const result = await service.updateEvent('event-123', {
        startTime: '15:00:00',
        endTime: '17:00:00',
      })

      expect(result.error).toBeNull()
      expect(result.data!.startTime).toBe('15:00:00')
      expect(result.data!.endTime).toBe('17:00:00')
    })

    it('updates non-time fields without time validation (Req 4.5)', async () => {
      const updatedRow = makeEventRow({ location: 'New Location' })
      queueResolve({ data: [updatedRow], error: null })

      const result = await service.updateEvent('event-123', {
        location: 'New Location',
      })

      expect(result.error).toBeNull()
      expect(result.data!.location).toBe('New Location')
    })

    it('returns error when event not found', async () => {
      queueResolve({ data: [], error: null })

      const result = await service.updateEvent('nonexistent-id', {
        name: 'Updated Name',
      })

      expect(result.data).toBeNull()
      expect(result.error).toContain('Event not found')
    })

    it('returns error on DB update failure', async () => {
      queueResolve({ data: null, error: { message: 'update failed' } })

      const result = await service.updateEvent('event-123', {
        name: 'Updated Name',
      })

      expect(result.data).toBeNull()
      expect(result.error).toBe('update failed')
    })
  })

  // -------------------------------------------------------------------------
  // deleteEvent()
  // -------------------------------------------------------------------------
  describe('deleteEvent()', () => {
    it('deletes an event and returns no error on success (Req 4.6)', async () => {
      queueResolve({ error: null })

      const result = await service.deleteEvent('event-123')

      expect(result.error).toBeNull()
      expect(fromMock).toHaveBeenCalledWith('events')
    })

    it('returns error message when delete fails', async () => {
      queueResolve({ error: { message: 'delete failed' } })

      const result = await service.deleteEvent('event-123')

      expect(result.error).toBe('delete failed')
    })
  })

  // -------------------------------------------------------------------------
  // getEvents()
  // -------------------------------------------------------------------------
  describe('getEvents()', () => {
    it('returns events ordered by display_order (Req 4.1, 4.4)', async () => {
      const rows = [
        makeEventRow({ id: 'event-1', name: 'Ceremony', display_order: 0 }),
        makeEventRow({ id: 'event-2', name: 'Reception', display_order: 1 }),
        makeEventRow({ id: 'event-3', name: 'After Party', display_order: 2 }),
      ]
      queueResolve({ data: rows, error: null })

      const result = await service.getEvents('inv-456')

      expect(result).toHaveLength(3)
      expect(result[0].id).toBe('event-1')
      expect(result[0].name).toBe('Ceremony')
      expect(result[0].displayOrder).toBe(0)
      expect(result[1].id).toBe('event-2')
      expect(result[1].displayOrder).toBe(1)
      expect(result[2].id).toBe('event-3')
      expect(result[2].displayOrder).toBe(2)
    })

    it('returns empty array when invitation has no events (Req 4.1)', async () => {
      queueResolve({ data: [], error: null })

      const result = await service.getEvents('inv-456')

      expect(result).toEqual([])
    })

    it('returns empty array on DB error', async () => {
      queueResolve({ data: null, error: { message: 'query error' } })

      const result = await service.getEvents('inv-456')

      expect(result).toEqual([])
    })

    it('maps all event fields correctly (Req 4.2, 4.3)', async () => {
      const row = makeEventRow({
        id: 'event-123',
        invitation_id: 'inv-456',
        name: 'Wedding Ceremony',
        location: 'Grand Ballroom',
        full_address: '123 Main St',
        event_date: '2024-12-31',
        start_time: '14:00:00',
        end_time: '16:00:00',
        timezone: 'Asia/Jakarta',
        google_maps_link: 'https://maps.google.com/?q=123+Main+St',
        display_order: 0,
      })
      queueResolve({ data: [row], error: null })

      const result = await service.getEvents('inv-456')

      expect(result).toHaveLength(1)
      const event = result[0]
      expect(event.id).toBe('event-123')
      expect(event.invitationId).toBe('inv-456')
      expect(event.name).toBe('Wedding Ceremony')
      expect(event.location).toBe('Grand Ballroom')
      expect(event.fullAddress).toBe('123 Main St')
      expect(event.eventDate).toBe('2024-12-31')
      expect(event.startTime).toBe('14:00:00')
      expect(event.endTime).toBe('16:00:00')
      expect(event.timezone).toBe('Asia/Jakarta')
      expect(event.googleMapsLink).toBe('https://maps.google.com/?q=123+Main+St')
      expect(event.displayOrder).toBe(0)
    })
  })

  // -------------------------------------------------------------------------
  // getEventById()
  // -------------------------------------------------------------------------
  describe('getEventById()', () => {
    it('returns an event when ID is found', async () => {
      const row = makeEventRow({ id: 'event-123' })
      queueResolve({ data: row, error: null })

      const result = await service.getEventById('event-123')

      expect(result).not.toBeNull()
      expect(result!.id).toBe('event-123')
      expect(result!.name).toBe('Wedding Ceremony')
    })

    it('returns null when ID is not found', async () => {
      queueResolve({ data: null, error: null })

      const result = await service.getEventById('nonexistent-id')

      expect(result).toBeNull()
    })

    it('returns null on DB error', async () => {
      queueResolve({ data: null, error: { message: 'query error' } })

      const result = await service.getEventById('event-123')

      expect(result).toBeNull()
    })
  })
})
