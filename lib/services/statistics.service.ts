import { createClient } from '@/lib/supabase/client'
import type { Statistics, RSVP } from '@/lib/types'

// ---------------------------------------------------------------------------
// Raw DB row types
// ---------------------------------------------------------------------------

interface RSVPRow {
  id: string
  invitation_id: string
  guest_name: string
  will_attend: boolean
  guest_count: number
  message: string | null
  created_at: string
}

// ---------------------------------------------------------------------------
// StatisticsService
// ---------------------------------------------------------------------------

/**
 * StatisticsService calculates real-time statistics for wedding invitations.
 *
 * Responsibilities:
 *  - Count total RSVPs, attending/not-attending breakdown (Req 10.1–10.5)
 *  - Count total comments (Req 10.3)
 *  - Retrieve RSVP list with optional filter (Req 11.5, 11.6)
 *
 * Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 11.5, 11.6
 */
export class StatisticsService {
  private supabase = createClient()

  // -------------------------------------------------------------------------
  // Statistics
  // -------------------------------------------------------------------------

  /**
   * Calculate real-time statistics for an invitation.
   * Returns counts for RSVPs (total, attending, not attending) and comments.
   *
   * Requirements: 10.1, 10.2, 10.3, 10.4, 10.5
   */
  async getStatistics(invitationId: string): Promise<Statistics> {
    const [rsvpResult, commentResult] = await Promise.all([
      this.supabase
        .from('rsvps')
        .select('will_attend', { count: 'exact' })
        .eq('invitation_id', invitationId),
      this.supabase
        .from('comments')
        .select('id', { count: 'exact' })
        .eq('invitation_id', invitationId),
    ])

    const rsvps = (rsvpResult.data ?? []) as { will_attend: boolean }[]
    const totalRSVPs = rsvpResult.count ?? 0
    const totalComments = commentResult.count ?? 0

    const attendingCount = rsvps.filter((r) => r.will_attend === true).length
    const notAttendingCount = rsvps.filter((r) => r.will_attend === false).length

    return {
      totalGuests: totalRSVPs,
      totalRSVPs,
      totalComments,
      attendingCount,
      notAttendingCount,
    }
  }

  // -------------------------------------------------------------------------
  // RSVP list
  // -------------------------------------------------------------------------

  /**
   * Retrieve all RSVP responses for an invitation.
   * Optionally filter by attendance status.
   *
   * Requirements: 11.5, 11.6
   */
  async getRSVPList(
    invitationId: string,
    filter?: 'attending' | 'not_attending',
  ): Promise<RSVP[]> {
    let query = this.supabase
      .from('rsvps')
      .select('*')
      .eq('invitation_id', invitationId)
      .order('created_at', { ascending: false })

    if (filter === 'attending') {
      query = query.eq('will_attend', true)
    } else if (filter === 'not_attending') {
      query = query.eq('will_attend', false)
    }

    const { data, error } = await query

    if (error || !data) return []

    return (data as RSVPRow[]).map(this.mapRSVPRow)
  }

  /**
   * Count total RSVPs for an invitation.
   *
   * Requirement 11.6
   */
  async getRSVPCount(invitationId: string): Promise<number> {
    const { count, error } = await this.supabase
      .from('rsvps')
      .select('id', { count: 'exact', head: true })
      .eq('invitation_id', invitationId)

    if (error) return 0
    return count ?? 0
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  private mapRSVPRow(row: RSVPRow): RSVP {
    return {
      id: row.id,
      invitationId: row.invitation_id,
      guestName: row.guest_name,
      willAttend: row.will_attend,
      guestCount: row.guest_count,
      message: row.message,
      createdAt: row.created_at,
    }
  }
}

// ---------------------------------------------------------------------------
// Singleton export
// ---------------------------------------------------------------------------

export const statisticsService = new StatisticsService()
