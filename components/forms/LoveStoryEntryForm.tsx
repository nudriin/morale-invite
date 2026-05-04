'use client'

import React, { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Image from 'next/image'
import { loveStoryService } from '@/lib/services/love-story.service'
import type { LoveStory } from '@/lib/types'

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------

/**
 * Zod schema for the love story entry form.
 * Photo is required when creating (no existing photo_url), optional when editing.
 *
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6
 */
const loveStoryEntrySchema = z.object({
  storyDate: z.string().min(1, 'Tanggal kisah wajib diisi'),
  title: z.string().min(1, 'Judul wajib diisi'),
  description: z.string().min(1, 'Deskripsi wajib diisi'),
})

type LoveStoryEntryValues = z.infer<typeof loveStoryEntrySchema>

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface LoveStoryEntryFormProps {
  invitationId: string
  userId: string
  entry?: LoveStory | null
  onSuccess?: () => void
  onCancel?: () => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * LoveStoryEntryForm — client component for creating and editing love story entries.
 *
 * Features:
 *  - Photo upload with preview
 *  - story_date (date input)
 *  - title (text input)
 *  - description (textarea)
 *  - Zod schema validation — all fields required except photo when editing
 *  - Wires up create and update operations via loveStoryService
 *
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6
 */
export default function LoveStoryEntryForm({
  invitationId,
  userId,
  entry,
  onSuccess,
  onCancel,
}: LoveStoryEntryFormProps) {
  // -------------------------------------------------------------------------
  // Photo state
  // -------------------------------------------------------------------------

  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(entry?.photoUrl ?? null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // -------------------------------------------------------------------------
  // Form state
  // -------------------------------------------------------------------------

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoveStoryEntryValues>({
    resolver: zodResolver(loveStoryEntrySchema),
    defaultValues: {
      storyDate: entry?.storyDate ?? '',
      title: entry?.title ?? '',
      description: entry?.description ?? '',
    },
  })

  const [saveError, setSaveError] = useState<string | null>(null)

  // -------------------------------------------------------------------------
  // Photo handlers
  // -------------------------------------------------------------------------

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setPhotoError(null)

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setPhotoError('Format foto tidak valid. Gunakan JPEG, PNG, atau WebP.')
      return
    }

    // Validate size (2 MB)
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('Ukuran foto melebihi batas 2 MB.')
      return
    }

    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function handleRemovePhoto() {
    setPhotoFile(null)
    setPhotoPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // -------------------------------------------------------------------------
  // Form submit handler
  // -------------------------------------------------------------------------

  async function onSubmit(values: LoveStoryEntryValues) {
    setSaveError(null)

    // Photo is required when creating a new entry without an existing photo
    if (!entry && !photoFile) {
      setPhotoError('Foto wajib diunggah untuk kisah baru.')
      return
    }

    const entryData = {
      storyDate: values.storyDate,
      title: values.title.trim(),
      description: values.description.trim(),
    }

    let result

    if (entry) {
      // Update existing entry
      result = await loveStoryService.updateEntry(
        entry.id,
        entryData,
        photoFile ?? undefined,
        userId,
        invitationId,
      )
    } else {
      // Create new entry
      result = await loveStoryService.createEntry(
        invitationId,
        userId,
        entryData,
        photoFile ?? undefined,
      )
    }

    if (result.error) {
      setSaveError(result.error)
      return
    }

    onSuccess?.()
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* Photo upload with preview - Requirement 8.2 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Foto{' '}
          {!entry && (
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          )}
          {entry && (
            <span className="text-xs text-gray-400 font-normal">(opsional — biarkan kosong untuk mempertahankan foto saat ini)</span>
          )}
        </label>

        {/* Photo preview */}
        {photoPreview && (
          <div className="mb-3 relative inline-block">
            <div className="relative w-40 h-40 rounded-lg overflow-hidden border border-gray-200">
              <Image
                src={photoPreview}
                alt="Pratinjau foto"
                fill
                className="object-cover"
                sizes="160px"
              />
            </div>
            <button
              type="button"
              onClick={handleRemovePhoto}
              className="absolute -top-2 -right-2 rounded-full bg-red-600 p-1 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              aria-label="Hapus foto"
            >
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Upload area */}
        <label
          htmlFor="photo-upload"
          className="flex flex-col items-center justify-center w-full h-28 rounded-lg border-2 border-dashed cursor-pointer transition-colors border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-rose-400"
        >
          <svg className="h-7 w-7 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-sm text-gray-600">Klik untuk memilih foto</span>
          <span className="text-xs text-gray-400 mt-0.5">JPEG, PNG, WebP — maks. 2 MB</span>
          <input
            id="photo-upload"
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            className="sr-only"
            aria-label="Unggah foto kisah"
          />
        </label>

        {photoError && (
          <p className="mt-1.5 text-xs text-red-600" role="alert">
            {photoError}
          </p>
        )}
      </div>

      {/* Story Date - Requirement 8.3 */}
      <div>
        <label
          htmlFor="storyDate"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Tanggal Kisah{' '}
          <span className="text-rose-500" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="storyDate"
          type="date"
          {...register('storyDate')}
          aria-required="true"
          aria-describedby={errors.storyDate ? 'storyDate-error' : undefined}
          className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 ${
            errors.storyDate
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
          }`}
        />
        {errors.storyDate && (
          <p id="storyDate-error" className="mt-1.5 text-xs text-red-600" role="alert">
            {errors.storyDate.message}
          </p>
        )}
      </div>

      {/* Title - Requirement 8.3 */}
      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Judul{' '}
          <span className="text-rose-500" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="title"
          type="text"
          {...register('title')}
          placeholder="Contoh: Pertama Kali Bertemu"
          aria-required="true"
          aria-describedby={errors.title ? 'title-error' : undefined}
          className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 ${
            errors.title
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
          }`}
        />
        {errors.title && (
          <p id="title-error" className="mt-1.5 text-xs text-red-600" role="alert">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Description - Requirement 8.3 */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Deskripsi{' '}
          <span className="text-rose-500" aria-hidden="true">
            *
          </span>
        </label>
        <textarea
          id="description"
          {...register('description')}
          placeholder="Ceritakan momen spesial ini..."
          rows={4}
          aria-required="true"
          aria-describedby={errors.description ? 'description-error' : undefined}
          className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 ${
            errors.description
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
          }`}
        />
        {errors.description && (
          <p id="description-error" className="mt-1.5 text-xs text-red-600" role="alert">
            {errors.description.message}
          </p>
        )}
      </div>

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

      {/* Action buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-busy={isSubmitting}
        >
          {isSubmitting && (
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
          {isSubmitting ? 'Menyimpan...' : entry ? 'Perbarui' : 'Tambah Kisah'}
        </button>
      </div>
    </form>
  )
}
