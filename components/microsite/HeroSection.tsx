/**
 * HeroSection — displays the cover image, couple names, and subtitle.
 * Supports hero styles driven by theme config:
 *   - "default"          : centered photo above names (classic)
 *   - "split-photo"      : photo right, text left (New-Sky)
 *   - "arch-frame"       : photo in arch/oval frame, centered (Elegan-Grey)
 *   - "full-bleed-photo" : full-screen photo with text overlay (Elegan-Picture)
 *   - "stitch-olive"     : full-bleed hero + frosted greeting card (Olive Garden)
 *
 * Requirements: 3.1, 3.2, 9.2, 9.8, 12.4, 12.5, 13.3, 13.5
 */

import Image from 'next/image'
import type { Invitation } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'

interface HeroSectionProps {
  invitation: Invitation
  theme?: ThemeConfig
}

export default function HeroSection({ invitation, theme = {} }: HeroSectionProps) {
  const { mempelai1Name, mempelai2Name, subtitle, settings, couplePhotoUrl } = invitation
  const coverImageUrl = settings.coverImageUrl || couplePhotoUrl
  const heroStyle = theme.heroStyle ?? 'default'

  // ── Stitch Olive (Olive Garden) ─────────────────────────────────────────────
  // Full-bleed photo, gradient overlay, frosted greeting card with arch top,
  // rounded-full CTA button, heart divider — matching the Stitch design system.
  if (heroStyle === 'stitch-olive') {
    const primary   = theme.primaryColor   ?? '#424b2e'
    const secondary = theme.secondaryColor ?? '#735a35'
    const surface   = theme.surfaceColor   ?? '#fbf9f4'
    const heading   = theme.headingFont    ?? 'Noto Serif'
    const body      = theme.contentFont    ?? 'Manrope'

    return (
      <section
        className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
        aria-label="Bagian utama undangan"
      >
        {/* Full-bleed background photo */}
        {coverImageUrl ? (
          <div className="absolute inset-0">
            <Image
              src={coverImageUrl}
              alt={`Foto ${mempelai1Name} & ${mempelai2Name}`}
              fill
              className="object-cover brightness-90"
              priority
            />
            {/* Gradient overlay: dark top → transparent mid → surface bottom */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to bottom, rgba(27,28,25,0.45) 0%, transparent 45%, ${surface}ee 100%)`,
              }}
              aria-hidden="true"
            />
          </div>
        ) : (
          <div className="absolute inset-0" style={{ backgroundColor: primary }} aria-hidden="true" />
        )}

        {/* Content overlay */}
        <div className="relative z-10 flex flex-col items-center text-center px-8 w-full max-w-lg mt-16">
          {/* Heart divider */}
          <div className="flex items-center gap-4 w-full mb-6 opacity-80" aria-hidden="true">
            <div className="h-px flex-1" style={{ background: `linear-gradient(to right, transparent, rgba(255,255,255,0.5))` }} />
            <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            <div className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, rgba(255,255,255,0.5))` }} />
          </div>

          {/* Couple names */}
          <h1
            className="text-5xl sm:text-6xl font-light leading-[1.1] tracking-tight text-white drop-shadow-sm mb-3"
            style={{ fontFamily: `"${heading}", Georgia, serif` }}
          >
            {mempelai1Name}{' '}
            <em className="italic" style={{ color: 'rgba(255,255,255,0.85)' }}>&amp;</em>{' '}
            {mempelai2Name}
          </h1>

          {/* Wedding date / subtitle */}
          {subtitle && (
            <p
              className="text-sm tracking-[0.2em] uppercase text-white/80 mb-10"
              style={{ fontFamily: `"${body}", sans-serif` }}
            >
              {subtitle}
            </p>
          )}

          {/* Frosted greeting card with arch top */}
          <div
            className="w-full max-w-sm px-8 py-8 border border-white/20 shadow-sm"
            style={{
              backgroundColor: `${surface}e8`,
              backdropFilter: 'blur(12px)',
              borderRadius: '500px 500px 0.5rem 0.5rem',
            }}
          >
            <p
              className="text-xs tracking-[0.15em] uppercase mb-1"
              style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}
            >
              Kepada Yth.
            </p>
            <p
              className="text-lg font-medium mb-6"
              style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}
            >
              Bapak / Ibu / Saudara/i
            </p>

            {/* CTA button — rounded-full per Stitch design */}
            <button
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-xs tracking-[0.15em] uppercase transition-all duration-300 hover:opacity-90 active:scale-95"
              style={{
                backgroundColor: primary,
                color: '#ffffff',
                borderRadius: '9999px',
                fontFamily: `"${body}", sans-serif`,
              }}
              type="button"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
              Buka Undangan
            </button>
          </div>

          {/* Scroll indicator */}
          <div className="mt-8 flex flex-col items-center gap-1 text-white/50" aria-hidden="true">
            <span style={{ fontSize: '10px', letterSpacing: '0.2em', fontFamily: `"${body}", sans-serif`, textTransform: 'uppercase' }}>
              Scroll
            </span>
            <svg className="h-5 w-5 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </section>
    )
  }

  // ── Full-bleed photo (Elegan-Picture) ──────────────────────────────────────
  if (heroStyle === 'full-bleed-photo') {
    return (
      <section
        className="relative min-h-screen flex flex-col items-center justify-end text-center pb-16 px-4"
        aria-label="Bagian utama undangan"
      >
        {coverImageUrl ? (
          <div className="absolute inset-0">
            <Image
              src={coverImageUrl}
              alt={`Foto ${mempelai1Name} & ${mempelai2Name}`}
              fill
              className="object-cover"
              priority
            />
            <div
              className="absolute inset-0"
              style={{ backgroundColor: `rgba(0,0,0,${theme.overlayOpacity ?? 0.55})` }}
              aria-hidden="true"
            />
          </div>
        ) : (
          <div className="absolute inset-0" style={{ backgroundColor: theme.backgroundColor ?? '#0f3d2e' }} aria-hidden="true" />
        )}

        <div className="relative z-10 max-w-xl mx-auto">
          <p className="text-xs tracking-[0.3em] uppercase mb-4" style={{ color: theme.accentColor ?? '#b8975a', fontFamily: `"${theme.contentFont}", sans-serif` }}>
            The Wedding of
          </p>
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-light leading-[1.1] tracking-tight text-white" style={{ fontFamily: `"${theme.headingFont}", Georgia, serif` }}>
            <em className="italic">{mempelai1Name}</em>
            <span className="block text-2xl my-3 not-italic" style={{ color: theme.accentColor ?? '#b8975a' }}>&amp;</span>
            <em className="italic">{mempelai2Name}</em>
          </h1>
          <div className="flex items-center justify-center gap-3 my-6" aria-hidden="true">
            <div className="h-px w-12" style={{ backgroundColor: theme.accentColor ?? '#b8975a', opacity: 0.6 }} />
            <div className="h-1.5 w-1.5 rotate-45 border" style={{ borderColor: theme.accentColor ?? '#b8975a', opacity: 0.8 }} />
            <div className="h-px w-12" style={{ backgroundColor: theme.accentColor ?? '#b8975a', opacity: 0.6 }} />
          </div>
          {subtitle && (
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)', fontFamily: `"${theme.contentFont}", sans-serif` }}>
              {subtitle}
            </p>
          )}
        </div>
      </section>
    )
  }

  // ── Split-panel (New-Sky) ───────────────────────────────────────────────────
  if (heroStyle === 'split-photo') {
    return (
      <section className="relative min-h-screen flex flex-col md:flex-row" aria-label="Bagian utama undangan" style={{ backgroundColor: theme.backgroundColor ?? '#f0f5f8' }}>
        <div className="flex-1 flex flex-col items-center justify-center text-center px-8 py-16 md:py-0">
          <p className="text-xs tracking-[0.3em] uppercase mb-6" style={{ color: theme.accentColor ?? '#4a7a94', fontFamily: `"${theme.contentFont}", sans-serif` }}>
            The Wedding of
          </p>
          <h1 className="text-4xl sm:text-5xl font-light leading-tight" style={{ fontFamily: `"${theme.headingFont}", Georgia, serif`, color: theme.textColor ?? '#1e3a4a' }}>
            <em className="italic">{mempelai1Name}</em>
            <span className="block text-xl my-3 not-italic" style={{ color: theme.primaryColor ?? '#6b8fa3' }}>&amp;</span>
            <em className="italic">{mempelai2Name}</em>
          </h1>
          <div className="flex items-center justify-center gap-3 my-5" aria-hidden="true">
            <div className="h-px w-10" style={{ backgroundColor: theme.primaryColor ?? '#6b8fa3', opacity: 0.4 }} />
            <div className="h-1 w-1 rounded-full" style={{ backgroundColor: theme.primaryColor ?? '#6b8fa3', opacity: 0.6 }} />
            <div className="h-px w-10" style={{ backgroundColor: theme.primaryColor ?? '#6b8fa3', opacity: 0.4 }} />
          </div>
          {subtitle && (
            <p className="text-sm leading-relaxed max-w-xs" style={{ color: theme.mutedColor ?? '#7a9aaa', fontFamily: `"${theme.contentFont}", sans-serif` }}>
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex-1 relative min-h-[50vh] md:min-h-screen">
          {coverImageUrl ? (
            <Image src={coverImageUrl} alt={`Foto ${mempelai1Name} & ${mempelai2Name}`} fill className="object-cover" priority />
          ) : (
            <div className="absolute inset-0" style={{ backgroundColor: theme.secondaryColor ?? '#dce8ef' }} />
          )}
        </div>
      </section>
    )
  }

  // ── Arch-frame (Elegan-Grey) ────────────────────────────────────────────────
  if (heroStyle === 'arch-frame') {
    return (
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 py-20" aria-label="Bagian utama undangan" style={{ backgroundColor: theme.backgroundColor ?? '#faf7f2' }}>
        {coverImageUrl && (
          <div className="relative w-56 sm:w-72 mx-auto mb-8 overflow-hidden shadow-lg" style={{ aspectRatio: '3/4', borderRadius: '50% 50% 0 0 / 60% 60% 0 0', border: `2px solid ${theme.accentColor ?? '#b8975a'}` }}>
            <Image src={coverImageUrl} alt={`Foto ${mempelai1Name} & ${mempelai2Name}`} fill className="object-cover" priority />
          </div>
        )}
        <p className="text-xs tracking-[0.3em] uppercase mb-4" style={{ color: theme.accentColor ?? '#b8975a', fontFamily: `"${theme.contentFont}", sans-serif` }}>
          The Wedding of
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-light leading-[1.1]" style={{ fontFamily: `"${theme.headingFont}", Georgia, serif`, color: theme.textColor ?? '#2c2420' }}>
          <em className="italic">{mempelai1Name}</em>
          <span className="block text-xl my-3 not-italic" style={{ color: theme.accentColor ?? '#b8975a' }}>&amp;</span>
          <em className="italic">{mempelai2Name}</em>
        </h1>
        <div className="flex items-center justify-center gap-4 my-6" aria-hidden="true">
          <div className="h-px w-16" style={{ backgroundColor: theme.accentColor ?? '#b8975a', opacity: 0.5 }} />
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 0L9.5 6.5L16 8L9.5 9.5L8 16L6.5 9.5L0 8L6.5 6.5L8 0Z" fill={theme.accentColor ?? '#b8975a'} opacity="0.7" />
          </svg>
          <div className="h-px w-16" style={{ backgroundColor: theme.accentColor ?? '#b8975a', opacity: 0.5 }} />
        </div>
        {subtitle && (
          <p className="text-sm leading-relaxed max-w-sm" style={{ color: theme.mutedColor ?? '#9a8878', fontFamily: `"${theme.contentFont}", sans-serif` }}>
            {subtitle}
          </p>
        )}
      </section>
    )
  }

  // ── Default / Classic ───────────────────────────────────────────────────────
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 py-16" aria-label="Bagian utama undangan" style={{ backgroundColor: theme.backgroundColor ?? '#fdf2f8' }}>
      {coverImageUrl && (
        <div className="relative w-full max-w-2xl mx-auto mb-8 aspect-[4/3] rounded-2xl overflow-hidden shadow-lg">
          <Image src={coverImageUrl} alt={`Foto ${mempelai1Name} & ${mempelai2Name}`} fill className="object-cover" priority />
        </div>
      )}
      <div className="space-y-2">
        <h1 className="text-4xl md:text-6xl font-bold leading-tight" style={{ fontFamily: `"${theme.headingFont ?? settings.headingFont ?? 'Playfair Display'}", Georgia, serif`, color: theme.textColor ?? '#1f2937' }}>
          <span>{mempelai1Name}</span>
          <span className="block text-2xl md:text-4xl my-2" style={{ color: theme.primaryColor ?? '#be185d' }}>&amp;</span>
          <span>{mempelai2Name}</span>
        </h1>
        {subtitle && (
          <p className="mt-4 text-base md:text-lg max-w-xl mx-auto" style={{ color: theme.mutedColor ?? '#6b7280' }}>
            {subtitle}
          </p>
        )}
      </div>
    </section>
  )
}
