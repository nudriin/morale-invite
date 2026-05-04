'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface EditorNavProps {
  invitationId: string
  invitationTitle: string
}

const tabs = [
  { label: 'Couple Info', slug: 'couple' },
  { label: 'Events', slug: 'events' },
  { label: 'Gallery', slug: 'gallery' },
  { label: 'Love Story', slug: 'love-story' },
  { label: 'Settings', slug: 'settings' },
  { label: 'Theme', slug: 'theme' },
] as const

/**
 * Client component for editor tab navigation.
 * Highlights the active tab using usePathname().
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 18.1, 18.2, 18.3,
 *               18.4, 18.5, 20.1, 20.2, 20.3
 */
export default function EditorNav({ invitationId, invitationTitle }: EditorNavProps) {
  const pathname = usePathname()

  return (
    <nav
      className="bg-white border-b border-gray-200 sticky top-0 z-30"
      aria-label="Editor navigation"
    >
      {/* Top bar: back link + invitation title */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
          aria-label="Back to dashboard"
        >
          {/* Left arrow icon */}
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Dashboard
        </Link>
        <span className="text-gray-300" aria-hidden="true">/</span>
        <span className="text-sm font-medium text-gray-800 truncate max-w-xs">
          {invitationTitle}
        </span>
      </div>

      {/* Tab list */}
      <div className="overflow-x-auto">
        <ul
          role="tablist"
          className="flex min-w-max px-4 gap-1"
        >
          {tabs.map(({ label, slug }) => {
            const href = `/dashboard/editor/${invitationId}/${slug}`
            const isActive = pathname === href || pathname.startsWith(`${href}/`)

            return (
              <li key={slug} role="presentation">
                <Link
                  href={href}
                  role="tab"
                  aria-selected={isActive}
                  className={[
                    'inline-block px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                    isActive
                      ? 'border-rose-500 text-rose-600'
                      : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300',
                  ].join(' ')}
                >
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
