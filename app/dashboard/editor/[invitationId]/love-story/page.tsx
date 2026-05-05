export const dynamic = 'force-dynamic'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import LoveStoryManager from '@/components/forms/LoveStoryManager'
import type { LoveStory } from '@/lib/types'

interface LoveStoryPageProps {
  params: Promise<{ invitationId: string }>
}

/**
 * Love Story editor page — Server Component.
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7
 */
export default async function LoveStoryPage({ params }: LoveStoryPageProps) {
  const { invitationId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) notFound()

  // Verify invitation belongs to user
  const { data: inv, error: invError } = await supabase
    .from('invitations')
    .select('id')
    .eq('id', invitationId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (invError || !inv) notFound()

  // Fetch initial love story entries ordered chronologically
  const { data: entriesData } = await supabase
    .from('love_stories')
    .select('*')
    .eq('invitation_id', invitationId)
    .order('story_date', { ascending: true })

  const initialEntries: LoveStory[] = (entriesData ?? []).map((row) => ({
    id: row.id,
    invitationId: row.invitation_id,
    photoUrl: row.photo_url,
    storyDate: row.story_date,
    title: row.title,
    description: row.description,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }))

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Kisah Cinta</h1>
        <p className="mt-1 text-sm text-gray-500">
          Tambahkan momen-momen spesial dalam perjalanan cinta Anda.
        </p>
      </div>

      <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
        <LoveStoryManager
          invitationId={invitationId}
          userId={user.id}
          initialEntries={initialEntries}
        />
      </div>
    </div>
  )
}

