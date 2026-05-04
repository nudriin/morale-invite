import { format, parseISO, isValid } from 'date-fns'
import { id as localeId, enUS } from 'date-fns/locale'

// ---------------------------------------------------------------------------
// cn – lightweight className merger (no external deps required)
// Filters out falsy values and joins the rest with a space.
// For full Tailwind conflict resolution, install tailwind-merge + clsx.
// ---------------------------------------------------------------------------
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

// ---------------------------------------------------------------------------
// formatDate – format a date string or Date object for display
// ---------------------------------------------------------------------------
export function formatDate(
  date: string | Date,
  formatStr = 'dd MMMM yyyy',
  locale: 'id' | 'en' = 'id'
): string {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    if (!isValid(dateObj)) return ''
    return format(dateObj, formatStr, {
      locale: locale === 'id' ? localeId : enUS,
    })
  } catch {
    return ''
  }
}

// ---------------------------------------------------------------------------
// formatTime – format a time string (HH:mm:ss) for display
// ---------------------------------------------------------------------------
export function formatTime(time: string): string {
  if (!time) return ''
  // Accept "HH:mm:ss" or "HH:mm"
  const parts = time.split(':')
  if (parts.length < 2) return time
  const [hours, minutes] = parts
  return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`
}

// ---------------------------------------------------------------------------
// formatDateTime – combine a date string and time string for display
// ---------------------------------------------------------------------------
export function formatDateTime(
  date: string,
  time: string,
  locale: 'id' | 'en' = 'id'
): string {
  const formattedDate = formatDate(date, 'dd MMMM yyyy', locale)
  const formattedTime = formatTime(time)
  if (!formattedDate) return formattedTime
  if (!formattedTime) return formattedDate
  return `${formattedDate}, ${formattedTime}`
}

// ---------------------------------------------------------------------------
// slugify – convert a string to a URL-safe slug
// ---------------------------------------------------------------------------
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

// ---------------------------------------------------------------------------
// isValidSlug – validate slug format (lowercase letters, numbers, hyphens)
// ---------------------------------------------------------------------------
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug)
}

// ---------------------------------------------------------------------------
// isValidUrl – validate a URL string
// ---------------------------------------------------------------------------
export function isValidUrl(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// isValidYouTubeId – validate a YouTube video ID (11 alphanumeric chars)
// ---------------------------------------------------------------------------
export function isValidYouTubeId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{11}$/.test(id)
}

// ---------------------------------------------------------------------------
// extractYouTubeId – extract video ID from a YouTube URL or return as-is
// ---------------------------------------------------------------------------
export function extractYouTubeId(input: string): string | null {
  if (isValidYouTubeId(input)) return input

  try {
    const url = new URL(input)
    // https://www.youtube.com/watch?v=VIDEO_ID
    const v = url.searchParams.get('v')
    if (v && isValidYouTubeId(v)) return v
    // https://youtu.be/VIDEO_ID
    if (url.hostname === 'youtu.be') {
      const id = url.pathname.slice(1)
      if (isValidYouTubeId(id)) return id
    }
  } catch {
    // not a URL
  }

  return null
}

// ---------------------------------------------------------------------------
// formatFileSize – human-readable file size
// ---------------------------------------------------------------------------
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  const value = bytes / Math.pow(1024, i)
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

// ---------------------------------------------------------------------------
// truncate – truncate a string to a maximum length with ellipsis
// ---------------------------------------------------------------------------
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength - 3)}...`
}

// ---------------------------------------------------------------------------
// parseWhatsAppTemplate – replace [[variable]] placeholders with values
// ---------------------------------------------------------------------------
export function parseWhatsAppTemplate(
  template: string,
  variables: Record<string, string>
): string {
  return template.replace(/\[\[(\w+)\]\]/g, (_, key) => variables[key] ?? `[[${key}]]`)
}
