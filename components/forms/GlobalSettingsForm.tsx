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
// Font options
// ---------------------------------------------------------------------------

const HEADING_FONTS = [
  { value: 'Playfair Display', label: 'Playfair Display' },
  { value: 'Cormorant Garamond', label: 'Cormorant Garamond' },
  { value: 'Great Vibes', label: 'Great Vibes' },
  { value: 'Cinzel', label: 'Cinzel' },
  { value: 'Libre Baskerville', label: 'Libre Baskerville' },
]

const CONTENT_FONTS = [
  { value: 'Inter', label: 'Inter' },
  { value: 'Lato', label: 'Lato' },
  { value: 'Open Sans', label: 'Open Sans' },
  { value: 'Raleway', label: 'Raleway' },
  { value: 'Nunito', label: 'Nunito' },
]

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------

/**
 * Zod schema for global settings form.
 * Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8
 */
const globalSettingsSchema = z.object({
  title: z.string().min(1, 'Judul undangan wajib diisi'),
  language: z.enum(['id', 'en']),
  headingFont: z.string().min(1, 'Font judul wajib dipilih'),
  contentFont: z.string().min(1, 'Font konten wajib dipilih'),
  fontSize: z.enum(['small', 'medium', 'large']),
  openingMessage: z.string().optional(),
  closingMessage: z.string().optional(),
  whatsappTemplate: z.string().optional(),
})

