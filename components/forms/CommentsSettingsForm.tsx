'use client'

import { useState } from 'react'
import { invitationService } from '@/lib/services/invitation.service'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface CommentsSettingsFormProps {
  invitationId: string
  initialCommentsEnabled: boolean
  initialCommentsPublic: boolean
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * CommentsSettingsForm — client component for managing comment settings.
 *
 * Features:
 *  - Toggle to enable/disable comments (commentsEnabled)
 *  - Toggle to control public visibility (commentsPublic)
 *  - Immediately saves on change via invitationService.updateInvitation
 *
 * Requirements: 7.1, 7.2
 */
export default function CommentsSettingsForm({
  invitationId,
  initialCommentsEnabled,
  initialCommentsPublic,
}: CommentsSettingsFormProps) {
  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  const [commentsEnabled, setCommentsEnabled] = useState(initialCommentsEnabled)
  const [commentsPublic, setCommentsPublic] = useState(initialCommentsPublic)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------

  /**
   * Toggle commentsEnabled and immediately save.
   * Requirement 7.1
   */
  async function handleCommentsEnabledChange(enabled: boolean) {
    setCommentsEnabled(enabled)
    await saveSettings(enabled, commentsPublic)
  }

  /**
   * Toggle commentsPublic and immediately save.
   * Requirement 7.2
   */
  async function handleCommentsPublicChange(isPublic: boolean) {
    setCommentsPublic(isPublic)
    await saveSettings(commentsEnabled, isPublic)
  }

  /**
   * Save comment settings immediately.
   * Requirements: 7.1, 7.2
   */
  async function saveSettings(enabled: boolean, isPublic: boolean) {
    setSaveError(null)
    setSaveSuccess(false)
    setIsSaving(true)

    const result = await invitationService.updateInvitation(invitationId, {
      commentsEnabled: enabled,
      commentsPublic: isPublic,
    })

    setIsSaving(false)

    if (result.error) {
      setSaveError(result.error)
      return
    }

    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 3000)
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Comments Enabled Toggle - Requirement 7.1 */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <label
            htmlFor="commentsEnabled"
            className="block text-sm font-medium text-gray-900"
          >
            Aktifkan Komentar
          </label>
          <p className="mt-1 text-sm text-gray-500">
            Izinkan tamu untuk meninggalkan komentar di undangan Anda.
          </p>
        </div>
        <button
          id="commentsEnabled"
          type="button"
          role="switch"
          aria-checked={commentsEnabled}
          aria-label="Aktifkan komentar"
          disabled={isSaving}
          onClick={() => handleCommentsEnabledChange(!commentsEnabled)}
          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
            commentsEnabled ? 'bg-rose-600' : 'bg-gray-200'
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              commentsEnabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Comments Public Toggle - Requirement 7.2 */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <label
            htmlFor="commentsPublic"
            className="block text-sm font-medium text-gray-900"
          >
            Tampilkan Komentar Secara Publik
          </label>
          <p className="mt-1 text-sm text-gray-500">
            Tampilkan komentar tamu kepada semua pengunjung undangan.
            {!commentsEnabled && (
              <span className="block mt-1 text-xs text-amber-600">
                Aktifkan komentar terlebih dahulu untuk menggunakan pengaturan ini.
              </span>
            )}
          </p>
        </div>
        <button
          id="commentsPublic"
          type="button"
          role="switch"
          aria-checked={commentsPublic}
          aria-label="Tampilkan komentar secara publik"
          disabled={isSaving || !commentsEnabled}
          onClick={() => handleCommentsPublicChange(!commentsPublic)}
          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
            commentsPublic && commentsEnabled ? 'bg-rose-600' : 'bg-gray-200'
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              commentsPublic ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Saving indicator */}
      {isSaving && (
        <div
          className="flex items-center gap-2 text-sm text-gray-600"
          role="status"
          aria-live="polite"
        >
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
          <span>Menyimpan...</span>
        </div>
      )}

      {/* Save error */}
      {saveError && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          role="alert"
          aria-live="assertive"
        >
          {saveError}
        </div>
      )}

      {/* Success message */}
      {saveSuccess && (
        <div
          className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700"
          role="status"
          aria-live="polite"
        >
          Pengaturan komentar berhasil disimpan.
        </div>
      )}
    </div>
  )
}
