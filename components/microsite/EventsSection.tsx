'use client'

/**
 * EventsSection — Detail Acara screen.
 * Matches Stitch "Ethereal Union" design:
 *   - Section label (uppercase Manrope, tracking-widest)
 *   - Italic Noto Serif section heading with fade-line divider
 *   - Countdown timer (days/hours/minutes)
 *   - Per-event cards with calendar + location icons, solid primary CTA
 *   - Vertical timeline with circular dots
 *
 * Requirements: 4.2, 4.3, 13.3, 13.5
 */

import { useState, useEffect } from 'react'
import type { Event } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'

interface EventsSectionProps {
  events: Event[]
  theme?: ThemeConfig
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('id-ID', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    })
  } catch { return dateStr }
}

function formatTime(t: string): string {
  const p = t.split(':')
  return p.length >= 2 ? `${p[0]}:${p[1]}` : t
}

// ── Countdown ─────────────────────────────────────────────────────────────────

function Countdown({ targetDate, theme }: { targetDate: string; theme: ThemeConfig }) {
  const primary  = theme.primaryColor  ?? '#424b2e'
  const outline  = theme.mutedColor    ?? '#77786e'
  const surface  = theme.surfaceContainerColor ?? '#f5f3ee'
  const border   = theme.outlineColor  ?? '#c7c7bb'
  const heading  = theme.headingFont   ?? 'Noto Serif'
  const body     = theme.contentFont   ?? 'Manrope'

  const [diff, setDiff] = useState({ days: 0, hours: 0, minutes: 0 })

  useEffect(() => {
    function calc() {
      const ms = new Date(targetDate).getTime() - Date.now()
      if (ms <= 0) return setDiff({ days: 0, hours: 0, minutes: 0 })
      const days    = Math.floor(ms / 86400000)
      const hours   = Math.floor((ms % 86400000) / 3600000)
      const minutes = Math.floor((ms % 3600000) / 60000)
      setDiff({ days, hours, minutes })
    }
    calc()
    const id = setInterval(calc, 60000)
    return () => clearInterval(id)
  }, [targetDate])

  return (
    <div
      className="rounded-xl p-8 text-center space-y-4 border"
      style={{ backgroundColor: surface, borderColor: `${border}50` }}
    >
      <p className="text-xs tracking-[0.2em] uppercase" style={{ color: outline, fontFamily: `"${body}", sans-serif` }}>
        Menghitung Hari
      </p>
      <div className="flex justify-center gap-6">
        {[
          { value: diff.days,    label: 'Hari' },
          { value: diff.hours,   label: 'Jam' },
          { value: diff.minutes, label: 'Menit' },
        ].map(({ value, label }, i) => (
          <div key={label} className="flex items-center gap-6">
            {i > 0 && <span className="text-2xl font-light" style={{ color: outline }}>:</span>}
            <div className="flex flex-col items-center">
              <span className="text-4xl font-light" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>
                {String(value).padStart(2, '0')}
              </span>
              <span className="text-xs tracking-widest uppercase mt-1" style={{ color: outline, fontFamily: `"${body}", sans-serif` }}>
                {label}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function EventsSection({ events, theme = {} }: EventsSectionProps) {
  if (!events || events.length === 0) return null

  const sorted = [...events].sort((a, b) => a.displayOrder - b.displayOrder)

  const primary   = theme.primaryColor          ?? '#424b2e'
  const secondary = theme.secondaryColor        ?? '#735a35'
  const surface   = theme.surfaceColor          ?? '#fbf9f4'
  const container = theme.surfaceContainerColor ?? '#f0eee9'
  const text      = theme.textColor             ?? '#1b1c19'
  const muted     = theme.mutedColor            ?? '#77786e'
  const outline   = theme.outlineColor          ?? '#c7c7bb'
  const heading   = theme.headingFont           ?? 'Noto Serif'
  const body      = theme.contentFont           ?? 'Manrope'

  // Use first event date for countdown
  const firstEventDate = sorted[0]?.eventDate

  return (
    <section className="py-20 px-6" aria-label="Jadwal acara" style={{ backgroundColor: surface }}>
      <div className="max-w-lg mx-auto space-y-12">

        {/* Section header */}
        <div className="text-center space-y-3">
          <p className="text-xs tracking-[0.25em] uppercase" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>
            Save the Date
          </p>
          <h2 className="text-4xl font-light italic" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>
            Detail Acara
          </h2>
          {/* Fade-line ornament */}
          <div className="mx-auto w-24 h-px" style={{ background: `linear-gradient(90deg, transparent, ${secondary}80, transparent)` }} aria-hidden="true" />
        </div>

        {/* Countdown */}
        {firstEventDate && <Countdown targetDate={firstEventDate} theme={theme} />}

        {/* Event cards */}
        {sorted.map((event) => (
          <div key={event.id} className="space-y-4">
            {/* Event name divider */}
            <div className="flex items-center gap-4">
              <div className="h-px flex-1" style={{ backgroundColor: `${outline}80` }} />
              <h3 className="text-xl font-light italic" style={{ fontFamily: `"${heading}", Georgia, serif`, color: secondary }}>
                {event.name}
              </h3>
              <div className="h-px flex-1" style={{ backgroundColor: `${outline}80` }} />
            </div>

            {/* Card */}
            <div
              className="rounded-lg border p-6 text-center space-y-5"
              style={{ backgroundColor: container, borderColor: `${outline}30` }}
            >
              {/* Date & time */}
              <div className="space-y-1">
                <div className="flex justify-center mb-2">
                  <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: primary }} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-base font-semibold" style={{ color: text, fontFamily: `"${body}", sans-serif` }}>
                  {formatDate(event.eventDate)}
                </p>
                <p className="text-xs tracking-widest uppercase" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
                  {formatTime(event.startTime)} – {formatTime(event.endTime)} {event.timezone}
                </p>
              </div>

              {/* Divider */}
              <div className="h-px" style={{ backgroundColor: `${outline}30` }} aria-hidden="true" />

              {/* Location */}
              <div className="space-y-1">
                <div className="flex justify-center mb-2">
                  <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: primary }} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <p className="text-sm font-semibold" style={{ color: text, fontFamily: `"${body}", sans-serif` }}>
                  {event.location}
                </p>
                <p className="text-xs px-4 leading-relaxed" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
                  {event.fullAddress}
                </p>
              </div>

              {/* Maps button */}
              {event.googleMapsLink && (
                <a
                  href={event.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 text-xs tracking-widest uppercase transition-opacity hover:opacity-80"
                  style={{ backgroundColor: primary, color: '#ffffff', fontFamily: `"${body}", sans-serif`, borderRadius: '0' }}
                  aria-label={`Lihat lokasi ${event.name} di Google Maps`}
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  Lihat Lokasi
                </a>
              )}
            </div>
          </div>
        ))}

        {/* Vertical timeline */}
        {sorted.length > 1 && (
          <div className="relative pt-4">
            <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2" style={{ backgroundColor: `${outline}40` }} aria-hidden="true" />
            <div className="space-y-8">
              {sorted.map((event) => (
                <div key={`tl-${event.id}`} className="relative flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full ring-4 z-10" style={{ backgroundColor: secondary, ringColor: surface }} aria-hidden="true" />
                  <p className="text-xs tracking-widest uppercase mt-3" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
                    {formatTime(event.startTime)}
                  </p>
                  <p className="text-sm mt-1" style={{ color: text, fontFamily: `"${body}", sans-serif` }}>
                    {event.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
