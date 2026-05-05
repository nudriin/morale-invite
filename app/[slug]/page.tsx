export const dynamic = 'force-dynamic'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import type { Invitation, Event, Gallery, LoveStory, GiftAccount, GlobalSettings, MusicConfig } from '@/lib/types'
import type { ThemeConfig, SectionKey } from '@/lib/utils/theme'
import { themeToCssVars, resolveSectionOrder } from '@/lib/utils/theme'
import { getDemoData } from '@/lib/data/demos'
import HeroSection from '@/components/microsite/HeroSection'
import CoupleSection from '@/components/microsite/CoupleSection'
import EventsSection from '@/components/microsite/EventsSection'
import GallerySection from '@/components/microsite/GallerySection'
import LoveStorySection from '@/components/microsite/LoveStorySection'
import GiftSection from '@/components/microsite/GiftSection'
import RSVPForm from '@/components/microsite/RSVPForm'
import CommentsSection from '@/components/microsite/CommentsSection'
import ThankYouSection from '@/components/microsite/ThankYouSection'
import MusicPlayer from '@/components/microsite/MusicPlayer'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface MicrositePageProps {
  params: Promise<{ slug: string }>
}

// ---------------------------------------------------------------------------
// SEO Metadata — Task 42
// Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6
// ---------------------------------------------------------------------------

