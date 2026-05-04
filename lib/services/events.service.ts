import { createClient } from '@/lib/supabase/client'
import type { Event } from '@/lib/types'
import type { ServiceResult } from '@/lib/services/auth.service'

// ---------------------------------------------------------------------------
// Raw DB row type (snake_case columns from Supabase)
// ---------------------------------------------------------------------------

interface EventRow {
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
}

// ---------------------------------------------------------------------------
// Event data for creation/update
// ---------------------------------------------------------------------------

export interface EventData {
  name: string
  location: string
  fullAddress: string
  eventDate: string
  startTime: string
  endTime: string
  timezone?: string
  googleMapsLink?: string | null
  displayOrder?: number
}

/**
 * EventsService provides CRUD operations for wedding event schedules.
 * Uses the browser Supabase client for client-side operations.
 *
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7
 */
export class EventsService {
  private supabase = createClient()

  // -------------------------------------------------------------------------
  // Validation helpers
  // -------------------------------------------------------------------------

  /**
   * Validate that start time is before end time.
   * Returns true if the time range is valid.
   *
   * Requirement 4.7
   */
  validateTimeRange(startTime: string, endTime: string): boolean {
    if (!startTime || !endTime) return false
    return startTime < endTime
  }

  /**
   * Validate event data before creating or updating.
   * Checks required fields and time range.
   *
   * Requirements: 4.2, 4.7
   */
  private validateEventData(data: EventData): { valid: boolean; error?: string } {
    // Check required fields
    if (!data.name || data.name.trim().length === 0) {
      return { valid: false, error: 'Event name is required.' }
    }

    if (!data.location || data.location.trim().length === 0) {
      return { valid: false, error: 'Location is required.' }
    }

    if (!data.fullAddress || data.fullAddress.trim().length === 0) {
      return { valid: false, error: 'Full address is required.' }
    }

    if (!data.eventDate) {
      return { valid: false, error: 'Event date is required.' }
    }

    if (!data.startTime) {
      return { valid: false, error: 'Start time is required.' }
    }

    if (!data.endTime) {
      return { valid: false, error: 'End time is required.' }
    }

    // Requirement 4.7 — validate time range
    if (!this.validateTimeRange(data.startTime, data.endTime)) {
      return { valid: false, error: 'Start time must be before end time.' }
    }

    return { valid: true }
  }

  // -------------------------------------------------------------------------
  // CRUD operations
  // -------------------------------------------------------------------------

  /**
   * Create a new event for an invitation.
   * Validates event data before inserting.
   *
   * Requirements: 4.1, 4.2, 4.7
   */
  async createEvent(
    invitationId: string,
    data: EventData,
  ): Promise<ServiceResult<Event>> {
    // Validate event data
    const validation = this.validateEventData(data)
    if (!validation.valid) {
      return { data: null, error: validation.error ?? 'Invalid event data.' }
    }

    const { data: row, error } = await this.supabase
      .from('events')
      .insert({
        invitation_id: invitationId,
        name: data.name,
        location: data.location,
        full_address: data.fullAddress,
        event_date: data.eventDate,
        start_time: data.startTime,
        end_time: data.endTime,
        timezone: data.timezone ?? 'Asia/Jakarta',
        google_maps_link: data.googleMapsLink ?? null,
        display_order: data.displayOrder ?? 0,
      })
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: this.mapRow(row as EventRow), error: null }
  }

  /**
   * Update an existing event.
   * Validates time range if start_time or end_time are being updated.
   *
   * Requirements: 4.5, 4.7
   */
  async updateEvent(
    id: string,
    data: Partial<EventData>,
  ): Promise<ServiceResult<Event>> {
    // If updating times, we need to validate the range
    // First, fetch the current event to get existing times
    if (data.startTime !== undefined || data.endTime !== undefined) {
      const { data: currentEvent } = await this.supabase
        .from('events')
        .select('start_time, end_time')
        .eq('id', id)
        .single()

      if (currentEvent) {
        const startTime = data.startTime ?? currentEvent.start_time
        const endTime = data.endTime ?? currentEvent.end_time

        if (!this.validateTimeRange(startTime, endTime)) {
          return {
            data: null,
            error: 'Start time must be before end time.',
          }
        }
      }
    }

    // Map camelCase fields to snake_case for the DB update payload
    const payload = this.toDbPayload(data)

    const { data: rows, error } = await this.supabase
      .from('events')
      .update(payload)
      .eq('id', id)
      .select()

    if (error) {
      return { data: null, error: error.message }
    }

    if (!rows || rows.length === 0) {
      return { data: null, error: 'Event not found.' }
    }

    return { data: this.mapRow(rows[0] as EventRow), error: null }
  }

  /**
   * Delete an event by ID.
   *
   * Requirement 4.6
   */
  async deleteEvent(id: string): Promise<ServiceResult<void>> {
    const { error } = await this.supabase
      .from('events')
      .delete()
      .eq('id', id)

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: null, error: null }
  }

  /**
   * Retrieve all events for an invitation, ordered by display_order.
   *
   * Requirements: 4.1, 4.4
   */
  async getEvents(invitationId: string): Promise<Event[]> {
    const { data, error } = await this.supabase
      .from('events')
      .select('*')
      .eq('invitation_id', invitationId)
      .order('display_order', { ascending: true })

    if (error || !data) return []

    return (data as EventRow[]).map(this.mapRow)
  }

  /**
   * Retrieve a single event by ID.
   */
  async getEventById(id: string): Promise<Event | null> {
    const { data, error } = await this.supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error || !data) return null

    return this.mapRow(data as EventRow)
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  /**
   * Map a raw snake_case DB row to the camelCase Event type.
   */
  private mapRow(row: EventRow): Event {
    return {
      id: row.id,
      invitationId: row.invitation_id,
      name: row.name,
      location: row.location,
      fullAddress: row.full_address,
      eventDate: row.event_date,
      startTime: row.start_time,
      endTime: row.end_time,
      timezone: row.timezone,
      googleMapsLink: row.google_maps_link,
      displayOrder: row.display_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }
  }

  /**
   * Convert a partial camelCase EventData object to a snake_case DB payload.
   * Only includes keys that are explicitly provided (no undefined values).
   */
  private toDbPayload(data: Partial<EventData>): Record<string, unknown> {
    const payload: Record<string, unknown> = {}

    if (data.name !== undefined) payload.name = data.name
    if (data.location !== undefined) payload.location = data.location
    if (data.fullAddress !== undefined) payload.full_address = data.fullAddress
    if (data.eventDate !== undefined) payload.event_date = data.eventDate
    if (data.startTime !== undefined) payload.start_time = data.startTime
    if (data.endTime !== undefined) payload.end_time = data.endTime
    if (data.timezone !== undefined) payload.timezone = data.timezone
    if (data.googleMapsLink !== undefined) payload.google_maps_link = data.googleMapsLink
    if (data.displayOrder !== undefined) payload.display_order = data.displayOrder

    return payload
  }
}

/**
 * Singleton instance for use throughout the application.
 * Import this instead of instantiating EventsService directly.
 */
export const eventsService = new EventsService()
