export const dynamic = 'force-dynamic'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { invitationService } from '@/lib/services/invitation.service'
import { statisticsService } from '@/lib/services/statistics.service'
import RSVPListClient from './RSVPListClient'

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

interface RSVPPageProps {
  params: Promise<{ invitationId: string }>
}

/**
 * RSVP management page — Server Component.
 *
 * Fetches the invitation and initial RSVP list server-side, then delegates
 * filtering and display to a client component.
 *
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6
 */
export default async function RSVPPage({ params }: RSVPPageProps) {
  const { invitationId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const invitation = await invitationService.getInvitationById(invitationId)

  if (!invitation || invitation.userId !== user.id) {
    notFound()
  }

  const [initialRSVPs, stats] = await Promise.all([
    statisticsService.getRSVPList(invitationId),
    statisticsService.getStatistics(invitationId),
  ])

  return (
    <div className="max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500" aria-label="Breadcrumb">
        <Link href="/dashboard" className="hover:text-gray-700 transition-colors">
          Dashboard
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/dashboard/editor/${invitationId}`}
          className="hover:text-gray-700 transition-colors"
        >
          {invitation.title}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-gray-900 font-medium">RSVP</span>
      </nav>

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen RSVP</h1>
        <p className="mt-1 text-sm text-gray-500">
          Daftar konfirmasi kehadiran tamu untuk{' '}
          <span className="font-medium text-gray-700">{invitation.title}</span>.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl border border-gray-200 bg-white p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-gray-900">{stats.totalRSVPs}</p>
          <p className="mt-1 text-xs font-medium text-gray-500">Total RSVP</p>
        </div>
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-green-700">{stats.attendingCount}</p>
          <p className="mt-1 text-xs font-medium text-green-600">Hadir</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-amber-700">{stats.notAttendingCount}</p>
          <p className="mt-1 text-xs font-medium text-amber-600">Tidak Hadir</p>
        </div>
      </div>

      {/* RSVP list with filter — client component */}
      <RSVPListClient
        invitationId={invitationId}
        initialRSVPs={initialRSVPs}
      />
    </div>
  )
}

