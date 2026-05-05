'use client'

/**
 * RSVPForm — RSVP & Ucapan screen.
 * Matches Stitch "Ethereal Union" design:
 *   - Arch-top small photo + italic heading + fade-line
 *   - Underline-only inputs (no box border)
 *   - Uppercase label-sm above each field
 *   - Solid primary submit button (full-width, no border-radius)
 *
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6
 */

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { cardShapeRadius, cardBgStyle } from '@/lib/utils/theme'
import SectionBackgroundWrapper from '@/components/microsite/SectionBackgroundWrapper'
import type { ThemeConfig } from '@/lib/utils/theme'

interface RSVPFormProps {
  invitationId: string
  invitation?: Partial<import('@/lib/types').Invitation>
  theme?: ThemeConfig
}

interface FormState {
  guestName: string
  willAttend: 'hadir' | 'tidak_hadir' | ''
  guestCount: number
  message: string
}

const initialState: FormState = { guestName: '', willAttend: '', guestCount: 1, message: '' }

export default function RSVPForm({ invitationId, invitation, theme = {} }: RSVPFormProps) {
  const [form, setForm]           = useState<FormState>(initialState)
  const [errors, setErrors]       = useState<Partial<Record<keyof FormState, string>>>({})
  const [isSubmitting, setSubmitting] = useState(false)
  const [isSuccess, setSuccess]   = useState(false)
  const [submitError, setError]   = useState<string | null>(null)

  const primary   = theme.primaryColor          ?? '#424b2e'
  const secondary = theme.secondaryColor        ?? '#735a35'
  const surface   = theme.surfaceColor          ?? '#fbf9f4'
  const container = theme.surfaceContainerColor ?? '#f0eee9'
  const text      = theme.textColor             ?? '#1b1c19'
  const muted     = theme.mutedColor            ?? '#77786e'
  const outline   = theme.outlineColor          ?? '#c7c7bb'
  const heading   = theme.headingFont           ?? 'Noto Serif'
  const body      = theme.contentFont           ?? 'Manrope'

  const cardRadius = cardShapeRadius(theme.cardShape)
  const cardBg     = cardBgStyle(theme.cardBackground, container, outline, primary)

  function validate() {
    const e: Partial<Record<keyof FormState, string>> = {}
    if (!form.guestName.trim()) e.guestName = 'Nama tamu wajib diisi'
    if (!form.willAttend)       e.willAttend = 'Konfirmasi kehadiran wajib dipilih'
    if (form.guestCount < 1)    e.guestCount = 'Jumlah tamu minimal 1'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!validate()) return
    setSubmitting(true)
    try {
      const { error } = await createClient().from('rsvps').insert({
        invitation_id: invitationId,
        guest_name:    form.guestName.trim(),
        will_attend:   form.willAttend === 'hadir',
        guest_count:   form.guestCount,
        message:       form.message.trim() || null,
      })
      if (error) setError('Gagal mengirim konfirmasi. Silakan coba lagi.')
      else { setSuccess(true); setForm(initialState) }
    } catch { setError('Terjadi kesalahan. Silakan coba lagi.') }
    finally  { setSubmitting(false) }
  }

  // ── Label helper ────────────────────────────────────────────────────────────
  const Label = ({ children }: { children: React.ReactNode }) => (
    <span className="block text-xs tracking-[0.15em] uppercase mb-2" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
      {children}
    </span>
  )

  // ── Underline input style ───────────────────────────────────────────────────
  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    borderBottom: `1px solid ${outline}`,
    borderRadius: 0,
    padding: '0.5rem 0',
    fontSize: '0.875rem',
    color: text,
    fontFamily: `"${body}", sans-serif`,
    outline: 'none',
  }

  if (isSuccess) {
    return (
      <SectionBackgroundWrapper
        sectionKey="rsvp"
        theme={theme}
        invitation={invitation}
        className="py-20 px-6"
        ariaLabel="Konfirmasi kehadiran"
      >
        <div className="max-w-lg mx-auto text-center space-y-4">
          <svg className="h-12 w-12 mx-auto" viewBox="0 0 24 24" fill="currentColor" style={{ color: primary }} aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <h2 className="text-2xl font-light italic" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>
            Terima Kasih!
          </h2>
          <p className="text-sm" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
            Konfirmasi kehadiran Anda telah berhasil dikirim.
          </p>
        </div>
      </SectionBackgroundWrapper>
    )
  }

  return (
    <SectionBackgroundWrapper
      sectionKey="rsvp"
      theme={theme}
      invitation={invitation}
      className="py-20 px-6"
      ariaLabel="Konfirmasi kehadiran"
    >
      <div className="max-w-xl mx-auto space-y-10">

        {/* Section header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <p className="text-xs tracking-[0.25em] uppercase" style={{ color: secondary, fontFamily: `"${body}", sans-serif` }}>
            RSVP
          </p>
          <h2 className="text-4xl font-light italic" style={{ fontFamily: `"${heading}", Georgia, serif`, color: primary }}>
            Konfirmasi Kehadiran
          </h2>
          <div className="w-48 h-px" style={{ background: `linear-gradient(90deg, transparent, ${secondary}80, transparent)` }} aria-hidden="true" />
          <p className="text-sm text-center max-w-sm" style={{ color: muted, fontFamily: `"${body}", sans-serif` }}>
            Kehadiran dan doa restu Anda adalah kado terindah bagi kami.
          </p>
        </div>

        {/* Form card */}
        <div className="border relative" style={{ ...cardBg, padding: theme.cardShape === 'arch' ? '5rem 2rem 2rem' : '2rem', borderRadius: cardRadius }}>
          {theme.cardShape === 'arch' && (
            <div className="absolute top-8 left-1/2 -translate-x-1/2 text-center" aria-hidden="true" style={{ color: muted }}>
              <svg className="w-6 h-6 mx-auto opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </div>
          )}
          <form onSubmit={handleSubmit} noValidate className="space-y-6">

            {/* Name */}
            <div>
              <Label>Nama</Label>
              <input
                id="rsvp-name"
                type="text"
                value={form.guestName}
                onChange={(e) => setForm(f => ({ ...f, guestName: e.target.value }))}
                placeholder="Masukkan nama Anda"
                aria-required="true"
                style={inputStyle}
              />
              {errors.guestName && <p className="mt-1 text-xs text-red-500" role="alert">{errors.guestName}</p>}
            </div>

            {/* Attendance */}
            <div>
              <Label>Konfirmasi Kehadiran</Label>
              <select
                value={form.willAttend}
                onChange={(e) => setForm(f => ({ ...f, willAttend: e.target.value as FormState['willAttend'] }))}
                style={{ ...inputStyle, cursor: 'pointer' }}
                aria-required="true"
              >
                <option value="">Pilih konfirmasi...</option>
                <option value="hadir">Akan Hadir</option>
                <option value="tidak_hadir">Tidak Dapat Hadir</option>
              </select>
              {errors.willAttend && <p className="mt-1 text-xs text-red-500" role="alert">{errors.willAttend}</p>}
            </div>

            {/* Guest count */}
            <div>
              <Label>Jumlah Tamu</Label>
              <input
                id="rsvp-count"
                type="number"
                min={1}
                value={form.guestCount}
                onChange={(e) => setForm(f => ({ ...f, guestCount: Math.max(1, parseInt(e.target.value) || 1) }))}
                style={inputStyle}
              />
            </div>

            {/* Message */}
            <div>
              <Label>Pesan / Ucapan</Label>
              <textarea
                id="rsvp-message"
                value={form.message}
                onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
                rows={3}
                placeholder="Tuliskan ucapan untuk kedua mempelai"
                style={{ ...inputStyle, resize: 'none' }}
              />
            </div>

            {submitError && <p className="text-sm text-red-500" role="alert">{submitError}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: primary, color: '#ffffff', fontFamily: `"${body}", sans-serif`, borderRadius: '0.5rem' }}
            >
              {isSubmitting ? 'Mengirim...' : (
                <>
                  Kirim
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </SectionBackgroundWrapper>
  )
}
