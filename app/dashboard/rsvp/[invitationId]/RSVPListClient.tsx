'use client'

import { useState } from 'react'
import { statisticsService } from '@/lib/services/statistics.service'
import type { RSVP } from '@/lib/types'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface RSVPListClientProps {
  invitationId: string
  initialRSVPs: RSVP[]
}

// ---------------------------------------------------------------------------
// Filter type
// ---------------------------------------------------------------------------

type FilterType = 'all' | 'attending' | 'not_attending'

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * RSVPListClient — client component for displaying and filtering RSVP responses.
 *
 * Features:
 *  - Display all RSVP responses with guest name, attendance status, guest count, message
 *  - Filter by attendance status (all, attending, not attending)
 *  - Refresh list when filter changes
 *
 * Requirements: 11.5, 11.6
 */
export default function RSVPListClient({
  invitationId,
  initialRSVPs,
}: RSVPListClientProps) {
  const [rsvps, setRsvps] = useState<RSVP[]>(initialRSVPs)
  const [filter, setFilter] = useState<FilterType>('all')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // -------------------------------------------------------------------------
  // Filter handler
  // -------------------------------------------------------------------------

  async function handleFilterChange(newFilter: FilterType) {
    setFilter(newFilter)
    setIsLoading(true)
    setError(null)

    try {
      const serviceFilter =
        newFilter === 'attending'
          ? 'attending'
          : newFilter === 'not_attending'
          ? 'not_attending'
          : undefined

      const data = await statisticsService.getRSVPList(invitationId, serviceFilter)
      setRsvps(data)
    } catch {
      setError('Gagal memuat data RSVP.')
    } finally {
      setIsLoading(false)
    }
  }

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  function formatDate(dateStr: string): string {
    try {
      return format(new Date(dateStr), 'd MMM yyyy, HH:mm', { locale: idLocale })
    } catch {
      return dateStr
    }
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div
        className="flex gap-2 border-b border-gray-200 pb-1"
        role="tablist"
        aria-label="Filter RSVP"
      >
        {(
          [
            { key: 'all', label: 'Semua' },
            { key: 'attending', label: 'Hadir' },
            { key: 'not_attending', label: 'Tidak Hadir' },
          ] as { key: FilterType; label: string }[]
        ).map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            onClick={() => handleFilterChange(key)}
            className={`rounded-t-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 ${
              filter === key
                ? 'border-b-2 border-rose-600 text-rose-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && (
        <div className="space-y-3" aria-busy="true" aria-label="Memuat RSVP...">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-xl border border-gray-200 bg-gray-50 animate-pulse"
              aria-hidden="true"
            />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && rsvps.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white py-12 text-center">
          <svg
            className="mx-auto h-10 w-10 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <p className="mt-3 text-sm font-medium text-gray-900">Belum ada RSVP</p>
          <p className="mt-1 text-sm text-gray-500">
            {filter === 'all'
              ? 'Belum ada tamu yang mengkonfirmasi kehadiran.'
              : filter === 'attending'
              ? 'Belum ada tamu yang menyatakan hadir.'
              : 'Belum ada tamu yang menyatakan tidak hadir.'}
          </p>
        </div>
      )}

      {/* RSVP list */}
      {!isLoading && rsvps.length > 0 && (
        <ul className="space-y-3" aria-label="Daftar RSVP">
          {rsvps.map((rsvp) => (
            <li
              key={rsvp.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {/* Guest name */}
                  <p className="font-semibold text-gray-900 truncate">{rsvp.guestName}</p>

                  {/* Guest count */}
                  <p className="mt-0.5 text-xs text-gray-500">
                    {rsvp.guestCount} tamu
                  </p>

                  {/* Message */}
                  {rsvp.message && (
                    <p className="mt-2 text-sm text-gray-600 italic">
                      &ldquo;{rsvp.message}&rdquo;
                    </p>
                  )}

                  {/* Date */}
                  <p className="mt-2 text-xs text-gray-400">{formatDate(rsvp.createdAt)}</p>
                </div>

                {/* Attendance badge */}
                <div className="flex-shrink-0">
                  {rsvp.willAttend ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
                      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Hadir
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
                      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      Tidak Hadir
                    </span>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
