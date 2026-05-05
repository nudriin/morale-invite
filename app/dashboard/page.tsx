export const dynamic = 'force-dynamic'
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
    mempelai1PhotoUrl: row.mempelai1_photo_url || null,
    mempelai2PhotoUrl: row.mempelai2_photo_url || null,
    mempelai1Parent: row.mempelai1_parent || null,
    mempelai2Parent: row.mempelai2_parent || null,
    mempelai1Instagram: row.mempelai1_instagram || null,
    mempelai2Instagram: row.mempelai2_instagram || null,
    mempelai1Role: row.mempelai1_role || 'Putri dari',
    mempelai2Role: row.mempelai2_role || 'Putra dari',
    socialMedia: row.social_media ?? {},
    sectionOrder: row.section_order || null,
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
    <div className="border-2 border-dashed border-dmc-163/20 bg-cream py-16 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center bg-accent-light border border-accent/20">
        <svg className="h-7 w-7 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
        </svg>
      </div>
      <h2 className="font-serif text-lg font-medium text-accent-ink">Belum ada undangan</h2>
      <p className="mt-1 text-sm text-accent-mid">
        Klik tombol &ldquo;Buat Undangan Baru&rdquo; untuk memulai.
      </p>
    </div>
  )
}

function InvitationCard({ invitation }: { invitation: Invitation }) {
  const micrositeUrl = `/${invitation.slug}`
  const editorUrl = `/dashboard/editor/${invitation.id}`

  return (
    <li className="flex items-center justify-between border border-dmc-163/15 bg-cream px-5 py-4 hover:bg-ivory transition-colors">
      <div className="min-w-0 flex-1">
        <p className="truncate font-serif text-base font-medium text-accent-ink">{invitation.title}</p>
        <p className="mt-0.5 truncate text-sm text-accent-mid">
          <span className="text-accent-mid/50">domain.com/</span>
          <span className="font-medium text-accent">{invitation.slug}</span>
        </p>
      </div>

      <div className="ml-4 flex flex-shrink-0 items-center gap-2">
        {/* Published badge */}
        {invitation.isPublished ? (
          <span className="inline-flex items-center border border-accent/20 bg-accent-light px-2.5 py-0.5 text-xs font-medium text-accent-dark">
            Aktif
          </span>
        ) : (
          <span className="inline-flex items-center border border-dmc-163/15 bg-dmc-747/20 px-2.5 py-0.5 text-xs font-medium text-accent-mid">
            Draft
          </span>
        )}

        {/* View microsite link */}
        <Link
          href={micrositeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="border border-dmc-163/20 px-3 py-1.5 text-xs font-medium text-accent-mid hover:bg-accent-light/40 hover:text-accent-ink focus:outline-none focus:ring-2 focus:ring-accent transition-colors"
          aria-label={`Lihat microsite ${invitation.title}`}
        >
          Lihat
        </Link>

        {/* Edit link */}
        <Link
          href={editorUrl}
          className="bg-accent-ink px-3 py-1.5 text-xs font-medium text-cream hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-1 transition-colors"
          aria-label={`Edit undangan ${invitation.title}`}
        >
          Edit
        </Link>
      </div>
    </li>
  )
}
