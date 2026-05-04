'use client'

/**
 * GallerySection — displays gallery photos in a responsive grid with lightbox,
 * and embeds YouTube videos.
 *
 * Requirements: 5.1, 5.2, 5.6, 13.3, 13.5
 */

import { useState } from 'react'
import Image from 'next/image'
import type { Gallery } from '@/lib/types'

interface GallerySectionProps {
  galleries: Gallery[]
}

export default function GallerySection({ galleries }: GallerySectionProps) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  if (!galleries || galleries.length === 0) {
    return null
  }

  const sorted = [...galleries].sort((a, b) => a.displayOrder - b.displayOrder)
  const photos = sorted.filter((g) => g.mediaType === 'photo' && g.mediaUrl)
  const videos = sorted.filter((g) => g.mediaType === 'video' && g.youtubeVideoId)

  return (
    <section
      className="py-16 px-4 bg-gray-50"
      aria-label="Galeri foto dan video"
    >
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-10">Galeri</h2>

        {/* Photo grid */}
        {photos.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-10">
            {photos.map((item) => (
              <button
                key={item.id}
                className="relative aspect-square rounded-xl overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-400"
                onClick={() => setLightboxUrl(item.mediaUrl!)}
                aria-label="Perbesar foto"
              >
                <Image
                  src={item.mediaUrl!}
                  alt="Foto galeri"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-300"
                />
              </button>
            ))}
          </div>
        )}

        {/* YouTube videos */}
        {videos.length > 0 && (
          <div className="space-y-6">
            {videos.map((item) => (
              <div
                key={item.id}
                className="relative w-full aspect-video rounded-xl overflow-hidden shadow-md"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxUrl(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Tampilan foto diperbesar"
        >
          <div
            className="relative max-w-4xl max-h-[90vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute -top-10 right-0 text-white text-2xl font-bold hover:text-gray-300"
              onClick={() => setLightboxUrl(null)}
              aria-label="Tutup lightbox"
            >
              ✕
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxUrl}
              alt="Foto diperbesar"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </section>
  )
}
