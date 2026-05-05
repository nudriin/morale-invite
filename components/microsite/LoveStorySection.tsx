/**
 * LoveStorySection — Profil Mempelai + Love Story screen.
 * Matches Stitch "Ethereal Union" design:
 *   - Romantic quote (customizable via invitation settings) with heart icon + fade-line divider
 *   - Vertical timeline with circular dots for love story entries
 *   - Noto Serif headings, Manrope body
 *
 * Requirements: 8.2, 8.7, 13.3, 13.5
 */

import Image from 'next/image'
import type { LoveStory, GlobalSettings } from '@/lib/types'
import type { ThemeConfig } from '@/lib/utils/theme'

interface LoveStorySectionProps {
  loveStories: LoveStory[]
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

export default function LoveStorySection({ loveStories, theme = {}, settings }: LoveStorySectionProps) {
  if (!loveStories || loveStories.length === 0) return null

  const sorted = [...loveStories].sort((a, b) => {
    const d = new Date(a.storyDate).getTime() - new Date(b.storyDate).getTime()
    return d !== 0 ? d : a.displayOrder - b.displayOrder
  })

  const primary   = theme.primaryColor          ?? '#424b2e'
  const secondary = theme.secondaryColor        ?? '#735a35'
  const surface   = theme.surfaceColor          ?? '#fbf9f4'
  const container = theme.surfaceContainerColor ?? '#f0eee9'
  const text      = theme.textColor             ?? '#1b1c19'
  const muted     = theme.mutedColor            ?? '#77786e'
  const outline   = theme.outlineColor          ?? '#c7c7bb'
  const heading   = theme.headingFont           ?? 'Noto Serif'
  const body      = theme.contentFont           ?? 'Manrope'

  // Use custom quote from settings, fallback to default
  const quoteText   = settings?.quote       ?? 'Dua jiwa namun satu pikiran, dua hati yang berdetak sebagai satu.'
  const quoteAuthor = settings?.quoteAuthor ?? 'Friedrich Halm'

  return (
    <section className="py-20 px-6" aria-label="Kisah cinta" style={{ backgroundColor: surface }}>
      <div className="max-w-2xl mx-auto space-y-16">

        {/* Romantic quote */}
        <div className="flex flex-col items-center text-center space-y-4">
          {/* Heart icon */}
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

        {/* Love story timeline */}
        <div className="space-y-4">
          <div className="text-center space-y-2">
            <p className="text-xs tracking-[0.25em] uppercase" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>
              Perjalanan Kami
            </p>
            <h2 className="text-3xl font-light italic" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>
              Kisah Cinta
            </h2>
            <div className="mx-auto w-24 h-px" style={{ background: `linear-gradient(90deg, transparent, ${secondary}80, transparent)` }} aria-hidden="true" />
          </div>

          <div className="relative mt-8">
            {/* Vertical line */}
            <div
              className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2"
              style={{ backgroundColor: `${outline}40` }}
              aria-hidden="true"
            />

            <div className="space-y-12">
              {sorted.map((entry, index) => (
                <article
                  key={entry.id}
                  className={`relative flex flex-col md:flex-row gap-6 ${index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                >
                  {/* Timeline dot */}
                  <div
                    className="absolute left-1/2 w-3 h-3 rounded-full -translate-x-1/2 mt-2 ring-4 z-10"
                    style={{ backgroundColor: secondary, outlineColor: surface }}
                    aria-hidden="true"
                  />

                  {/* Content */}
                  <div className={`ml-8 md:ml-0 md:w-1/2 ${index % 2 === 0 ? 'md:pr-10' : 'md:pl-10'}`}>
                    <div
                      className="p-5 border"
                      style={{
                        backgroundColor: container,
                        borderColor: `${outline}30`,
                        borderRadius: '0.5rem',
                      }}
                    >
                      {entry.photoUrl && (
                        <div className="relative w-full aspect-video overflow-hidden mb-4 rounded">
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
                  </div>

                  <div className="hidden md:block md:w-1/2" aria-hidden="true" />
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Decorative spa divider */}
        <div className="flex items-center justify-center gap-6" aria-hidden="true">
          <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, transparent, ${muted}60)` }} />
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: `${muted}80` }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 3c-4.97 5.97-4.97 12.03 0 18M12 3c4.97 5.97 4.97 12.03 0 18M3 12c5.97-4.97 12.03-4.97 18 0M3 12c5.97 4.97 12.03 4.97 18 0" />
          </svg>
          <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, transparent, ${muted}60)` }} />
        </div>
      </div>
    </section>
  )
}
