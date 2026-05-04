'use client'

import { useState } from 'react'
import Image from 'next/image'
import { loveStoryService } from '@/lib/services/love-story.service'
import type { LoveStory } from '@/lib/types'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import LoveStoryEntryForm from './LoveStoryEntryForm'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface LoveStoryManagerProps {
  invitationId: string
  userId: string
  initialEntries: LoveStory[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * LoveStoryManager — client component for managing love story timeline entries.
 *
 * Features:
 *  - Display love story entries in chronological order with photo, date, title, description
 *  - "Tambah Kisah" button
 *  - Edit and delete buttons for each entry
 *  - Delete confirmation dialog
 *  - Shows LoveStoryEntryForm when add/edit is clicked
 *
 * Requirements: 8.1, 8.2, 8.4, 8.5, 8.6, 8.7
 */
export default function LoveStoryManager({
  invitationId,
  userId,
  initialEntries,
}: LoveStoryManagerProps) {
  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  const [entries, setEntries] = useState<LoveStory[]>(initialEntries)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [showForm, setShowForm] = useState(false)
  const [editingEntry, setEditingEntry] = useState<LoveStory | null>(null)

  // Delete confirmation state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [entryToDelete, setEntryToDelete] = useState<LoveStory | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // -------------------------------------------------------------------------
  // Fetch entries
  // -------------------------------------------------------------------------

  async function fetchEntries() {
    setIsLoading(true)
    setError(null)

    try {
      const fetched = await loveStoryService.getEntries(invitationId)
      setEntries(fetched)
    } catch (err) {
      setError('Gagal memuat daftar kisah.')
      console.error('Error fetching love story entries:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // -------------------------------------------------------------------------
  // Add/Edit handlers
  // -------------------------------------------------------------------------

  /**
   * Open form to add new entry
   * Requirement 8.1
   */
  function handleAddClick() {
    setEditingEntry(null)
    setShowForm(true)
  }

  /**
   * Open form to edit existing entry
   * Requirement 8.5
   */
  function handleEditClick(entry: LoveStory) {
    setEditingEntry(entry)
    setShowForm(true)
  }

  /**
   * Handle successful form submission (add or edit)
   * Requirements: 8.1, 8.4, 8.5
   */
  function handleFormSuccess() {
    setShowForm(false)
    setEditingEntry(null)
    fetchEntries()
  }

  /**
   * Handle form cancellation
   */
  function handleFormCancel() {
    setShowForm(false)
    setEditingEntry(null)
  }

  // -------------------------------------------------------------------------
  // Delete handlers
  // -------------------------------------------------------------------------

  /**
   * Open delete confirmation dialog
   * Requirement 8.6
   */
  function handleDeleteClick(entry: LoveStory) {
    setEntryToDelete(entry)
    setDeleteDialogOpen(true)
  }

  /**
   * Close delete confirmation dialog
   */
  function handleCancelDelete() {
    setDeleteDialogOpen(false)
    setEntryToDelete(null)
  }

  /**
   * Confirm and execute delete
   * Requirements: 8.6, 8.7
   */
  async function handleConfirmDelete() {
    if (!entryToDelete) return

    setIsDeleting(true)
    setError(null)

    const result = await loveStoryService.deleteEntry(entryToDelete.id)

    if (result.error) {
      setError(`Gagal menghapus kisah: ${result.error}`)
      setIsDeleting(false)
      return
    }

    // Remove from local state
    setEntries(entries.filter((e) => e.id !== entryToDelete.id))
    setDeleteDialogOpen(false)
    setEntryToDelete(null)
    setIsDeleting(false)
  }

  // -------------------------------------------------------------------------
  // Format helpers
  // -------------------------------------------------------------------------

  function formatStoryDate(storyDate: string): string {
    try {
      const date = new Date(storyDate)
      return format(date, 'd MMMM yyyy', { locale: idLocale })
    } catch {
      return storyDate
    }
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  // If form is open, show form instead of list
  if (showForm) {
    return (
      <div className="space-y-6">
        {/* Form header */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {editingEntry ? 'Edit Kisah' : 'Tambah Kisah Baru'}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {editingEntry
              ? 'Perbarui detail kisah cinta Anda.'
              : 'Tambahkan momen spesial dalam perjalanan cinta Anda.'}
          </p>
        </div>

        {/* Entry form */}
        <LoveStoryEntryForm
          invitationId={invitationId}
          userId={userId}
          entry={editingEntry}
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Add button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Kisah Cinta</h2>
          <p className="mt-1 text-sm text-gray-500">
            {entries.length === 0
              ? 'Belum ada kisah. Tambahkan momen pertama Anda.'
              : `${entries.length} kisah`}
          </p>
        </div>

        {/* Add button - Requirement 8.1 */}
        <button
          type="button"
          onClick={handleAddClick}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
          aria-label="Tambah kisah baru"
        >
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          Tambah Kisah
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          role="alert"
          aria-live="assertive"
        >
          {error}
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-3 text-gray-600">
            <svg
              className="h-5 w-5 animate-spin"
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
            <span>Memuat kisah...</span>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && entries.length === 0 && (
        <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <h3 className="mt-4 text-sm font-medium text-gray-900">Belum ada kisah</h3>
          <p className="mt-1 text-sm text-gray-500">
            Mulai dengan menambahkan momen spesial dalam perjalanan cinta Anda.
          </p>
        </div>
      )}

      {/* Entries list — chronological order - Requirements: 8.1, 8.4 */}
      {!isLoading && entries.length > 0 && (
        <div className="space-y-4">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                {/* Photo - Requirement 8.2 */}
                {entry.photoUrl && (
                  <div className="flex-shrink-0 relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                    <Image
                      src={entry.photoUrl}
                      alt={entry.title}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                )}

                {/* Entry details */}
                <div className="flex-1 min-w-0">
                  {/* Date - Requirement 8.3 */}
                  <p className="text-xs font-medium text-rose-600 uppercase tracking-wide">
                    {formatStoryDate(entry.storyDate)}
                  </p>

                  {/* Title - Requirement 8.3 */}
                  <h3 className="mt-1 text-base font-semibold text-gray-900 truncate">
                    {entry.title}
                  </h3>

                  {/* Description - Requirement 8.3 */}
                  <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                    {entry.description}
                  </p>
                </div>

                {/* Action buttons - Requirements: 8.5, 8.6 */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Edit button - Requirement 8.5 */}
                  <button
                    type="button"
                    onClick={() => handleEditClick(entry)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
                    aria-label={`Edit kisah ${entry.title}`}
                  >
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
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                    Edit
                  </button>

                  {/* Delete button - Requirement 8.6 */}
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(entry)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                    aria-label={`Hapus kisah ${entry.title}`}
                  >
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
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation dialog - Requirements: 8.6, 8.7 */}
      {deleteDialogOpen && entryToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-story-title"
          aria-describedby="delete-story-description"
        >
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            {/* Dialog header */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 rounded-full bg-red-100 p-3">
                <svg
                  className="h-6 w-6 text-red-600"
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
              </div>
              <div className="flex-1">
                <h3
                  id="delete-story-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  Hapus Kisah
                </h3>
                <p
                  id="delete-story-description"
                  className="mt-2 text-sm text-gray-600"
                >
                  Apakah Anda yakin ingin menghapus kisah{' '}
                  <span className="font-medium text-gray-900">
                    {entryToDelete.title}
                  </span>
                  ? Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>
            </div>

            {/* Dialog actions */}
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelDelete}
                disabled={isDeleting}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting && (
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
                {isDeleting ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
