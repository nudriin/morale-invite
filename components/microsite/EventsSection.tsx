'use client'

/**
 * EventsSection — Detail Acara screen.
 * Mobile-first (360–430px target).
 *
 * Layout variants (theme.eventsStyle):
 *   'card-centered'   White card centered with countdown timer (default)
 *   'timeline-left'   Vertical line on the left, event cards on the right
 *   'minimal-list'    Clean list with only thin dividers, no card chrome
 *   'split-date'      Large date on the left, event details on the right
 *
 * Requirements: 4.2, 4.3, 13.3, 13.5
 */

import { useState, useEffect } from 'react'
import type { Event } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'
import { cardShapeRadius, cardBgStyle } from '@/lib/utils/theme'
import SectionHeader from '@/components/microsite/SectionHeader'
import SectionBackgroundWrapper from '@/components/microsite/SectionBackgroundWrapper'

interface EventsSectionProps {
  events: Event[]
  invitation?: Partial<import('@/lib/types').Invitation>
  theme?: ThemeConfig
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('id-ID', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    })
  } catch { return dateStr }
}

function formatDateShort(dateStr: string): { day: string; month: string; year: string } {
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return {
      day:   d.toLocaleDateString('id-ID', { day: '2-digit' }),
      month: d.toLocaleDateString('id-ID', { month: 'short' }),
      year:  d.toLocaleDateString('id-ID', { year: 'numeric' }),
    }
  } catch { return { day: '--', month: '---', year: '----' } }
}

function formatTime(t: string): string {
  const p = t.split(':')
  return p.length >= 2 ? `${p[0]}:${p[1]}` : t
}

// ── Countdown ─────────────────────────────────────────────────────────────────

