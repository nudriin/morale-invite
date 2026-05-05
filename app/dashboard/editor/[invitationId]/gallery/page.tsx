export const dynamic = 'force-dynamic'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import GalleryManager from '@/components/forms/GalleryManager'
import type { Gallery } from '@/lib/types'

interface GalleryPageProps {
  params: Promise<{ invitationId: string }>
}

/**
 * Gallery editor page — Server Component.
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6
 */
export default async function GalleryPage({ params }: GalleryPageProps) {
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

  // Fetch initial gallery items
  const { data: galleryData } = await supabase
    .from('galleries')
    .select('*')
    .eq('invitation_id', invitationId)
    .order('display_order', { ascending: true })

  const initialGallery: Gallery[] = (galleryData ?? []).map((row) => ({
    id: row.id,
    invitationId: row.invitation_id,
    mediaType: row.media_type,
    mediaUrl: row.media_url,
    youtubeVideoId: row.youtube_video_id,
    displayOrder: row.display_order,
    createdAt: row.created_at,
  }))

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Galeri</h1>
        <p className="mt-1 text-sm text-gray-500">
          Unggah foto dan tambahkan video YouTube untuk ditampilkan di undangan.
        </p>
      </div>

      <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
        <GalleryManager
          invitationId={invitationId}
          userId={user.id}
          initialGallery={initialGallery}
          userPlan={user.user_metadata?.plan ?? 'free'}
        />
      </div>
    </div>
  )
}

