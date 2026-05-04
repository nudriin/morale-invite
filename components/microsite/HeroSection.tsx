/**
 * HeroSection — displays the cover image, couple names, and subtitle.
 *
 * Requirements: 3.1, 3.2, 9.2, 9.8, 12.4, 12.5, 13.3, 13.5
 */

import Image from 'next/image'
import type { Invitation } from '@/lib/types'

interface HeroSectionProps {
  invitation: Invitation
}

export default function HeroSection({ invitation }: HeroSectionProps) {
  const { mempelai1Name, mempelai2Name, subtitle, settings, couplePhotoUrl } = invitation
  const coverImageUrl = settings.coverImageUrl || couplePhotoUrl
  const headingFont = settings.headingFont || 'Playfair Display'

  return (
    <section
      className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 py-16 bg-gray-50"
      aria-label="Bagian utama undangan"
    >
      {/* Cover image */}
      {coverImageUrl && (
        <div className="relative w-full max-w-2xl mx-auto mb-8 aspect-[4/3] rounded-2xl overflow-hidden shadow-lg">
          <Image
            src={coverImageUrl}
            alt={`Foto ${mempelai1Name} & ${mempelai2Name}`}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Couple names */}
      <div
        className="space-y-2"
        style={{ fontFamily: headingFont }}
      >
        <h1 className="text-4xl md:text-6xl font-bold text-gray-800 leading-tight">
          <span>{mempelai1Name}</span>
          <span className="block text-2xl md:text-4xl text-rose-400 my-2">&amp;</span>
          <span>{mempelai2Name}</span>
        </h1>

        {/* Subtitle (parent names) */}
        {subtitle && (
          <p className="mt-4 text-base md:text-lg text-gray-500 max-w-xl mx-auto">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  )
}
