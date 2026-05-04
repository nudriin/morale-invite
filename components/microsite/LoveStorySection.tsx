/**
 * LoveStorySection — displays love story entries in chronological timeline.
 *
 * Requirements: 8.2, 8.7, 13.3, 13.5
 */

import Image from 'next/image'
import type { LoveStory } from '@/lib/types'

interface LoveStorySectionProps {
  loveStories: LoveStory[]
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export default function LoveStorySection({ loveStories }: LoveStorySectionProps) {
  if (!loveStories || loveStories.length === 0) {
    return null
  }

  // Sort chronologically by storyDate, then displayOrder
  const sorted = [...loveStories].sort((a, b) => {
    const dateDiff = new Date(a.storyDate).getTime() - new Date(b.storyDate).getTime()
    if (dateDiff !== 0) return dateDiff
    return a.displayOrder - b.displayOrder
  })

  return (
    <section
      className="py-16 px-4 bg-white"
      aria-label="Kisah cinta"
    >
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-10">
          Kisah Cinta Kami
        </h2>

        <div className="relative">
          {/* Vertical timeline line */}
          <div
            className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-rose-200 -translate-x-1/2"
            aria-hidden="true"
          />

          <div className="space-y-12">
            {sorted.map((entry, index) => (
              <article
                key={entry.id}
                className={`relative flex flex-col md:flex-row gap-6 ${
                  index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                }`}
              >
                {/* Timeline dot */}
                <div
                  className="absolute left-4 md:left-1/2 w-3 h-3 bg-rose-400 rounded-full -translate-x-1/2 mt-2"
                  aria-hidden="true"
                />

                {/* Content card */}
                <div
                  className={`ml-10 md:ml-0 md:w-1/2 ${
                    index % 2 === 0 ? 'md:pr-8' : 'md:pl-8'
                  }`}
                >
                  <div className="bg-gray-50 rounded-2xl p-5 shadow-sm">
                    {entry.photoUrl && (
                      <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-4">
                        <Image
                          src={entry.photoUrl}
                          alt={entry.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}

                    <time
                      dateTime={entry.storyDate}
                      className="text-xs font-medium text-rose-400 uppercase tracking-wide"
                    >
                      {formatDate(entry.storyDate)}
                    </time>

                    <h3 className="text-lg font-semibold text-gray-800 mt-1 mb-2">
                      {entry.title}
                    </h3>

                    <p className="text-gray-600 text-sm leading-relaxed">
                      {entry.description}
                    </p>
                  </div>
                </div>

                {/* Spacer for alternating layout */}
                <div className="hidden md:block md:w-1/2" aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
