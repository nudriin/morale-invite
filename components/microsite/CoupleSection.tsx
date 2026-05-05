/**
 * CoupleSection — displays bride & groom profiles.
 * Mobile-first (360–430px target).
 *
 * Layout variants (theme.coupleStyle):
 *   'pill-cards'      Tall pill-shaped cards with blurred photo background
 *                     + circular portrait at top (Elliott / Ivory Silk)
 *   'portrait-row'    Side-by-side portrait photos with thin border,
 *                     name and details below each photo
 *   'stacked-center'  Each person full-width, vertically stacked, centered
 *   'horizontal-card' Landscape card: circular photo left, text right
 *
 * Requirements: 3.2, 13.3, 13.5
 */

import Image from 'next/image'
import type { Invitation } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'
import { cardShapeRadius, cardBgStyle } from '@/lib/utils/theme'
import SectionHeader from '@/components/microsite/SectionHeader'
import SectionBackgroundWrapper from '@/components/microsite/SectionBackgroundWrapper'

interface CoupleSectionProps {
  invitation: Invitation
  theme?: ThemeConfig
}

// ── Shared color/font extraction ──────────────────────────────────────────────

function useThemeTokens(theme: ThemeConfig) {
  return {
    primary:   theme.primaryColor          ?? '#424b2e',
    secondary: theme.secondaryColor        ?? '#735a35',
    surface:   theme.surfaceColor          ?? '#fbf9f4',
    container: theme.surfaceContainerColor ?? '#f0eee9',
    text:      theme.textColor             ?? '#1b1c19',
    muted:     theme.mutedColor            ?? '#77786e',
    outline:   theme.outlineColor          ?? '#c7c7bb',
    heading:   theme.headingFont           ?? 'Noto Serif',
    body:      theme.contentFont           ?? 'Manrope',
  }
}

// ── Instagram link ────────────────────────────────────────────────────────────

function InstagramHandle({ handle, bodyFont, color }: { handle: string; bodyFont: string; color: string }) {
  return (
    <div className="flex items-center justify-center gap-1 mt-2">
      <svg className="h-3 w-3 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" style={{ color }} aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
      </svg>
      <span className="text-xs" style={{ color, fontFamily: `"${bodyFont}", sans-serif` }}>
        @{handle}
      </span>
    </div>
  )
}

// ── Variant: pill-cards ───────────────────────────────────────────────────────

