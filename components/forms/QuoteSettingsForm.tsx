'use client'

/**
 * QuoteSettingsForm — lets users customize the romantic quote shown
 * in the Love Story section of their invitation.
 *
 * Features:
 *  - Choose from preset quotes (with author)
 *  - Or type a custom quote and author
 *  - Live preview of the quote
 */

import { useState } from 'react'
import { invitationService } from '@/lib/services/invitation.service'
import type { GlobalSettings } from '@/lib/types'

// ---------------------------------------------------------------------------
// Preset quotes
// ---------------------------------------------------------------------------

const PRESET_QUOTES: { quote: string; author: string }[] = [
  {
    quote: 'Dua jiwa namun satu pikiran, dua hati yang berdetak sebagai satu.',
    author: 'Friedrich Halm',
  },
  {
    quote: 'Cinta bukan tentang memiliki, tapi tentang menjadi bagian dari satu sama lain.',
    author: 'Unknown',
  },
  {
    quote: 'Kamu adalah rumah yang selalu ingin aku pulang.',
    author: 'Unknown',
  },
  {
    quote: 'Dalam setiap detak jantungku, ada namamu yang terukir abadi.',
    author: 'Unknown',
  },
  {
    quote: 'Cinta sejati tidak berakhir — ia hanya berubah bentuk menjadi kenangan yang indah.',
    author: 'Unknown',
  },
  {
    quote: 'Apa yang telah dipersatukan Allah, tidak boleh diceraikan manusia.',
    author: 'Matius 19:6',
  },
  {
    quote: 'Dan di atas semuanya itu: kenakanlah kasih, sebagai pengikat yang mempersatukan dan menyempurnakan.',
    author: 'Kolose 3:14',
  },
  {
    quote: 'Cintailah satu sama lain sebagaimana Aku telah mengasihi kamu.',
    author: 'Yohanes 15:12',
  },
  {
    quote: 'Dan Dia menciptakan dari dirimu pasangan hidup agar kamu merasa tenteram kepadanya.',
    author: 'QS. Ar-Rum: 21',
  },
  {
    quote: 'Sesungguhnya jika kamu bersyukur, pasti Kami akan menambah nikmat kepadamu.',
    author: 'QS. Ibrahim: 7',
  },
]

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface QuoteSettingsFormProps {
  invitationId: string
  initialSettings: GlobalSettings
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function QuoteSettingsForm({
  invitationId,
  initialSettings,
}: QuoteSettingsFormProps) {
  const [mode, setMode] = useState<'preset' | 'custom'>(
    initialSettings.quote ? 'custom' : 'preset'
  )
  const [selectedPreset, setSelectedPreset] = useState<number | null>(() => {
    if (!initialSettings.quote) return null
    const idx = PRESET_QUOTES.findIndex(p => p.quote === initialSettings.quote)
    return idx >= 0 ? idx : null
  })
  const [customQuote, setCustomQuote] = useState(initialSettings.quote ?? '')
  const [customAuthor, setCustomAuthor] = useState(initialSettings.quoteAuthor ?? '')
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Derived preview values
  const previewQuote = mode === 'preset' && selectedPreset !== null
    ? PRESET_QUOTES[selectedPreset].quote
    : customQuote
  const previewAuthor = mode === 'preset' && selectedPreset !== null
    ? PRESET_QUOTES[selectedPreset].author
    : customAuthor

  async function handleSave() {
    setIsSaving(true)
    setSaveError(null)
    setSaveSuccess(false)

    const quote  = mode === 'preset' && selectedPreset !== null
      ? PRESET_QUOTES[selectedPreset].quote
      : customQuote.trim()
    const author = mode === 'preset' && selectedPreset !== null
      ? PRESET_QUOTES[selectedPreset].author
      : customAuthor.trim()

    const result = await invitationService.updateInvitation(invitationId, {
      settings: {
        ...initialSettings,
        quote:       quote  || undefined,
        quoteAuthor: author || undefined,
      },
    })

    setIsSaving(false)

    if (result.error) {
      setSaveError(result.error)
    } else {
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    }
  }

  return (
    <div className="space-y-6">

      {/* Mode toggle */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setMode('preset')}
          className={`flex-1 py-2.5 text-sm font-medium border transition-colors ${
            mode === 'preset'
              ? 'border-accent-dark bg-accent-light text-accent-ink'
              : 'border-dmc-163/20 bg-transparent text-accent-mid hover:bg-accent-light/30'
          }`}
        >
          Pilih dari Preset
        </button>
        <button
          type="button"
          onClick={() => setMode('custom')}
          className={`flex-1 py-2.5 text-sm font-medium border transition-colors ${
            mode === 'custom'
              ? 'border-accent-dark bg-accent-light text-accent-ink'
              : 'border-dmc-163/20 bg-transparent text-accent-mid hover:bg-accent-light/30'
          }`}
        >
          Tulis Sendiri
        </button>
      </div>

      {/* Preset list */}
      {mode === 'preset' && (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {PRESET_QUOTES.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSelectedPreset(i)}
              className={`w-full text-left p-4 border transition-colors ${
                selectedPreset === i
                  ? 'border-accent-dark bg-accent-light/50'
                  : 'border-dmc-163/15 bg-cream hover:bg-accent-light/20'
              }`}
            >
              <p className="text-sm font-serif italic text-accent-ink leading-relaxed">
                &ldquo;{p.quote}&rdquo;
              </p>
              <p className="text-xs text-accent-mid mt-1 tracking-wide">— {p.author}</p>
            </button>
          ))}
        </div>
      )}

      {/* Custom input */}
      {mode === 'custom' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="custom-quote" className="block text-xs tracking-widest uppercase text-accent-mid mb-2">
              Teks Quote
            </label>
            <textarea
              id="custom-quote"
              value={customQuote}
              onChange={e => setCustomQuote(e.target.value)}
              rows={3}
              placeholder="Tulis quote romantis Anda di sini..."
              className="w-full border border-dmc-163/20 bg-cream px-3 py-2 text-sm text-accent-ink placeholder-accent-mid/50 focus:outline-none focus:border-accent-dark resize-none"
            />
          </div>
          <div>
            <label htmlFor="custom-author" className="block text-xs tracking-widest uppercase text-accent-mid mb-2">
              Sumber / Penulis <span className="normal-case text-accent-mid/60">(opsional)</span>
            </label>
            <input
              id="custom-author"
              type="text"
              value={customAuthor}
              onChange={e => setCustomAuthor(e.target.value)}
              placeholder="Contoh: Friedrich Halm, QS. Ar-Rum: 21"
              className="w-full border border-dmc-163/20 bg-cream px-3 py-2 text-sm text-accent-ink placeholder-accent-mid/50 focus:outline-none focus:border-accent-dark"
            />
          </div>
        </div>
      )}

      {/* Live preview */}
      {previewQuote && (
        <div className="border border-dmc-163/15 bg-ivory p-6 text-center space-y-3">
          <p className="text-xs tracking-widest uppercase text-accent-mid/60">Pratinjau</p>
          {/* Heart */}
          <svg className="h-4 w-4 mx-auto text-accent-dark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <p className="font-serif text-lg italic text-accent-ink leading-relaxed max-w-sm mx-auto">
            &ldquo;{previewQuote}&rdquo;
          </p>
          {previewAuthor && (
            <p className="text-xs tracking-[0.15em] uppercase text-accent-mid">
              — {previewAuthor}
            </p>
          )}
          <div className="w-16 h-px mx-auto" style={{ background: 'linear-gradient(to right, transparent, #77786e, transparent)' }} />
        </div>
      )}

      {/* Feedback */}
      {saveError && (
        <p className="text-sm text-red-500" role="alert">{saveError}</p>
      )}
      {saveSuccess && (
        <p className="text-sm text-accent-dark" role="status">Quote berhasil disimpan.</p>
      )}

      {/* Save button */}
      <div className="flex justify-end pt-2 border-t border-dmc-163/15">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving || (mode === 'preset' && selectedPreset === null) || (mode === 'custom' && !customQuote.trim())}
          className="bg-accent-ink text-cream px-6 py-2.5 text-sm tracking-wide hover:bg-accent-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? 'Menyimpan...' : 'Simpan Quote'}
        </button>
      </div>
    </div>
  )
}
