import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { eventsService } from '@/lib/services/events.service'
import EventsList from '@/components/forms/EventsList'

interface EventsPageProps {
  params: Promise<{ invitationId: string }>
}

/**
 * EventsPage — Server Component.
 *
 * Fetches the invitation from Supabase (RLS ensures only the owner can read
 * it) and fetches initial events, then passes the data to the EventsList
 * client component.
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

  // Fetch initial events
  const initialEvents = await eventsService.getEvents(invitationId)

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
