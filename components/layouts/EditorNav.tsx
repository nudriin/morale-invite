'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Lock } from 'lucide-react'

interface EditorNavProps {
  invitationId: string
  invitationTitle: string
  invitationSlug: string
  isPublished: boolean
  /** Whether this user is allowed to publish (false = free user on premium theme) */
  canPublish?: boolean
  userPlan?: 'free' | 'premium'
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
 * Includes Publish/Unpublish button — locked for free users on premium themes.
 *
 * Requirements: 3.1–3.7, 18.1–18.5, 20.1–20.3
 */
export default function EditorNav({
  invitationId,
  invitationTitle,
  invitationSlug,
  isPublished: initialIsPublished,
  canPublish = true,
  userPlan = 'free',
}: EditorNavProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isPublished, setIsPublished] = useState(initialIsPublished)
  const [isToggling, setIsToggling] = useState(false)
  const [showUpgradeTooltip, setShowUpgradeTooltip] = useState(false)

  async function handleTogglePublish() {
    // Block publish for free users on premium themes — show tooltip
    if (!canPublish && !isPublished) {
      setShowUpgradeTooltip(true)
      setTimeout(() => setShowUpgradeTooltip(false), 3000)
      return
    }

    setIsToggling(true)

    try {
      const response = await fetch(`/api/invitations/${invitationId}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !isPublished }),
      })

      if (!response.ok) {
        const err = await response.json()
        if (err.code === 'PREMIUM_THEME_PUBLISH_BLOCKED') {
          setShowUpgradeTooltip(true)
          setTimeout(() => setShowUpgradeTooltip(false), 4000)
        }
        return
      }

      setIsPublished(!isPublished)
      router.refresh()
    } finally {
      setIsToggling(false)
    }
  }

  return (
    <nav
      className="bg-cream border-b border-dmc-163/20 sticky top-0 z-30"
      aria-label="Editor navigation"
    >
      {/* Upgrade banner — shown when free user has a premium theme */}
      {!canPublish && userPlan === 'free' && (
        <div className="bg-accent-deep/90 px-4 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="h-3.5 w-3.5 text-dmc-747 flex-shrink-0" aria-hidden="true" />
            <p className="text-xs text-dmc-747">
              Tema premium aktif — upgrade ke <strong>Premium</strong> untuk mempublikasikan undangan ini.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="text-xs font-medium text-dmc-503 hover:text-dmc-747 transition-colors whitespace-nowrap"
          >
            Upgrade →
          </Link>
        </div>
      )}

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

        {/* Preview link — always available */}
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
          Preview
        </Link>

        {/* Publish / Unpublish button */}
        <div className="relative flex-shrink-0">
          <button
            type="button"
            onClick={handleTogglePublish}
            disabled={isToggling}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-wide transition-colors disabled:opacity-50 ${
              !canPublish && !isPublished
                ? 'border border-dmc-163/20 bg-dmc-747/10 text-accent-mid/50 cursor-not-allowed'
                : isPublished
                ? 'border border-dmc-163/30 bg-transparent text-accent-mid hover:bg-accent-light/40'
                : 'bg-accent-ink text-cream hover:bg-accent-dark'
            }`}
            aria-label={
              !canPublish && !isPublished
                ? 'Publikasi dikunci — upgrade ke Premium'
                : isPublished
                ? 'Jadikan draft'
                : 'Publikasikan undangan'
            }
          >
            {isToggling ? (
              <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
            ) : !canPublish && !isPublished ? (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            ) : null}
            {isPublished ? 'Jadikan Draft' : 'Publikasikan'}
          </button>

          {/* Tooltip shown when blocked publish is clicked */}
          {showUpgradeTooltip && (
            <div
              className="absolute right-0 top-full mt-2 w-56 bg-accent-deep text-dmc-747 text-xs px-3 py-2 shadow-lg z-50"
              role="alert"
            >
              <p className="font-medium mb-0.5">Tema Premium</p>
              <p className="text-dmc-503">Upgrade ke Premium untuk mempublikasikan undangan dengan tema ini.</p>
            </div>
          )}
        </div>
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