type GlobalSettingsFormValues = z.infer<typeof globalSettingsSchema>

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface GlobalSettingsFormProps {
  invitationId: string
  userId: string
  initialInvitation: Invitation
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * GlobalSettingsForm — client component for editing global invitation settings.
 *
 * Features:
 *  - Title, language, font, and font size settings
 *  - Cover image upload with 2MB validation
 *  - Opening and closing messages
 *  - WhatsApp template editor with [[variable_name]] support
 *  - Auto-save every 30 seconds (debounced) for text inputs
 *  - Visual feedback: saving/saved/error states
 *
 * Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8
 */
export default function GlobalSettingsForm({
  invitationId,
  userId,
  initialInvitation,
}: GlobalSettingsFormProps) {
  // -------------------------------------------------------------------------
  // Form state
  // -------------------------------------------------------------------------

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<GlobalSettingsFormValues>({
    resolver: zodResolver(globalSettingsSchema),
    defaultValues: {
      title: initialInvitation.title ?? '',
      language: initialInvitation.settings?.language ?? 'id',
      headingFont: initialInvitation.settings?.headingFont ?? 'Playfair Display',
      contentFont: initialInvitation.settings?.contentFont ?? 'Inter',
      fontSize: initialInvitation.settings?.fontSize ?? 'medium',
      openingMessage: initialInvitation.settings?.openingMessage ?? '',
      closingMessage: initialInvitation.settings?.closingMessage ?? '',
      whatsappTemplate: initialInvitation.settings?.whatsappTemplate ?? '',
    },
  })

  // -------------------------------------------------------------------------
  // Cover image state
  // -------------------------------------------------------------------------

  const [coverPreview, setCoverPreview] = useState<string | null>(
    initialInvitation.settings?.coverImageUrl || null,
  )
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverError, setCoverError] = useState<string | null>(null)
  const [isUploadingCover, setIsUploadingCover] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // -------------------------------------------------------------------------
  // Save state
  // -------------------------------------------------------------------------

  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saving' | 'saved' | 'error' | null>(null)
  const [autoSaveError, setAutoSaveError] = useState<string | null>(null)

  // Clear success message after 3 seconds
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
  // Requirements: 9.7, 9.8
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!isDirty) return

    const timer = setTimeout(async () => {
      const values = getValues()
      setAutoSaveStatus('saving')
      setAutoSaveError(null)

      const result = await invitationService.updateInvitation(invitationId, {
        title: values.title.trim(),
        settings: {
          ...initialInvitation.settings,
          language: values.language,
          headingFont: values.headingFont,
          contentFont: values.contentFont,
          fontSize: values.fontSize,
          openingMessage: values.openingMessage?.trim() ?? '',
          closingMessage: values.closingMessage?.trim() ?? '',
          whatsappTemplate: values.whatsappTemplate?.trim() ?? '',
        },
      })

      if (result.error) {
        setAutoSaveStatus('error')
        setAutoSaveError(result.error)
      } else {
        setAutoSaveStatus('saved')
      }
    }, 30000) // 30 seconds

    return () => clearTimeout(timer)
  }, [isDirty, getValues, invitationId, initialInvitation.settings])

  // -------------------------------------------------------------------------
  // Cover image selection handler
  // -------------------------------------------------------------------------

  /**
   * Validate and preview the selected cover image.
   * Requirements: 9.2, 9.3
   */
  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setCoverError(null)

    // Validate using storageService (type + size)
    const validation = storageService.validateImage(file)
    if (!validation.valid) {
      setCoverError(validation.error ?? 'File tidak valid.')
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    const objectUrl = URL.createObjectURL(file)
    setCoverPreview(objectUrl)
    setCoverFile(file)
  }

  // -------------------------------------------------------------------------
  // Form submit handler
  // -------------------------------------------------------------------------

  /**
   * Upload cover image (if new one selected) then save all settings.
   * Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6
   */
  async function onSubmit(values: GlobalSettingsFormValues) {
    setSaveError(null)
    setSaveSuccess(false)

    let coverImageUrl = initialInvitation.settings?.coverImageUrl ?? ''

    // Upload new cover image if one was selected
    if (coverFile) {
      setIsUploadingCover(true)
      const uploadResult = await storageService.uploadImage(
        coverFile,
        BUCKETS.COVER_IMAGES,
        userId,
        invitationId,
      )
      setIsUploadingCover(false)

      if (uploadResult.error) {
        setSaveError(`Gagal mengunggah foto sampul: ${uploadResult.error}`)
        return
      }

      coverImageUrl = uploadResult.data ?? ''
    }

    const result = await invitationService.updateInvitation(invitationId, {
      title: values.title.trim(),
      settings: {
        ...initialInvitation.settings,
        language: values.language,
        headingFont: values.headingFont,
        contentFont: values.contentFont,
        fontSize: values.fontSize,
        coverImageUrl,
        openingMessage: values.openingMessage?.trim() ?? '',
        closingMessage: values.closingMessage?.trim() ?? '',
        whatsappTemplate: values.whatsappTemplate?.trim() ?? '',
      },
    })

    if (result.error) {
      setSaveError(result.error)
      return
    }

    setCoverFile(null)
    setSaveSuccess(true)
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const isBusy = isSubmitting || isUploadingCover

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {/* ------------------------------------------------------------------ */}
      {/* Section: Judul & Bahasa                                             */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="basic-settings-heading">
        <h2
          id="basic-settings-heading"
          className="text-lg font-semibold text-gray-900 mb-4"
        >
          Pengaturan Dasar
        </h2>

        {/* Title - Requirement 9.1 */}
        <div className="mb-5">
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Judul Undangan{' '}
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="title"
            type="text"
            {...register('title')}
            placeholder="Contoh: Pernikahan Budi & Ani"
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

        {/* Language - Requirement 9.4 */}
        <div>
          <label
            htmlFor="language"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Bahasa
          </label>
          <select
            id="language"
            {...register('language')}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          >
            <option value="id">Indonesia</option>
            <option value="en">English</option>
          </select>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section: Tipografi                                                  */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="typography-heading">
        <h2
          id="typography-heading"
          className="text-lg font-semibold text-gray-900 mb-4"
        >
          Tipografi
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Heading Font - Requirement 9.5 */}
          <div>
            <label
              htmlFor="headingFont"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Font Judul
            </label>
            <select
              id="headingFont"
              {...register('headingFont')}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              {HEADING_FONTS.map((font) => (
                <option key={font.value} value={font.value}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>

          {/* Content Font - Requirement 9.5 */}
          <div>
            <label
              htmlFor="contentFont"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Font Konten
            </label>
            <select
              id="contentFont"
              {...register('contentFont')}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              {CONTENT_FONTS.map((font) => (
                <option key={font.value} value={font.value}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Font Size - Requirement 9.5 */}
        <div className="mt-5">
          <label
            htmlFor="fontSize"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Ukuran Font
          </label>
          <select
            id="fontSize"
            {...register('fontSize')}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          >
            <option value="small">Kecil</option>
            <option value="medium">Sedang</option>
            <option value="large">Besar</option>
          </select>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section: Foto Sampul                                                */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="cover-image-heading">
        <h2
          id="cover-image-heading"
          className="text-lg font-semibold text-gray-900 mb-4"
        >
          Foto Sampul
        </h2>

        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Preview */}
          <div
            className="flex-shrink-0 w-48 h-32 rounded-xl border-2 border-dashed border-gray-300 overflow-hidden bg-gray-50 flex items-center justify-center"
            aria-label="Pratinjau foto sampul"
          >
            {coverPreview ? (
              <Image
                src={coverPreview}
                alt="Foto sampul"
                width={192}
                height={128}
                className="w-full h-full object-cover"
                unoptimized={coverPreview.startsWith('blob:')}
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
              id="cover-image-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleCoverChange}
              className="sr-only"
              aria-label="Pilih foto sampul"
            />
            <label
              htmlFor="cover-image-input"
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
              Pilih Foto Sampul
            </label>

            <p className="mt-2 text-xs text-gray-500">
              Format: JPEG, PNG, atau WebP. Ukuran maksimal: 2 MB.
            </p>

            {coverFile && (
              <p className="mt-1 text-xs text-gray-600">
                File dipilih:{' '}
                <span className="font-medium">{coverFile.name}</span>
              </p>
            )}

            {/* Cover image validation error - Requirement 9.3 */}
            {coverError && (
              <p
                className="mt-2 text-xs text-red-600"
                role="alert"
                aria-live="polite"
              >
                {coverError}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section: Pesan                                                      */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="messages-heading">
        <h2
          id="messages-heading"
          className="text-lg font-semibold text-gray-900 mb-4"
        >
          Pesan
        </h2>

        {/* Opening Message - Requirement 9.6 */}
        <div className="mb-5">
          <label
            htmlFor="openingMessage"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Pesan Pembuka{' '}
            <span className="text-xs text-gray-400 font-normal">(opsional)</span>
          </label>
          <textarea
            id="openingMessage"
            {...register('openingMessage')}
            rows={4}
            placeholder="Contoh: Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          />
        </div>

        {/* Closing Message - Requirement 9.6 */}
        <div>
          <label
            htmlFor="closingMessage"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Pesan Penutup{' '}
            <span className="text-xs text-gray-400 font-normal">(opsional)</span>
          </label>
          <textarea
            id="closingMessage"
            {...register('closingMessage')}
            rows={4}
            placeholder="Contoh: Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          />
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Section: Template WhatsApp                                          */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="whatsapp-heading">
        <h2
          id="whatsapp-heading"
          className="text-lg font-semibold text-gray-900 mb-4"
        >
          Template WhatsApp
        </h2>

        {/* WhatsApp Template - Requirement 9.7 */}
        <div>
          <label
            htmlFor="whatsappTemplate"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Pesan Template{' '}
            <span className="text-xs text-gray-400 font-normal">(opsional)</span>
          </label>
          <textarea
            id="whatsappTemplate"
            {...register('whatsappTemplate')}
            rows={5}
            placeholder="Contoh: Yth. [[nama_tamu]], kami mengundang Anda ke pernikahan kami. Silakan kunjungi [[link_undangan]] untuk informasi lengkap."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
          />
          <p className="mt-2 text-xs text-gray-500">
            Gunakan <code className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">[[nama_variabel]]</code> untuk variabel dinamis.
            Contoh: <code className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">[[nama_tamu]]</code>,{' '}
            <code className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">[[link_undangan]]</code>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Save feedback & submit button                                       */}
      {/* ------------------------------------------------------------------ */}

      {/* Auto-save status indicator - Requirement 9.8 */}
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

      {/* Auto-save error message */}
      {autoSaveError && (
        <div
          className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800"
          role="alert"
          aria-live="assertive"
        >
          <p className="font-medium">Penyimpanan otomatis gagal</p>
          <p className="mt-1">{autoSaveError}</p>
        </div>
      )}

      {/* General save error */}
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
          Pengaturan berhasil disimpan.
        </div>
      )}

      <div className="flex items-center justify-end pt-4 border-t border-gray-200">
        <button
          type="submit"
          disabled={isBusy}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-busy={isBusy}
        >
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
          {isBusy ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>
    </form>
  )
}
