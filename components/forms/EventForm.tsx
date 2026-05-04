'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { eventsService, type EventData } from '@/lib/services/events.service'
import type { Event } from '@/lib/types'

// ---------------------------------------------------------------------------
// Zod schema
// ---------------------------------------------------------------------------

/**
 * Zod schema for the event form.
 * Requirements: 4.2, 4.3, 4.4, 4.7
 */
const eventFormSchema = z
  .object({
    name: z.string().min(1, 'Nama acara wajib diisi'),
    location: z.string().min(1, 'Lokasi wajib diisi'),
    fullAddress: z.string().min(1, 'Alamat lengkap wajib diisi'),
    eventDate: z.string().min(1, 'Tanggal acara wajib diisi'),
    startTime: z.string().min(1, 'Waktu mulai wajib diisi'),
    endTime: z.string().min(1, 'Waktu selesai wajib diisi'),
    timezone: z.string().default('Asia/Jakarta'),
    googleMapsLink: z
      .string()
      .optional()
      .refine(
        (val) =>
          !val ||
          val.trim() === '' ||
          z.string().url().safeParse(val.trim()).success,
        { message: 'Masukkan URL Google Maps yang valid' },
      ),
  })
  .refine((data) => data.startTime < data.endTime, {
    message: 'Waktu mulai harus lebih awal dari waktu selesai',
    path: ['endTime'],
  })

