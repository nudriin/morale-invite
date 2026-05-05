'use client'

/**
 * GallerySection — Galeri screen.
 * Matches Stitch "Ethereal Union" design:
 *   - Section label + italic serif heading + fade-line
 *   - 2-col photo grid with subtle border, hover scale
 *   - YouTube embeds full-width with rounded corners
 *   - Lightbox overlay
 *
 * Requirements: 5.1, 5.2, 5.6, 13.3, 13.5
 */

import { useState } from 'react'
import Image from 'next/image'
import type { Gallery } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'

interface GallerySectionProps {
  galleries: Gallery[]
  theme?: ThemeConfig
}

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
  const text      = theme.textColor             ?? '#1b1c19'
  const outline   = theme.outlineColor          ?? '#c7c7bb'
  const heading   = theme.headingFont           ?? 'Noto Serif'
  const body      = theme.contentFont           ?? 'Manrope'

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

        {/* Photo grid */}
        {photos.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {photos.map(item => (
              <button
                key={item.id}
                className="relative aspect-square overflow-hidden focus:outline-none focus:ring-2 group"
                style={{ borderRadius: '0.25rem', border: `1px solid ${outline}30`, outlineColor: primary }}
                onClick={() => setLightboxUrl(item.mediaUrl!)}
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
