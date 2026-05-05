/**
 * LoveStorySection — Kisah Cinta timeline with multiple style variants.
 *
 * Supported loveStoryStyle values (from ThemeConfig):
 *   'alternating'    — default, entries alternate left/right (desktop)
 *   'left-aligned'   — all entries on the right, dot on the left
 *   'centered-dots'  — centered vertical line, content below each dot
 *   'cards-only'     — no timeline line, just stacked cards
 *
 * Requirements: 8.2, 8.7, 13.3, 13.5
 */

import Image from 'next/image'
import type { LoveStory, GlobalSettings } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'
import { cardShapeRadius, innerCardRadius, cardBgStyle } from '@/lib/utils/theme'
import SectionHeader from '@/components/microsite/SectionHeader'
import SectionBackgroundWrapper from '@/components/microsite/SectionBackgroundWrapper'

interface LoveStorySectionProps {
  loveStories: LoveStory[]
  invitation?: Partial<import('@/lib/types').Invitation>
  theme?: ThemeConfig
  settings?: GlobalSettings
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('id-ID', {
      year: 'numeric', month: 'long', day: 'numeric',
    })
  } catch { return dateStr }
}

// ── Shared card component ─────────────────────────────────────────────────

interface StoryCardProps {
  entry: LoveStory
  primary: string
  secondary: string
  container: string
  outline: string
  muted: string
  heading: string
  body: string
  cardRadius?: string
  innerRadius?: string
  cardBg?: React.CSSProperties
}

function StoryCard({ entry, primary, secondary, container, outline, muted, heading, body, cardRadius = '0.5rem', innerRadius = '0.25rem', cardBg }: StoryCardProps) {
  const bgStyle = cardBg ?? { backgroundColor: container, border: `1px solid ${outline}30` }
  return (
    <div
      className="p-5 overflow-hidden"
      style={{ ...bgStyle, borderRadius: cardRadius }}
    >
      {entry.photoUrl && (
        <div className="relative w-full aspect-video overflow-hidden mb-4" style={{ borderRadius: innerRadius }}>
          <Image src={entry.photoUrl} alt={entry.title} fill className="object-cover" />
        </div>
      )}
      <time
        dateTime={entry.storyDate}
        className="text-xs tracking-widest uppercase"
        style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}
      >
        {formatDate(entry.storyDate)}
      </time>
      <h3
        className="text-lg font-medium mt-1 mb-2"
        style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}
      >
        {entry.title}
      </h3>
      <p className="text-sm leading-relaxed" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
        {entry.description}
      </p>
    </div>
  )
}

// ── Timeline dot ──────────────────────────────────────────────────────────

function TimelineDot({ secondary, surface }: { secondary: string; surface: string }) {
  return (
    <div
      className="w-3 h-3 rounded-full ring-4 flex-shrink-0"
      style={{ backgroundColor: secondary, boxShadow: `0 0 0 4px ${surface}` }}
      aria-hidden="true"
    />
  )
}

// ── Style: alternating (default) ──────────────────────────────────────────

