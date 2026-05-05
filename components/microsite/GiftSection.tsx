'use client'

/**
 * GiftSection — Amplop Digital / Wedding Gift section.
 * Mobile-first (360–430px target).
 *
 * Layout variants (theme.giftStyle):
 *   'atm-card'    ATM-card visual with chip SVG, bank name, masked account
 *                 number, account holder name, and tap-to-copy button
 *   'simple-list' Plain list: bank name, account number, account name
 *
 * The section is only rendered when:
 *   - theme.showGift === true
 *   - giftAccounts.length > 0
 *
 * Requirements: mobile-first, optional section
 */

import { useState } from 'react'
import type { GiftAccount } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'
import { cardShapeRadius, cardBgStyle } from '@/lib/utils/theme'
import SectionHeader from '@/components/microsite/SectionHeader'
import SectionBackgroundWrapper from '@/components/microsite/SectionBackgroundWrapper'

interface GiftSectionProps {
  giftAccounts: GiftAccount[]
  invitation?: Partial<import('@/lib/types').Invitation>
  theme?: ThemeConfig
}

// ── EMV Chip SVG ──────────────────────────────────────────────────────────────

function ChipSvg({ color }: { color: string }) {
  return (
    <svg width="36" height="28" viewBox="0 0 36 28" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="35" height="27" rx="3.5" stroke={color} strokeOpacity="0.5" fill={color} fillOpacity="0.15" />
      <line x1="12" y1="0.5" x2="12" y2="27.5" stroke={color} strokeOpacity="0.4" strokeWidth="1" />
      <line x1="24" y1="0.5" x2="24" y2="27.5" stroke={color} strokeOpacity="0.4" strokeWidth="1" />
      <line x1="0.5" y1="9" x2="35.5" y2="9" stroke={color} strokeOpacity="0.4" strokeWidth="1" />
      <line x1="0.5" y1="19" x2="35.5" y2="19" stroke={color} strokeOpacity="0.4" strokeWidth="1" />
    </svg>
  )
}

// ── Copy button ───────────────────────────────────────────────────────────────

function CopyButton({ text, label, primary, body }: { text: string; label: string; primary: string; body: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center justify-center gap-2 w-full py-2.5 text-xs tracking-[0.12em] uppercase transition-all duration-200 active:scale-95"
      style={{
        backgroundColor: copied ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.15)',
        color: '#ffffff',
        borderRadius: '9999px',
        border: '1px solid rgba(255,255,255,0.3)',
        fontFamily: `"${body}", sans-serif`,
      }}
      aria-label={`Salin ${label}`}
    >
      {copied ? (
        <>
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Tersalin!
        </>
      ) : (
        <>
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Salin Nomor
        </>
      )}
    </button>
  )
}

// ── ATM Card visual ───────────────────────────────────────────────────────────

function AtmCard({ account, primary, secondary, heading, body }: {
  account: GiftAccount
  primary: string; secondary: string; heading: string; body: string
}) {
  const [showNumber, setShowNumber] = useState(false)

  // Mask: show only last 4 digits
  const masked = account.accountNumber.replace(/.(?=.{4})/g, '•')
  const displayed = showNumber ? account.accountNumber : masked

  return (
    <div
      className="relative w-full overflow-hidden select-none"
      style={{
        borderRadius: '1rem',
        background: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
        minHeight: 180,
        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
      }}
      role="region"
      aria-label={`Rekening ${account.bankName}`}
    >
      {/* Decorative circles */}
      <div
        className="absolute -top-8 -right-8 w-32 h-32 rounded-full"
        style={{ backgroundColor: 'rgba(255,255,255,0.07)' }}
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-10 -left-6 w-40 h-40 rounded-full"
        style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 p-5 flex flex-col h-full" style={{ minHeight: 180 }}>
        {/* Top row: chip + bank name */}
        <div className="flex items-start justify-between mb-4">
          <ChipSvg color="#ffffff" />
          <div className="text-right">
            {account.bankLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={account.bankLogo} alt={account.bankName} className="h-6 object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
            ) : (
              <span
                className="text-sm font-bold tracking-widest uppercase text-white"
                style={{ fontFamily: `"${body}", sans-serif` }}
              >
                {account.bankName}
              </span>
            )}
          </div>
        </div>

        {/* Account number */}
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-lg tracking-[0.18em] text-white font-mono flex-1"
            aria-label={`Nomor rekening ${account.accountNumber}`}
          >
            {displayed}
          </span>
          <button
            type="button"
            onClick={() => setShowNumber(v => !v)}
            className="text-white/60 hover:text-white/90 transition-colors p-1"
            aria-label={showNumber ? 'Sembunyikan nomor' : 'Tampilkan nomor'}
          >
            {showNumber ? (
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            )}
          </button>
        </div>

        {/* Account name */}
        <p
          className="text-xs tracking-widest uppercase text-white/70 mb-4"
          style={{ fontFamily: `"${body}", sans-serif` }}
        >
          {account.accountName}
        </p>

        {/* Copy button */}
        <div className="mt-auto">
          <CopyButton text={account.accountNumber} label={`rekening ${account.bankName}`} primary={primary} body={body} />
        </div>
      </div>
    </div>
  )
}

