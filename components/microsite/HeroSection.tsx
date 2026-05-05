/**
 * HeroSection — displays the cover image, couple names, and subtitle.
 * Supports hero styles driven by theme config:
 *   - "default"          : centered photo above names (classic)
 *   - "split-photo"      : photo right, text left (New-Sky)
 *   - "arch-frame"       : photo in arch/oval frame, centered (Elegan-Grey)
 *   - "full-bleed-photo" : full-screen photo with text overlay (Elegan-Picture)
 *   - "stitch-olive"     : full-bleed hero + frosted greeting card (Olive Garden)
 *   - "wave-overlay"     : photo top half, white wave slides up on scroll (Elliott style)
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

  // ── Wave Overlay (Elliott style) ────────────────────────────────────────────
  // Top half: full-bleed photo. Bottom: white wave SVG overlaps photo on scroll.
  // "WEDDING OF" label sits at the wave boundary.
  if (heroStyle === 'wave-overlay') {
    const primary   = theme.primaryColor  ?? '#424b2e'
    const surface   = theme.waveColor     ?? '#ffffff'
    const heading   = theme.headingFont   ?? 'Noto Serif'
    const body      = theme.contentFont   ?? 'Manrope'

    return (
      <section className="relative w-full" aria-label="Bagian utama undangan">
        {/* Photo — top 60vh */}
        <div className="relative w-full" style={{ height: '65vh', minHeight: 320 }}>
          {coverImageUrl ? (
            <Image
              src={coverImageUrl}
              alt={`Foto ${mempelai1Name} & ${mempelai2Name}`}
              fill
              className="object-cover object-top"
              priority
            />
          ) : (
            <div className="absolute inset-0" style={{ backgroundColor: '#d1d5db' }} />
          )}
          {/* Subtle dark gradient at bottom of photo */}
          <div className="absolute inset-x-0 bottom-0 h-32" style={{ background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.25))' }} aria-hidden="true" />

          {/* "WEDDING OF" label — sits at the wave boundary */}
          <div className="absolute bottom-6 left-0 right-0 flex justify-center z-10">
            <p
              className="text-xs tracking-[0.35em] uppercase text-white/90 drop-shadow"
              style={{ fontFamily: `"${body}", sans-serif` }}
            >
              Wedding of
            </p>
          </div>
        </div>

        {/* Wave SVG — overlaps photo, slides up on scroll via sticky positioning */}
        <div
          className="relative -mt-12 z-10"
          style={{ backgroundColor: surface }}
        >
          {/* Wave shape */}
          <svg
            viewBox="0 0 390 48"
            preserveAspectRatio="none"
            className="absolute -top-12 left-0 w-full"
            style={{ height: 48, fill: surface }}
            aria-hidden="true"
          >
            <path d="M0,48 C130,0 260,0 390,48 L390,48 L0,48 Z" />
          </svg>

          {/* Content below wave */}
          <div className="pt-8 pb-16 px-6 text-center max-w-lg mx-auto space-y-6">
            {/* "mempelai" ornament */}
            <div className="flex flex-col items-center gap-2">
              {/* Leaf circle ornament */}
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg viewBox="0 0 64 64" className="absolute inset-0 w-full h-full opacity-30" fill="none" aria-hidden="true">
                  <circle cx="32" cy="32" r="30" stroke={primary} strokeWidth="1" />
                  <path d="M20 20 Q32 8 44 20 Q32 32 20 20Z" fill={primary} opacity="0.4" />
                  <path d="M20 44 Q32 56 44 44 Q32 32 20 44Z" fill={primary} opacity="0.4" />
                </svg>
                <span className="relative font-serif italic text-sm" style={{ color: primary }}>✦</span>
              </div>
              {/* "mempelai" script */}
              <div className="flex items-center gap-3 w-full max-w-xs">
                <div className="h-px flex-1" style={{ backgroundColor: primary, opacity: 0.3 }} />
                <span className="font-serif italic text-2xl" style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}>
                  mempelai
                </span>
                <div className="h-px flex-1" style={{ backgroundColor: primary, opacity: 0.3 }} />
              </div>
            </div>

            {/* Opening message / quote */}
            {settings.openingMessage && (
              <p
                className="text-sm italic leading-relaxed max-w-sm mx-auto"
                style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}
              >
                {settings.openingMessage}
              </p>
            )}

            {/* Couple names */}
            <h1
              className="text-4xl sm:text-5xl font-light leading-tight"
              style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}
            >
              <em className="italic">{mempelai1Name}</em>
              <span className="block text-2xl my-1 not-italic opacity-60">&amp;</span>
              <em className="italic">{mempelai2Name}</em>
            </h1>

            {subtitle && (
              <p className="text-xs tracking-widest uppercase" style={{ color: theme.mutedColor ?? '#77786e', fontFamily: `"${body}", sans-serif` }}>
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </section>
    )
  }

  // ── Ivory Silk ──────────────────────────────────────────────────────────────
  // Full-bleed photo, soft gradient overlay, centered arch greeting card.
  // Arch card: tall rounded top (pill arch), frosted cream glass, botanical
  // ornament, couple names in Noto Serif italic, "Buka Undangan" pill CTA.
  // Matches the Stitch "Cover - Ivory Silk" screen design.
  if (heroStyle === 'ivory-silk') {
    const primary   = theme.primaryColor   ?? '#424b2e'
    const secondary = theme.secondaryColor ?? '#735a35'
    const surface   = theme.surfaceColor   ?? '#fbf9f4'
    const muted     = theme.mutedColor     ?? '#77786e'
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
              className="object-cover"
              priority
            />
            {/* Soft warm overlay — lets photo breathe */}
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(
                  to bottom,
                  rgba(27,28,25,0.28) 0%,
                  rgba(27,28,25,0.18) 40%,
                  rgba(251,249,244,0.55) 100%
                )`,
              }}
              aria-hidden="true"
            />
          </div>
        ) : (
          <div className="absolute inset-0" style={{ backgroundColor: primary }} aria-hidden="true" />
        )}

        {/* Centered arch greeting card */}
        <div className="relative z-10 flex flex-col items-center px-6 w-full max-w-xs mx-auto">
          <div
            className="w-full px-8 pt-10 pb-8 border border-white/25 shadow-lg text-center"
            style={{
              backgroundColor: `${surface}ec`,
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              borderRadius: '50% 50% 1rem 1rem / 30% 30% 1rem 1rem',
            }}
          >
            {/* Botanical ornament */}
            <div className="flex flex-col items-center gap-2 mb-5">
              <svg viewBox="0 0 64 40" className="w-16 h-10" fill="none" aria-hidden="true">
                {/* Left leaf */}
                <path d="M4 20 Q14 4 24 20 Q14 36 4 20Z" fill={primary} opacity="0.18" />
                <path d="M4 20 Q14 4 24 20" stroke={primary} strokeWidth="0.8" opacity="0.35" fill="none" />
                {/* Right leaf */}
                <path d="M60 20 Q50 4 40 20 Q50 36 60 20Z" fill={primary} opacity="0.18" />
                <path d="M60 20 Q50 4 40 20" stroke={primary} strokeWidth="0.8" opacity="0.35" fill="none" />
                {/* Center stem */}
                <line x1="32" y1="6" x2="32" y2="34" stroke={primary} strokeWidth="0.8" opacity="0.4" />
                {/* Center diamond */}
                <rect x="29.5" y="17.5" width="5" height="5" transform="rotate(45 32 20)" fill={secondary} opacity="0.5" />
              </svg>

              {/* Thin divider line */}
              <div className="flex items-center gap-3 w-full">
                <div className="h-px flex-1" style={{ background: `linear-gradient(to right, transparent, ${secondary}50)` }} />
                <span className="text-xs tracking-[0.25em] uppercase" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>
                  Wedding of
                </span>
                <div className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${secondary}50)` }} />
              </div>
            </div>

            {/* Couple names */}
            <h1
              className="leading-tight mb-1"
              style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}
            >
              <em className="italic not-italic" style={{ fontSize: '1.75rem', fontWeight: 300, fontStyle: 'italic' }}>
                {mempelai1Name}
              </em>
              <span
                className="block my-1"
                style={{ fontSize: '1.1rem', color: secondary, fontFamily: `"${heading}", Georgia, serif`, fontStyle: 'italic' }}
              >
                &amp;
              </span>
              <em className="italic not-italic" style={{ fontSize: '1.75rem', fontWeight: 300, fontStyle: 'italic' }}>
                {mempelai2Name}
              </em>
            </h1>

            {/* Subtitle / date */}
            {subtitle && (
              <p
                className="mt-3 text-xs tracking-[0.18em] uppercase"
                style={{ color: muted, fontFamily: `"${body}", sans-serif` }}
              >
                {subtitle}
              </p>
            )}

            {/* Thin ornament divider */}
            <div className="flex items-center justify-center gap-2 my-5" aria-hidden="true">
              <div className="h-px w-10" style={{ backgroundColor: secondary, opacity: 0.3 }} />
              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M6 0L7.2 4.8L12 6L7.2 7.2L6 12L4.8 7.2L0 6L4.8 4.8L6 0Z" fill={secondary} opacity="0.5" />
              </svg>
              <div className="h-px w-10" style={{ backgroundColor: secondary, opacity: 0.3 }} />
            </div>

            {/* Opening message */}
            {settings.openingMessage && (
              <p
                className="text-xs italic leading-relaxed mb-5 max-w-[200px] mx-auto"
                style={{ color: primary, fontFamily: `"${heading}", Georgia, serif`, opacity: 0.8 }}
              >
                {settings.openingMessage}
              </p>
            )}

            {/* CTA — pill button */}
            <button
              className="inline-flex items-center justify-center gap-2 px-7 py-3 text-xs tracking-[0.15em] uppercase transition-all duration-300 hover:opacity-90 active:scale-95"
              style={{
                backgroundColor: primary,
                color: '#ffffff',
                borderRadius: '9999px',
                fontFamily: `"${body}", sans-serif`,
              }}
              type="button"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
              Buka Undangan
            </button>
          </div>

          {/* Scroll indicator */}
          <div className="mt-8 flex flex-col items-center gap-1" style={{ color: 'rgba(255,255,255,0.6)' }} aria-hidden="true">
            <span style={{ fontSize: '9px', letterSpacing: '0.25em', fontFamily: `"${body}", sans-serif`, textTransform: 'uppercase' }}>
              Scroll
            </span>
            <svg className="h-4 w-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </section>
    )
  }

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