export async function generateMetadata({ params }: MicrositePageProps): Promise<Metadata> {
  const { slug } = await params
  const demo = getDemoData(slug)
  if (demo) {
    const settings = demo.invitation.settings
    const description = settings.openingMessage || `Undangan pernikahan ${demo.invitation.mempelai1Name} & ${demo.invitation.mempelai2Name}`
    const imageUrl = settings.coverImageUrl || demo.invitation.couplePhotoUrl || '/default-og-image.jpg'
    return {
      title: demo.invitation.title,
      description,
      openGraph: {
        title: demo.invitation.title,
        description,
        images: [{ url: imageUrl, width: 1200, height: 630, alt: `${demo.invitation.mempelai1Name} & ${demo.invitation.mempelai2Name}` }],
        type: 'website',
      },
      twitter: { card: 'summary_large_image', title: demo.invitation.title, description, images: [imageUrl] },
    }
  }

  const supabase = await createClient()

  const { data: invitation } = await supabase
    .from('invitations')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!invitation) {
    return { title: 'Undangan Tidak Ditemukan' }
  }

  const settings = invitation.settings as GlobalSettings
  const description =
    settings.openingMessage ||
    `Undangan pernikahan ${invitation.mempelai1_name} & ${invitation.mempelai2_name}`
  const imageUrl =
    settings.coverImageUrl || invitation.couple_photo_url || '/default-og-image.jpg'

  return {
    title: invitation.title,
    description,
    openGraph: {
      title: invitation.title,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${invitation.mempelai1_name} & ${invitation.mempelai2_name}`,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: invitation.title,
      description,
      images: [imageUrl],
    },
  }
}

// ---------------------------------------------------------------------------
// Page — Task 41
// Requirements: 13.1, 13.2, 13.4
// ---------------------------------------------------------------------------

export default async function MicrositePage({ params }: MicrositePageProps) {
  const { slug } = await params
  let invitation: Invitation
  let events: Event[]
  let galleries: Gallery[]
  let loveStories: LoveStory[]
  let giftAccounts: GiftAccount[]
  let themeConfig: ThemeConfig = {}

  const demo = getDemoData(slug)
  if (demo) {
    invitation = demo.invitation
    events = demo.events
    galleries = demo.galleries
    loveStories = demo.loveStories
    giftAccounts = demo.giftAccounts
    themeConfig = demo.themeConfig
    invitation.galleries = galleries
  } else {
    const supabase = await createClient()

    // Fetch invitation with all related data.
    // Remove is_published filter so owners can preview drafts.
    // RLS allows: owner sees their own, public sees published ones.
    const { data: invitationRow } = await supabase
      .from('invitations')
      .select('*, events(*), galleries(*), love_stories(*), gift_accounts(*)')
      .eq('slug', slug)
      .single()

    if (!invitationRow) {
      notFound()
    }

    // Map snake_case DB row to camelCase types
    invitation = {
      id: invitationRow.id,
      userId: invitationRow.user_id,
      slug: invitationRow.slug,
      title: invitationRow.title,
      themeId: invitationRow.theme_id,
      isPublished: invitationRow.is_published,
      mempelai1Name: invitationRow.mempelai1_name,
      mempelai2Name: invitationRow.mempelai2_name,
      subtitle: invitationRow.subtitle,
      couplePhotoUrl: invitationRow.couple_photo_url,
      mempelai1PhotoUrl: invitationRow.mempelai1_photo_url ?? null,
      mempelai2PhotoUrl: invitationRow.mempelai2_photo_url ?? null,
      mempelai1Parent: invitationRow.mempelai1_parent ?? null,
      mempelai2Parent: invitationRow.mempelai2_parent ?? null,
      mempelai1Instagram: invitationRow.mempelai1_instagram ?? null,
      mempelai2Instagram: invitationRow.mempelai2_instagram ?? null,
      mempelai1Role: invitationRow.mempelai1_role ?? 'Putri dari',
      mempelai2Role: invitationRow.mempelai2_role ?? 'Putra dari',
      socialMedia: invitationRow.social_media ?? {},
      settings: invitationRow.settings as GlobalSettings,
      musicConfig: invitationRow.music_config as MusicConfig,
      commentsEnabled: invitationRow.comments_enabled,
      commentsPublic: invitationRow.comments_public,
      sectionOrder: (invitationRow.section_order as SectionKey[] | null) ?? null,
      createdAt: invitationRow.created_at,
      updatedAt: invitationRow.updated_at,
      galleries: [], // Will be hydrated right after this
    }

    events = (invitationRow.events ?? []).map((e: Record<string, unknown>) => ({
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

    galleries = (invitationRow.galleries ?? []).map((g: Record<string, unknown>) => ({
      id: g.id as string,
      invitationId: g.invitation_id as string,
      mediaType: g.media_type as 'photo' | 'video',
      mediaUrl: g.media_url as string | null,
      youtubeVideoId: g.youtube_video_id as string | null,
      displayOrder: g.display_order as number,
      createdAt: g.created_at as string,
    }))

    invitation.galleries = galleries

    loveStories = (invitationRow.love_stories ?? []).map((ls: Record<string, unknown>) => ({
      id: ls.id as string,
      invitationId: ls.invitation_id as string,
      photoUrl: ls.photo_url as string,
      storyDate: ls.story_date as string,
      title: ls.title as string,
      description: ls.description as string,
      displayOrder: ls.display_order as number,
      createdAt: ls.created_at as string,
      updatedAt: ls.updated_at as string,
    }))

    giftAccounts = (invitationRow.gift_accounts ?? []).map((g: Record<string, unknown>) => ({
      id: g.id as string,
      invitationId: g.invitation_id as string,
      bankName: g.bank_name as string,
      bankLogo: g.bank_logo as string | null,
      accountNumber: g.account_number as string,
      accountName: g.account_name as string,
      displayOrder: g.display_order as number,
      createdAt: g.created_at as string,
    }))

    if (invitationRow.theme_id) {
      const { data: themeRow } = await supabase
        .from('themes')
        .select('config')
        .eq('id', invitationRow.theme_id)
        .single()
      if (themeRow?.config) {
        themeConfig = themeRow.config as ThemeConfig
      }
    }
  }

  // Default theme values
  const resolvedTheme: ThemeConfig = {
    primaryColor:          '#be185d',
    secondaryColor:        '#fdf2f8',
    accentColor:           '#f9a8d4',
    backgroundColor:       '#ffffff',
    surfaceColor:          '#ffffff',
    surfaceContainerColor: '#f9fafb',
    textColor:             '#1f2937',
    mutedColor:            '#6b7280',
    outlineColor:          '#e5e7eb',
    headingFont:           'Playfair Display',
    contentFont:           'Inter',
    layout:                'classic',
    heroStyle:             'default',
    cardStyle:             'flat',
    darkMode:              false,
    ...themeConfig,
  }

  const cssVars = themeToCssVars(resolvedTheme)

  // Build Google Fonts URL based on theme fonts
  const fontsNeeded = new Set([resolvedTheme.headingFont, resolvedTheme.contentFont].filter(Boolean))
  const googleFontsUrl = fontsNeeded.size > 0
    ? `https://fonts.googleapis.com/css2?${Array.from(fontsNeeded).map(f =>
        f === 'Noto Serif'
          ? 'family=Noto+Serif:ital,wght@0,400;0,700;1,400'
          : f === 'Manrope'
          ? 'family=Manrope:wght@400;600'
          : f === 'Cormorant Garamond'
          ? 'family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400'
          : f === 'Lato'
          ? 'family=Lato:wght@300;400;700'
          : `family=${encodeURIComponent(f ?? '')}`
      ).join('&')}&display=swap`
    : null

  return (
    <>
      {googleFontsUrl && (
        <link rel="stylesheet" href={googleFontsUrl} />
      )}
      <main
        className="min-h-screen"
        style={{
          ...cssVars,
          backgroundColor: resolvedTheme.backgroundColor,
          color: resolvedTheme.textColor,
          fontFamily: `"${resolvedTheme.contentFont}", system-ui, sans-serif`,
        } as React.CSSProperties}
      >
        {/* Dynamic section ordering — resolved from invitation override → theme → default */}
        {(() => {
          const sectionOrder = resolveSectionOrder(invitation.sectionOrder, resolvedTheme.sections)

          return sectionOrder.map((section) => {
            switch (section) {
              case 'hero':
                return <HeroSection key="hero" invitation={invitation} theme={resolvedTheme} />
              case 'couple':
                return resolvedTheme.showCouple !== false
                  ? <CoupleSection key="couple" invitation={invitation} theme={resolvedTheme} />
                  : null
              case 'events':
                return <EventsSection key="events" events={events} invitation={invitation} theme={resolvedTheme} />
              case 'gallery':
                return resolvedTheme.showGallery !== false
                  ? <GallerySection key="gallery" galleries={galleries} invitation={invitation} theme={resolvedTheme} />
                  : null
              case 'loveStory':
                return resolvedTheme.showLoveStory !== false
                  ? <LoveStorySection key="loveStory" loveStories={loveStories} invitation={invitation} theme={resolvedTheme} settings={invitation.settings} />
                  : null
              case 'gift':
                return (resolvedTheme.showGift === true && giftAccounts.length > 0)
                  ? <GiftSection key="gift" giftAccounts={giftAccounts} invitation={invitation} theme={resolvedTheme} />
                  : null
              case 'rsvp':
                return <RSVPForm key="rsvp" invitationId={invitation.id} invitation={invitation} theme={resolvedTheme} />
              case 'comments':
                return <CommentsSection key="comments" invitation={invitation} theme={resolvedTheme} />
              case 'thankYou':
                return resolvedTheme.showThankYou !== false
                  ? <ThankYouSection key="thankYou" invitation={invitation} theme={resolvedTheme} />
                  : null
              default:
                return null
            }
          })
        })()}
        <MusicPlayer musicConfig={invitation.musicConfig} />
      </main>
    </>
  )
}
