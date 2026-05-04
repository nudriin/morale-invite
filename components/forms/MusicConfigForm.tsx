'use client'

import { useState } from 'react'
import { invitationService } from '@/lib/services/invitation.service'
import type { MusicConfig } from '@/lib/types'

// ---------------------------------------------------------------------------
// Library tracks
// ---------------------------------------------------------------------------

export const LIBRARY_TRACKS = [
  { id: 'romantic-piano-01', name: 'Romantic Piano Serenade' },
  { id: 'classical-strings-02', name: 'Classical Strings Waltz' },
  { id: 'acoustic-guitar-03', name: 'Acoustic Guitar Love Song' },
  { id: 'soft-jazz-04', name: 'Soft Jazz Evening' },
  { id: 'orchestral-wedding-05', name: 'Orchestral Wedding March' },
]

/** Regex for validating YouTube video IDs (11 alphanumeric chars, hyphens, underscores). */
export const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface MusicConfigFormProps {
  invitationId: string
  initialMusicConfig: MusicConfig
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * MusicConfigForm — client component for configuring background music.
 *
 * Features:
 *  - Toggle between 'library' and 'youtube' source
 *  - Library: select from royalty-free tracks
 *  - YouTube: text input with video ID format validation
 *  - Saves via invitationService.updateInvitation
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
 */
export default function MusicConfigForm({
  invitationId,
  initialMusicConfig,
}: MusicConfigFormProps) {
  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  const [source, setSource] = useState<'library' | 'youtube'>(
    initialMusicConfig.source ?? 'library',
  )
  const [libraryTrackId, setLibraryTrackId] = useState<string>(
    initialMusicConfig.libraryTrackId ?? LIBRARY_TRACKS[0].id,
  )
  const [youtubeVideoId, setYoutubeVideoId] = useState<string>(
    initialMusicConfig.youtubeVideoId ?? '',
  )
  const [youtubeError, setYoutubeError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------

  function handleSourceChange(newSource: 'library' | 'youtube') {
    setSource(newSource)
    setYoutubeError(null)
    setSaveError(null)
    setSaveSuccess(false)
  }

  function handleYoutubeIdChange(e: React.ChangeEvent<HTMLInputElement>) {
    setYoutubeVideoId(e.target.value)
    setYoutubeError(null)
  }

  /**
   * Validate YouTube video ID format.
   * Requirements: 6.3, 6.4
   */
  function validateYoutubeId(id: string): boolean {
    return YOUTUBE_ID_REGEX.test(id.trim())
  }

  /**
   * Save music configuration.
   * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
   */
  async function handleSave() {
    setSaveError(null)
    setSaveSuccess(false)

    // Validate YouTube ID if source is youtube
    if (source === 'youtube') {
      if (!youtubeVideoId.trim()) {
        setYoutubeError('ID video YouTube wajib diisi.')
        return
      }
      if (!validateYoutubeId(youtubeVideoId)) {
        setYoutubeError(
          'Format ID video YouTube tidak valid. ID harus terdiri dari 11 karakter (huruf, angka, - atau _).',
        )
        return
      }
    }

    const musicConfig: MusicConfig = {
      source,
      libraryTrackId: source === 'library' ? libraryTrackId : null,
      youtubeVideoId: source === 'youtube' ? youtubeVideoId.trim() : null,
    }

    setIsSaving(true)
    const result = await invitationService.updateInvitation(invitationId, {
      musicConfig,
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
      {/* Source toggle - Requirement 6.1 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sumber Musik
        </label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => handleSourceChange('library')}
            aria-pressed={source === 'library'}
            className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 ${
              source === 'library'
                ? 'border-rose-500 bg-rose-50 text-rose-700'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Perpustakaan Musik
          </button>
          <button
            type="button"
            onClick={() => handleSourceChange('youtube')}
            aria-pressed={source === 'youtube'}
            className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 ${
              source === 'youtube'
                ? 'border-rose-500 bg-rose-50 text-rose-700'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            YouTube
          </button>
        </div>
      </div>

      {/* Library selection - Requirement 6.2 */}
      {source === 'library' && (
        <div>
          <label
            htmlFor="libraryTrack"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Pilih Lagu
          </label>
          <select
            id="libraryTrack"
            value={libraryTrackId}
            onChange={(e) => setLibraryTrackId(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          >
            {LIBRARY_TRACKS.map((track) => (
              <option key={track.id} value={track.id}>
                {track.name}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-gray-500">
            Semua lagu bebas royalti dan aman digunakan.
          </p>
        </div>
      )}

      {/* YouTube input - Requirements 6.3, 6.4 */}
      {source === 'youtube' && (
        <div>
          <label
            htmlFor="youtubeVideoId"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            ID Video YouTube{' '}
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="youtubeVideoId"
            type="text"
            value={youtubeVideoId}
            onChange={handleYoutubeIdChange}
            placeholder="Contoh: dQw4w9WgXcQ"
            aria-required="true"
            aria-describedby={youtubeError ? 'youtubeVideoId-error' : 'youtubeVideoId-hint'}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 ${
              youtubeError
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
            }`}
          />
          {youtubeError ? (
            <p
              id="youtubeVideoId-error"
              className="mt-1.5 text-xs text-red-600"
              role="alert"
            >
              {youtubeError}
            </p>
          ) : (
            <p id="youtubeVideoId-hint" className="mt-1.5 text-xs text-gray-500">
              Masukkan ID video YouTube (11 karakter). Contoh dari URL{' '}
              <code className="bg-gray-100 px-1 rounded font-mono">
                youtube.com/watch?v=dQw4w9WgXcQ
              </code>{' '}
              adalah <code className="bg-gray-100 px-1 rounded font-mono">dQw4w9WgXcQ</code>.
            </p>
          )}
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
          Konfigurasi musik berhasil disimpan.
        </div>
      )}

      {/* Save button - Requirement 6.5 */}
      <div className="flex justify-end pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-busy={isSaving}
        >
          {isSaving && (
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
          {isSaving ? 'Menyimpan...' : 'Simpan Musik'}
        </button>
      </div>
    </div>
  )
}
