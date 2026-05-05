'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { invitationService } from '@/lib/services/invitation.service'

interface EditorNavProps {
  invitationId: string
  invitationTitle: string
  invitationSlug: string
  isPublished: boolean
}

const tabs = [
  { label: 'Info Pasangan', slug: 'couple' },
  { label: 'Acara', slug: 'events' },
  { label: 'Galeri', slug: 'gallery' },
  { label: 'Kisah Cinta', slug: 'love-story' },
  { label: 'Pengaturan', slug: 'settings' },
  { label: 'Tema', slug: 'theme' },
] as const

/**
 * Client component for editor tab navigation.
 * Highlights the active tab using usePathname().
 * Includes Publish/Unpublish button and preview link.
 *
 * Requirements: 3.1–3.7, 18.1–18.5, 20.1–20.3
 */
export default function EditorNav({
  invitationId,
  invitationTitle,
  invitationSlug,
  isPublished: initialIsPublished,
}: EditorNavProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isPublished, setIsPublished] = useState(initialIsPublished)
  const [isToggling, setIsToggling] = useState(false)

  async function handleTogglePublish() {
    setIsToggling(true)
    const result = await invitationService.updateInvitation(invitationId, {
      isPublished: !isPublished,
    })
    setIsToggling(false)

    if (!result.error) {
      setIsPublished(!isPublished)
      router.refresh()
    }
  }

  return (
    <nav
      className="bg-cream border-b border-dmc-163/20 sticky top-0 z-30"
      aria-label="Editor navigation"
    >
      {/* Top bar: back link + invitation title + actions */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-dmc-163/10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-accent-mid hover:text-accent-ink transition-colors flex-shrink-0"
          aria-label="Kembali ke dashboard"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Dashboard
        </Link>
        <span className="text-dmc-163/40" aria-hidden="true">/</span>
        <span className="text-sm font-medium text-accent-ink truncate max-w-xs flex-1">
          {invitationTitle}
        </span>

        {/* Status badge */}
        <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium flex-shrink-0 ${
          isPublished
            ? 'bg-accent-light text-accent-dark border border-accent/20'
            : 'bg-dmc-747/30 text-accent-mid border border-dmc-503/20'
        }`}>
          {isPublished ? 'Aktif' : 'Draft'}
        </span>

        {/* Preview link */}
        <Link
          href={`/${invitationSlug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 border border-dmc-163/30 bg-transparent px-3 py-1.5 text-xs font-medium text-accent-mid hover:bg-accent-light/40 hover:text-accent-ink transition-colors flex-shrink-0"
          aria-label="Lihat pratinjau undangan"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Lihat
        </Link>

        {/* Publish / Unpublish button */}
        <button
          type="button"
          onClick={handleTogglePublish}
          disabled={isToggling}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-wide transition-colors flex-shrink-0 disabled:opacity-50 ${
            isPublished
              ? 'border border-dmc-163/30 bg-transparent text-accent-mid hover:bg-accent-light/40'
              : 'bg-accent-ink text-cream hover:bg-accent-dark'
          }`}
          aria-label={isPublished ? 'Jadikan draft' : 'Publikasikan undangan'}
        >
          {isToggling ? (
            <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          ) : null}
          {isPublished ? 'Jadikan Draft' : 'Publikasikan'}
        </button>
      </div>

      {/* Tab list */}
      <div className="overflow-x-auto">
        <ul role="tablist" className="flex min-w-max px-4 gap-1">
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
                      ? 'border-accent-dark text-accent-dark'
                      : 'border-transparent text-accent-mid hover:text-accent-ink hover:border-dmc-163/30',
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
