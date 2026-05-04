'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { invitationService } from '@/lib/services/invitation.service'

interface CreateInvitationModalProps {
  userId: string
  isOpen: boolean
  onClose: () => void
}

/**
 * Modal for creating a new wedding invitation.
 * Validates slug format in real-time and checks uniqueness on submit.
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 */
export default function CreateInvitationModal({
  userId,
  isOpen,
  onClose,
}: CreateInvitationModalProps) {
  const router = useRouter()

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugError, setSlugError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const titleInputRef = useRef<HTMLInputElement>(null)

  // Focus the title input when the modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => titleInputRef.current?.focus(), 50)
    } else {
      // Reset form when closed
      setTitle('')
      setSlug('')
      setSlugError(null)
      setSubmitError(null)
      setIsSubmitting(false)
    }
  }, [isOpen])

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  /**
   * Real-time slug format validation (Requirement 2.2).
   */
  function handleSlugChange(value: string) {
    setSlug(value)
    setSubmitError(null)

    if (value.length === 0) {
      setSlugError(null)
      return
    }

    if (!invitationService.validateSlug(value)) {
      setSlugError('Slug hanya boleh mengandung huruf kecil, angka, dan tanda hubung.')
    } else {
      setSlugError(null)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError(null)

    // Client-side guard before hitting the service
    if (!title.trim()) {
      setSubmitError('Judul undangan tidak boleh kosong.')
      return
    }
    if (!slug.trim()) {
      setSubmitError('Slug tidak boleh kosong.')
      return
    }
    if (!invitationService.validateSlug(slug)) {
      setSlugError('Slug hanya boleh mengandung huruf kecil, angka, dan tanda hubung.')
      return
    }

    setIsSubmitting(true)

    const result = await invitationService.createInvitation(userId, slug, title.trim())

    setIsSubmitting(false)

    if (result.error) {
      // Requirement 2.4 — display error when slug is taken
      if (result.error.toLowerCase().includes('slug')) {
        setSlugError(result.error)
      } else {
        setSubmitError(result.error)
      }
      return
    }

    // Requirement 2.6 — redirect to editor after creation
    if (result.data) {
      onClose()
      router.push(`/dashboard/editor/${result.data.id}`)
    }
  }

  if (!isOpen) return null

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {/* Panel */}
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 id="modal-title" className="text-lg font-semibold text-gray-900">
            Buat Undangan Baru
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-rose-500"
            aria-label="Tutup modal"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-5 px-6 py-5">
            {/* Title field */}
            <div>
              <label htmlFor="invitation-title" className="block text-sm font-medium text-gray-700 mb-1">
                Judul Undangan <span className="text-rose-500" aria-hidden="true">*</span>
              </label>
              <input
                ref={titleInputRef}
                id="invitation-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setSubmitError(null)
                }}
                placeholder="Contoh: Pernikahan Budi & Ani"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
                required
                aria-required="true"
              />
            </div>

            {/* Slug field */}
            <div>
              <label htmlFor="invitation-slug" className="block text-sm font-medium text-gray-700 mb-1">
                Slug URL <span className="text-rose-500" aria-hidden="true">*</span>
              </label>
              <div className="flex items-center rounded-lg border border-gray-300 focus-within:border-rose-500 focus-within:ring-1 focus-within:ring-rose-500 overflow-hidden">
                <span className="flex-shrink-0 bg-gray-50 px-3 py-2 text-sm text-gray-500 border-r border-gray-300 select-none">
                  domain.com/
                </span>
                <input
                  id="invitation-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="budi-dan-ani"
                  className="flex-1 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none bg-white"
                  required
                  aria-required="true"
                  aria-describedby={slugError ? 'slug-error' : 'slug-hint'}
                />
              </div>
              {slugError ? (
                <p id="slug-error" className="mt-1.5 text-xs text-red-600" role="alert">
                  {slugError}
                </p>
              ) : (
                <p id="slug-hint" className="mt-1.5 text-xs text-gray-500">
                  Hanya huruf kecil (a–z), angka (0–9), dan tanda hubung (-).
                </p>
              )}
            </div>

            {/* General submit error */}
            {submitError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                {submitError}
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !!slugError}
              className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting && (
                <svg
                  className="h-4 w-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              )}
              {isSubmitting ? 'Membuat...' : 'Buat Undangan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
