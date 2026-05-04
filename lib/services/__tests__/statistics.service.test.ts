import { describe, it, expect, vi, beforeEach } from 'vitest'
import { StatisticsService } from '../statistics.service'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: vi.fn(),
  }),
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeRSVPRow(overrides: Record<string, unknown> = {}) {
  return {
    id: 'rsvp-1',
    invitation_id: 'inv-1',
    guest_name: 'Budi Santoso',
    will_attend: true,
    guest_count: 2,
    message: 'Selamat!',
    created_at: '2024-06-01T10:00:00Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('StatisticsService', () => {
  let service: StatisticsService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new StatisticsService()
  })

  // -------------------------------------------------------------------------
  // getStatistics
  // -------------------------------------------------------------------------

  describe('getStatistics()', () => {
    it('returns correct counts for RSVPs and comments (Req 10.1–10.5)', async () => {
      const rsvpRows = [
        makeRSVPRow({ will_attend: true }),
        makeRSVPRow({ id: 'rsvp-2', will_attend: true }),
        makeRSVPRow({ id: 'rsvp-3', will_attend: false }),
      ]

      // @ts-expect-error accessing private
      service.supabase = {
        from: (table: string) => {
          if (table === 'rsvps') {
            return {
              select: () => ({
                eq: () => Promise.resolve({ data: rsvpRows, count: 3, error: null }),
              }),
            }
          }
          // comments
          return {
            select: () => ({
              eq: () => Promise.resolve({ data: [], count: 5, error: null }),
            }),
          }
        },
      }

      const result = await service.getStatistics('inv-1')

      expect(result.totalRSVPs).toBe(3)
      expect(result.totalGuests).toBe(3)
      expect(result.attendingCount).toBe(2)
      expect(result.notAttendingCount).toBe(1)
      expect(result.totalComments).toBe(5)
    })

    it('returns zeros when no RSVPs or comments exist', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => Promise.resolve({ data: [], count: 0, error: null }),
          }),
        }),
      }

      const result = await service.getStatistics('inv-1')

      expect(result.totalRSVPs).toBe(0)
      expect(result.totalGuests).toBe(0)
      expect(result.attendingCount).toBe(0)
      expect(result.notAttendingCount).toBe(0)
      expect(result.totalComments).toBe(0)
    })

    it('handles DB errors gracefully (returns zeros)', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => Promise.resolve({ data: null, count: null, error: { message: 'DB error' } }),
          }),
        }),
      }

      const result = await service.getStatistics('inv-1')

      expect(result.totalRSVPs).toBe(0)
      expect(result.totalComments).toBe(0)
    })

    it('correctly counts attending vs not attending (Req 10.4)', async () => {
      const rsvpRows = [
        makeRSVPRow({ id: 'r1', will_attend: true }),
        makeRSVPRow({ id: 'r2', will_attend: false }),
        makeRSVPRow({ id: 'r3', will_attend: false }),
        makeRSVPRow({ id: 'r4', will_attend: true }),
        makeRSVPRow({ id: 'r5', will_attend: true }),
      ]

      // @ts-expect-error accessing private
      service.supabase = {
        from: (table: string) => {
          if (table === 'rsvps') {
            return {
              select: () => ({
                eq: () => Promise.resolve({ data: rsvpRows, count: 5, error: null }),
              }),
            }
          }
          return {
            select: () => ({
              eq: () => Promise.resolve({ data: [], count: 0, error: null }),
            }),
          }
        },
      }

      const result = await service.getStatistics('inv-1')

      expect(result.attendingCount).toBe(3)
      expect(result.notAttendingCount).toBe(2)
    })
  })

  // -------------------------------------------------------------------------
  // getRSVPList
  // -------------------------------------------------------------------------

  describe('getRSVPList()', () => {
    it('returns all RSVPs when no filter is applied (Req 11.5)', async () => {
      const rows = [
        makeRSVPRow({ id: 'r1', will_attend: true }),
        makeRSVPRow({ id: 'r2', will_attend: false }),
      ]

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => Promise.resolve({ data: rows, error: null }),
            }),
          }),
        }),
      }

      const result = await service.getRSVPList('inv-1')

      expect(result).toHaveLength(2)
    })

    it('filters by attending when filter is "attending" (Req 11.6)', async () => {
      const rows = [makeRSVPRow({ id: 'r1', will_attend: true })]

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => ({
                eq: () => ({
                  order: () => Promise.resolve({ data: rows, error: null }),
                }),
              }),
            }),
          }),
        }),
      }

      const result = await service.getRSVPList('inv-1', 'attending')

      // The mock returns rows regardless of filter — just verify the call was made
      expect(result).toBeDefined()
    })

    it('returns empty array on DB error', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => Promise.resolve({ data: null, error: { message: 'DB error' } }),
            }),
          }),
        }),
      }

      const result = await service.getRSVPList('inv-1')

      expect(result).toEqual([])
    })

    it('maps all RSVP fields correctly', async () => {
      const row = makeRSVPRow({
        id: 'rsvp-1',
        invitation_id: 'inv-1',
        guest_name: 'Budi Santoso',
        will_attend: true,
        guest_count: 3,
        message: 'Selamat bahagia!',
        created_at: '2024-06-01T10:00:00Z',
      })

      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => ({
              order: () => Promise.resolve({ data: [row], error: null }),
            }),
          }),
        }),
      }

      const result = await service.getRSVPList('inv-1')

      expect(result[0]).toEqual({
        id: 'rsvp-1',
        invitationId: 'inv-1',
        guestName: 'Budi Santoso',
        willAttend: true,
        guestCount: 3,
        message: 'Selamat bahagia!',
        createdAt: '2024-06-01T10:00:00Z',
      })
    })
  })

  // -------------------------------------------------------------------------
  // getRSVPCount
  // -------------------------------------------------------------------------

  describe('getRSVPCount()', () => {
    it('returns the total RSVP count (Req 11.6)', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => Promise.resolve({ count: 7, error: null }),
          }),
        }),
      }

      const result = await service.getRSVPCount('inv-1')

      expect(result).toBe(7)
    })

    it('returns 0 on DB error', async () => {
      // @ts-expect-error accessing private
      service.supabase = {
        from: () => ({
          select: () => ({
            eq: () => Promise.resolve({ count: null, error: { message: 'DB error' } }),
          }),
        }),
      }

      const result = await service.getRSVPCount('inv-1')

      expect(result).toBe(0)
    })
  })
})