// ── Simple list item ──────────────────────────────────────────────────────────

function SimpleListItem({ account, primary, secondary, outline, text, muted, heading, body, cardRadius, cardBg }: {
  account: GiftAccount
  primary: string; secondary: string; outline: string;
  text: string; muted: string; heading: string; body: string; cardRadius: string; cardBg: React.CSSProperties
}) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(account.accountNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* ignore */ }
  }

  return (
    <div
      className="flex items-center gap-4 p-4 border"
      style={{ ...cardBg, borderRadius: cardRadius }}
    >
      {/* Bank initial badge */}
      <div
        className="flex-shrink-0 w-12 h-12 flex items-center justify-center text-white font-bold text-sm"
        style={{ backgroundColor: primary, borderRadius: '0.5rem', fontFamily: `"${body}", sans-serif` }}
        aria-hidden="true"
      >
        {account.bankLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={account.bankLogo} alt={account.bankName} className="w-8 h-8 object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
        ) : (
          account.bankName.slice(0, 3).toUpperCase()
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>
          {account.bankName}
        </p>
        <p className="text-base font-mono tracking-wider mt-0.5" style={{ color: text }}>
          {account.accountNumber}
        </p>
        <p className="text-xs mt-0.5" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
          {account.accountName}
        </p>
      </div>

      {/* Copy icon button */}
      <button
        type="button"
        onClick={handleCopy}
        className="flex-shrink-0 p-2 rounded-full transition-colors"
        style={{ backgroundColor: copied ? `${primary}20` : `${outline}20`, color: copied ? primary : muted }}
        aria-label={`Salin nomor rekening ${account.bankName}`}
      >
        {copied ? (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        )}
      </button>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function GiftSection({ giftAccounts, invitation, theme = {} }: GiftSectionProps) {
  if (!giftAccounts || giftAccounts.length === 0) return null

  const sorted = [...giftAccounts].sort((a, b) => a.displayOrder - b.displayOrder)

  const primary   = theme.primaryColor          ?? '#424b2e'
  const secondary = theme.secondaryColor        ?? '#735a35'
  const surface   = theme.surfaceColor          ?? '#fbf9f4'
  const container = theme.surfaceContainerColor ?? '#f0eee9'
  const text      = theme.textColor             ?? '#1b1c19'
  const muted     = theme.mutedColor            ?? '#77786e'
  const outline   = theme.outlineColor          ?? '#c7c7bb'
  const heading   = theme.headingFont           ?? 'Noto Serif'
  const body      = theme.contentFont           ?? 'Manrope'

  const giftStyle  = theme.giftStyle ?? 'atm-card'
  const cardRadius = cardShapeRadius(theme.cardShape)
  const cardBg     = cardBgStyle(theme.cardBackground, container, outline, primary)
  const headerStyle = theme.sectionHeaderStyle ?? 'centered-serif'

  return (
    <SectionBackgroundWrapper
      sectionKey="gift"
      theme={theme}
      invitation={invitation}
      className="py-14 px-5"
      ariaLabel="Hadiah pernikahan"
    >
      <div className="max-w-sm mx-auto space-y-8">

        {/* Section header */}
        <SectionHeader
          label="Amplop Digital"
          title="Hadiah"
          style={headerStyle}
          primaryColor={primary}
          secondaryColor={secondary}
          headingFont={heading}
          bodyFont={body}
        />

        {/* Subtitle */}
        <p
          className="text-sm text-center leading-relaxed -mt-4"
          style={{ color: muted, fontFamily: `"${body}", sans-serif` }}
        >
          Doa restu Anda adalah hadiah terbaik bagi kami. Jika ingin memberikan hadiah, berikut informasi rekening kami.
        </p>

        {/* Account cards */}
        <div className="space-y-5">
          {sorted.map((account) =>
            giftStyle === 'simple-list' ? (
              <SimpleListItem
                key={account.id}
                account={account}
                primary={primary}
                secondary={secondary}
                outline={outline}
                text={text}
                muted={muted}
                heading={heading}
                body={body}
                cardRadius={cardRadius}
                cardBg={cardBg}
              />
            ) : (
              <AtmCard
                key={account.id}
                account={account}
                primary={primary}
                secondary={secondary}
                heading={heading}
                body={body}
              />
            )
          )}
        </div>
      </div>
    </SectionBackgroundWrapper>
  )
}
