'use client'

import { useState, useEffect } from 'react'
import { eventsService } from '@/lib/services/events.service'
import type { Event } from '@/lib/types'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import EventForm from './EventForm'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface EventsListProps {
  invitationId: string
  initialEvents: Event[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * EventsList — client component for displaying and managing events.
 *
 * Features:
 *  - Display all events with name, date, and location
 *  - Add Event button
 *  - Edit and delete buttons for each event
 *  - Delete confirmation dialog
 *
 * Requirements: 4.1, 4.2, 4.5, 4.6
 */
export default function EventsList({ invitationId, initialEvents }: EventsListProps) {
  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  const [events, setEvents] = useState<Event[]>(initialEvents)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch fresh data on mount — guards against stale server-rendered initialEvents.
  useEffect(() => {
    fetchEvents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invitationId])
  
  // Delete confirmation dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Form state - for add/edit
  const [showForm, setShowForm] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)

  // -------------------------------------------------------------------------
  // Fetch events
  // -------------------------------------------------------------------------

  async function fetchEvents() {
    setIsLoading(true)
    setError(null)
    
    try {
      const fetchedEvents = await eventsService.getEvents(invitationId)
      setEvents(fetchedEvents)
    } catch (err) {
      setError('Gagal memuat daftar acara.')
      console.error('Error fetching events:', err)
    } finally {
      setIsLoading(false)
    }
  }

  // -------------------------------------------------------------------------
  // Add/Edit handlers
  // -------------------------------------------------------------------------

  /**
   * Open form to add new event
   * Requirement 4.1
   */
  function handleAddClick() {
    setEditingEvent(null)
    setShowForm(true)
  }

  /**
   * Open form to edit existing event
   * Requirement 4.5
   */
  function handleEditClick(event: Event) {
    setEditingEvent(event)
    setShowForm(true)
  }

  /**
   * Handle successful form submission (add or edit)
   * Requirements: 4.1, 4.4, 4.5
   */
  function handleFormSuccess() {
    setShowForm(false)
    setEditingEvent(null)
    // Refresh events list
    fetchEvents()
  }

  /**
   * Handle form cancellation
   */
  function handleFormCancel() {
    setShowForm(false)
    setEditingEvent(null)
  }

  // -------------------------------------------------------------------------
  // Delete handlers
  // -------------------------------------------------------------------------

  /**
   * Open delete confirmation dialog
   * Requirement 4.6
   */
  function handleDeleteClick(event: Event) {
    setEventToDelete(event)
    setDeleteDialogOpen(true)
  }

  /**
   * Close delete confirmation dialog
   */
  function handleCancelDelete() {
    setDeleteDialogOpen(false)
    setEventToDelete(null)
  }

  /**
   * Confirm and execute delete
   * Requirement 4.6
   */
  async function handleConfirmDelete() {
    if (!eventToDelete) return

    setIsDeleting(true)
    setError(null)

    const result = await eventsService.deleteEvent(eventToDelete.id)

    if (result.error) {
      setError(`Gagal menghapus acara: ${result.error}`)
      setIsDeleting(false)
      return
    }

    // Remove from local state
    setEvents(events.filter(e => e.id !== eventToDelete.id))
    
    // Close dialog
    setDeleteDialogOpen(false)
    setEventToDelete(null)
    setIsDeleting(false)
  }

  // -------------------------------------------------------------------------
  // Format helpers
  // -------------------------------------------------------------------------

  /**
   * Format event date and time for display
   * Requirements: 4.1, 4.2
   */
  function formatEventDateTime(event: Event): string {
    try {
      const date = new Date(event.eventDate)
      const formattedDate = format(date, 'EEEE, d MMMM yyyy', { locale: idLocale })
      return `${formattedDate} • ${event.startTime} - ${event.endTime}`
    } catch {
      return `${event.eventDate} • ${event.startTime} - ${event.endTime}`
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
            {editingEvent ? 'Edit Acara' : 'Tambah Acara Baru'}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {editingEvent 
              ? 'Perbarui detail acara pernikahan Anda.'
              : 'Tambahkan detail acara pernikahan Anda.'}
          </p>
        </div>

        {/* Event form */}
        <EventForm
          invitationId={invitationId}
          event={editingEvent}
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
          <h2 className="text-lg font-semibold text-gray-900">
            Daftar Acara
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {events.length === 0 
              ? 'Belum ada acara. Tambahkan acara pertama Anda.'
              : `${events.length} acara`}
          </p>
        </div>
        
        {/* Add Event button - Requirement 4.1 */}
        <button
          type="button"
          onClick={handleAddClick}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
          aria-label="Tambah acara baru"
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
          Tambah Acara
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
            <span>Memuat acara...</span>
          </div>
        </div>
      )}

      {/* Events list - Requirements: 4.1, 4.2 */}
      {!isLoading && events.length === 0 && (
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
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <h3 className="mt-4 text-sm font-medium text-gray-900">
            Belum ada acara
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Mulai dengan menambahkan acara pernikahan Anda.
          </p>
        </div>
      )}

      {!isLoading && events.length > 0 && (
        <div className="space-y-4">
          {events.map((event) => (
            <div
              key={event.id}
              className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                {/* Event details */}
                <div className="flex-1 min-w-0">
                  {/* Event name - Requirement 4.2 */}
                  <h3 className="text-base font-semibold text-gray-900 truncate">
                    {event.name}
                  </h3>
                  
                  {/* Event date and time - Requirement 4.2 */}
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                    <svg
                      className="h-4 w-4 flex-shrink-0 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span>{formatEventDateTime(event)}</span>
                  </div>
                  
                  {/* Event location - Requirement 4.2 */}
                  <div className="mt-2 flex items-start gap-2 text-sm text-gray-600">
                    <svg
                      className="h-4 w-4 flex-shrink-0 text-gray-400 mt-0.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900">{event.location}</div>
                      <div className="text-gray-500 break-words">{event.fullAddress}</div>
                    </div>
                  </div>
                </div>

                {/* Action buttons - Requirements: 4.5, 4.6 */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Edit button - Requirement 4.5 */}
                  <button
                    type="button"
                    onClick={() => handleEditClick(event)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
                    aria-label={`Edit acara ${event.name}`}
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

                  {/* Delete button - Requirement 4.6 */}
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(event)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                    aria-label={`Hapus acara ${event.name}`}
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

      {/* Delete confirmation dialog - Requirement 4.6 */}
      {deleteDialogOpen && eventToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          aria-describedby="delete-dialog-description"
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
                  id="delete-dialog-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  Hapus Acara
                </h3>
                <p
                  id="delete-dialog-description"
                  className="mt-2 text-sm text-gray-600"
                >
                  Apakah Anda yakin ingin menghapus acara{' '}
                  <span className="font-medium text-gray-900">
                    {eventToDelete.name}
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
