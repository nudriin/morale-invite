'use client'

/**
 * GallerySection — Galeri screen with multiple layout variants.
 * Mobile-first (360–430px target).
 *
 * Supported galleryLayout values (from ThemeConfig):
 *   'grid-2'         2-column square grid (default)
 *   'grid-3'         3-column square grid
 *   'masonry'        Alternating aspect-ratio masonry columns
 *   'single-column'  Full-width stacked photos (aspect-video)
 *   'carousel'       Horizontal scroll strip
 *
 * cardShape controls the border-radius of each photo tile.
 *
 * Requirements: 5.1, 5.2, 5.6, 13.3, 13.5
 */

import { useState } from 'react'
import Image from 'next/image'
import type { Gallery } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'
import { cardShapeRadius } from '@/lib/utils/theme'
import SectionHeader from '@/components/microsite/SectionHeader'
import SectionBackgroundWrapper from '@/components/microsite/SectionBackgroundWrapper'

interface GallerySectionProps {
  galleries: Gallery[]
  invitation?: Partial<import('@/lib/types').Invitation>
  theme?: ThemeConfig
}

// ── Photo grid ────────────────────────────────────────────────────────────────

interface PhotoGridProps {
  photos: Gallery[]
  layout: NonNullable<ThemeConfig['galleryLayout']>
  outline: string
  primary: string
  cardRadius: string
  onOpen: (url: string) => void
}

function PhotoGrid({ photos, layout, outline, primary, cardRadius, onOpen }: PhotoGridProps) {
  const btnStyle = (extra?: object) => ({
    borderRadius: cardRadius,
    border: `1px solid ${outline}30`,
    outlineColor: primary,
    ...extra,
  })

  if (layout === 'single-column') {
    return (
      <div className="space-y-3">
        {photos.map((item) => (
          <button
            key={item.id}
            className="relative w-full aspect-video overflow-hidden focus:outline-none focus:ring-2 group block"
            style={btnStyle()}
            onClick={() => onOpen(item.mediaUrl!)}
            aria-label="Perbesar foto"
          >
            <Image src={item.mediaUrl!} alt="Foto galeri" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
          </button>
        ))}
      </div>
    )
  }

  if (layout === 'masonry') {
    const aspects = ['aspect-[3/4]', 'aspect-video', 'aspect-square']
    return (
      <div className="columns-2 gap-2">
        {photos.map((item, i) => (
          <button
            key={item.id}
            className={`relative w-full overflow-hidden focus:outline-none focus:ring-2 group block break-inside-avoid mb-2 ${aspects[i % aspects.length]}`}
            style={btnStyle()}
            onClick={() => onOpen(item.mediaUrl!)}
            aria-label="Perbesar foto"
          >
            <Image src={item.mediaUrl!} alt="Foto galeri" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
          </button>
        ))}
      </div>
    )
  }

  if (layout === 'carousel') {
    return (
      <div
        className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'thin' }}
        role="list"
        aria-label="Galeri foto"
      >
        {photos.map((item) => (
          <button
            key={item.id}
            className="relative flex-shrink-0 w-56 aspect-square overflow-hidden focus:outline-none focus:ring-2 group snap-start"
            style={btnStyle()}
            onClick={() => onOpen(item.mediaUrl!)}
            aria-label="Perbesar foto"
            role="listitem"
          >
            <Image src={item.mediaUrl!} alt="Foto galeri" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
          </button>
        ))}
      </div>
    )
  }

  // grid-2 (default) or grid-3
  const cols = layout === 'grid-3' ? 'grid-cols-3' : 'grid-cols-2'
  return (
    <div className={`grid ${cols} gap-2`}>
      {photos.map((item) => (
        <button
          key={item.id}
          className="relative aspect-square overflow-hidden focus:outline-none focus:ring-2 group"
          style={btnStyle()}
          onClick={() => onOpen(item.mediaUrl!)}
          aria-label="Perbesar foto"
        >
          <Image src={item.mediaUrl!} alt="Foto galeri" fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
        </button>
      ))}
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function GallerySection({ galleries, invitation, theme = {} }: GallerySectionProps) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  if (!galleries || galleries.length === 0) return null

  const sorted  = [...galleries].sort((a, b) => a.displayOrder - b.displayOrder)
  const photos  = sorted.filter(g => g.mediaType === 'photo' && g.mediaUrl)
  const videos  = sorted.filter(g => g.mediaType === 'video' && g.youtubeVideoId)

  const primary    = theme.primaryColor          ?? '#424b2e'
  const secondary  = theme.secondaryColor        ?? '#735a35'
  const surface    = theme.surfaceColor          ?? '#fbf9f4'
  const container  = theme.surfaceContainerColor ?? '#f0eee9'
  const outline    = theme.outlineColor          ?? '#c7c7bb'
  const heading    = theme.headingFont           ?? 'Noto Serif'
  const body       = theme.contentFont           ?? 'Manrope'

  const layout      = theme.galleryLayout ?? 'grid-2'
  const cardRadius  = cardShapeRadius(theme.cardShape)
  const headerStyle = theme.sectionHeaderStyle ?? 'centered-serif'

  return (
    <SectionBackgroundWrapper
      sectionKey="gallery"
      theme={theme}
      invitation={invitation}
      className="py-14 px-5"
      ariaLabel="Galeri foto dan video"
    >
      <div className="max-w-sm mx-auto space-y-8">

        {/* Section header */}
        <SectionHeader
          label="Momen Bahagia Kami"
          title="Galeri"
          style={headerStyle}
          primaryColor={primary}
          secondaryColor={secondary}
          headingFont={heading}
          bodyFont={body}
        />

        {/* Photo grid */}
        {photos.length > 0 && (
          <PhotoGrid
            photos={photos}
            layout={layout}
            outline={outline}
            primary={primary}
            cardRadius={cardRadius}
            onOpen={setLightboxUrl}
          />
        )}

        {/* YouTube videos */}
        {videos.length > 0 && (
          <div className="space-y-4">
            {videos.map(item => (
              <div
                key={item.id}
                className="relative w-full aspect-video overflow-hidden shadow-sm"
                style={{ borderRadius: cardRadius }}
              >
                <iframe
                  src={`https://www.youtube.com/embed/${item.youtubeVideoId}`}
                  title="Video galeri"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxUrl(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Tampilan foto diperbesar"
        >
          <div className="relative max-w-sm max-h-[90vh] w-full" onClick={e => e.stopPropagation()}>
            <button
              className="absolute -top-9 right-0 text-white/80 hover:text-white text-sm tracking-widest uppercase"
              onClick={() => setLightboxUrl(null)}
              aria-label="Tutup"
              style={{ fontFamily: `"${body}", sans-serif` }}
            >
              Tutup ✕
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lightboxUrl} alt="Foto diperbesar" className="w-full h-full object-contain rounded" />
          </div>
        </div>
      )}
    </SectionBackgroundWrapper>
  )
}