function Countdown({ targetDate, primary, muted, surface, outline, heading, body }: {
  targetDate: string
  primary: string; muted: string; surface: string; outline: string
  heading: string; body: string
}) {
  const [diff, setDiff] = useState({ days: 0, hours: 0, minutes: 0 })

  useEffect(() => {
    function calc() {
      const ms = new Date(targetDate).getTime() - Date.now()
      if (ms <= 0) return setDiff({ days: 0, hours: 0, minutes: 0 })
      setDiff({
        days:    Math.floor(ms / 86400000),
        hours:   Math.floor((ms % 86400000) / 3600000),
        minutes: Math.floor((ms % 3600000) / 60000),
      })
    }
    calc()
    const id = setInterval(calc, 60000)
    return () => clearInterval(id)
  }, [targetDate])

  return (
    <div
      className="rounded-xl p-6 text-center space-y-3 border"
      style={{ backgroundColor: surface, borderColor: `${outline}40` }}
    >
      <p className="text-xs tracking-[0.2em] uppercase" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
        Menghitung Hari
      </p>
      <div className="flex justify-center items-center gap-4">
        {[
          { value: diff.days,    label: 'Hari' },
          { value: diff.hours,   label: 'Jam' },
          { value: diff.minutes, label: 'Menit' },
        ].map(({ value, label }, i) => (
          <div key={label} className="flex items-center gap-4">
            {i > 0 && <span className="text-xl font-light" style={{ color: muted }}>:</span>}
            <div className="flex flex-col items-center">
              <span className="text-4xl font-light tabular-nums" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>
                {String(value).padStart(2, '0')}
              </span>
              <span className="text-xs tracking-widest uppercase mt-0.5" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
                {label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Maps button ───────────────────────────────────────────────────────────────

function MapsButton({ href, name, primary, body, radius }: {
  href: string; name: string; primary: string; body: string; radius: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center gap-2 w-full py-3 text-xs tracking-widest uppercase transition-opacity hover:opacity-80 active:scale-95"
      style={{ backgroundColor: primary, color: '#ffffff', fontFamily: `"${body}", sans-serif`, borderRadius: radius }}
      aria-label={`Lihat lokasi ${name} di Google Maps`}
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
      </svg>
      Lihat Lokasi
    </a>
  )
}

// ── Variant: card-centered (default) ─────────────────────────────────────────

function CardCentered({ sorted, tokens, cardRadius, cardBg }: {
  sorted: Event[]
  tokens: ReturnType<typeof getTokens>
  cardRadius: string
  cardBg: React.CSSProperties
}) {
  const { primary, secondary, surface, container, text, muted, outline, heading, body } = tokens
  return (
    <div className="space-y-10">
      {sorted.map((event) => (
        <div key={event.id} className="space-y-4">
          {/* Event name divider */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ backgroundColor: `${outline}60` }} />
            <h3 className="text-lg font-light italic" style={{ fontFamily: `"${heading}", Georgia, serif`, color: secondary }}>
              {event.name}
            </h3>
            <div className="h-px flex-1" style={{ backgroundColor: `${outline}60` }} />
          </div>

          <div
            className="border p-5 text-center space-y-4"
            style={{ ...cardBg, borderRadius: cardRadius }}
          >
            {/* Date */}
            <div className="space-y-0.5">
              <svg className="h-6 w-6 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: primary }} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm font-semibold" style={{ color: text, fontFamily: `"${body}", sans-serif` }}>
                {formatDate(event.eventDate)}
              </p>
              <p className="text-xs tracking-widest uppercase" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
                {formatTime(event.startTime)} – {formatTime(event.endTime)} {event.timezone}
              </p>
            </div>

            <div className="h-px" style={{ backgroundColor: `${outline}25` }} aria-hidden="true" />

            {/* Location */}
            <div className="space-y-0.5">
              <svg className="h-6 w-6 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: primary }} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-sm font-semibold" style={{ color: text, fontFamily: `"${body}", sans-serif` }}>{event.location}</p>
              <p className="text-xs leading-relaxed px-2" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>{event.fullAddress}</p>
            </div>

            {event.googleMapsLink && (
              <MapsButton href={event.googleMapsLink} name={event.name} primary={primary} body={body} radius={cardRadius} />
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Variant: timeline-left ────────────────────────────────────────────────────

function TimelineLeft({ sorted, tokens, cardRadius, cardBg }: {
  sorted: Event[]
  tokens: ReturnType<typeof getTokens>
  cardRadius: string
  cardBg: React.CSSProperties
}) {
  const { primary, secondary, surface, container, text, muted, outline, heading, body } = tokens
  return (
    <div className="relative pl-10">
      {/* Vertical line */}
      <div
        className="absolute left-3 top-2 bottom-2 w-px"
        style={{ backgroundColor: `${outline}50` }}
        aria-hidden="true"
      />
      <div className="space-y-8">
        {sorted.map((event) => (
          <div key={event.id} className="relative">
            {/* Timeline dot */}
            <div
              className="absolute -left-7 top-4 w-3 h-3 rounded-full ring-4 z-10"
              style={{ backgroundColor: secondary, outlineColor: surface }}
              aria-hidden="true"
            />
            <div
              className="border p-4 space-y-2"
              style={{ ...cardBg, borderRadius: cardRadius }}
            >
              <h3 className="text-base font-semibold" style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}>
                {event.name}
              </h3>
              <p className="text-sm" style={{ color: text, fontFamily: `"${body}", sans-serif` }}>
                {formatDate(event.eventDate)}
              </p>
              <p className="text-xs" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
                {formatTime(event.startTime)} – {formatTime(event.endTime)} · {event.timezone}
              </p>
              <div className="h-px" style={{ backgroundColor: `${outline}25` }} aria-hidden="true" />
              <p className="text-sm font-medium" style={{ color: text, fontFamily: `"${body}", sans-serif` }}>{event.location}</p>
              <p className="text-xs leading-relaxed" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>{event.fullAddress}</p>
              {event.googleMapsLink && (
                <MapsButton href={event.googleMapsLink} name={event.name} primary={primary} body={body} radius={cardRadius} />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Variant: minimal-list ─────────────────────────────────────────────────────

function MinimalList({ sorted, tokens }: {
  sorted: Event[]
  tokens: ReturnType<typeof getTokens>
}) {
  const { primary, secondary, surface, text, muted, outline, heading, body } = tokens
  return (
    <div className="space-y-0 divide-y" style={{ borderColor: `${outline}30` }}>
      {sorted.map((event) => (
        <div key={event.id} className="py-5 space-y-1">
          <h3 className="text-lg font-light italic" style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}>
            {event.name}
          </h3>
          <p className="text-sm" style={{ color: text, fontFamily: `"${body}", sans-serif` }}>
            {formatDate(event.eventDate)}
          </p>
          <p className="text-xs" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
            {formatTime(event.startTime)} – {formatTime(event.endTime)} · {event.timezone}
          </p>
          <p className="text-sm font-medium mt-1" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>
            {event.location}
          </p>
          <p className="text-xs leading-relaxed" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
            {event.fullAddress}
          </p>
          {event.googleMapsLink && (
            <a
              href={event.googleMapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs underline underline-offset-2 mt-1"
              style={{ color: primary, fontFamily: `"${body}", sans-serif` }}
            >
              Lihat di Maps →
            </a>
          )}
        </div>
      ))}
    </div>
  )
}

// ── Variant: split-date ───────────────────────────────────────────────────────

function SplitDate({ sorted, tokens, cardRadius, cardBg }: {
  sorted: Event[]
  tokens: ReturnType<typeof getTokens>
  cardRadius: string
  cardBg: React.CSSProperties
}) {
  const { primary, secondary, surface, container, text, muted, outline, heading, body } = tokens
  return (
    <div className="space-y-5">
      {sorted.map((event) => {
        const { day, month, year } = formatDateShort(event.eventDate)
        return (
          <div
            key={event.id}
            className="flex gap-0 overflow-hidden border"
            style={{ ...cardBg, borderRadius: cardRadius }}
          >
            {/* Left: large date block */}
            <div
              className="flex flex-col items-center justify-center px-4 py-5 flex-shrink-0 w-20"
              style={{ backgroundColor: primary }}
            >
              <span className="text-3xl font-light leading-none text-white" style={{ fontFamily: `"${heading}", Georgia, serif` }}>
                {day}
              </span>
              <span className="text-xs uppercase tracking-widest text-white/80 mt-0.5" style={{ fontFamily: `"${body}", sans-serif` }}>
                {month}
              </span>
              <span className="text-xs text-white/60 mt-0.5" style={{ fontFamily: `"${body}", sans-serif` }}>
                {year}
              </span>
            </div>

            {/* Right: event details */}
            <div className="flex-1 p-4 space-y-1" style={{ backgroundColor: 'transparent' }}>
              <h3 className="text-base font-semibold leading-tight" style={{ color: primary, fontFamily: `"${heading}", Georgia, serif` }}>
                {event.name}
              </h3>
              <p className="text-xs" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
                {formatTime(event.startTime)} – {formatTime(event.endTime)} · {event.timezone}
              </p>
              <p className="text-sm font-medium mt-1" style={{ color: text, fontFamily: `"${body}", sans-serif` }}>
                {event.location}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
                {event.fullAddress}
              </p>
              {event.googleMapsLink && (
                <a
                  href={event.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs underline underline-offset-2 mt-1"
                  style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}
                >
                  Lihat di Maps →
                </a>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Token helper ──────────────────────────────────────────────────────────────

function getTokens(theme: ThemeConfig) {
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

// ── Main export ───────────────────────────────────────────────────────────────

export default function EventsSection({ events, invitation, theme = {} }: EventsSectionProps) {
  if (!events || events.length === 0) return null

  const sorted = [...events].sort((a, b) => a.displayOrder - b.displayOrder)
  const tokens = getTokens(theme)
  const { primary, secondary, surface, container, muted, outline, heading, body } = tokens

  const eventsStyle  = theme.eventsStyle  ?? 'card-centered'
  const cardRadius   = cardShapeRadius(theme.cardShape)
  const cardBg       = cardBgStyle(theme.cardBackground, container, outline, primary)
  const headerStyle  = theme.sectionHeaderStyle ?? 'centered-serif'
  const firstDate    = sorted[0]?.eventDate

  return (
    <SectionBackgroundWrapper
      sectionKey="events"
      theme={theme}
      invitation={invitation}
      className="py-14 px-5"
      ariaLabel="Jadwal acara"
    >
      <div className="max-w-sm mx-auto space-y-10">

        {/* Section header */}
        <SectionHeader
          label="Save the Date"
          title="Detail Acara"
          style={headerStyle}
          primaryColor={primary}
          secondaryColor={secondary}
          headingFont={heading}
          bodyFont={body}
        />

        {/* Countdown — shown for card-centered and timeline-left */}
        {firstDate && (eventsStyle === 'card-centered' || eventsStyle === 'timeline-left') && (
          <Countdown
            targetDate={firstDate}
            primary={primary}
            muted={muted}
            surface={container}
            outline={outline}
            heading={heading}
            body={body}
          />
        )}

        {/* Layout variant */}
        {eventsStyle === 'timeline-left' && (
          <TimelineLeft sorted={sorted} tokens={tokens} cardRadius={cardRadius} cardBg={cardBg} />
        )}
        {eventsStyle === 'minimal-list' && (
          <MinimalList sorted={sorted} tokens={tokens} />
        )}
        {eventsStyle === 'split-date' && (
          <SplitDate sorted={sorted} tokens={tokens} cardRadius={cardRadius} cardBg={cardBg} />
        )}
        {(eventsStyle === 'card-centered' || !['timeline-left', 'minimal-list', 'split-date'].includes(eventsStyle)) && (
          <CardCentered sorted={sorted} tokens={tokens} cardRadius={cardRadius} cardBg={cardBg} />
        )}
      </div>
    </SectionBackgroundWrapper>
  )
}