function PillCards({ invitation, tokens, cardBg }: { invitation: Invitation; tokens: ReturnType<typeof useThemeTokens>; cardBg: React.CSSProperties }) {
  const { mempelai1Name, mempelai2Name, couplePhotoUrl, mempelai1PhotoUrl, mempelai2PhotoUrl,
          mempelai1Parent, mempelai2Parent, mempelai1Instagram, mempelai2Instagram,
          mempelai1Role, mempelai2Role } = invitation
  const { primary, secondary, surface, container, text, muted, heading, body } = tokens

  const photo1 = mempelai1PhotoUrl || couplePhotoUrl
  const photo2 = mempelai2PhotoUrl || couplePhotoUrl

  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        { name: mempelai1Name, photo: photo1, parent: mempelai1Parent, ig: mempelai1Instagram, role: mempelai1Role ?? 'Putri dari', flip: false },
        { name: mempelai2Name, photo: photo2, parent: mempelai2Parent, ig: mempelai2Instagram, role: mempelai2Role ?? 'Putra dari', flip: true },
      ].map((person) => (
        <div
          key={person.name}
          className="relative overflow-hidden flex flex-col"
          style={{ ...cardBg, borderRadius: '9999px 9999px 9999px 9999px', minHeight: 340 }}
        >
          {/* Blurred background photo */}
          {person.photo && (
            <div className="absolute inset-0">
              <Image src={person.photo} alt="" fill className="object-cover"
                style={{ filter: 'blur(2px) brightness(0.5)', transform: person.flip ? 'scaleX(-1)' : undefined }}
                aria-hidden="true"
              />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.6) 55%, rgba(0,0,0,0.82) 100%)' }} aria-hidden="true" />
            </div>
          )}

          {/* Circular portrait */}
          <div className="relative z-10 flex justify-center pt-5">
            <div className="relative overflow-hidden border-2 border-white/30" style={{ width: 76, height: 76, borderRadius: '50%' }}>
              {person.photo ? (
                <Image src={person.photo} alt={person.name} fill className="object-cover object-top"
                  style={{ transform: person.flip ? 'scaleX(-1)' : undefined }}
                />
              ) : (
                <div className="w-full h-full" style={{ backgroundColor: primary }} />
              )}
              <div className="absolute inset-0 flex items-end justify-center pb-1" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.45), transparent)' }}>
                <span className="text-white text-xs italic drop-shadow" style={{ fontFamily: `"${heading}", Georgia, serif` }}>
                  {person.name.split(' ')[0]}
                </span>
              </div>
            </div>
          </div>

          {/* Card content */}
          <div className="relative z-10 flex flex-col items-center text-center px-3 pt-3 pb-5 flex-1">
            <h3 className="text-sm font-semibold leading-tight mb-1" style={{ color: '#fff', fontFamily: `"${heading}", Georgia, serif` }}>
              {person.name}
            </h3>
            <div className="w-8 h-px my-2" style={{ backgroundColor: 'rgba(255,255,255,0.35)' }} aria-hidden="true" />
            {person.parent && (
              <>
                <p className="text-xs mb-0.5" style={{ color: 'rgba(255,255,255,0.65)', fontFamily: `"${body}", sans-serif` }}>{person.role}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.82)', fontFamily: `"${body}", sans-serif` }}>{person.parent}</p>
              </>
            )}
            {person.ig && (
              <div className="flex items-center gap-1 mt-2">
                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" style={{ color: 'rgba(255,255,255,0.55)' }} aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                <span className="text-xs" style={{ color: 'rgba(255,255,255,0.55)', fontFamily: `"${body}", sans-serif` }}>@{person.ig}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Variant: portrait-row ─────────────────────────────────────────────────────

function PortraitRow({ invitation, tokens, cardRadius, cardBg }: { invitation: Invitation; tokens: ReturnType<typeof useThemeTokens>; cardRadius: string; cardBg: React.CSSProperties }) {
  const { mempelai1Name, mempelai2Name, couplePhotoUrl, mempelai1PhotoUrl, mempelai2PhotoUrl,
          mempelai1Parent, mempelai2Parent, mempelai1Instagram, mempelai2Instagram,
          mempelai1Role, mempelai2Role } = invitation
  const { primary, secondary, surface, container, text, muted, outline, heading, body } = tokens

  const photo1 = mempelai1PhotoUrl || couplePhotoUrl
  const photo2 = mempelai2PhotoUrl || couplePhotoUrl

  return (
    <div className="grid grid-cols-2 gap-4">
      {[
        { name: mempelai1Name, photo: photo1, parent: mempelai1Parent, ig: mempelai1Instagram, role: mempelai1Role ?? 'Putri dari' },
        { name: mempelai2Name, photo: photo2, parent: mempelai2Parent, ig: mempelai2Instagram, role: mempelai2Role ?? 'Putra dari' },
      ].map((person) => (
        <div key={person.name} className="flex flex-col items-center text-center">
          {/* Portrait photo */}
          <div
            className="relative w-full overflow-hidden border"
            style={{ ...cardBg, aspectRatio: '3/4', borderRadius: cardRadius }}
          >
            {person.photo ? (
              <Image src={person.photo} alt={person.name} fill className="object-cover object-top" />
            ) : (
              <div className="absolute inset-0" style={{ backgroundColor: container }} />
            )}
          </div>

          {/* Details below photo */}
          <div className="mt-3 space-y-1 px-1">
            <h3 className="text-sm font-semibold leading-tight" style={{ color: text, fontFamily: `"${heading}", Georgia, serif` }}>
              {person.name}
            </h3>
            {person.parent && (
              <>
                <p className="text-xs" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>{person.role}</p>
                <p className="text-xs leading-relaxed" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>{person.parent}</p>
              </>
            )}
            {person.ig && <InstagramHandle handle={person.ig} bodyFont={body} color={muted} />}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Variant: stacked-center ───────────────────────────────────────────────────

function StackedCenter({ invitation, tokens, cardRadius }: { invitation: Invitation; tokens: ReturnType<typeof useThemeTokens>; cardRadius: string }) {
  const { mempelai1Name, mempelai2Name, couplePhotoUrl, mempelai1PhotoUrl, mempelai2PhotoUrl,
          mempelai1Parent, mempelai2Parent, mempelai1Instagram, mempelai2Instagram,
          mempelai1Role, mempelai2Role } = invitation
  const { primary, secondary, surface, container, text, muted, outline, heading, body } = tokens

  const photo1 = mempelai1PhotoUrl || couplePhotoUrl
  const photo2 = mempelai2PhotoUrl || couplePhotoUrl

  return (
    <div className="space-y-8">
      {[
        { name: mempelai1Name, photo: photo1, parent: mempelai1Parent, ig: mempelai1Instagram, role: mempelai1Role ?? 'Putri dari' },
        { name: mempelai2Name, photo: photo2, parent: mempelai2Parent, ig: mempelai2Instagram, role: mempelai2Role ?? 'Putra dari' },
      ].map((person, i) => (
        <div key={person.name}>
          {/* Divider between persons */}
          {i > 0 && (
            <div className="flex items-center gap-3 mb-8" aria-hidden="true">
              <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${outline}60)` }} />
              <span className="text-lg italic" style={{ color: secondary, fontFamily: `"${heading}", Georgia, serif` }}>&amp;</span>
              <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, transparent, ${outline}60)` }} />
            </div>
          )}

          <div className="flex flex-col items-center text-center">
            {/* Circular portrait */}
            <div
              className="relative overflow-hidden border-2 mb-4"
              style={{ width: 120, height: 120, borderRadius: '50%', borderColor: `${outline}50` }}
            >
              {person.photo ? (
                <Image src={person.photo} alt={person.name} fill className="object-cover object-top" />
              ) : (
                <div className="absolute inset-0" style={{ backgroundColor: container }} />
              )}
            </div>

            <h3 className="text-xl font-light italic mb-1" style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}>
              {person.name}
            </h3>
            {person.parent && (
              <>
                <p className="text-xs tracking-wide uppercase mb-1" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>{person.role}</p>
                <p className="text-sm leading-relaxed max-w-xs" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>{person.parent}</p>
              </>
            )}
            {person.ig && <InstagramHandle handle={person.ig} bodyFont={body} color={muted} />}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Variant: horizontal-card ──────────────────────────────────────────────────

function HorizontalCard({ invitation, tokens, cardRadius, cardBg }: { invitation: Invitation; tokens: ReturnType<typeof useThemeTokens>; cardRadius: string; cardBg: React.CSSProperties }) {
  const { mempelai1Name, mempelai2Name, couplePhotoUrl, mempelai1PhotoUrl, mempelai2PhotoUrl,
          mempelai1Parent, mempelai2Parent, mempelai1Instagram, mempelai2Instagram,
          mempelai1Role, mempelai2Role } = invitation
  const { primary, secondary, surface, container, text, muted, outline, heading, body } = tokens

  const photo1 = mempelai1PhotoUrl || couplePhotoUrl
  const photo2 = mempelai2PhotoUrl || couplePhotoUrl

  return (
    <div className="space-y-4">
      {[
        { name: mempelai1Name, photo: photo1, parent: mempelai1Parent, ig: mempelai1Instagram, role: mempelai1Role ?? 'Putri dari' },
        { name: mempelai2Name, photo: photo2, parent: mempelai2Parent, ig: mempelai2Instagram, role: mempelai2Role ?? 'Putra dari' },
      ].map((person) => (
        <div
          key={person.name}
          className="flex items-center gap-4 p-4 border"
          style={{ ...cardBg, borderRadius: cardRadius }}
        >
          {/* Circular photo */}
          <div
            className="relative flex-shrink-0 overflow-hidden border"
            style={{ width: 72, height: 72, borderRadius: '50%', borderColor: `${outline}40` }}
          >
            {person.photo ? (
              <Image src={person.photo} alt={person.name} fill className="object-cover object-top" />
            ) : (
              <div className="absolute inset-0" style={{ backgroundColor: primary }} />
            )}
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold leading-tight truncate" style={{ color: text, fontFamily: `"${heading}", Georgia, serif` }}>
              {person.name}
            </h3>
            {person.parent && (
              <>
                <p className="text-xs mt-0.5" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>{person.role}</p>
                <p className="text-xs leading-relaxed mt-0.5 line-clamp-2" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>{person.parent}</p>
              </>
            )}
            {person.ig && (
              <div className="flex items-center gap-1 mt-1">
                <svg className="h-3 w-3 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" style={{ color: muted }} aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                <span className="text-xs truncate" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>@{person.ig}</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function CoupleSection({ invitation, theme = {} }: CoupleSectionProps) {
  const tokens = useThemeTokens(theme)
  const { primary, secondary, surface, container, text, muted, outline, heading, body } = tokens

  const coupleStyle = theme.coupleStyle ?? 'pill-cards'
  const cardRadius  = cardShapeRadius(theme.cardShape)
  const cardBg      = cardBgStyle(theme.cardBackground, container, outline, primary)
  const headerStyle = theme.sectionHeaderStyle ?? 'centered-serif'

  return (
    <SectionBackgroundWrapper
      sectionKey="couple"
      theme={theme}
      invitation={invitation}
      className="py-14 px-5"
      ariaLabel="Profil mempelai"
    >
      <div className="max-w-sm mx-auto space-y-8">

        {/* Section header */}
        <SectionHeader
          title="mempelai"
          style={headerStyle}
          primaryColor={primary}
          secondaryColor={secondary}
          headingFont={heading}
          bodyFont={body}
        />

        {/* Opening message */}
        {invitation.settings.openingMessage && (
          <p
            className="text-sm italic leading-relaxed text-center"
            style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}
          >
            {invitation.settings.openingMessage}
          </p>
        )}

        {/* Couple layout variant */}
        {coupleStyle === 'portrait-row' && (
          <PortraitRow invitation={invitation} tokens={tokens} cardRadius={cardRadius} cardBg={cardBg} />
        )}
        {coupleStyle === 'stacked-center' && (
          <StackedCenter invitation={invitation} tokens={tokens} cardRadius={cardRadius} />
        )}
        {coupleStyle === 'horizontal-card' && (
          <HorizontalCard invitation={invitation} tokens={tokens} cardRadius={cardRadius} cardBg={cardBg} />
        )}
        {(coupleStyle === 'pill-cards' || !['portrait-row', 'stacked-center', 'horizontal-card'].includes(coupleStyle)) && (
          <PillCards invitation={invitation} tokens={tokens} cardBg={cardBg} />
        )}
      </div>
    </SectionBackgroundWrapper>
  )
}
