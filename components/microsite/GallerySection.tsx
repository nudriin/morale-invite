'use client'

/**
 * GallerySection — Galeri screen with multiple layout variants.
 *
 * Supported galleryLayout values (from ThemeConfig):
 *   'grid-2'         — 2-column photo grid (default)
 *   'grid-3'         — 3-column photo grid
 *   'masonry'        — CSS masonry-style (alternating heights via aspect ratios)
 *   'single-column'  — full-width stacked photos
 *   'carousel'       — horizontal scroll strip
 *
 * Requirements: 5.1, 5.2, 5.6, 13.3, 13.5
 */

import { useState, useRef } from 'react'
import Image from 'next/image'
import type { Gallery } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'

interface GallerySectionProps {
  galleries: Gallery[]
  theme?: ThemeConfig
}

// ── Photo grid layouts ────────────────────────────────────────────────────

interface PhotoGridProps {
  photos: Gallery[]
  layout: NonNullable<ThemeConfig['galleryLayout']>
  outline: string
  primary: string
  onOpen: (url: string) => void
}

function PhotoGrid({ photos, layout, outline, primary, onOpen }: PhotoGridProps) {
  if (layout === 'single-column') {
    return (
      <div className="space-y-3">
        {photos.map((item) => (
          <button
            key={item.id}
            className="relative w-full aspect-video overflow-hidden focus:outline-none focus:ring-2 group block"
            style={{ borderRadius: '0.375rem', border: `1px solid ${outline}30`, outlineColor: primary }}
            onClick={() => onOpen(item.mediaUrl!)}
            aria-label="Perbesar foto"
          >
            <Image
              src={item.mediaUrl!}
              alt="Foto galeri"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ))}
      </div>
    )
  }

  if (layout === 'masonry') {
    // Simulate masonry by alternating aspect ratios: tall / wide / square
    const aspects = ['aspect-[3/4]', 'aspect-video', 'aspect-square']
    return (
      <div className="columns-2 gap-2 space-y-2">
        {photos.map((item, i) => (
          <button
            key={item.id}
            className={`relative w-full overflow-hidden focus:outline-none focus:ring-2 group block break-inside-avoid mb-2 ${aspects[i % aspects.length]}`}
            style={{ borderRadius: '0.375rem', border: `1px solid ${outline}30`, outlineColor: primary }}
            onClick={() => onOpen(item.mediaUrl!)}
            aria-label="Perbesar foto"
          >
            <Image
              src={item.mediaUrl!}
              alt="Foto galeri"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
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
            style={{ borderRadius: '0.375rem', border: `1px solid ${outline}30`, outlineColor: primary }}
            onClick={() => onOpen(item.mediaUrl!)}
            aria-label="Perbesar foto"
            role="listitem"
          >
            <Image
              src={item.mediaUrl!}
              alt="Foto galeri"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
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
          style={{ borderRadius: '0.25rem', border: `1px solid ${outline}30`, outlineColor: primary }}
          onClick={() => onOpen(item.mediaUrl!)}
          aria-label="Perbesar foto"
        >
          <Image
            src={item.mediaUrl!}
            alt="Foto galeri"
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </button>
      ))}
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────

export default function GallerySection({ galleries, theme = {} }: GallerySectionProps) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  if (!galleries || galleries.length === 0) return null

  const sorted = [...galleries].sort((a, b) => a.displayOrder - b.displayOrder)
  const photos = sorted.filter(g => g.mediaType === 'photo' && g.mediaUrl)
  const videos = sorted.filter(g => g.mediaType === 'video' && g.youtubeVideoId)

  const primary   = theme.primaryColor          ?? '#424b2e'
  const secondary = theme.secondaryColor        ?? '#735a35'
  const surface   = theme.surfaceColor          ?? '#fbf9f4'
  const container = theme.surfaceContainerColor ?? '#f0eee9'
  const outline   = theme.outlineColor          ?? '#c7c7bb'
  const heading   = theme.headingFont           ?? 'Noto Serif'
  const body      = theme.contentFont           ?? 'Manrope'

  const layout = theme.galleryLayout ?? 'grid-2'

  return (
    <section className="py-20 px-6" aria-label="Galeri foto dan video" style={{ backgroundColor: container }}>
      <div className="max-w-2xl mx-auto space-y-10">

        {/* Section header */}
        <div className="text-center space-y-3">
          <p className="text-xs tracking-[0.25em] uppercase" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>
            Momen Bahagia Kami
          </p>
          <h2 className="text-4xl font-light italic" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>
            Galeri
          </h2>
          <div className="mx-auto w-24 h-px" style={{ background: `linear-gradient(90deg, transparent, ${secondary}80, transparent)` }} aria-hidden="true" />
        </div>

        {/* Photo grid — layout variant */}
        {photos.length > 0 && (
          <PhotoGrid
            photos={photos}
            layout={layout}
            outline={outline}
            primary={primary}
            onOpen={setLightboxUrl}
          />
        )}

        {/* YouTube videos */}
        {videos.length > 0 && (
          <div className="space-y-4">
            {videos.map(item => (
              <div key={item.id} className="relative w-full aspect-video overflow-hidden shadow-sm" style={{ borderRadius: '0.5rem' }}>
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
          <div className="relative max-w-4xl max-h-[90vh] w-full" onClick={e => e.stopPropagation()}>
            <button
              className="absolute -top-10 right-0 text-white/80 hover:text-white text-sm tracking-widest uppercase"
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
    </section>
  )
}
