'use client'

import { useState, useEffect, useRef } from 'react'
import { invitationService } from '@/lib/services/invitation.service'
import { storageService } from '@/lib/services/storage.service'
import type { GlobalSettings } from '@/lib/types'
import { SectionKey, SectionBackgroundConfig } from '@/lib/utils/theme'

// ---------------------------------------------------------------------------
// Section display names
// ---------------------------------------------------------------------------

const SECTION_LABELS: Record<SectionKey, string> = {
  hero: 'Hero',
  couple: 'Mempelai',
  events: 'Jadwal Acara',
  gallery: 'Galeri',
  loveStory: 'Kisah Cinta',
  gift: 'Hadiah',
  rsvp: 'RSVP',
  comments: 'Komentar',
  thankYou: 'Terima Kasih',
}

const SECTION_KEYS: SectionKey[] = [
  'hero',
  'couple',
  'events',
  'loveStory',
  'gallery',
  'gift',
  'rsvp',
  'comments',
  'thankYou',
]

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface SectionBackgroundsFormProps {
  invitationId: string
  initialSettings: GlobalSettings
  themeColors?: Record<string, string>
}

export default function SectionBackgroundsForm({
  invitationId,
  initialSettings,
  themeColors = {},
}: SectionBackgroundsFormProps) {
  const [sectionBackgrounds, setSectionBackgrounds] = useState<Partial<Record<SectionKey, SectionBackgroundConfig>>>(
    initialSettings.sectionBackgrounds || {}
  )
  const [activeSection, setActiveSection] = useState<SectionKey>('hero')

  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Upload state
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  // Clear success message after 3 seconds
  useEffect(() => {
    if (!saveSuccess) return
    const timer = setTimeout(() => setSaveSuccess(false), 3000)
    return () => clearTimeout(timer)
  }, [saveSuccess])

  const paletteColors = Object.values(themeColors).filter((c) => typeof c === 'string' && c.startsWith('#'))
  const uniqueColors = Array.from(new Set(paletteColors))

  function updateSectionBg(section: SectionKey, patch: Partial<SectionBackgroundConfig>) {
    setSectionBackgrounds((prev) => {
      const currentBg = prev[section] || { type: 'color' }
      const nextBg = { ...currentBg, ...patch } as SectionBackgroundConfig
      return { ...prev, [section]: nextBg }
    })
  }

  function removeSectionBg(section: SectionKey) {
    setSectionBackgrounds((prev) => {
      const next = { ...prev }
      delete next[section]
      return next
    })
  }

  async function handleSave() {
    setIsSaving(true)
    setSaveError(null)
    setSaveSuccess(false)

    const result = await invitationService.updateInvitation(invitationId, {
      settings: {
        ...initialSettings,
        sectionBackgrounds,
      },
    })

    setIsSaving(false)

    if (result.error) {
      setSaveError(result.error)
    } else {
      setSaveSuccess(true)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setUploadError(null)

    try {
      const result = await storageService.uploadImage(file, 'cover-images', 'user', invitationId)
      if (result.error) throw new Error(result.error)
      if (result.data) updateSectionBg(activeSection, { imageUrl: result.data })
    } catch (error: any) {
      setUploadError(error.message || 'Gagal mengunggah gambar')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Section Selector */}
      <div className="flex flex-wrap gap-2 mb-4">
        {SECTION_KEYS.map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => setActiveSection(sec)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors border ${
              activeSection === sec
                ? 'bg-rose-100 text-rose-700 border-rose-200'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            } ${sectionBackgrounds[sec] ? 'ring-2 ring-offset-1 ring-rose-300' : ''}`}
          >
            {SECTION_LABELS[sec]}
            {sectionBackgrounds[sec] && <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-rose-500" />}
          </button>
        ))}
      </div>

      <div className="p-4 border border-rose-100 bg-rose-50/30 rounded-lg space-y-4 relative">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold text-rose-800">
            Pengaturan: {SECTION_LABELS[activeSection]}
          </h4>
          {sectionBackgrounds[activeSection] && (
            <button
              type="button"
              onClick={() => removeSectionBg(activeSection)}
              className="text-xs text-rose-600 hover:text-rose-800 underline"
            >
              Kembali ke Tema Default
            </button>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="w-36 text-xs text-gray-600 shrink-0">Tipe Background</label>
            <select
              value={sectionBackgrounds[activeSection]?.type || 'color'}
              onChange={(e) => updateSectionBg(activeSection, { type: e.target.value as any })}
              className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="color">Warna Solid</option>
              <option value="image">Gambar Kustom</option>
              <option value="couple-photo">Gambar Mempelai (Otomatis)</option>
              <option value="cover-photo">Gambar Cover (Otomatis)</option>
              <option value="gallery-slideshow">Slideshow Galeri (Otomatis)</option>
            </select>
          </div>

          {(!sectionBackgrounds[activeSection]?.type || sectionBackgrounds[activeSection]?.type === 'color') && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="w-36 text-xs text-gray-600 shrink-0">Warna (Opsional)</label>
              <div className="flex flex-col gap-2 flex-1">
                {uniqueColors.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {uniqueColors.map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => updateSectionBg(activeSection, { color: col })}
                        className={`w-6 h-6 rounded-full border border-gray-300 shadow-sm hover:scale-110 transition-transform ${
                          sectionBackgrounds[activeSection]?.color === col ? 'ring-2 ring-offset-1 ring-rose-500' : ''
                        }`}
                        style={{ backgroundColor: col }}
                        title={col}
                      />
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={sectionBackgrounds[activeSection]?.color || '#ffffff'}
                    onChange={(e) => updateSectionBg(activeSection, { color: e.target.value })}
                    className="h-8 w-10 cursor-pointer rounded border border-gray-300 p-0 shadow-sm"
                    title="Pilih warna kustom"
                  />
                  <input
                    type="text"
                    value={sectionBackgrounds[activeSection]?.color || ''}
                    onChange={(e) => updateSectionBg(activeSection, { color: e.target.value })}
                    placeholder="#ffffff atau biarkan kosong"
                    className="w-48 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500 uppercase font-mono"
                  />
                  <span className="text-xs text-gray-400">Warna Kustom</span>
                </div>
              </div>
            </div>
          )}

          {sectionBackgrounds[activeSection]?.type === 'image' && (
            <div className="flex flex-col sm:flex-row sm:items-start gap-3">
              <label className="w-36 text-xs text-gray-600 shrink-0 mt-2">Gambar Background</label>
              <div className="flex-1 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={sectionBackgrounds[activeSection]?.imageUrl || ''}
                    onChange={(e) => updateSectionBg(activeSection, { imageUrl: e.target.value })}
                    placeholder="Atau masukkan URL gambar (https://...)"
                    className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    ref={fileInputRef}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="shrink-0 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg text-sm transition-colors disabled:opacity-50"
                  >
                    {isUploading ? 'Mengunggah...' : 'Upload File'}
                  </button>
                </div>
                {uploadError && <p className="text-xs text-red-500">{uploadError}</p>}
                {sectionBackgrounds[activeSection]?.imageUrl && (
                  <div className="mt-2 w-32 h-20 rounded border border-gray-200 overflow-hidden relative">
                    <img 
                      src={sectionBackgrounds[activeSection]?.imageUrl} 
                      alt="Preview" 
                      className="object-cover w-full h-full"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {(sectionBackgrounds[activeSection]?.type === 'image' || sectionBackgrounds[activeSection]?.type === 'couple-photo' || sectionBackgrounds[activeSection]?.type === 'cover-photo' || sectionBackgrounds[activeSection]?.type === 'gallery-slideshow') && (
            <>
              <div className="flex items-center gap-3">
                <label className="w-36 text-xs text-gray-600 shrink-0">Efek Scroll</label>
                <select
                  value={sectionBackgrounds[activeSection]?.backgroundAttachment || 'scroll'}
                  onChange={(e) => updateSectionBg(activeSection, { backgroundAttachment: e.target.value as any })}
                  className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="scroll">Ikut Scroll (Normal)</option>
                  <option value="fixed">Diam (Fixed / Parallax)</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <label className="w-36 text-xs text-gray-600 shrink-0">Efek Blur (px)</label>
                <input
                  type="range"
                  min="0" max="20" step="1"
                  value={sectionBackgrounds[activeSection]?.blurAmount ?? 0}
                  onChange={(e) => updateSectionBg(activeSection, { blurAmount: parseInt(e.target.value) })}
                  className="flex-1 accent-rose-600"
                />
                <span className="w-8 text-right text-xs tabular-nums">{sectionBackgrounds[activeSection]?.blurAmount ?? 0}px</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="w-36 text-xs text-gray-600 shrink-0">Warna Overlay</label>
                <div className="flex flex-col gap-2 flex-1">
                  {uniqueColors.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {uniqueColors.map((col) => (
                        <button
                          key={`overlay-${col}`}
                          type="button"
                          onClick={() => updateSectionBg(activeSection, { overlayColor: col })}
                          className={`w-6 h-6 rounded-full border border-gray-300 shadow-sm hover:scale-110 transition-transform ${
                            sectionBackgrounds[activeSection]?.overlayColor === col ? 'ring-2 ring-offset-1 ring-rose-500' : ''
                          }`}
                          style={{ backgroundColor: col }}
                          title={col}
                        />
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={sectionBackgrounds[activeSection]?.overlayColor || '#000000'}
                      onChange={(e) => updateSectionBg(activeSection, { overlayColor: e.target.value })}
                      className="h-8 w-10 cursor-pointer rounded border border-gray-300 p-0 shadow-sm"
                      title="Pilih warna kustom"
                    />
                    <input
                      type="text"
                      value={sectionBackgrounds[activeSection]?.overlayColor || '#000000'}
                      onChange={(e) => updateSectionBg(activeSection, { overlayColor: e.target.value })}
                      className="w-48 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500 uppercase font-mono"
                    />
                    <span className="text-xs text-gray-400">Warna Kustom</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="w-36 text-xs text-gray-600 shrink-0">Opasitas Overlay</label>
                <input
                  type="range"
                  min="0" max="1" step="0.05"
                  value={sectionBackgrounds[activeSection]?.overlayOpacity ?? 0}
                  onChange={(e) => updateSectionBg(activeSection, { overlayOpacity: parseFloat(e.target.value) })}
                  className="flex-1 accent-rose-600"
                />
                <span className="w-8 text-right text-xs tabular-nums">{sectionBackgrounds[activeSection]?.overlayOpacity ?? 0}</span>
              </div>

              {sectionBackgrounds[activeSection]?.type === 'gallery-slideshow' && (
                <div className="flex items-center gap-3">
                  <label className="w-36 text-xs text-gray-600 shrink-0">Durasi Slideshow (Detik)</label>
                  <input
                    type="range"
                    min="1" max="10" step="1"
                    value={(sectionBackgrounds[activeSection]?.slideshowInterval ?? 3000) / 1000}
                    onChange={(e) => updateSectionBg(activeSection, { slideshowInterval: parseInt(e.target.value) * 1000 })}
                    className="flex-1 accent-rose-600"
                  />
                  <span className="w-8 text-right text-xs tabular-nums">{(sectionBackgrounds[activeSection]?.slideshowInterval ?? 3000) / 1000}s</span>
                </div>
              )}
            </>
          )}

          {/* Divider settings */}
          <div className="pt-4 mt-4 border-t border-rose-100">
            <h5 className="text-xs font-semibold text-gray-700 mb-3">Pemisah Section (Dividers)</h5>
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="w-36 text-xs text-gray-600 shrink-0">Pemisah Atas</label>
                <select
                  value={sectionBackgrounds[activeSection]?.dividerTop || 'none'}
                  onChange={(e) => updateSectionBg(activeSection, { dividerTop: e.target.value as any })}
                  className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="none">Tidak Ada</option>
                  <option value="wave">Gelombang (Wave)</option>
                  <option value="arch">Lengkungan (Arch)</option>
                  <option value="slant">Miring (Slant)</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label className="w-36 text-xs text-gray-600 shrink-0">Pemisah Bawah</label>
                <select
                  value={sectionBackgrounds[activeSection]?.dividerBottom || 'none'}
                  onChange={(e) => updateSectionBg(activeSection, { dividerBottom: e.target.value as any })}
                  className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="none">Tidak Ada</option>
                  <option value="wave">Gelombang (Wave)</option>
                  <option value="arch">Lengkungan (Arch)</option>
                  <option value="slant">Miring (Slant)</option>
                </select>
              </div>

              {((sectionBackgrounds[activeSection]?.dividerTop && sectionBackgrounds[activeSection]?.dividerTop !== 'none') || 
                (sectionBackgrounds[activeSection]?.dividerBottom && sectionBackgrounds[activeSection]?.dividerBottom !== 'none')) && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <label className="w-36 text-xs text-gray-600 shrink-0">Warna Pemisah</label>
                  <div className="flex flex-col gap-2 flex-1">
                    {uniqueColors.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {uniqueColors.map((col) => (
                          <button
                            key={`div-${col}`}
                            type="button"
                            onClick={() => updateSectionBg(activeSection, { dividerColor: col })}
                            className={`w-6 h-6 rounded-full border border-gray-300 shadow-sm hover:scale-110 transition-transform ${
                              sectionBackgrounds[activeSection]?.dividerColor === col ? 'ring-2 ring-offset-1 ring-rose-500' : ''
                            }`}
                            style={{ backgroundColor: col }}
                            title={col}
                          />
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={sectionBackgrounds[activeSection]?.dividerColor || '#ffffff'}
                        onChange={(e) => updateSectionBg(activeSection, { dividerColor: e.target.value })}
                        className="h-8 w-10 cursor-pointer rounded border border-gray-300 p-0 shadow-sm"
                        title="Pilih warna kustom"
                      />
                      <input
                        type="text"
                        value={sectionBackgrounds[activeSection]?.dividerColor || '#ffffff'}
                        onChange={(e) => updateSectionBg(activeSection, { dividerColor: e.target.value })}
                        className="w-48 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500 uppercase font-mono"
                      />
                      <span className="text-xs text-gray-400">Warna Kustom</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Save feedback & submit button */}
      <div className="pt-4 border-t border-gray-200">
        {saveError && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {saveError}
          </div>
        )}
        
        {saveSuccess && (
          <div className="mb-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
            Pengaturan background berhasil disimpan.
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSaving ? 'Menyimpan...' : 'Simpan Kustomisasi Background'}
          </button>
        </div>
      </div>
    </div>
  )
}