function AlternatingTimeline({ sorted, colors }: { sorted: LoveStory[]; colors: ReturnType<typeof getColors> }) {
  const { primary, secondary, surface, container, outline, muted, heading, body, cardRadius, innerRadius, cardBg } = colors
  return (
    <div className="relative">
      <div
        className="absolute left-[calc(50%-0.5px)] md:left-1/2 top-0 bottom-0 w-px md:-translate-x-1/2"
        style={{ backgroundColor: `${outline}40` }}
        aria-hidden="true"
      />
      <div className="space-y-12">
        {sorted.map((entry, index) => (
          <article
            key={entry.id}
            className={`relative flex flex-col items-center md:flex-row gap-4 md:gap-6 ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
          >
            <div
              className="relative md:absolute md:left-1/2 w-4 h-4 md:w-3 md:h-3 rounded-full md:-translate-x-1/2 mb-2 md:mt-2 ring-4 z-10 flex-shrink-0"
              style={{ backgroundColor: secondary, outlineColor: surface }}
              aria-hidden="true"
            />
            <div className={`w-full md:w-1/2 ${index % 2 === 0 ? 'md:pr-10' : 'md:pl-10'}`}>
              <StoryCard entry={entry} primary={primary} secondary={secondary} container={container} outline={outline} muted={muted} heading={heading} body={body} cardRadius={cardRadius} innerRadius={innerRadius} cardBg={cardBg} />
            </div>
            <div className="hidden md:block md:w-1/2" aria-hidden="true" />
          </article>
        ))}
      </div>
    </div>
  )
}

// ── Style: left-aligned ───────────────────────────────────────────────────

function LeftAlignedTimeline({ sorted, colors }: { sorted: LoveStory[]; colors: ReturnType<typeof getColors> }) {
  const { primary, secondary, surface, container, outline, muted, heading, body, cardRadius, innerRadius, cardBg } = colors
  return (
    <div className="relative pl-8">
      <div className="absolute left-3 top-0 bottom-0 w-px" style={{ backgroundColor: `${outline}40` }} aria-hidden="true" />
      <div className="space-y-10">
        {sorted.map((entry) => (
          <article key={entry.id} className="relative">
            <div className="absolute -left-5 top-5 w-3 h-3 rounded-full ring-4 z-10" style={{ backgroundColor: secondary, outlineColor: surface }} aria-hidden="true" />
            <StoryCard entry={entry} primary={primary} secondary={secondary} container={container} outline={outline} muted={muted} heading={heading} body={body} cardRadius={cardRadius} innerRadius={innerRadius} cardBg={cardBg} />
          </article>
        ))}
      </div>
    </div>
  )
}

// ── Style: centered-dots ──────────────────────────────────────────────────

function CenteredDotsTimeline({ sorted, colors }: { sorted: LoveStory[]; colors: ReturnType<typeof getColors> }) {
  const { primary, secondary, surface, container, outline, muted, heading, body, cardRadius, innerRadius, cardBg } = colors
  const bgStyle = cardBg ?? { backgroundColor: container, border: `1px solid ${outline}30` }
  return (
    <div className="relative">
      <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2" style={{ backgroundColor: `${outline}40` }} aria-hidden="true" />
      <div className="space-y-10">
        {sorted.map((entry) => (
          <article key={entry.id} className="relative flex flex-col items-center">
            <div className="relative z-10 w-4 h-4 rounded-full ring-4 mb-4" style={{ backgroundColor: secondary, outlineColor: surface }} aria-hidden="true" />
            <time dateTime={entry.storyDate} className="text-xs tracking-widest uppercase mb-2" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>
              {formatDate(entry.storyDate)}
            </time>
            <div className="w-full max-w-md p-5" style={{ ...bgStyle, borderRadius: cardRadius }}>
              {entry.photoUrl && (
                <div className="relative w-full aspect-video overflow-hidden mb-4" style={{ borderRadius: innerRadius }}>
                  <Image src={entry.photoUrl} alt={entry.title} fill className="object-cover" />
                </div>
              )}
              <h3 className="text-lg font-medium mb-2" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>{entry.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>{entry.description}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

// ── Style: cards-only ─────────────────────────────────────────────────────

function CardsOnlyTimeline({ sorted, colors }: { sorted: LoveStory[]; colors: ReturnType<typeof getColors> }) {
  const { primary, secondary, container, outline, muted, heading, body, cardRadius, innerRadius, cardBg } = colors
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      {sorted.map((entry) => (
        <article key={entry.id}>
          <StoryCard entry={entry} primary={primary} secondary={secondary} container={container} outline={outline} muted={muted} heading={heading} body={body} cardRadius={cardRadius} innerRadius={innerRadius} cardBg={cardBg} />
        </article>
      ))}
    </div>
  )
}

// ── Style: top-dot (Ivory Silk / mobile-first) ────────────────────────────
// Single column, dot sits above each card, connected by a thin vertical line.

function TopDotTimeline({ sorted, colors }: { sorted: LoveStory[]; colors: ReturnType<typeof getColors> }) {
  const { primary, secondary, surface, container, outline, muted, heading, body, cardRadius, cardBg } = colors
  const bgStyle = cardBg ?? { backgroundColor: container, border: `1px solid ${outline}30` }
  return (
    <div className="relative">
      <div className="absolute left-[calc(50%-0.5px)] top-0 bottom-0 w-px" style={{ backgroundColor: `${outline}35` }} aria-hidden="true" />
      <div className="space-y-8">
        {sorted.map((entry) => (
          <article key={entry.id} className="relative flex flex-col items-center">
            <div className="relative z-10 w-4 h-4 rounded-full ring-4 mb-3 flex-shrink-0" style={{ backgroundColor: secondary, outlineColor: surface }} aria-hidden="true" />
            <div className="w-full overflow-hidden" style={{ ...bgStyle, borderRadius: cardRadius }}>
              {entry.photoUrl && (
                <div className="relative w-full aspect-video overflow-hidden">
                  <Image src={entry.photoUrl} alt={entry.title} fill className="object-cover" />
                </div>
              )}
              <div className="p-4 space-y-1">
                <time dateTime={entry.storyDate} className="text-xs tracking-widest uppercase" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>
                  {formatDate(entry.storyDate)}
                </time>
                <h3 className="text-base font-semibold leading-snug" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>{entry.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>{entry.description}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}// ── Color extraction helper ───────────────────────────────────────────────

function getColors(theme: ThemeConfig) {
  const container = theme.surfaceContainerColor ?? '#f0eee9'
  const outline   = theme.outlineColor          ?? '#c7c7bb'
  const primary   = theme.primaryColor          ?? '#424b2e'
  return {
    primary,
    secondary: theme.secondaryColor ?? '#735a35',
    surface:   theme.surfaceColor   ?? '#fbf9f4',
    container,
    text:      theme.textColor      ?? '#1b1c19',
    muted:     theme.mutedColor     ?? '#77786e',
    outline,
    heading:   theme.headingFont    ?? 'Noto Serif',
    body:      theme.contentFont    ?? 'Manrope',
    cardRadius: cardShapeRadius(theme.cardShape),
    innerRadius: innerCardRadius(theme.cardShape),
    cardBg:     cardBgStyle(theme.cardBackground, container, outline, primary),
  }
}

// ── Main export ───────────────────────────────────────────────────────────

export default function LoveStorySection({ loveStories, invitation, theme = {}, settings }: LoveStorySectionProps) {
  if (!loveStories || loveStories.length === 0) return null

  const sorted = [...loveStories].sort((a, b) => {
    const d = new Date(a.storyDate).getTime() - new Date(b.storyDate).getTime()
    return d !== 0 ? d : a.displayOrder - b.displayOrder
  })

  const colors = getColors(theme)
  const { primary, secondary, surface, muted, heading, body } = colors

  const quoteText   = settings?.quote       ?? 'Dua jiwa namun satu pikiran, dua hati yang berdetak sebagai satu.'
  const quoteAuthor = settings?.quoteAuthor ?? 'Friedrich Halm'

  const style = theme.loveStoryStyle ?? 'alternating'

  return (
    <SectionBackgroundWrapper
      sectionKey="loveStory"
      theme={theme}
      invitation={invitation}
      className="py-20 px-6"
      ariaLabel="Kisah cinta"
    >
      <div className="max-w-2xl mx-auto space-y-16">

        {/* Romantic quote */}
        <div className="flex flex-col items-center text-center space-y-4">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" style={{ color: primary }} aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <p className="text-xl font-light italic max-w-sm leading-relaxed" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>
            &ldquo;{quoteText}&rdquo;
          </p>
          {quoteAuthor && (
            <p className="text-xs tracking-[0.2em] uppercase" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
              — {quoteAuthor}
            </p>
          )}
          <div className="w-24 h-px" style={{ background: `linear-gradient(to right, transparent, ${muted}, transparent)` }} aria-hidden="true" />
        </div>

        {/* Section header */}
        <div className="space-y-4">
          <SectionHeader
            label="Perjalanan Kami"
            title="Kisah Cinta"
            style={theme.sectionHeaderStyle ?? 'centered-serif'}
            primaryColor={primary}
            secondaryColor={secondary}
            headingFont={heading}
            bodyFont={body}
          />

          {/* Timeline — style variant */}
          <div className="mt-8">
            {style === 'left-aligned' && (
              <LeftAlignedTimeline sorted={sorted} colors={colors} />
            )}
            {style === 'centered-dots' && (
              <CenteredDotsTimeline sorted={sorted} colors={colors} />
            )}
            {style === 'cards-only' && (
              <CardsOnlyTimeline sorted={sorted} colors={colors} />
            )}
            {style === 'top-dot' && (
              <TopDotTimeline sorted={sorted} colors={colors} />
            )}
            {(style === 'alternating' || !['left-aligned', 'centered-dots', 'cards-only', 'top-dot'].includes(style)) && (
              <AlternatingTimeline sorted={sorted} colors={colors} />
            )}
          </div>
        </div>

        {/* Decorative divider */}
        <div className="flex items-center justify-center gap-6" aria-hidden="true">
          <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${muted}60)` }} />
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: `${muted}80` }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 3c-4.97 5.97-4.97 12.03 0 18M12 3c4.97 5.97 4.97 12.03 0 18M3 12c5.97-4.97 12.03-4.97 18 0M3 12c5.97 4.97 12.03 4.97 18 0" />
          </svg>
          <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, transparent, ${muted}60)` }} />
        </div>
      </div>
    </SectionBackgroundWrapper>
  )
}
