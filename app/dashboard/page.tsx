import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { statisticsService } from '@/lib/services/statistics.service'
import type { Invitation } from '@/lib/types'
import DashboardHomeClient from './DashboardHomeClient'
import StatisticsCards from '@/components/ui/StatisticsCards'

/**
 * Dashboard home page — Server Component.
 *
 * Fetches the authenticated user and their invitations server-side,
 * then renders the invitation list and delegates the "Create" modal
 * to a client component.
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 */
export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Use server client directly to respect the authenticated session (RLS)
  const { data: invitationsData } = await supabase
    .from('invitations')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const invitations: Invitation[] = (invitationsData ?? []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    slug: row.slug,
    title: row.title,
    themeId: row.theme_id,
    isPublished: row.is_published,
    mempelai1Name: row.mempelai1_name,
    mempelai2Name: row.mempelai2_name,
    subtitle: row.subtitle,
    couplePhotoUrl: row.couple_photo_url,
    socialMedia: row.social_media ?? {},
    settings: row.settings,
    musicConfig: row.music_config,
    commentsEnabled: row.comments_enabled,
    commentsPublic: row.comments_public,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }))

  // Fetch statistics for the first invitation (if any) for the dashboard overview
  const firstInvitation = invitations[0] ?? null
  const initialStats = firstInvitation
    ? await statisticsService.getStatistics(firstInvitation.id)
    : null

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Undangan Saya</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola semua undangan pernikahan digital Anda.
          </p>
        </div>

        {/* "Create New Invitation" button — opens modal via client component */}
        <DashboardHomeClient userId={user.id} />
      </div>

      {/* Statistics cards — shown when there is at least one invitation */}
      {firstInvitation && (
        <div className="mb-8">
          <h2 className="text-sm font-medium text-gray-500 mb-3">
            Statistik: {firstInvitation.title}
          </h2>
          <StatisticsCards
            invitationId={firstInvitation.id}
            initialStats={initialStats ?? undefined}
          />
        </div>
      )}

      {/* Invitation list */}
      {invitations.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="space-y-3" aria-label="Daftar undangan">
          {invitations.map((invitation) => (
            <InvitationCard key={invitation.id} invitation={invitation} />
          ))}
        </ul>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function EmptyState() {
  return (
    <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50">
        <svg
          className="h-7 w-7 text-rose-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 4v16m8-8H4"
          />
        </svg>
      </div>
      <h2 className="text-base font-semibold text-gray-900">Belum ada undangan</h2>
      <p className="mt-1 text-sm text-gray-500">
        Klik tombol &ldquo;Buat Undangan Baru&rdquo; untuk memulai.
      </p>
    </div>
  )
}

function InvitationCard({ invitation }: { invitation: Invitation }) {
  const micrositeUrl = `/${invitation.slug}`
  const editorUrl = `/dashboard/editor/${invitation.id}`

  return (
    <li className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold text-gray-900">{invitation.title}</p>
        <p className="mt-0.5 truncate text-sm text-gray-500">
          <span className="text-gray-400">domain.com/</span>
          <span className="font-medium text-gray-600">{invitation.slug}</span>
        </p>
      </div>

      <div className="ml-4 flex flex-shrink-0 items-center gap-2">
        {/* Published badge */}
        {invitation.isPublished ? (
          <span className="inline-flex items-center rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
            Aktif
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
            Draft
          </span>
        )}

        {/* View microsite link */}
        <Link
          href={micrositeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-rose-500 transition-colors"
          aria-label={`Lihat microsite ${invitation.title}`}
        >
          Lihat
        </Link>

        {/* Edit link */}
        <Link
          href={editorUrl}
          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-1 transition-colors"
          aria-label={`Edit undangan ${invitation.title}`}
        >
          Edit
        </Link>
      </div>
    </li>
  )
}
