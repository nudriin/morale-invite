import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import EventsList from '@/components/forms/EventsList'
import type { Event } from '@/lib/types'

// Opt out of Next.js caching so events are always fresh on page load.
export const dynamic = 'force-dynamic'

interface EventsPageProps {
  params: Promise<{ invitationId: string }>
}

/**
 * EventsPage — Server Component.
 *
 * Fetches the invitation from Supabase (RLS ensures only the owner can read
 * it) and fetches initial events using the server client, then passes the
 * data to the EventsList client component.
 *
 * Requirements: 4.1, 4.2, 4.5, 4.6
 */
export default async function EventsPage({ params }: EventsPageProps) {
  const { invitationId } = await params

  const supabase = await createClient()

  // Verify invitation exists and user has access (RLS)
  const { data, error } = await supabase
    .from('invitations')
    .select('id')
    .eq('id', invitationId)
    .maybeSingle()

  if (error || !data) {
    notFound()
  }

  // Fetch initial events using the server client directly (no caching).
  const { data: eventsRows } = await supabase
    .from('events')
    .select('*')
    .eq('invitation_id', invitationId)
    .order('display_order', { ascending: true })

  const initialEvents: Event[] = (eventsRows ?? []).map((e: Record<string, unknown>) => ({
    id: e.id as string,
    invitationId: e.invitation_id as string,
    name: e.name as string,
    location: e.location as string,
    fullAddress: e.full_address as string,
    eventDate: e.event_date as string,
    startTime: e.start_time as string,
    endTime: e.end_time as string,
    timezone: e.timezone as string,
    googleMapsLink: e.google_maps_link as string | null,
    displayOrder: e.display_order as number,
    createdAt: e.created_at as string,
    updatedAt: e.updated_at as string,
  }))

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Jadwal Acara
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Kelola jadwal acara pernikahan Anda. Tambahkan detail waktu dan lokasi untuk setiap acara.
        </p>
      </div>

      <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
        <EventsList invitationId={invitationId} initialEvents={initialEvents} />
      </div>
    </div>
  )
}
