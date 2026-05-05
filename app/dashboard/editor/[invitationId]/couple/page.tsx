export const dynamic = 'force-dynamic'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CoupleInfoForm from '@/components/forms/CoupleInfoForm'
import type { Invitation, SocialMedia, GlobalSettings, MusicConfig } from '@/lib/types'

interface CoupleInfoPageProps {
  params: Promise<{ invitationId: string }>
}

/**
 * CoupleInfoPage — Server Component.
 *
 * Fetches the invitation from Supabase (RLS ensures only the owner can read
 * it) and passes the data to the CoupleInfoForm client component.
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 20.3
 */
export default async function CoupleInfoPage({ params }: CoupleInfoPageProps) {
  const { invitationId } = await params

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('invitations')
    .select('*')
    .eq('id', invitationId)
    .maybeSingle()

  if (error || !data) {
    notFound()
  }

  // Map the raw snake_case DB row to the camelCase Invitation type
  const invitation: Invitation = {
    id: data.id,
    userId: data.user_id,
    slug: data.slug,
    title: data.title,
    themeId: data.theme_id,
    isPublished: data.is_published,
    mempelai1Name: data.mempelai1_name,
    mempelai2Name: data.mempelai2_name,
    subtitle: data.subtitle,
    couplePhotoUrl: data.couple_photo_url,
    mempelai1PhotoUrl: data.mempelai1_photo_url || null,
    mempelai2PhotoUrl: data.mempelai2_photo_url || null,
    mempelai1Parent: data.mempelai1_parent || null,
    mempelai2Parent: data.mempelai2_parent || null,
    mempelai1Instagram: data.mempelai1_instagram || null,
    mempelai2Instagram: data.mempelai2_instagram || null,
    mempelai1Role: data.mempelai1_role || 'Putri dari',
    mempelai2Role: data.mempelai2_role || 'Putra dari',
    socialMedia: (data.social_media as SocialMedia) ?? {},
    sectionOrder: data.section_order || null,
    settings: data.settings as GlobalSettings,
    musicConfig: data.music_config as MusicConfig,
    commentsEnabled: data.comments_enabled,
    commentsPublic: data.comments_public,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Informasi Pasangan
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Isi nama mempelai, foto pasangan, dan tautan media sosial.
        </p>
      </div>

      <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
        <CoupleInfoForm invitation={invitation} />
      </div>
    </div>
  )
}

