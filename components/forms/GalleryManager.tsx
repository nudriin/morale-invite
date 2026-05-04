'use client'

import React, { useState, useRef } from 'react'
import Image from 'next/image'
import { galleryService } from '@/lib/services/gallery.service'
import { extractYouTubeVideoId } from '@/lib/services/gallery.service'
import type { Gallery } from '@/lib/types'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface GalleryManagerProps {
  invitationId: string
  userId: string
  initialGallery: Gallery[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * GalleryManager — client component for managing the invitation gallery.
 *
 * Features:
 *  - Display gallery grid with photos and YouTube video embeds (Req 5.6)
 *  - Upload multiple photos (Req 5.1, 5.2)
 *  - Add YouTube video embed with URL validation (Req 5.3, 5.4)
 *  - Delete gallery items with confirmation dialog (Req 5.5)
 *  - Gallery preview
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6
 */
export default function GalleryManager({
  invitationId,
  userId,
  initialGallery,
}: GalleryManagerProps) {
  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  const [gallery, setGallery] = useState<Gallery[]>(initialGallery)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null)

  // YouTube input state
  const [youtubeInput, setYoutubeInput] = useState('')
  const [youtubeError, setYoutubeError] = useState<string | null>(null)
  const [isAddingVideo, setIsAddingVideo] = useState(false)

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<Gallery | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Lightbox state
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null)

  // -------------------------------------------------------------------------
  // Photo upload
  // -------------------------------------------------------------------------

  /**
   * Handle file input change — upload each selected file.
   * Requirements: 5.1, 5.2
   */
  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return

    setIsUploading(true)
    setUploadError(null)
    setUploadSuccess(null)

    const errors: string[] = []
    const uploaded: Gallery[] = []

    for (const file of files) {
      const result = await galleryService.uploadPhoto(
        invitationId,
        userId,
        file,
        gallery.length + uploaded.length,
      )

      if (result.error || !result.data) {
        errors.push(`${file.name}: ${result.error ?? 'Upload failed'}`)
      } else {
        uploaded.push(result.data)
      }
    }

    if (uploaded.length > 0) {
      setGallery((prev) => [...prev, ...uploaded])
      setUploadSuccess(
        `${uploaded.length} foto berhasil diunggah.`,
      )
    }

    if (errors.length > 0) {
      setUploadError(errors.join('\n'))
    }

    setIsUploading(false)

    // Reset file input so the same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // -------------------------------------------------------------------------
  // YouTube video
  // -------------------------------------------------------------------------

  /**
   * Add a YouTube video embed.
   * Requirements: 5.3, 5.4
   */
  async function handleAddYouTube() {
    setYoutubeError(null)

    const videoId = extractYouTubeVideoId(youtubeInput)
    if (!videoId) {
      setYoutubeError('Masukkan URL YouTube atau video ID yang valid.')
      return
    }

    setIsAddingVideo(true)

    const result = await galleryService.addYouTubeVideo(
      invitationId,
      youtubeInput,
      gallery.length,
    )

    if (result.error || !result.data) {
      setYoutubeError(result.error ?? 'Gagal menambahkan video.')
    } else {
      setGallery((prev) => [...prev, result.data!])
      setYoutubeInput('')
    }

    setIsAddingVideo(false)
  }

  // -------------------------------------------------------------------------
  // Delete
  // -------------------------------------------------------------------------

  function handleDeleteClick(item: Gallery) {
    setItemToDelete(item)
    setDeleteDialogOpen(true)
    setDeleteError(null)
  }

  function handleCancelDelete() {
    setDeleteDialogOpen(false)
    setItemToDelete(null)
    setDeleteError(null)
  }

  /**
   * Confirm and execute delete.
   * Requirement 5.5
   */
  async function handleConfirmDelete() {
    if (!itemToDelete) return

    setIsDeleting(true)
    setDeleteError(null)

    const result = await galleryService.deleteMedia(itemToDelete.id)

    if (result.error) {
      setDeleteError(result.error)
      setIsDeleting(false)
      return
    }

    setGallery((prev) => prev.filter((g) => g.id !== itemToDelete.id))
    setDeleteDialogOpen(false)
    setItemToDelete(null)
    setIsDeleting(false)
  }

  // -------------------------------------------------------------------------
  // Lightbox
  // -------------------------------------------------------------------------

  function openLightbox(url: string) {
    setLightboxUrl(url)
  }

  function closeLightbox() {
    setLightboxUrl(null)
  }

  // -------------------------------------------------------------------------
  // Render helpers
  // -------------------------------------------------------------------------

  function renderGalleryItem(item: Gallery) {
    if (item.mediaType === 'photo' && item.mediaUrl) {
      return (
        <div key={item.id} className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100">
          <Image
            src={item.mediaUrl}
            alt="Gallery photo"
            fill
            className="object-cover cursor-pointer transition-transform group-hover:scale-105"
            onClick={() => openLightbox(item.mediaUrl!)}
            sizes="(max-width: 768px) 50vw, 33vw"
          />
          {/* Delete overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
            <button
              type="button"
              onClick={() => handleDeleteClick(item)}
              className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full bg-red-600 p-2 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              aria-label="Hapus foto"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      )
    }

    if (item.mediaType === 'video' && item.youtubeVideoId) {
      return (
        <div key={item.id} className="relative group aspect-video rounded-lg overflow-hidden bg-gray-900 col-span-2">
          <iframe
            src={`https://www.youtube.com/embed/${item.youtubeVideoId}`}
            title="YouTube video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
          {/* Delete button */}
          <button
            type="button"
            onClick={() => handleDeleteClick(item)}
            className="absolute top-2 right-2 rounded-full bg-red-600 p-1.5 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Hapus video"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )
    }

    return null
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Galeri Foto & Video</h2>
        <p className="mt-1 text-sm text-gray-500">
          Unggah foto dan tambahkan video YouTube untuk ditampilkan di undangan.
        </p>
      </div>

      {/* Photo upload section — Requirements 5.1, 5.2 */}
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <h3 className="text-sm font-medium text-gray-900 mb-3">Unggah Foto</h3>
        <p className="text-xs text-gray-500 mb-4">
          Format yang didukung: JPEG, PNG, WebP. Maksimal 2MB per foto.
        </p>

        <label
          htmlFor="gallery-upload"
          className={`flex flex-col items-center justify-center w-full h-32 rounded-lg border-2 border-dashed cursor-pointer transition-colors ${
            isUploading
              ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
              : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-rose-400'
          }`}
        >
          {isUploading ? (
            <div className="flex items-center gap-2 text-gray-500">
              <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <span className="text-sm">Mengunggah...</span>
            </div>
          ) : (
            <>
              <svg className="h-8 w-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-sm text-gray-600">Klik untuk memilih foto</span>
              <span className="text-xs text-gray-400 mt-1">Bisa pilih beberapa foto sekaligus</span>
            </>
          )}
          <input
            id="gallery-upload"
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={isUploading}
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Pilih foto untuk diunggah"
          />
        </label>

        {uploadSuccess && (
          <p className="mt-2 text-sm text-green-600" role="status" aria-live="polite">
            {uploadSuccess}
          </p>
        )}
        {uploadError && (
          <div className="mt-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700" role="alert">
            <pre className="whitespace-pre-wrap font-sans">{uploadError}</pre>
          </div>
        )}
      </div>

      {/* YouTube video section — Requirements 5.3, 5.4 */}
      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <h3 className="text-sm font-medium text-gray-900 mb-3">Tambah Video YouTube</h3>
        <p className="text-xs text-gray-500 mb-4">
          Masukkan URL YouTube atau video ID (contoh: https://youtu.be/dQw4w9WgXcQ).
        </p>

        <div className="flex gap-3">
          <input
            type="url"
            value={youtubeInput}
            onChange={(e) => {
              setYoutubeInput(e.target.value)
              setYoutubeError(null)
            }}
            placeholder="https://www.youtube.com/watch?v=..."
            aria-label="URL YouTube"
            aria-describedby={youtubeError ? 'youtube-error' : undefined}
            disabled={isAddingVideo}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 disabled:opacity-50 ${
              youtubeError
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
            }`}
          />
          <button
            type="button"
            onClick={handleAddYouTube}
            disabled={isAddingVideo || !youtubeInput.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAddingVideo ? (
              <>
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Menambahkan...
              </>
            ) : (
              'Tambah Video'
            )}
          </button>
        </div>

        {youtubeError && (
          <p id="youtube-error" className="mt-2 text-sm text-red-600" role="alert">
            {youtubeError}
          </p>
        )}
      </div>

      {/* Gallery grid — Requirement 5.6 */}
      {gallery.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="mt-4 text-sm font-medium text-gray-900">Galeri masih kosong</h3>
          <p className="mt-1 text-sm text-gray-500">Mulai dengan mengunggah foto atau menambahkan video YouTube.</p>
        </div>
      ) : (
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">
            Pratinjau Galeri ({gallery.length} item)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {gallery.map(renderGalleryItem)}
          </div>
        </div>
      )}

      {/* Delete confirmation dialog — Requirement 5.5 */}
      {deleteDialogOpen && itemToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-gallery-title"
          aria-describedby="delete-gallery-description"
        >
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 rounded-full bg-red-100 p-3">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 id="delete-gallery-title" className="text-lg font-semibold text-gray-900">
                  Hapus {itemToDelete.mediaType === 'photo' ? 'Foto' : 'Video'}
                </h3>
                <p id="delete-gallery-description" className="mt-2 text-sm text-gray-600">
                  Apakah Anda yakin ingin menghapus {itemToDelete.mediaType === 'photo' ? 'foto' : 'video'} ini?
                  Tindakan ini tidak dapat dibatalkan.
                </p>
                {deleteError && (
                  <p className="mt-2 text-sm text-red-600" role="alert">{deleteError}</p>
                )}
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelDelete}
                disabled={isDeleting}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {isDeleting && (
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                )}
                {isDeleting ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox — photo preview */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau foto"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute top-4 right-4 rounded-full bg-white bg-opacity-20 p-2 text-white hover:bg-opacity-30 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Tutup pratinjau"
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="relative max-w-4xl max-h-full w-full h-full" onClick={(e) => e.stopPropagation()}>
            <Image
              src={lightboxUrl}
              alt="Pratinjau foto"
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>
        </div>
      )}
    </div>
  )
}
