'use client'

import { useState, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Image from 'next/image'
import { invitationService } from '@/lib/services/invitation.service'
import { storageService, BUCKETS } from '@/lib/services/storage.service'
import type { Invitation } from '@/lib/types'

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------

/**
 * Social media URL: must be a valid URL when provided, or empty string.
 * Requirements: 3.6, 3.7
 */
const optionalUrl = z
  .string()
  .optional()
  .refine(
    (val) => !val || val.trim() === '' || z.string().url().safeParse(val.trim()).success,
    { message: 'Masukkan URL yang valid (contoh: https://instagram.com/username)' },
  )

/**
 * Zod schema for the couple information form.
 * Requirements: 3.1, 3.2, 3.6, 3.7
 */
const coupleInfoSchema = z.object({
  mempelai1Name: z.string().min(1, 'Nama Mempelai 1 wajib diisi'),
  mempelai2Name: z.string().min(1, 'Nama Mempelai 2 wajib diisi'),
  subtitle: z.string().optional(),
  socialMedia: z.object({
    instagram: optionalUrl,
    tiktok: optionalUrl,
    facebook: optionalUrl,
    x: optionalUrl,
    youtube: optionalUrl,
  }),
})

type CoupleInfoFormValues = z.infer<typeof coupleInfoSchema>

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface CoupleInfoFormProps {
  invitation: Invitation
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * CoupleInfoForm — client component for editing couple information.
 *
 * Features:
 *  - React Hook Form + Zod validation
 *  - Photo upload with preview (validates type and size via storageService)
 *  - Social media link inputs with URL format validation
 *  - Saves via invitationService.updateInvitation
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7
 */
export default function CoupleInfoForm({ invitation }: CoupleInfoFormProps) {
  // -------------------------------------------------------------------------
  // Form state
  // -------------------------------------------------------------------------

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<CoupleInfoFormValues>({
    resolver: zodResolver(coupleInfoSchema),
    defaultValues: {
      mempelai1Name: invitation.mempelai1Name ?? '',
      mempelai2Name: invitation.mempelai2Name ?? '',
      subtitle: invitation.subtitle ?? '',
      socialMedia: {
        instagram: invitation.socialMedia?.instagram ?? '',
        tiktok: invitation.socialMedia?.tiktok ?? '',
        facebook: invitation.socialMedia?.facebook ?? '',
        x: invitation.socialMedia?.x ?? '',
        youtube: invitation.socialMedia?.youtube ?? '',
      },
    },
  })

  // -------------------------------------------------------------------------
  // Photo upload state
  // -------------------------------------------------------------------------

  const [photoPreview, setPhotoPreview] = useState<string | null>(
    invitation.couplePhotoUrl ?? null,
  )
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // -------------------------------------------------------------------------
  // Save state
  // -------------------------------------------------------------------------

  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Auto-save status: null = idle, 'saving' = in progress, 'saved' = success, 'error' = failed
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saving' | 'saved' | 'error' | null>(null)
  const [autoSaveError, setAutoSaveError] = useState<string | null>(null)

  // Clear manual success message after 3 seconds
  useEffect(() => {
    if (!saveSuccess) return
    const timer = setTimeout(() => setSaveSuccess(false), 3000)
    return () => clearTimeout(timer)
  }, [saveSuccess])

  // Clear auto-save "saved" status after 3 seconds
  useEffect(() => {
    if (autoSaveStatus !== 'saved') return
    const timer = setTimeout(() => setAutoSaveStatus(null), 3000)
    return () => clearTimeout(timer)
  }, [autoSaveStatus])

  // Clear auto-save error after 5 seconds
  useEffect(() => {
    if (!autoSaveError) return
    const timer = setTimeout(() => setAutoSaveError(null), 5000)
    return () => clearTimeout(timer)
  }, [autoSaveError])

  // -------------------------------------------------------------------------
  // Auto-save: debounced 30-second timer when form is dirty
  // Only saves text fields — photo upload is manual-only
  // Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 20.5, 20.6
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!isDirty) return

    const timer = setTimeout(async () => {
      const values = getValues()
      setAutoSaveStatus('saving')
      setAutoSaveError(null)

      const socialMedia = {
        instagram: values.socialMedia.instagram?.trim() || undefined,
        tiktok: values.socialMedia.tiktok?.trim() || undefined,
        facebook: values.socialMedia.facebook?.trim() || undefined,
        x: values.socialMedia.x?.trim() || undefined,
        youtube: values.socialMedia.youtube?.trim() || undefined,
      }

      const result = await invitationService.updateInvitation(invitation.id, {
        mempelai1Name: values.mempelai1Name.trim(),
        mempelai2Name: values.mempelai2Name.trim(),
        subtitle: values.subtitle?.trim() || null,
        socialMedia,
      })

      if (result.error) {
        setAutoSaveStatus('error')
        setAutoSaveError(result.error)
      } else {
        setAutoSaveStatus('saved')
      }
    }, 30000) // 30 seconds

    return () => clearTimeout(timer)
  }, [isDirty, getValues, invitation.id])

  // -------------------------------------------------------------------------
  // Photo selection handler
  // -------------------------------------------------------------------------

  /**
   * Validate and preview the selected photo.
   * Requirements: 3.3, 3.4, 19.1, 19.2
   */
  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setPhotoError(null)

    // Validate using storageService (type + size)
    const validation = storageService.validateImage(file)
    if (!validation.valid) {
      setPhotoError(validation.error ?? 'File tidak valid.')
      // Reset the input so the same file can be re-selected after fixing
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    // Create a local preview URL
    const objectUrl = URL.createObjectURL(file)
    setPhotoPreview(objectUrl)
    setPhotoFile(file)
  }

  // -------------------------------------------------------------------------
  // Form submit handler
  // -------------------------------------------------------------------------

  /**
   * Upload photo (if a new one was selected) then save all fields.
   * Requirements: 3.3, 3.4, 3.5, 18.1, 18.2, 18.4, 18.5, 20.1
   */
  async function onSubmit(values: CoupleInfoFormValues) {
    setSaveError(null)
    setSaveSuccess(false)

    let couplePhotoUrl = invitation.couplePhotoUrl

    // Upload new photo if one was selected
    if (photoFile) {
      setIsUploadingPhoto(true)
      const uploadResult = await storageService.uploadImage(
        photoFile,
        BUCKETS.COUPLE_PHOTOS,
        invitation.userId,
        invitation.id,
      )
      setIsUploadingPhoto(false)

      if (uploadResult.error) {
        setSaveError(`Gagal mengunggah foto: ${uploadResult.error}`)
        return
      }

      couplePhotoUrl = uploadResult.data
    }

    // Build the update payload — strip empty social media strings to undefined
    const socialMedia = {
      instagram: values.socialMedia.instagram?.trim() || undefined,
      tiktok: values.socialMedia.tiktok?.trim() || undefined,
      facebook: values.socialMedia.facebook?.trim() || undefined,
      x: values.socialMedia.x?.trim() || undefined,
      youtube: values.socialMedia.youtube?.trim() || undefined,
    }

    const result = await invitationService.updateInvitation(invitation.id, {
      mempelai1Name: values.mempelai1Name.trim(),
      mempelai2Name: values.mempelai2Name.trim(),
      subtitle: values.subtitle?.trim() || null,
      couplePhotoUrl,
      socialMedia,
    })

    if (result.error) {
      setSaveError(result.error)
      return
    }

    // Clear the staged file — the saved URL is now the source of truth
    setPhotoFile(null)
    setSaveSuccess(true)
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const isBusy = isSubmitting || isUploadingPhoto

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {/* ------------------------------------------------------------------ */}
      {/* Section: Couple Names                                               */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="couple-names-heading">
        <h2
          id="couple-names-heading"
          className="text-lg font-semibold text-gray-900 mb-4"
        >
          Nama Mempelai
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Mempelai 1 */}
          <div>
            <label
              htmlFor="mempelai1Name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Nama Mempelai 1{' '}
              <span className="text-rose-500" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id="mempelai1Name"
              type="text"
              {...register('mempelai1Name')}
              placeholder="Contoh: Budi Santoso"
              aria-required="true"
              aria-describedby={
                errors.mempelai1Name ? 'mempelai1Name-error' : undefined
              }
              className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 ${
                errors.mempelai1Name
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
              }`}
            />
            {errors.mempelai1Name && (
              <p
                id="mempelai1Name-error"
                className="mt-1.5 text-xs text-red-600"
                role="alert"
              >
                {errors.mempelai1Name.message}
              </p>
            )}
          </div>

          {/* Mempelai 2 */}
          <div>
            <label
              htmlFor="mempelai2Name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Nama Mempelai 2{' '}
              <span className="text-rose-500" aria-hidden="true">
                *
              </span>
            </label>
            <input
              id="mempelai2Name"
              type="text"
              {...register('mempelai2Name')}
              placeholder="Contoh: Ani Rahayu"
              aria-required="true"
              aria-describedby={
                errors.mempelai2Name ? 'mempelai2Name-error' : undefined
              }
              className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 ${
                errors.mempelai2Name
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                  : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
              }`}
            />
            {errors.mempelai2Name && (
              <p
                id="mempelai2Name-error"
                className="mt-1.5 text-xs text-red-600"
                role="alert"
              >
                {errors.mempelai2Name.message}
              </p>
            )}
          </div>
        </div>

        {/* Subtitle */}
        <div className="mt-5">
          <label
            htmlFor="subtitle"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Subtitle{' '}
            <span className="text-xs text-gray-400 font-normal">
              (opsional — contoh: nama orang tua)
            </span>
          </label>
          <input
            id="subtitle"
            type="text"
            {...register('subtitle')}
            placeholder="Contoh: Putra dari Bapak X & Ibu Y, Putri dari Bapak A & Ibu B"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          />
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section: Couple Photo                                               */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="couple-photo-heading">
        <h2
          id="couple-photo-heading"
          className="text-lg font-semibold text-gray-900 mb-4"
        >
          Foto Pasangan
        </h2>

        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Preview */}
          <div
            className="flex-shrink-0 w-40 h-40 rounded-xl border-2 border-dashed border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center"
            aria-label="Pratinjau foto pasangan"
          >
            {photoPreview ? (
              <Image
                src={photoPreview}
                alt="Foto pasangan"
                width={160}
                height={160}
                className="w-full h-full object-cover"
                unoptimized={photoPreview.startsWith('blob:')}
              />
            ) : (
              <div className="text-center p-4">
                <svg
                  className="mx-auto h-10 w-10 text-gray-300"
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
                <p className="mt-1 text-xs text-gray-400">Belum ada foto</p>
              </div>
            )}
          </div>

          {/* Upload controls */}
          <div className="flex-1">
            <input
              ref={fileInputRef}
              id="couple-photo-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="sr-only"
              aria-label="Pilih foto pasangan"
            />
            <label
              htmlFor="couple-photo-input"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-within:ring-2 focus-within:ring-rose-500 focus-within:ring-offset-2"
            >
              <svg
                className="h-4 w-4 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              Pilih Foto
            </label>

            <p className="mt-2 text-xs text-gray-500">
              Format: JPEG, PNG, atau WebP. Ukuran maksimal: 2 MB.
            </p>

            {photoFile && (
              <p className="mt-1 text-xs text-gray-600">
                File dipilih:{' '}
                <span className="font-medium">{photoFile.name}</span>
              </p>
            )}

            {/* Photo validation error — Requirement 3.4 */}
            {photoError && (
              <p
                className="mt-2 text-xs text-red-600"
                role="alert"
                aria-live="polite"
              >
                {photoError}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section: Social Media Links                                         */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="social-media-heading">
        <h2
          id="social-media-heading"
          className="text-lg font-semibold text-gray-900 mb-4"
        >
          Media Sosial{' '}
          <span className="text-sm font-normal text-gray-400">(opsional)</span>
        </h2>

        <div className="space-y-4">
          {(
            [
              {
                key: 'instagram' as const,
                label: 'Instagram',
                placeholder: 'https://instagram.com/username',
                icon: (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                ),
              },
              {
                key: 'tiktok' as const,
                label: 'TikTok',
                placeholder: 'https://tiktok.com/@username',
                icon: (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z" />
                  </svg>
                ),
              },
              {
                key: 'facebook' as const,
                label: 'Facebook',
                placeholder: 'https://facebook.com/username',
                icon: (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                ),
              },
              {
                key: 'x' as const,
                label: 'X (Twitter)',
                placeholder: 'https://x.com/username',
                icon: (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                ),
              },
              {
                key: 'youtube' as const,
                label: 'YouTube',
                placeholder: 'https://youtube.com/@channel',
                icon: (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                ),
              },
            ] as const
          ).map(({ key, label, placeholder, icon }) => {
            const fieldError = errors.socialMedia?.[key]
            const fieldId = `socialMedia-${key}`
            const errorId = `${fieldId}-error`

            return (
              <div key={key}>
                <label
                  htmlFor={fieldId}
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  {label}
                </label>
                <div
                  className={`flex items-center rounded-lg border overflow-hidden focus-within:ring-1 ${
                    fieldError
                      ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-500'
                      : 'border-gray-300 focus-within:border-rose-500 focus-within:ring-rose-500'
                  }`}
                >
                  <span className="flex-shrink-0 flex items-center justify-center w-10 h-10 bg-gray-50 border-r border-gray-300 text-gray-500">
                    {icon}
                  </span>
                  <input
                    id={fieldId}
                    type="url"
                    {...register(`socialMedia.${key}`)}
                    placeholder={placeholder}
                    aria-describedby={fieldError ? errorId : undefined}
                    className="flex-1 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none bg-white"
                  />
                </div>
                {fieldError && (
                  <p
                    id={errorId}
                    className="mt-1.5 text-xs text-red-600"
                    role="alert"
                  >
                    {fieldError.message}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Save feedback & submit button                                       */}
      {/* ------------------------------------------------------------------ */}

      {/* Auto-save status indicator — Requirement 18.4 */}
      {autoSaveStatus && (
        <div
          className={`flex items-center gap-2 text-sm ${
            autoSaveStatus === 'saving'
              ? 'text-gray-600'
              : autoSaveStatus === 'saved'
              ? 'text-green-600'
              : 'text-red-600'
          }`}
          role="status"
          aria-live="polite"
        >
          {autoSaveStatus === 'saving' && (
            <>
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
              <span>Menyimpan otomatis...</span>
            </>
          )}
          {autoSaveStatus === 'saved' && (
            <>
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span>Tersimpan otomatis</span>
            </>
          )}
          {autoSaveStatus === 'error' && (
            <>
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>Gagal menyimpan otomatis</span>
            </>
          )}
        </div>
      )}

      {/* Auto-save error message — Requirement 18.3, 18.5, 20.5 */}
      {autoSaveError && (
        <div
          className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800"
          role="alert"
          aria-live="assertive"
        >
          <div className="flex items-start gap-2">
            <svg
              className="h-5 w-5 flex-shrink-0 mt-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>
              <p className="font-medium">Penyimpanan otomatis gagal</p>
              <p className="mt-1">{autoSaveError}</p>
              <p className="mt-1 text-xs">
                Perubahan Anda masih tersimpan di form. Silakan klik tombol Simpan untuk mencoba lagi.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* General save error — Requirement 18.3, 20.5 */}
      {saveError && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          role="alert"
          aria-live="assertive"
        >
          {saveError}
        </div>
      )}

      {/* Success message — Requirement 18.5 */}
      {saveSuccess && (
        <div
          className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700"
          role="status"
          aria-live="polite"
        >
          Informasi pasangan berhasil disimpan.
        </div>
      )}

      <div className="flex items-center justify-between">
        {/* Auto-save status indicator (compact version for button row) */}
        <div className="flex-1">
          {autoSaveStatus === 'saving' && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <svg
                className="h-3 w-3 animate-spin"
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
        </div>

        <button
          type="submit"
          disabled={isBusy || (!isDirty && !photoFile)}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-busy={isBusy}
        >
          {/* Spinner — Requirement 18.4 */}
          {isBusy && (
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
          {isUploadingPhoto
            ? 'Mengunggah foto...'
            : isSubmitting
            ? 'Menyimpan...'
            : 'Simpan'}
        </button>
      </div>
    </form>
  )
}
