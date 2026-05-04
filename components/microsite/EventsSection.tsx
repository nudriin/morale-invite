/**
 * EventsSection — displays all wedding events in a card/timeline format.
 *
 * Requirements: 4.2, 4.3, 13.3, 13.5
 */

import type { Event } from '@/lib/types'

interface EventsSectionProps {
  events: Event[]
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function formatTime(timeStr: string): string {
  // timeStr is in HH:MM:SS or HH:MM format
  const parts = timeStr.split(':')
  if (parts.length >= 2) {
    return `${parts[0]}:${parts[1]}`
  }
  return timeStr
}

export default function EventsSection({ events }: EventsSectionProps) {
  if (!events || events.length === 0) {
    return null
  }

  const sorted = [...events].sort((a, b) => a.displayOrder - b.displayOrder)

  return (
    <section
      className="py-16 px-4 bg-white"
      aria-label="Jadwal acara"
    >
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-10">
          Jadwal Acara
        </h2>

        <div className="space-y-8">
          {sorted.map((event) => (
            <article
              key={event.id}
              className="border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-3">{event.name}</h3>

              <dl className="space-y-2 text-gray-600 text-sm">
                <div className="flex gap-2">
                  <dt className="font-medium min-w-[80px]">Tanggal</dt>
                  <dd>{formatDate(event.eventDate)}</dd>
                </div>

                <div className="flex gap-2">
                  <dt className="font-medium min-w-[80px]">Waktu</dt>
                  <dd>
                    {formatTime(event.startTime)} – {formatTime(event.endTime)}{' '}
                    <span className="text-gray-400">({event.timezone})</span>
                  </dd>
                </div>

                <div className="flex gap-2">
                  <dt className="font-medium min-w-[80px]">Lokasi</dt>
                  <dd>{event.location}</dd>
                </div>

                <div className="flex gap-2">
                  <dt className="font-medium min-w-[80px]">Alamat</dt>
                  <dd>{event.fullAddress}</dd>
                </div>
              </dl>

              {event.googleMapsLink && (
                <a
                  href={event.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                  aria-label={`Buka Google Maps untuk ${event.name}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                  </svg>
                  Lihat di Google Maps
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
