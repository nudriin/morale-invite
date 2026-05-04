'use client'

import { useState, useEffect, useCallback } from 'react'
import { statisticsService } from '@/lib/services/statistics.service'
import type { Statistics } from '@/lib/types'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface StatisticsCardsProps {
  invitationId: string
  /** Initial statistics (server-fetched). Refreshed client-side on mount. */
  initialStats?: Statistics
}

// ---------------------------------------------------------------------------
// Stat card sub-component
// ---------------------------------------------------------------------------

interface StatCardProps {
  title: string
  value: number
  description?: string
  icon: React.ReactNode
  color: 'rose' | 'blue' | 'green' | 'amber'
}

function StatCard({ title, value, description, icon, color }: StatCardProps) {
  const colorMap = {
    rose: 'bg-rose-50 text-rose-600',
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value.toLocaleString('id-ID')}</p>
          {description && (
            <p className="mt-1 text-xs text-gray-400">{description}</p>
          )}
        </div>
        <div className={`rounded-xl p-3 ${colorMap[color]}`} aria-hidden="true">
          {icon}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// StatisticsCards component
// ---------------------------------------------------------------------------

/**
 * StatisticsCards — client component that displays real-time invitation statistics.
 *
 * Fetches statistics on mount and auto-refreshes every 30 seconds.
 *
 * Requirements: 10.1, 10.2, 10.3, 10.4, 10.5
 */
export default function StatisticsCards({
  invitationId,
  initialStats,
}: StatisticsCardsProps) {
  const defaultStats: Statistics = {
    totalGuests: 0,
    totalRSVPs: 0,
    totalComments: 0,
    attendingCount: 0,
    notAttendingCount: 0,
  }

  const [stats, setStats] = useState<Statistics>(initialStats ?? defaultStats)
  const [isLoading, setIsLoading] = useState(!initialStats)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      const data = await statisticsService.getStatistics(invitationId)
      setStats(data)
      setError(null)
    } catch {
      setError('Gagal memuat statistik.')
    } finally {
      setIsLoading(false)
    }
  }, [invitationId])

  // Fetch on mount
  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  // Auto-refresh every 30 seconds — Requirement 10.5
  useEffect(() => {
    const interval = setInterval(fetchStats, 30_000)
    return () => clearInterval(interval)
  }, [fetchStats])

  if (isLoading) {
    return (
      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        aria-busy="true"
        aria-label="Memuat statistik..."
      >
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-xl border border-gray-200 bg-gray-50 animate-pulse"
            aria-hidden="true"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div
        className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
        role="alert"
      >
        {error}
      </div>
    )
  }

  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      aria-label="Statistik undangan"
    >
      {/* Total RSVPs — Requirement 10.2 */}
      <StatCard
        title="Total RSVP"
        value={stats.totalRSVPs}
        description="Konfirmasi kehadiran"
        color="rose"
        icon={
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        }
      />

      {/* Attending — Requirement 10.4 */}
      <StatCard
        title="Hadir"
        value={stats.attendingCount}
        description="Tamu yang akan hadir"
        color="green"
        icon={
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />

      {/* Not attending — Requirement 10.4 */}
      <StatCard
        title="Tidak Hadir"
        value={stats.notAttendingCount}
        description="Tamu yang tidak hadir"
        color="amber"
        icon={
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />

      {/* Total comments — Requirement 10.3 */}
      <StatCard
        title="Komentar"
        value={stats.totalComments}
        description="Ucapan dari tamu"
        color="blue"
        icon={
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        }
      />
    </div>
  )
}
