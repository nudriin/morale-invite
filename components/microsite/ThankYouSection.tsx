/**
 * ThankYouSection — closing section of the invitation.
 * Design: full-bleed couple photo background with green/dark overlay,
 * wave SVG at top, "Terima Kasih" + couple names + dove icon,
 * "Turut Mengundang" text, closing message.
 *
 * Matches the Elliott Invitation closing screen design.
 * Requirements: 13.3, 13.5
 */

import Image from 'next/image'
import type { Invitation } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'
import SectionBackgroundWrapper from '@/components/microsite/SectionBackgroundWrapper'

interface ThankYouSectionProps {
  invitation: Invitation
  theme?: ThemeConfig
}

export default function ThankYouSection({ invitation, theme = {} }: ThankYouSectionProps) {
  const { mempelai1Name, mempelai2Name, couplePhotoUrl, settings } = invitation

  const primary   = theme.primaryColor  ?? '#424b2e'
  const surface   = theme.waveColor     ?? (theme.surfaceColor ?? '#fbf9f4')
  const heading   = theme.headingFont   ?? 'Noto Serif'
  const body      = theme.contentFont   ?? 'Manrope'

  // Overlay color — use primary darkened or a deep green
  const overlayColor = theme.darkMode
    ? 'rgba(15,61,46,0.82)'
    : `${primary}cc`

  return (
    <SectionBackgroundWrapper
      sectionKey="thankYou"
      theme={theme}
      invitation={invitation}
      className="relative w-full overflow-hidden"
      ariaLabel="Penutup undangan"
      style={{ minHeight: '85vh' }}
    >
      {/* Fallback to original behavior if no section background config is provided for 'closing' */}
      {!theme?.sectionBackgrounds?.thankYou?.type && couplePhotoUrl && (
        <div className="absolute inset-0 z-0">
          <Image
            src={couplePhotoUrl}
            alt={`Foto ${mempelai1Name} & ${mempelai2Name}`}
            fill
            className="object-cover object-center"
          />
          {/* Color overlay */}
          <div className="absolute inset-0" style={{ backgroundColor: overlayColor }} aria-hidden="true" />
        </div>
      )}
      {!theme?.sectionBackgrounds?.thankYou?.type && !couplePhotoUrl && (
        <div className="absolute inset-0 z-0" style={{ backgroundColor: primary }} aria-hidden="true" />
      )}

      {/* Wave at top — same color as previous section */}
      <div className="absolute top-0 left-0 right-0 z-10" aria-hidden="true">
        <svg viewBox="0 0 390 48" preserveAspectRatio="none" className="w-full" style={{ height: 48, fill: surface }}>
          <path d="M0,0 C130,48 260,48 390,0 L390,0 L0,0 Z" />
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-8 py-24 min-h-[85vh]">

        {/* Motto / quote label */}
        {settings.quote && (
          <p
            className="text-xs tracking-[0.25em] uppercase mb-8 opacity-70"
            style={{ color: '#ffffff', fontFamily: `"${body}", sans-serif` }}
          >
            Moto Motto
          </p>
        )}

        {/* Terima Kasih */}
        <p
          className="text-base mb-2"
          style={{ color: 'rgba(255,255,255,0.85)', fontFamily: `"${body}", sans-serif`, letterSpacing: '0.05em' }}
        >
          Terima Kasih
        </p>

        {/* Couple names — large serif */}
        <h2
          className="text-5xl sm:text-6xl font-light leading-tight mb-4"
          style={{ fontFamily: `"${heading}", Georgia, serif`, color: '#ffffff' }}
        >
          <em className="italic">{mempelai1Name.split(' ')[0]}</em>
          <br />
          <span className="text-3xl not-italic opacity-80">&amp;</span>
          <br />
          <em className="italic">{mempelai2Name.split(' ')[0]}</em>
        </h2>

        {/* Dove / peace icon divider */}
        <div className="flex items-center gap-4 my-4" aria-hidden="true">
          <div className="h-px w-12 bg-white/40" />
          <svg className="h-5 w-5 text-white/80" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21.5 3.5c-1.5-1.5-4.5-1-6.5 1L12 7.5 9 4.5C7 2.5 4 2 2.5 3.5S2 7 4 9l3 3-3 3c-2 2-2 5-.5 6.5S7 22 9 20l3-3 3 3c2 2 5 2 6.5.5S22 17 20 15l-3-3 3-3c2-2 2.5-4 1.5-5.5z"/>
          </svg>
          <div className="h-px w-12 bg-white/40" />
        </div>

        {/* Turut Mengundang */}
        <p
          className="text-sm mb-2"
          style={{ color: 'rgba(255,255,255,0.8)', fontFamily: `"${body}", sans-serif` }}
        >
          Turut Mengundang
        </p>
        <p
          className="text-sm font-medium"
          style={{ color: 'rgba(255,255,255,0.9)', fontFamily: `"${body}", sans-serif` }}
        >
          Seluruh Keluarga Besar Kedua Mempelai
        </p>

        {/* Closing message */}
        {settings.closingMessage && (
          <p
            className="mt-8 text-xs leading-relaxed max-w-xs opacity-70"
            style={{ color: '#ffffff', fontFamily: `"${body}", sans-serif` }}
          >
            {settings.closingMessage}
          </p>
        )}

        {/* Made with love */}
        <div className="mt-10 flex items-center gap-1.5" aria-hidden="true">
          <span className="text-xs" style={{ color: 'rgba(255,255,255,0.5)', fontFamily: `"${body}", sans-serif` }}>
            Made with
          </span>
          <svg className="h-3 w-3 text-red-400" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
      </div>
    </SectionBackgroundWrapper>
  )
}
