'use client'

/**
 * RSVPForm — allows guests to submit RSVP responses.
 *
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6
 */

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface RSVPFormProps {
  invitationId: string
}

interface FormState {
  guestName: string
  willAttend: 'hadir' | 'tidak_hadir' | ''
  guestCount: number
  message: string
}

const initialState: FormState = {
  guestName: '',
  willAttend: '',
  guestCount: 1,
  message: '',
}

export default function RSVPForm({ invitationId }: RSVPFormProps) {
  const [form, setForm] = useState<FormState>(initialState)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function validate(): boolean {
    const newErrors: Partial<Record<keyof FormState, string>> = {}

    if (!form.guestName.trim()) {
      newErrors.guestName = 'Nama tamu wajib diisi'
    }

    if (!form.willAttend) {
      newErrors.willAttend = 'Konfirmasi kehadiran wajib dipilih'
    }

    if (form.guestCount < 1) {
      newErrors.guestCount = 'Jumlah tamu minimal 1'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError(null)

    if (!validate()) return

    setIsSubmitting(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.from('rsvps').insert({
        invitation_id: invitationId,
        guest_name: form.guestName.trim(),
        will_attend: form.willAttend === 'hadir',
        guest_count: form.guestCount,
        message: form.message.trim() || null,
      })

      if (error) {
        setSubmitError('Gagal mengirim konfirmasi. Silakan coba lagi.')
      } else {
        setIsSuccess(true)
        setForm(initialState)
      }
    } catch {
      setSubmitError('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <section
        className="py-16 px-4 bg-rose-50"
        aria-label="Konfirmasi kehadiran"
      >
        <div className="max-w-lg mx-auto text-center">
          <div className="text-5xl mb-4" aria-hidden="true">🎉</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Terima Kasih!</h2>
          <p className="text-gray-600">
            Konfirmasi kehadiran Anda telah berhasil dikirim.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section
      className="py-16 px-4 bg-rose-50"
      aria-label="Konfirmasi kehadiran"
    >
      <div className="max-w-lg mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Konfirmasi Kehadiran
        </h2>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Guest name */}
          <div>
            <label
              htmlFor="rsvp-guest-name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Nama Tamu <span className="text-red-500" aria-hidden="true">*</span>
            </label>
            <input
              id="rsvp-guest-name"
              type="text"
              value={form.guestName}
              onChange={(e) => setForm((f) => ({ ...f, guestName: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
              placeholder="Masukkan nama Anda"
              aria-required="true"
              aria-describedby={errors.guestName ? 'rsvp-name-error' : undefined}
            />
            {errors.guestName && (
              <p id="rsvp-name-error" className="mt-1 text-xs text-red-500" role="alert">
                {errors.guestName}
              </p>
            )}
          </div>

          {/* Attendance */}
          <fieldset>
            <legend className="block text-sm font-medium text-gray-700 mb-2">
              Konfirmasi Kehadiran <span className="text-red-500" aria-hidden="true">*</span>
            </legend>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="willAttend"
                  value="hadir"
                  checked={form.willAttend === 'hadir'}
                  onChange={() => setForm((f) => ({ ...f, willAttend: 'hadir' }))}
                  className="text-rose-500 focus:ring-rose-400"
                />
                <span className="text-sm text-gray-700">Hadir</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="willAttend"
                  value="tidak_hadir"
                  checked={form.willAttend === 'tidak_hadir'}
                  onChange={() => setForm((f) => ({ ...f, willAttend: 'tidak_hadir' }))}
                  className="text-rose-500 focus:ring-rose-400"
                />
                <span className="text-sm text-gray-700">Tidak Hadir</span>
              </label>
            </div>
            {errors.willAttend && (
              <p className="mt-1 text-xs text-red-500" role="alert">
                {errors.willAttend}
              </p>
            )}
          </fieldset>

          {/* Guest count */}
          <div>
            <label
              htmlFor="rsvp-guest-count"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Jumlah Tamu
            </label>
            <input
              id="rsvp-guest-count"
              type="number"
              min={1}
              value={form.guestCount}
              onChange={(e) =>
                setForm((f) => ({ ...f, guestCount: Math.max(1, parseInt(e.target.value) || 1) }))
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            {errors.guestCount && (
              <p className="mt-1 text-xs text-red-500" role="alert">
                {errors.guestCount}
              </p>
            )}
          </div>

          {/* Message */}
          <div>
            <label
              htmlFor="rsvp-message"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Pesan (opsional)
            </label>
            <textarea
              id="rsvp-message"
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none"
              placeholder="Tulis pesan untuk pengantin..."
            />
          </div>

          {/* Submit error */}
          {submitError && (
            <p className="text-sm text-red-500" role="alert">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-medium py-3 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2"
          >
            {isSubmitting ? 'Mengirim...' : 'Kirim Konfirmasi'}
          </button>
        </form>
      </div>
    </section>
  )
}
