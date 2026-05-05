export const dynamic = 'force-dynamic'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import GlobalSettingsForm from '@/components/forms/GlobalSettingsForm'
import MusicConfigForm from '@/components/forms/MusicConfigForm'
import CommentsSettingsForm from '@/components/forms/CommentsSettingsForm'
import QuoteSettingsForm from '@/components/forms/QuoteSettingsForm'
import SectionBackgroundsForm from '@/components/forms/SectionBackgroundsForm'
import type { Invitation, GlobalSettings, MusicConfig, SocialMedia } from '@/lib/types'

interface SettingsPageProps {
  params: Promise<{ invitationId: string }>
}

/**
 * Global settings editor page — Server Component.
 * Requirements: 6.1–6.5, 7.1, 7.2, 9.1–9.8
 */
export default async function SettingsPage({ params }: SettingsPageProps) {
  const { invitationId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) notFound()

  const { data, error } = await supabase
    .from('invitations')
    .select(`
      *,
      theme:themes (
        config
      )
    `)
    .eq('id', invitationId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (error || !data) notFound()

  // Extract theme colors from config
  const themeConfig = (data.theme?.config as Record<string, any>) || {}
  const themeColors = {
    primary: themeConfig.primaryColor,
    secondary: themeConfig.secondaryColor,
    accent: themeConfig.accentColor,
    background: themeConfig.backgroundColor,
    surface: themeConfig.surfaceColor,
    text: themeConfig.textColor,
  }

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
    <div className="space-y-8">
      {/* Global Settings */}
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Pengaturan</h1>
          <p className="mt-1 text-sm text-gray-500">
            Atur tampilan, pesan, dan konfigurasi undangan Anda.
          </p>
        </div>

        <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
          <GlobalSettingsForm
            invitationId={invitationId}
            userId={user.id}
            initialInvitation={invitation}
          />
        </div>
      </div>

      {/* Music Configuration */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Musik Latar</h2>
          <p className="mt-1 text-sm text-gray-500">
            Pilih musik yang akan diputar saat tamu membuka undangan.
          </p>
        </div>

        <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
          <MusicConfigForm
            invitationId={invitationId}
            initialMusicConfig={invitation.musicConfig}
          />
        </div>
      </div>

      {/* Comments Settings */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Pengaturan Komentar</h2>
          <p className="mt-1 text-sm text-gray-500">
            Kelola fitur ucapan dan doa dari tamu.
          </p>
        </div>

        <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
          <CommentsSettingsForm
            invitationId={invitationId}
            initialCommentsEnabled={invitation.commentsEnabled}
            initialCommentsPublic={invitation.commentsPublic}
          />
        </div>
      </div>

      {/* Quote Settings */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Quote Romantis</h2>
          <p className="mt-1 text-sm text-gray-500">
            Pilih atau tulis quote yang ditampilkan di bagian Kisah Cinta undangan Anda.
          </p>
        </div>

        <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
          <QuoteSettingsForm
            invitationId={invitationId}
            initialSettings={invitation.settings}
          />
        </div>
      </div>

      {/* Section Backgrounds Settings */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Kustomisasi Background</h2>
          <p className="mt-1 text-sm text-gray-500">
            Timpa background bawaan tema untuk section tertentu sesuai selera Anda.
          </p>
        </div>

        <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
          <SectionBackgroundsForm
            invitationId={invitationId}
            initialSettings={invitation.settings}
            themeColors={themeColors}
          />
        </div>
      </div>
    </div>
  )
}

