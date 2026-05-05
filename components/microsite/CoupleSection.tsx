/**
 * CoupleSection — displays bride & groom profile cards.
 * Design: pill-shaped cards (tall rounded rectangle) with:
 *   - Circular arch photo at top
 *   - Script name overlay on photo
 *   - Full name, parent names, Instagram handle below
 *   - Couple photo as card background (blurred/dimmed)
 *
 * Matches the Elliott Invitation "Profil Mempelai" design.
 * Requirements: 3.2, 13.3, 13.5
 */

import Image from 'next/image'
import type { Invitation, SocialMedia } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'

interface CoupleSectionProps {
  invitation: Invitation
  theme?: ThemeConfig
}

export default function CoupleSection({ invitation, theme = {} }: CoupleSectionProps) {
  const {
    mempelai1Name,
    mempelai2Name,
    couplePhotoUrl,
    mempelai1PhotoUrl,
    mempelai2PhotoUrl,
    mempelai1Parent,
    mempelai2Parent,
    mempelai1Instagram,
    mempelai2Instagram,
    mempelai1Role,
    mempelai2Role,
    settings,
  } = invitation

  const primary   = theme.primaryColor          ?? '#424b2e'
  const secondary = theme.secondaryColor        ?? '#735a35'
  const surface   = theme.surfaceColor          ?? '#fbf9f4'
  const container = theme.surfaceContainerColor ?? '#f0eee9'
  const text      = theme.textColor             ?? '#1b1c19'
  const muted     = theme.mutedColor            ?? '#77786e'
  const heading   = theme.headingFont           ?? 'Noto Serif'
  const body      = theme.contentFont           ?? 'Manrope'

  // Individual photo falls back to couple photo
  const photo1 = mempelai1PhotoUrl || couplePhotoUrl
  const photo2 = mempelai2PhotoUrl || couplePhotoUrl

  return (
    <section
      className="py-16 px-6"
      aria-label="Profil mempelai"
      style={{ backgroundColor: surface }}
    >
      <div className="max-w-lg mx-auto space-y-10">

        {/* Section header — "mempelai" ornament */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg viewBox="0 0 64 64" className="absolute inset-0 w-full h-full" fill="none" aria-hidden="true">
              <circle cx="32" cy="32" r="30" stroke={primary} strokeWidth="1" opacity="0.25" />
              <path d="M22 18 Q32 8 42 18 Q32 28 22 18Z" fill={primary} opacity="0.35" />
              <path d="M22 46 Q32 56 42 46 Q32 36 22 46Z" fill={primary} opacity="0.35" />
            </svg>
          </div>
          <div className="flex items-center gap-3 w-full max-w-xs">
            <div className="h-px flex-1" style={{ backgroundColor: primary, opacity: 0.25 }} />
            <span className="font-serif italic text-2xl" style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}>
              mempelai
            </span>
            <div className="h-px flex-1" style={{ backgroundColor: primary, opacity: 0.25 }} />
          </div>
        </div>

        {/* Opening message */}
        {settings.openingMessage && (
          <p
            className="text-sm italic leading-relaxed text-center max-w-sm mx-auto"
            style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}
          >
            {settings.openingMessage}
          </p>
        )}

        {/* Couple cards — side by side */}
        <div className="grid grid-cols-2 gap-4">
          {/* Bride card */}
          <CoupleCard
            firstName={mempelai1Name.split(' ')[0]}
            fullName={mempelai1Name}
            parentInfo={mempelai1Parent ?? ''}
            instagram={mempelai1Instagram ?? undefined}
            photoUrl={photo1}
            role={mempelai1Role ?? 'Putri dari'}
            primary={primary}
            secondary={secondary}
            surface={surface}
            container={container}
            text={text}
            muted={muted}
            heading={heading}
            body={body}
          />

          {/* Groom card */}
          <CoupleCard
            firstName={mempelai2Name.split(' ')[0]}
            fullName={mempelai2Name}
            parentInfo={mempelai2Parent ?? ''}
            instagram={mempelai2Instagram ?? undefined}
            photoUrl={photo2}
            role={mempelai2Role ?? 'Putra dari'}
            primary={primary}
            secondary={secondary}
            surface={surface}
            container={container}
            text={text}
            muted={muted}
            heading={heading}
            body={body}
            flip
          />
        </div>
      </div>
    </section>
  )
}

// ── Individual couple card ────────────────────────────────────────────────────

interface CoupleCardProps {
  firstName: string
  fullName: string
  parentInfo: string
  instagram?: string
  photoUrl: string | null
  role: string
  primary: string
  secondary: string
  surface: string
  container: string
  text: string
  muted: string
  heading: string
  body: string
  flip?: boolean
}

function CoupleCard({
  firstName, fullName, parentInfo, instagram, photoUrl,
  role, primary, secondary, surface, container, text, muted, heading, body, flip,
}: CoupleCardProps) {
  return (
    <div
      className="relative overflow-hidden flex flex-col"
      style={{
        borderRadius: '9999px 9999px 9999px 9999px',
        backgroundColor: container,
        minHeight: 380,
      }}
    >
      {/* Background couple photo (blurred, dimmed) */}
      {photoUrl && (
        <div className="absolute inset-0">
          <Image
            src={photoUrl}
            alt=""
            fill
            className="object-cover"
            style={{
              filter: 'blur(2px) brightness(0.55)',
              transform: flip ? 'scaleX(-1)' : undefined,
            }}
            aria-hidden="true"
          />
          {/* Gradient: transparent top → solid bottom */}
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.65) 60%, rgba(0,0,0,0.85) 100%)' }}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Circular arch photo at top */}
      <div className="relative z-10 flex justify-center pt-4">
        <div
          className="relative overflow-hidden border-2 border-white/30"
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
          }}
        >
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt={firstName}
              fill
              className="object-cover object-top"
              style={{ transform: flip ? 'scaleX(-1)' : undefined }}
            />
          ) : (
            <div className="w-full h-full" style={{ backgroundColor: primary }} />
          )}
          {/* Script name overlay on circle */}
          <div className="absolute inset-0 flex items-end justify-center pb-1" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent)' }}>
            <span
              className="text-white text-sm italic drop-shadow"
              style={{ fontFamily: `"${heading}", Georgia, serif` }}
            >
              {firstName}
            </span>
          </div>
        </div>
      </div>

      {/* Card content */}
      <div className="relative z-10 flex flex-col items-center text-center px-3 pt-3 pb-6 flex-1">
        {/* Full name */}
        <h3
          className="text-sm font-semibold leading-tight mb-1"
          style={{ color: '#ffffff', fontFamily: `"${heading}", Georgia, serif` }}
        >
          {fullName}
        </h3>

        {/* Divider */}
        <div className="w-8 h-px my-2" style={{ backgroundColor: 'rgba(255,255,255,0.4)' }} aria-hidden="true" />

        {/* Role */}
        {parentInfo && (
          <>
            <p className="text-xs mb-1" style={{ color: 'rgba(255,255,255,0.7)', fontFamily: `"${body}", sans-serif` }}>
              {role}
            </p>
            <p
              className="text-xs leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.85)', fontFamily: `"${body}", sans-serif` }}
            >
              {parentInfo}
            </p>
          </>
        )}

        {/* Instagram */}
        {instagram && (
          <div className="flex items-center gap-1 mt-3">
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" style={{ color: 'rgba(255,255,255,0.6)' }} aria-hidden="true">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
            <span className="text-xs" style={{ color: 'rgba(255,255,255,0.6)', fontFamily: `"${body}", sans-serif` }}>
              {instagram}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
