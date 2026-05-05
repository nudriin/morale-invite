'use client'

import { useState, useEffect } from 'react'
import { themeService } from '@/lib/services/theme.service'
import { invitationService } from '@/lib/services/invitation.service'
import type { Theme } from '@/lib/types'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ThemeSelectorProps {
  invitationId: string
  initialThemeId: string | null
  userPlan?: 'free' | 'premium'
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * ThemeSelector — client component for selecting and applying invitation themes.
 *
 * Features:
 *  - Fetches active themes on mount
 *  - Displays themes as cards with name, description, preview image (or placeholder)
 *  - Shows "Gratis" badge on free themes
 *  - Clicking a theme card selects it (highlights with border)
 *  - "Terapkan Tema" button applies the selected theme
 *  - Shows currently applied theme
 *
 * Requirements: 12.1, 12.2, 12.3, 12.4, 12.5
 */
export default function ThemeSelector({
  invitationId,
  initialThemeId,
  userPlan = 'free',
}: ThemeSelectorProps) {
  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  const [themes, setThemes] = useState<Theme[]>([])
  const [isLoadingThemes, setIsLoadingThemes] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedThemeId, setSelectedThemeId] = useState<string | null>(initialThemeId)
  const [appliedThemeId, setAppliedThemeId] = useState<string | null>(initialThemeId)
  const [isApplying, setIsApplying] = useState(false)
  const [applyError, setApplyError] = useState<string | null>(null)
  const [applySuccess, setApplySuccess] = useState(false)

  // -------------------------------------------------------------------------
  // Load themes on mount - Requirement 12.1
  // -------------------------------------------------------------------------

  useEffect(() => {
    async function loadThemes() {
      setIsLoadingThemes(true)
      setLoadError(null)

      const data = await themeService.getActiveThemes()

      if (data.length === 0) {
        // Could be an error or genuinely empty
        setThemes([])
      } else {
        setThemes(data)
      }

      setIsLoadingThemes(false)
    }

    loadThemes()
  }, [])

  // -------------------------------------------------------------------------
  // Apply theme handler - Requirements 12.3, 12.4, 12.5
  // -------------------------------------------------------------------------

  async function handleApplyTheme() {
    if (!selectedThemeId) return

    // Free users can only apply free themes
    const selectedTheme = themes.find((t) => t.id === selectedThemeId)
    if (userPlan === 'free' && selectedTheme && !selectedTheme.isFree) {
      setApplyError('Tema ini hanya tersedia untuk pengguna Premium.')
      return
    }

    setApplyError(null)
    setApplySuccess(false)
    setIsApplying(true)

    const result = await invitationService.updateInvitation(invitationId, {
      themeId: selectedThemeId,
    })

    setIsApplying(false)

    if (result.error) {
      setApplyError(result.error)
      return
    }

    setAppliedThemeId(selectedThemeId)
    setApplySuccess(true)
    setTimeout(() => setApplySuccess(false), 3000)
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const appliedTheme = themes.find((t) => t.id === appliedThemeId)
  const hasChanges = selectedThemeId !== appliedThemeId

  return (
    <div className="space-y-6">
      {/* Free tier notice */}
      {userPlan === 'free' && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">
          <span className="font-medium">Paket Gratis:</span> Anda hanya dapat menggunakan 1 tema gratis. Upgrade ke Premium untuk mengakses semua tema.
        </div>
      )}

      {/* Currently applied theme */}
      {appliedTheme && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          <span className="font-medium">Tema aktif:</span> {appliedTheme.name}
        </div>
      )}

      {/* Loading state */}
      {isLoadingThemes && (
        <div
          className="flex items-center justify-center py-12"
          role="status"
          aria-label="Memuat tema..."
        >
          <svg
            className="h-8 w-8 animate-spin text-rose-500"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8H4z"
            />
          </svg>
          <span className="ml-3 text-sm text-gray-600">Memuat tema...</span>
        </div>
      )}

      {/* Load error */}
      {loadError && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {loadError}
        </div>
      )}

      {/* Theme grid - Requirements 12.1, 12.2, 12.3 */}
      {!isLoadingThemes && themes.length > 0 && (
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          role="list"
          aria-label="Daftar tema tersedia"
        >
          {themes.map((theme) => {
            const isSelected = selectedThemeId === theme.id
            const isApplied = appliedThemeId === theme.id
            // Free users can only select free themes
            const isLocked = userPlan === 'free' && !theme.isFree

            return (
              <div
                key={theme.id}
                role="listitem"
              >
                <button
                  type="button"
                  onClick={() => !isLocked && setSelectedThemeId(theme.id)}
                  aria-pressed={isSelected}
                  aria-label={`Pilih tema ${theme.name}${theme.isFree ? ' (Gratis)' : ''}${isLocked ? ' — Khusus Premium' : ''}`}
                  disabled={isLocked}
                  className={`w-full text-left rounded-xl border-2 overflow-hidden transition-all focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 ${
                    isLocked
                      ? 'border-gray-200 opacity-60 cursor-not-allowed'
                      : isSelected
                      ? 'border-rose-500 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  {/* Preview image or placeholder */}
                  <div className="relative h-32 bg-gradient-to-br from-rose-100 to-pink-50 overflow-hidden">
                    {theme.previewImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={theme.previewImageUrl}
                        alt={`Pratinjau tema ${theme.name}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <svg
                          className="h-12 w-12 text-rose-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                    )}

                    {/* Free badge - Requirement 12.2 */}
                    {theme.isFree && (
                      <span className="absolute top-2 right-2 inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                        Gratis
                      </span>
                    )}

                    {/* Premium lock badge */}
                    {isLocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                        <div className="flex flex-col items-center gap-1">
                          <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          <span className="text-xs font-semibold text-white">Premium</span>
                        </div>
                      </div>
                    )}

                    {/* Applied indicator */}
                    {isApplied && (
                      <span className="absolute top-2 left-2 inline-flex items-center rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-medium text-white">
                        Aktif
                      </span>
                    )}
                  </div>

                  {/* Theme info */}
                  <div className="p-3">
                    <h3 className="text-sm font-semibold text-gray-900">{theme.name}</h3>
                    {theme.description && (
                      <p className="mt-1 text-xs text-gray-500 line-clamp-2">
                        {theme.description}
                      </p>
                    )}
                  </div>
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Empty state */}
      {!isLoadingThemes && themes.length === 0 && !loadError && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-sm">Belum ada tema tersedia.</p>
        </div>
      )}

      {/* Apply error */}
      {applyError && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          role="alert"
          aria-live="assertive"
        >
          {applyError}
        </div>
      )}

      {/* Apply success */}
      {applySuccess && (
        <div
          className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700"
          role="status"
          aria-live="polite"
        >
          Tema berhasil diterapkan.
        </div>
      )}

      {/* Apply button - Requirements 12.4, 12.5 */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <p className="text-sm text-gray-500">
          {selectedThemeId
            ? hasChanges
              ? 'Klik tombol untuk menerapkan tema yang dipilih.'
              : 'Tema ini sudah diterapkan.'
            : 'Pilih tema untuk melanjutkan.'}
        </p>
        <button
          type="button"
          onClick={handleApplyTheme}
          disabled={isApplying || !selectedThemeId || !hasChanges}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-busy={isApplying}
        >
          {isApplying && (
            <svg
              className="h-4 w-4 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              />
            </svg>
          )}
          {isApplying ? 'Menerapkan...' : 'Terapkan Tema'}
        </button>
      </div>
    </div>
  )
}