type EventFormValues = z.infer<typeof eventFormSchema>

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface EventFormProps {
  invitationId: string
  event?: Event | null
  onSuccess?: () => void
  onCancel?: () => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * EventForm — client component for creating and editing events.
 *
 * Features:
 *  - React Hook Form + Zod validation
 *  - All event fields (name, location, address, date, times, timezone, maps link)
 *  - Time range validation (start_time < end_time)
 *  - Validation errors displayed next to fields
 *  - Saves via eventsService
 *
 * Requirements: 4.2, 4.3, 4.4, 4.7
 */
export default function EventForm({
  invitationId,
  event,
  onSuccess,
  onCancel,
}: EventFormProps) {
  // -------------------------------------------------------------------------
  // Form state
  // -------------------------------------------------------------------------

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      name: event?.name ?? '',
      location: event?.location ?? '',
      fullAddress: event?.fullAddress ?? '',
      eventDate: event?.eventDate ?? '',
      startTime: event?.startTime ?? '',
      endTime: event?.endTime ?? '',
      timezone: event?.timezone ?? 'Asia/Jakarta',
      googleMapsLink: event?.googleMapsLink ?? '',
    },
  })

  // -------------------------------------------------------------------------
  // Save state
  // -------------------------------------------------------------------------

  const [saveError, setSaveError] = React.useState<string | null>(null)

  // -------------------------------------------------------------------------
  // Form submit handler
  // -------------------------------------------------------------------------

  /**
   * Create or update event.
   * Requirements: 4.2, 4.3, 4.4, 4.7
   */
  async function onSubmit(values: EventFormValues) {
    setSaveError(null)

    const eventData: EventData = {
      name: values.name.trim(),
      location: values.location.trim(),
      fullAddress: values.fullAddress.trim(),
      eventDate: values.eventDate,
      startTime: values.startTime,
      endTime: values.endTime,
      timezone: values.timezone,
      googleMapsLink: values.googleMapsLink?.trim() || null,
    }

    let result

    if (event) {
      // Update existing event
      result = await eventsService.updateEvent(event.id, eventData)
    } else {
      // Create new event
      result = await eventsService.createEvent(invitationId, eventData)
    }

    if (result.error) {
      setSaveError(result.error)
      return
    }

    // Success
    onSuccess?.()
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* Event Name - Requirement 4.2 */}
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Nama Acara{' '}
          <span className="text-rose-500" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="name"
          type="text"
          {...register('name')}
          placeholder="Contoh: Akad Nikah"
          aria-required="true"
          aria-describedby={errors.name ? 'name-error' : undefined}
          className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 ${
            errors.name
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
          }`}
        />
        {errors.name && (
          <p id="name-error" className="mt-1.5 text-xs text-red-600" role="alert">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Location - Requirement 4.2 */}
      <div>
        <label
          htmlFor="location"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Lokasi{' '}
          <span className="text-rose-500" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="location"
          type="text"
          {...register('location')}
          placeholder="Contoh: Masjid Al-Ikhlas"
          aria-required="true"
          aria-describedby={errors.location ? 'location-error' : undefined}
          className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 ${
            errors.location
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
          }`}
        />
        {errors.location && (
          <p
            id="location-error"
            className="mt-1.5 text-xs text-red-600"
            role="alert"
          >
            {errors.location.message}
          </p>
        )}
      </div>

      {/* Full Address - Requirement 4.2 */}
      <div>
        <label
          htmlFor="fullAddress"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Alamat Lengkap{' '}
          <span className="text-rose-500" aria-hidden="true">
            *
          </span>
        </label>
        <textarea
          id="fullAddress"
          {...register('fullAddress')}
          placeholder="Contoh: Jl. Merdeka No. 123, Kelurahan ABC, Kecamatan XYZ, Jakarta Selatan"
          rows={3}
          aria-required="true"
          aria-describedby={errors.fullAddress ? 'fullAddress-error' : undefined}
          className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 ${
            errors.fullAddress
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
          }`}
        />
        {errors.fullAddress && (
          <p
            id="fullAddress-error"
            className="mt-1.5 text-xs text-red-600"
            role="alert"
          >
            {errors.fullAddress.message}
          </p>
        )}
      </div>

      {/* Event Date - Requirement 4.2 */}
      <div>
        <label
          htmlFor="eventDate"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Tanggal Acara{' '}
          <span className="text-rose-500" aria-hidden="true">
            *
          </span>
        </label>
        <input
          id="eventDate"
          type="date"
          {...register('eventDate')}
          aria-required="true"
          aria-describedby={errors.eventDate ? 'eventDate-error' : undefined}
          className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 ${
            errors.eventDate
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
          }`}
        />
        {errors.eventDate && (
          <p
            id="eventDate-error"
            className="mt-1.5 text-xs text-red-600"
            role="alert"
          >
            {errors.eventDate.message}
          </p>
        )}
      </div>

      {/* Time Range - Requirements: 4.2, 4.7 */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Start Time */}
        <div>
          <label
            htmlFor="startTime"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Waktu Mulai{' '}
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="startTime"
            type="time"
            {...register('startTime')}
            aria-required="true"
            aria-describedby={errors.startTime ? 'startTime-error' : undefined}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 ${
              errors.startTime
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
            }`}
          />
          {errors.startTime && (
            <p
              id="startTime-error"
              className="mt-1.5 text-xs text-red-600"
              role="alert"
            >
              {errors.startTime.message}
            </p>
          )}
        </div>

        {/* End Time - Requirement 4.7 validation */}
        <div>
          <label
            htmlFor="endTime"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Waktu Selesai{' '}
            <span className="text-rose-500" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="endTime"
            type="time"
            {...register('endTime')}
            aria-required="true"
            aria-describedby={errors.endTime ? 'endTime-error' : undefined}
            className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-1 ${
              errors.endTime
                ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
                : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
            }`}
          />
          {errors.endTime && (
            <p
              id="endTime-error"
              className="mt-1.5 text-xs text-red-600"
              role="alert"
            >
              {errors.endTime.message}
            </p>
          )}
        </div>
      </div>

      {/* Timezone - Requirement 4.2 */}
      <div>
        <label
          htmlFor="timezone"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Zona Waktu
        </label>
        <select
          id="timezone"
          {...register('timezone')}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500"
        >
          <option value="Asia/Jakarta">WIB (Waktu Indonesia Barat)</option>
          <option value="Asia/Makassar">WITA (Waktu Indonesia Tengah)</option>
          <option value="Asia/Jayapura">WIT (Waktu Indonesia Timur)</option>
        </select>
      </div>

      {/* Google Maps Link - Requirement 4.3 */}
      <div>
        <label
          htmlFor="googleMapsLink"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Link Google Maps{' '}
          <span className="text-xs text-gray-400 font-normal">(opsional)</span>
        </label>
        <input
          id="googleMapsLink"
          type="url"
          {...register('googleMapsLink')}
          placeholder="https://maps.google.com/..."
          aria-describedby={
            errors.googleMapsLink ? 'googleMapsLink-error' : undefined
          }
          className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 ${
            errors.googleMapsLink
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
              : 'border-gray-300 focus:border-rose-500 focus:ring-rose-500'
          }`}
        />
        {errors.googleMapsLink && (
          <p
            id="googleMapsLink-error"
            className="mt-1.5 text-xs text-red-600"
            role="alert"
          >
            {errors.googleMapsLink.message}
          </p>
        )}
        <p className="mt-1.5 text-xs text-gray-500">
          Salin link dari Google Maps untuk memudahkan tamu menemukan lokasi
        </p>
      </div>

      {/* Save error - Requirement 4.4 */}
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
          {isSubmitting ? 'Menyimpan...' : event ? 'Perbarui' : 'Tambah Acara'}
        </button>
      </div>
    </form>
  )
}
