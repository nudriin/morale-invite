'use client'

import { useState, useRef } from 'react'
import type { Theme } from '@/lib/types'
import { storageService } from '@/lib/services/storage.service'
import type { ThemeConfig, SectionKey } from '@/lib/utils/theme'
import { DEFAULT_SECTION_ORDER } from '@/lib/utils/theme'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ThemeData {
  name: string
  description: string
  previewImageUrl: string
  isFree: boolean
  isActive: boolean
  config: Record<string, unknown>
}

interface AdminThemesClientProps {
  initialThemes: Theme[]
}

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

// ---------------------------------------------------------------------------
// Builder state — mirrors ThemeConfig fields exposed in the UI
// ---------------------------------------------------------------------------

interface BuilderState {
  // Colors
  primaryColor: string
  secondaryColor: string
  accentColor: string
  backgroundColor: string
  surfaceColor: string
  surfaceContainerColor: string
  textColor: string
  mutedColor: string
  outlineColor: string
  // Typography
  headingFont: string
  contentFont: string
  // Section styles
  heroStyle: string
  coupleStyle: string
  eventsStyle: string
  loveStoryStyle: string
  galleryLayout: string
  giftStyle: string
  showGift: boolean
  // Global style
  cardShape: string
  cardBackground: string
  sectionHeaderStyle: string
  overlayOpacity: number
  darkMode: boolean
  // Section order & visibility
  sections: SectionKey[]
  // Visibility toggles
  showCountdown: boolean
  showLoveStory: boolean
  showGallery: boolean
  showCouple: boolean
  showThankYou: boolean
  // Section Backgrounds
  sectionBackgrounds: Partial<Record<SectionKey, import('@/lib/utils/theme').SectionBackgroundConfig>>
}

const DEFAULT_BUILDER: BuilderState = {
  primaryColor: '#be185d',
  secondaryColor: '#f9a8d4',
  accentColor: '#fbbf24',
  backgroundColor: '#ffffff',
  surfaceColor: '#f9fafb',
  surfaceContainerColor: '#f3f4f6',
  textColor: '#111827',
  mutedColor: '#6b7280',
  outlineColor: '#e5e7eb',
  headingFont: '',
  contentFont: '',
  heroStyle: 'default',
  coupleStyle: 'pill-cards',
  eventsStyle: 'card-centered',
  loveStoryStyle: 'alternating',
  galleryLayout: 'grid-2',
  giftStyle: 'atm-card',
  showGift: false,
  cardShape: 'rounded',
  cardBackground: 'solid',
  sectionHeaderStyle: 'centered-serif',
  overlayOpacity: 0.35,
  darkMode: false,
  sections: [...DEFAULT_SECTION_ORDER],
  showCountdown: true,
  showLoveStory: true,
  showGallery: true,
  showCouple: true,
  showThankYou: true,
  sectionBackgrounds: {},
}

// ---------------------------------------------------------------------------
// Helpers: convert between BuilderState and ThemeConfig JSON
// ---------------------------------------------------------------------------

function builderToConfig(b: BuilderState): ThemeConfig {
  return {
    primaryColor: b.primaryColor || undefined,
    secondaryColor: b.secondaryColor || undefined,
    accentColor: b.accentColor || undefined,
    backgroundColor: b.backgroundColor || undefined,
    surfaceColor: b.surfaceColor || undefined,
    surfaceContainerColor: b.surfaceContainerColor || undefined,
    textColor: b.textColor || undefined,
    mutedColor: b.mutedColor || undefined,
    outlineColor: b.outlineColor || undefined,
    headingFont: b.headingFont || undefined,
    contentFont: b.contentFont || undefined,
    heroStyle: (b.heroStyle as ThemeConfig['heroStyle']) || undefined,
    coupleStyle: (b.coupleStyle as ThemeConfig['coupleStyle']) || undefined,
    eventsStyle: (b.eventsStyle as ThemeConfig['eventsStyle']) || undefined,
    loveStoryStyle: (b.loveStoryStyle as ThemeConfig['loveStoryStyle']) || undefined,
    galleryLayout: (b.galleryLayout as ThemeConfig['galleryLayout']) || undefined,
    giftStyle: (b.giftStyle as ThemeConfig['giftStyle']) || undefined,
    showGift: b.showGift,
    cardShape: (b.cardShape as ThemeConfig['cardShape']) || undefined,
    cardBackground: (b.cardBackground as ThemeConfig['cardBackground']) || undefined,
    sectionHeaderStyle: (b.sectionHeaderStyle as ThemeConfig['sectionHeaderStyle']) || undefined,
    overlayOpacity: b.overlayOpacity,
    darkMode: b.darkMode,
    sections: b.sections,
    showCountdown: b.showCountdown,
    showLoveStory: b.showLoveStory,
    showGallery: b.showGallery,
    showCouple: b.showCouple,
    showThankYou: b.showThankYou,
    sectionBackgrounds: b.sectionBackgrounds && Object.keys(b.sectionBackgrounds).length > 0 ? b.sectionBackgrounds : undefined,
  }
}

function configToBuilder(cfg: Record<string, unknown>): BuilderState {
  const c = cfg as ThemeConfig
  return {
    primaryColor: c.primaryColor ?? DEFAULT_BUILDER.primaryColor,
    secondaryColor: c.secondaryColor ?? DEFAULT_BUILDER.secondaryColor,
    accentColor: c.accentColor ?? DEFAULT_BUILDER.accentColor,
    backgroundColor: c.backgroundColor ?? DEFAULT_BUILDER.backgroundColor,
    surfaceColor: c.surfaceColor ?? DEFAULT_BUILDER.surfaceColor,
    surfaceContainerColor: c.surfaceContainerColor ?? DEFAULT_BUILDER.surfaceContainerColor,
    textColor: c.textColor ?? DEFAULT_BUILDER.textColor,
    mutedColor: c.mutedColor ?? DEFAULT_BUILDER.mutedColor,
    outlineColor: c.outlineColor ?? DEFAULT_BUILDER.outlineColor,
    headingFont: c.headingFont ?? '',
    contentFont: c.contentFont ?? '',
    heroStyle: c.heroStyle ?? 'default',
    coupleStyle: c.coupleStyle ?? 'pill-cards',
    eventsStyle: c.eventsStyle ?? 'card-centered',
    loveStoryStyle: c.loveStoryStyle ?? 'alternating',
    galleryLayout: c.galleryLayout ?? 'grid-2',
    giftStyle: c.giftStyle ?? 'atm-card',
    showGift: c.showGift ?? false,
    cardShape: c.cardShape ?? 'rounded',
    cardBackground: c.cardBackground ?? 'solid',
    sectionHeaderStyle: c.sectionHeaderStyle ?? 'centered-serif',
    overlayOpacity: c.overlayOpacity ?? 0.35,
    darkMode: c.darkMode ?? false,
    sections: (c.sections && c.sections.length > 0) ? c.sections : [...DEFAULT_SECTION_ORDER],
    showCountdown: c.showCountdown ?? true,
    showLoveStory: c.showLoveStory ?? true,
    showGallery: c.showGallery ?? true,
    showCouple: c.showCouple ?? true,
    showThankYou: c.showThankYou ?? true,
    sectionBackgrounds: c.sectionBackgrounds ?? {},
  }
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface ColorFieldProps {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
}

function ColorField({ id, label, value, onChange }: ColorFieldProps) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="w-36 text-xs text-gray-600 shrink-0">{label}</label>
      <input
        id={id}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-10 cursor-pointer rounded border border-gray-300 p-0.5"
        aria-label={label}
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-24 rounded border border-gray-300 px-2 py-1 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-rose-500"
        aria-label={`${label} hex`}
        maxLength={7}
      />
    </div>
  )
}

interface SelectFieldProps {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
}

function SelectField({ id, label, value, onChange, options }: SelectFieldProps) {
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="w-36 text-xs text-gray-600 shrink-0">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Empty theme form
// ---------------------------------------------------------------------------

const emptyThemeForm: ThemeData = {
  name: '',
  description: '',
  previewImageUrl: '',
  isFree: true,
  isActive: true,
  config: {},
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * AdminThemesClient — client component for managing themes.
 *
 * Features:
 *  - Display list of all themes with name, description, preview image
 *  - "Tambah Tema" button to create new themes
 *  - Edit button to modify theme configuration (Builder or JSON mode)
 *  - Activate/deactivate toggle
 *
 * Requirements: 16.4, 16.5
 */
export default function AdminThemesClient({ initialThemes }: AdminThemesClientProps) {
  const [themes, setThemes] = useState<Theme[]>(initialThemes)
  const [showForm, setShowForm] = useState(false)
  const [editingTheme, setEditingTheme] = useState<Theme | null>(null)
  const [formData, setFormData] = useState<ThemeData>(emptyThemeForm)
  const [configText, setConfigText] = useState('{}')
  const [configError, setConfigError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [actionSuccess, setActionSuccess] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  // Builder state
  const [configMode, setConfigMode] = useState<'builder' | 'json'>('builder')
  const [builder, setBuilder] = useState<BuilderState>(DEFAULT_BUILDER)
  const [activeSectionBgTab, setActiveSectionBgTab] = useState<SectionKey>('couple')

  // Image Upload States
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploadingBg, setIsUploadingBg] = useState(false)
  const [uploadErrorBg, setUploadErrorBg] = useState<string | null>(null)
  // Helper to update a specific section's background config
  function updateSectionBg(section: SectionKey, patch: Partial<import('@/lib/utils/theme').SectionBackgroundConfig>) {
    setBuilder((prev) => {
      const currentBg = prev.sectionBackgrounds[section] || { type: 'color' }
      const nextBg = { ...currentBg, ...patch } as import('@/lib/utils/theme').SectionBackgroundConfig
      const next = { ...prev, sectionBackgrounds: { ...prev.sectionBackgrounds, [section]: nextBg } }
      setConfigText(JSON.stringify(builderToConfig(next), null, 2))
      setConfigError(null)
      return next
    })
  }
  
  function removeSectionBg(section: SectionKey) {
    setBuilder((prev) => {
      const { [section]: _, ...rest } = prev.sectionBackgrounds
      const next = { ...prev, sectionBackgrounds: rest }
      setConfigText(JSON.stringify(builderToConfig(next), null, 2))
      setConfigError(null)
      return next
    })
  }

  // -------------------------------------------------------------------------
  // Form handlers
  // -------------------------------------------------------------------------

  function openAddForm() {
    setEditingTheme(null)
    setFormData(emptyThemeForm)
    setBuilder(DEFAULT_BUILDER)
    setConfigText(JSON.stringify(builderToConfig(DEFAULT_BUILDER), null, 2))
    setConfigMode('builder')
    setConfigError(null)
    setSaveError(null)
    setShowForm(true)
  }

  function openEditForm(theme: Theme) {
    setEditingTheme(theme)
    setFormData({
      name: theme.name,
      description: theme.description ?? '',
      previewImageUrl: theme.previewImageUrl ?? '',
      isFree: theme.isFree,
      isActive: theme.isActive,
      config: theme.config,
    })
    const b = configToBuilder(theme.config)
    setBuilder(b)
    setConfigText(JSON.stringify(theme.config, null, 2))
    setConfigMode('builder')
    setConfigError(null)
    setSaveError(null)
    setShowForm(true)
  }

  // Update builder field and sync JSON
  function updateBuilder(patch: Partial<BuilderState>) {
    setBuilder((prev) => {
      const next = { ...prev, ...patch }
      setConfigText(JSON.stringify(builderToConfig(next), null, 2))
      setConfigError(null)
      return next
    })
  }

  // Switch to JSON tab — JSON already in sync; nothing extra needed
  function switchToJson() {
    setConfigMode('json')
  }

  // Switch to Builder tab — parse JSON and populate builder
  function switchToBuilder() {
    try {
      const parsed = JSON.parse(configText)
      setBuilder(configToBuilder(parsed))
      setConfigError(null)
    } catch {
      // keep builder as-is if JSON is invalid
    }
    setConfigMode('builder')
  }

  function handleConfigChange(value: string) {
    setConfigText(value)
    try {
      const parsed = JSON.parse(value)
      setBuilder(configToBuilder(parsed))
      setConfigError(null)
    } catch {
      setConfigError('JSON tidak valid')
    }
  }

  // Section order helpers
  function moveSectionUp(index: number) {
    if (index === 0) return
    updateBuilder({
      sections: builder.sections.map((s, i) => {
        if (i === index - 1) return builder.sections[index]
        if (i === index) return builder.sections[index - 1]
        return s
      }),
    })
  }

  function moveSectionDown(index: number) {
    if (index === builder.sections.length - 1) return
    updateBuilder({
      sections: builder.sections.map((s, i) => {
        if (i === index) return builder.sections[index + 1]
        if (i === index + 1) return builder.sections[index]
        return s
      }),
    })
  }

  const handleBgImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploadingBg(true)
    setUploadErrorBg(null)

    try {
      const result = await storageService.uploadImage(file, 'cover-images', 'admin', 'theme-defaults')
      if (result.error) throw new Error(result.error)
      if (result.data) updateSectionBg(activeSectionBgTab, { imageUrl: result.data })
    } catch (error: any) {
      setUploadErrorBg(error.message || 'Gagal mengunggah gambar')
    } finally {
      setIsUploadingBg(false)
    }
  }

  async function handleSave() {
    // Validate config JSON
    let parsedConfig: Record<string, unknown>
    try {
      parsedConfig = JSON.parse(configText)
    } catch {
      setConfigError('JSON tidak valid')
      return
    }

    if (!formData.name.trim()) {
      setSaveError('Nama tema wajib diisi.')
      return
    }

    setIsSaving(true)
    setSaveError(null)

    // Merge builder-derived config with any extra keys from JSON
    const mergedConfig = { ...parsedConfig, ...builderToConfig(builder) }
    const data: ThemeData = { ...formData, config: mergedConfig }

    try {
      let response: Response
      if (editingTheme) {
        // Update existing theme
        response = await fetch(`/api/admin/themes/${editingTheme.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
      } else {
        // Create new theme
        response = await fetch('/api/admin/themes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
      }

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Gagal menyimpan tema.')
      }

      const result = await response.json()

      if (editingTheme) {
        setThemes((prev) => prev.map((t) => (t.id === editingTheme.id ? result.data : t)))
        setActionSuccess('Tema berhasil diperbarui.')
      } else {
        setThemes((prev) => [...prev, result.data])
        setActionSuccess('Tema berhasil ditambahkan.')
      }

      setShowForm(false)
      setTimeout(() => setActionSuccess(null), 3000)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Gagal menyimpan tema.')
    } finally {
      setIsSaving(false)
    }
  }

  // -------------------------------------------------------------------------
  // Toggle active
  // -------------------------------------------------------------------------

  async function handleToggleActive(theme: Theme) {
    setTogglingId(theme.id)

    try {
      const response = await fetch(`/api/admin/themes/${theme.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !theme.isActive }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Gagal mengubah status tema.')
      }

      const result = await response.json()

      setThemes((prev) => prev.map((t) => (t.id === theme.id ? result.data : t)))
      setActionSuccess(
        result.data.isActive ? 'Tema berhasil diaktifkan.' : 'Tema berhasil dinonaktifkan.',
      )
      setTimeout(() => setActionSuccess(null), 3000)
    } catch (error) {
      console.error('Error toggling theme:', error)
      // Could show error message to user here
    } finally {
      setTogglingId(null)
    }
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  if (showForm) {
    return (
      <div className="max-w-2xl">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            {editingTheme ? 'Edit Tema' : 'Tambah Tema Baru'}
          </h2>
        </div>

        <div className="space-y-5 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          {/* Name */}
          <div>
            <label htmlFor="theme-name" className="block text-sm font-medium text-gray-700 mb-1">
              Nama Tema <span className="text-red-500">*</span>
            </label>
            <input
              id="theme-name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
              placeholder="Contoh: Elegant Rose"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="theme-desc" className="block text-sm font-medium text-gray-700 mb-1">
              Deskripsi
            </label>
            <textarea
              id="theme-desc"
              value={formData.description}
              onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
              rows={2}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
              placeholder="Deskripsi singkat tema"
            />
          </div>

          {/* Preview image URL */}
          <div>
            <label htmlFor="theme-preview" className="block text-sm font-medium text-gray-700 mb-1">
              URL Gambar Pratinjau
            </label>
            <input
              id="theme-preview"
              type="url"
              value={formData.previewImageUrl}
              onChange={(e) => setFormData((f) => ({ ...f, previewImageUrl: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
              placeholder="https://example.com/preview.jpg"
            />
          </div>

          {/* Toggles */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isFree}
                onChange={(e) => setFormData((f) => ({ ...f, isFree: e.target.checked }))}
                className="rounded text-rose-500 focus:ring-rose-400"
              />
              <span className="text-sm text-gray-700">Gratis</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData((f) => ({ ...f, isActive: e.target.checked }))}
                className="rounded text-rose-500 focus:ring-rose-400"
              />
              <span className="text-sm text-gray-700">Aktif</span>
            </label>
          </div>

          {/* ── Config: tab switcher ─────────────────────────────────────── */}
          <div>
            <div className="flex gap-1 mb-3 border-b border-gray-200">
              <button
                type="button"
                onClick={switchToBuilder}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
                  configMode === 'builder'
                    ? 'border-rose-600 text-rose-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Builder
              </button>
              <button
                type="button"
                onClick={switchToJson}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
                  configMode === 'json'
                    ? 'border-rose-600 text-rose-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                JSON
              </button>
            </div>

            {/* ── Builder tab ─────────────────────────────────────────────── */}
            {configMode === 'builder' && (
              <div className="space-y-3">

                {/* Warna */}
                <details open className="rounded-lg border border-gray-200 overflow-hidden">
                  <summary className="flex cursor-pointer items-center justify-between bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 select-none">
                    Warna
                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
                    <ColorField id="b-primary" label="Warna Utama" value={builder.primaryColor} onChange={(v) => updateBuilder({ primaryColor: v })} />
                    <ColorField id="b-secondary" label="Warna Sekunder" value={builder.secondaryColor} onChange={(v) => updateBuilder({ secondaryColor: v })} />
                    <ColorField id="b-accent" label="Warna Aksen" value={builder.accentColor} onChange={(v) => updateBuilder({ accentColor: v })} />
                    <ColorField id="b-bg" label="Warna Latar" value={builder.backgroundColor} onChange={(v) => updateBuilder({ backgroundColor: v })} />
                    <ColorField id="b-surface" label="Warna Permukaan" value={builder.surfaceColor} onChange={(v) => updateBuilder({ surfaceColor: v })} />
                    <ColorField id="b-container" label="Warna Container" value={builder.surfaceContainerColor} onChange={(v) => updateBuilder({ surfaceContainerColor: v })} />
                    <ColorField id="b-text" label="Warna Teks" value={builder.textColor} onChange={(v) => updateBuilder({ textColor: v })} />
                    <ColorField id="b-muted" label="Warna Redup" value={builder.mutedColor} onChange={(v) => updateBuilder({ mutedColor: v })} />
                    <ColorField id="b-outline" label="Warna Garis" value={builder.outlineColor} onChange={(v) => updateBuilder({ outlineColor: v })} />
                  </div>
                </details>

                {/* Tipografi */}
                <details open className="rounded-lg border border-gray-200 overflow-hidden">
                  <summary className="flex cursor-pointer items-center justify-between bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 select-none">
                    Tipografi
                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="space-y-3 p-4">
                    <div className="flex items-center gap-3">
                      <label htmlFor="b-heading-font" className="w-36 text-xs text-gray-600 shrink-0">Font Judul</label>
                      <input
                        id="b-heading-font"
                        type="text"
                        value={builder.headingFont}
                        onChange={(e) => updateBuilder({ headingFont: e.target.value })}
                        placeholder="Playfair Display"
                        className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <label htmlFor="b-content-font" className="w-36 text-xs text-gray-600 shrink-0">Font Konten</label>
                      <input
                        id="b-content-font"
                        type="text"
                        value={builder.contentFont}
                        onChange={(e) => updateBuilder({ contentFont: e.target.value })}
                        placeholder="Inter"
                        className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
                      />
                    </div>
                  </div>
                </details>

                {/* Style Section */}
                <details open className="rounded-lg border border-gray-200 overflow-hidden">
                  <summary className="flex cursor-pointer items-center justify-between bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 select-none">
                    Style Section
                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="space-y-3 p-4">
                    <SelectField
                      id="b-hero-style" label="Hero Style" value={builder.heroStyle}
                      onChange={(v) => updateBuilder({ heroStyle: v })}
                      options={[
                        { value: 'default', label: 'Default' },
                        { value: 'split-photo', label: 'Split Photo' },
                        { value: 'arch-frame', label: 'Arch Frame' },
                        { value: 'full-bleed-photo', label: 'Full Bleed Photo' },
                        { value: 'stitch-olive', label: 'Stitch Olive' },
                        { value: 'wave-overlay', label: 'Wave Overlay' },
                        { value: 'ivory-silk', label: 'Ivory Silk' },
                      ]}
                    />
                    <SelectField
                      id="b-couple-style" label="Couple Style" value={builder.coupleStyle}
                      onChange={(v) => updateBuilder({ coupleStyle: v })}
                      options={[
                        { value: 'pill-cards', label: 'Pill Cards' },
                        { value: 'portrait-row', label: 'Portrait Row' },
                        { value: 'stacked-center', label: 'Stacked Center' },
                        { value: 'horizontal-card', label: 'Horizontal Card' },
                      ]}
                    />
                    <SelectField
                      id="b-events-style" label="Events Style" value={builder.eventsStyle}
                      onChange={(v) => updateBuilder({ eventsStyle: v })}
                      options={[
                        { value: 'card-centered', label: 'Card Centered' },
                        { value: 'timeline-left', label: 'Timeline Left' },
                        { value: 'minimal-list', label: 'Minimal List' },
                        { value: 'split-date', label: 'Split Date' },
                      ]}
                    />
                    <SelectField
                      id="b-love-story-style" label="Love Story Style" value={builder.loveStoryStyle}
                      onChange={(v) => updateBuilder({ loveStoryStyle: v })}
                      options={[
                        { value: 'alternating', label: 'Alternating' },
                        { value: 'left-aligned', label: 'Left Aligned' },
                        { value: 'centered-dots', label: 'Centered Dots' },
                        { value: 'cards-only', label: 'Cards Only' },
                        { value: 'top-dot', label: 'Top Dot' },
                      ]}
                    />
                    <SelectField
                      id="b-gallery-layout" label="Gallery Layout" value={builder.galleryLayout}
                      onChange={(v) => updateBuilder({ galleryLayout: v })}
                      options={[
                        { value: 'grid-2', label: 'Grid 2 Kolom' },
                        { value: 'grid-3', label: 'Grid 3 Kolom' },
                        { value: 'masonry', label: 'Masonry' },
                        { value: 'single-column', label: 'Single Column' },
                        { value: 'carousel', label: 'Carousel' },
                      ]}
                    />
                    <SelectField
                      id="b-gift-style" label="Gift Style" value={builder.giftStyle}
                      onChange={(v) => updateBuilder({ giftStyle: v })}
                      options={[
                        { value: 'atm-card', label: 'ATM Card' },
                        { value: 'simple-list', label: 'Simple List' },
                      ]}
                    />
                    <label className="flex items-center gap-2 cursor-pointer pl-1">
                      <input
                        type="checkbox"
                        checked={builder.showGift}
                        onChange={(e) => updateBuilder({ showGift: e.target.checked })}
                        className="rounded text-rose-500 focus:ring-rose-400"
                      />
                      <span className="text-sm text-gray-700">Tampilkan Section Gift</span>
                    </label>
                  </div>
                </details>

                {/* Background Section (Advanced) */}
                <details className="rounded-lg border border-gray-200 overflow-hidden">
                  <summary className="flex cursor-pointer items-center justify-between bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 select-none">
                    Background per Section
                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="p-4 space-y-4">
                    <p className="text-xs text-gray-500">
                      Konfigurasi latar belakang dinamis (warna, gambar, efek blur, &amp; overlay) untuk setiap section secara spesifik. Override dari Global Style.
                    </p>

                    {/* Section Selector */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {builder.sections.map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setActiveSectionBgTab(sec)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors border ${
                            activeSectionBgTab === sec
                              ? 'bg-rose-100 text-rose-700 border-rose-200'
                              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                          } ${builder.sectionBackgrounds[sec] ? 'ring-2 ring-offset-1 ring-rose-300' : ''}`}
                        >
                          {SECTION_LABELS[sec]}
                          {builder.sectionBackgrounds[sec] && <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-rose-500" />}
                        </button>
                      ))}
                    </div>

                    <div className="p-4 border border-rose-100 bg-rose-50/30 rounded-lg space-y-4 relative">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold text-rose-800">
                          Pengaturan: {SECTION_LABELS[activeSectionBgTab]}
                        </h4>
                        {builder.sectionBackgrounds[activeSectionBgTab] && (
                          <button
                            type="button"
                            onClick={() => removeSectionBg(activeSectionBgTab)}
                            className="text-xs text-rose-600 hover:text-rose-800 underline"
                          >
                            Hapus Kustomisasi
                          </button>
                        )}
                      </div>

                      <div className="space-y-4">
                        <SelectField
                          id={`bg-type-${activeSectionBgTab}`}
                          label="Tipe Background"
                          value={builder.sectionBackgrounds[activeSectionBgTab]?.type || 'color'}
                          onChange={(v) => updateSectionBg(activeSectionBgTab, { type: v as any })}
                          options={[
                            { value: 'color', label: 'Warna Solid' },
                            { value: 'image', label: 'Gambar Kustom' },
                            { value: 'couple-photo', label: 'Gambar Mempelai (Otomatis)' },
                            { value: 'cover-photo', label: 'Gambar Cover (Otomatis)' },
                            { value: 'gallery-slideshow', label: 'Slideshow Galeri (Otomatis)' },
                          ]}
                        />

                        {(!builder.sectionBackgrounds[activeSectionBgTab]?.type || builder.sectionBackgrounds[activeSectionBgTab]?.type === 'color') && (
                          <ColorField
                            id={`bg-color-${activeSectionBgTab}`}
                            label="Warna (Opsional)"
                            value={builder.sectionBackgrounds[activeSectionBgTab]?.color || ''}
                            onChange={(v) => updateSectionBg(activeSectionBgTab, { color: v })}
                          />
                        )}

                        {builder.sectionBackgrounds[activeSectionBgTab]?.type === 'image' && (
                          <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                            <label className="w-36 text-xs text-gray-600 shrink-0 mt-2">Gambar Background</label>
                            <div className="flex-1 flex flex-col gap-2">
                              <div className="flex items-center gap-2">
                                <input
                                  type="url"
                                  value={builder.sectionBackgrounds[activeSectionBgTab]?.imageUrl || ''}
                                  onChange={(e) => updateSectionBg(activeSectionBgTab, { imageUrl: e.target.value })}
                                  placeholder="Atau masukkan URL gambar (https://...)"
                                  className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-rose-500"
                                />
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleBgImageUpload}
                                  className="hidden"
                                  ref={fileInputRef}
                                />
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  disabled={isUploadingBg}
                                  className="shrink-0 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg text-sm transition-colors disabled:opacity-50"
                                >
                                  {isUploadingBg ? 'Mengunggah...' : 'Upload File'}
                                </button>
                              </div>
                              {uploadErrorBg && <p className="text-xs text-red-500">{uploadErrorBg}</p>}
                              {builder.sectionBackgrounds[activeSectionBgTab]?.imageUrl && (
                                <div className="mt-2 w-32 h-20 rounded border border-gray-200 overflow-hidden relative">
                                  <img 
                                    src={builder.sectionBackgrounds[activeSectionBgTab]?.imageUrl} 
                                    alt="Preview" 
                                    className="object-cover w-full h-full"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {(builder.sectionBackgrounds[activeSectionBgTab]?.type === 'image' || builder.sectionBackgrounds[activeSectionBgTab]?.type === 'couple-photo' || builder.sectionBackgrounds[activeSectionBgTab]?.type === 'cover-photo' || builder.sectionBackgrounds[activeSectionBgTab]?.type === 'gallery-slideshow') && (
                          <>
                            <SelectField
                              id={`bg-attachment-${activeSectionBgTab}`}
                              label="Efek Scroll"
                              value={builder.sectionBackgrounds[activeSectionBgTab]?.backgroundAttachment || 'scroll'}
                              onChange={(v) => updateSectionBg(activeSectionBgTab, { backgroundAttachment: v as any })}
                              options={[
                                { value: 'scroll', label: 'Ikut Scroll (Normal)' },
                                { value: 'fixed', label: 'Diam (Fixed / Parallax)' },
                              ]}
                            />

                            <div className="flex items-center gap-3">
                              <label className="w-36 text-xs text-gray-600 shrink-0">Efek Blur (px)</label>
                              <input
                                type="range"
                                min="0" max="20" step="1"
                                value={builder.sectionBackgrounds[activeSectionBgTab]?.blurAmount ?? 0}
                                onChange={(e) => updateSectionBg(activeSectionBgTab, { blurAmount: parseInt(e.target.value) })}
                                className="flex-1 accent-rose-600"
                              />
                              <span className="w-8 text-right text-xs tabular-nums">{builder.sectionBackgrounds[activeSectionBgTab]?.blurAmount ?? 0}px</span>
                            </div>

                            <ColorField
                              id={`bg-overlay-color-${activeSectionBgTab}`}
                              label="Warna Overlay"
                              value={builder.sectionBackgrounds[activeSectionBgTab]?.overlayColor || '#000000'}
                              onChange={(v) => updateSectionBg(activeSectionBgTab, { overlayColor: v })}
                            />

                            <div className="flex items-center gap-3">
                              <label className="w-36 text-xs text-gray-600 shrink-0">Opasitas Overlay</label>
                              <input
                                type="range"
                                min="0" max="1" step="0.05"
                                value={builder.sectionBackgrounds[activeSectionBgTab]?.overlayOpacity ?? 0}
                                onChange={(e) => updateSectionBg(activeSectionBgTab, { overlayOpacity: parseFloat(e.target.value) })}
                                className="flex-1 accent-rose-600"
                              />
                              <span className="w-8 text-right text-xs tabular-nums">{builder.sectionBackgrounds[activeSectionBgTab]?.overlayOpacity ?? 0}</span>
                            </div>

                            {builder.sectionBackgrounds[activeSectionBgTab]?.type === 'gallery-slideshow' && (
                              <div className="flex items-center gap-3 mt-4">
                                <label className="w-36 text-xs text-gray-600 shrink-0">Durasi Slideshow (Detik)</label>
                                <input
                                  type="range"
                                  min="1" max="10" step="1"
                                  value={(builder.sectionBackgrounds[activeSectionBgTab]?.slideshowInterval ?? 3000) / 1000}
                                  onChange={(e) => updateSectionBg(activeSectionBgTab, { slideshowInterval: parseInt(e.target.value) * 1000 })}
                                  className="flex-1 accent-rose-600"
                                />
                                <span className="w-8 text-right text-xs tabular-nums">{(builder.sectionBackgrounds[activeSectionBgTab]?.slideshowInterval ?? 3000) / 1000}s</span>
                              </div>
                            )}
                          </>
                        )}
                        <div className="pt-4 mt-4 border-t border-rose-100">
                          <h5 className="text-xs font-semibold text-gray-700 mb-3">Pemisah Section (Dividers)</h5>
                          <div className="space-y-4">
                            <SelectField
                              id={`bg-div-top-${activeSectionBgTab}`}
                              label="Pemisah Atas"
                              value={builder.sectionBackgrounds[activeSectionBgTab]?.dividerTop || 'none'}
                              onChange={(v) => updateSectionBg(activeSectionBgTab, { dividerTop: v as any })}
                              options={[
                                { value: 'none', label: 'Tidak Ada' },
                                { value: 'wave', label: 'Gelombang (Wave)' },
                                { value: 'arch', label: 'Lengkungan (Arch)' },
                                { value: 'slant', label: 'Miring (Slant)' },
                              ]}
                            />
                            <SelectField
                              id={`bg-div-bot-${activeSectionBgTab}`}
                              label="Pemisah Bawah"
                              value={builder.sectionBackgrounds[activeSectionBgTab]?.dividerBottom || 'none'}
                              onChange={(v) => updateSectionBg(activeSectionBgTab, { dividerBottom: v as any })}
                              options={[
                                { value: 'none', label: 'Tidak Ada' },
                                { value: 'wave', label: 'Gelombang (Wave)' },
                                { value: 'arch', label: 'Lengkungan (Arch)' },
                                { value: 'slant', label: 'Miring (Slant)' },
                              ]}
                            />
                            {((builder.sectionBackgrounds[activeSectionBgTab]?.dividerTop && builder.sectionBackgrounds[activeSectionBgTab]?.dividerTop !== 'none') || 
                              (builder.sectionBackgrounds[activeSectionBgTab]?.dividerBottom && builder.sectionBackgrounds[activeSectionBgTab]?.dividerBottom !== 'none')) && (
                              <ColorField
                                id={`bg-div-color-${activeSectionBgTab}`}
                                label="Warna Pemisah"
                                value={builder.sectionBackgrounds[activeSectionBgTab]?.dividerColor || '#ffffff'}
                                onChange={(v) => updateSectionBg(activeSectionBgTab, { dividerColor: v })}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </details>

                {/* Tampilan Global */}
                <details open className="rounded-lg border border-gray-200 overflow-hidden">
                  <summary className="flex cursor-pointer items-center justify-between bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 select-none">
                    Tampilan Global
                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="space-y-3 p-4">
                    <SelectField
                      id="b-card-shape" label="Card Shape" value={builder.cardShape}
                      onChange={(v) => updateBuilder({ cardShape: v })}
                      options={[
                        { value: 'rounded', label: 'Rounded (8px)' },
                        { value: 'pill', label: 'Pill (full)' },
                        { value: 'sharp', label: 'Sharp (0px)' },
                        { value: 'arch', label: 'Arch Top' },
                      ]}
                    />
                    <SelectField
                      id="b-card-background" label="Card Background" value={builder.cardBackground}
                      onChange={(v) => updateBuilder({ cardBackground: v })}
                      options={[
                        { value: 'solid', label: 'Solid' },
                        { value: 'glass', label: 'Glass' },
                        { value: 'glass-dark', label: 'Glass Dark' },
                        { value: 'transparent', label: 'Transparent' },
                        { value: 'outline', label: 'Outline' },
                      ]}
                    />
                    <SelectField
                      id="b-section-header" label="Section Header" value={builder.sectionHeaderStyle}
                      onChange={(v) => updateBuilder({ sectionHeaderStyle: v })}
                      options={[
                        { value: 'centered-serif', label: 'Centered Serif' },
                        { value: 'ornament-line', label: 'Ornament Line' },
                        { value: 'left-aligned', label: 'Left Aligned' },
                      ]}
                    />
                    <div className="flex items-center gap-3">
                      <label htmlFor="b-overlay" className="w-36 text-xs text-gray-600 shrink-0">Overlay Opacity</label>
                      <input
                        id="b-overlay"
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={builder.overlayOpacity}
                        onChange={(e) => updateBuilder({ overlayOpacity: parseFloat(e.target.value) })}
                        className="flex-1 accent-rose-600"
                      />
                      <span className="w-10 text-right text-xs text-gray-600 tabular-nums">
                        {builder.overlayOpacity.toFixed(2)}
                      </span>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer pl-1">
                      <input
                        type="checkbox"
                        checked={builder.darkMode}
                        onChange={(e) => updateBuilder({ darkMode: e.target.checked })}
                        className="rounded text-rose-500 focus:ring-rose-400"
                      />
                      <span className="text-sm text-gray-700">Dark Mode</span>
                    </label>
                  </div>
                </details>

                {/* Urutan & Visibilitas Section */}
                <details open className="rounded-lg border border-gray-200 overflow-hidden">
                  <summary className="flex cursor-pointer items-center justify-between bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 select-none">
                    Urutan &amp; Visibilitas Section
                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="divide-y divide-gray-100 p-2">
                    {builder.sections.map((key, idx) => (
                      <div key={key} className="flex items-center gap-2 py-2 px-2">
                        <input
                          type="checkbox"
                          id={`sec-${key}`}
                          checked={true}
                          readOnly
                          className="rounded text-rose-500 focus:ring-rose-400 opacity-50 cursor-not-allowed"
                          title="Semua section aktif; atur visibilitas di bawah"
                        />
                        <label htmlFor={`sec-${key}`} className="flex-1 text-sm text-gray-700">
                          {SECTION_LABELS[key]}
                        </label>
                        <button
                          type="button"
                          onClick={() => moveSectionUp(idx)}
                          disabled={idx === 0}
                          className="rounded border border-gray-200 px-1.5 py-0.5 text-xs text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                          aria-label={`Pindah ${SECTION_LABELS[key]} ke atas`}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSectionDown(idx)}
                          disabled={idx === builder.sections.length - 1}
                          className="rounded border border-gray-200 px-1.5 py-0.5 text-xs text-gray-500 hover:bg-gray-100 disabled:opacity-30"
                          aria-label={`Pindah ${SECTION_LABELS[key]} ke bawah`}
                        >
                          ↓
                        </button>
                      </div>
                    ))}
                  </div>
                </details>

                {/* Visibilitas */}
                <details open className="rounded-lg border border-gray-200 overflow-hidden">
                  <summary className="flex cursor-pointer items-center justify-between bg-gray-50 px-4 py-2.5 text-sm font-medium text-gray-700 select-none">
                    Visibilitas
                    <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-2">
                    {(
                      [
                        { key: 'showCountdown', label: 'Tampilkan Countdown' },
                        { key: 'showLoveStory', label: 'Tampilkan Kisah Cinta' },
                        { key: 'showGallery', label: 'Tampilkan Galeri' },
                        { key: 'showCouple', label: 'Tampilkan Mempelai' },
                        { key: 'showThankYou', label: 'Tampilkan Terima Kasih' },
                      ] as { key: keyof BuilderState; label: string }[]
                    ).map(({ key, label }) => (
                      <label key={key} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={builder[key] as boolean}
                          onChange={(e) => updateBuilder({ [key]: e.target.checked })}
                          className="rounded text-rose-500 focus:ring-rose-400"
                        />
                        <span className="text-sm text-gray-700">{label}</span>
                      </label>
                    ))}
                  </div>
                </details>

              </div>
            )}

            {/* ── JSON tab ─────────────────────────────────────────────────── */}
            {configMode === 'json' && (
              <div>
                <textarea
                  id="theme-config"
                  value={configText}
                  onChange={(e) => handleConfigChange(e.target.value)}
                  rows={16}
                  className={`w-full rounded-lg border px-3 py-2 text-sm font-mono focus:outline-none focus:ring-1 ${
                    configError
                      ? 'border-red-400 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-rose-500'
                  }`}
                  placeholder='{"primaryColor": "#be185d"}'
                />
                {configError && (
                  <p className="mt-1 text-xs text-red-600" role="alert">{configError}</p>
                )}
              </div>
            )}
          </div>

          {saveError && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert">
              {saveError}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              disabled={isSaving}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || !!configError}
              className="rounded-lg bg-rose-600 px-6 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {isSaving ? 'Menyimpan...' : editingTheme ? 'Perbarui' : 'Tambah Tema'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div />
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
          aria-label="Tambah tema baru"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah Tema
        </button>
      </div>

      {/* Success message */}
      {actionSuccess && (
        <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700" role="status">
          {actionSuccess}
        </div>
      )}

      {/* Themes grid */}
      {themes.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-200 bg-white py-12 text-center">
          <p className="text-sm text-gray-500">Belum ada tema. Tambahkan tema pertama.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((theme) => (
            <div
              key={theme.id}
              className={`rounded-xl border bg-white p-5 shadow-sm transition-opacity ${
                !theme.isActive ? 'opacity-60' : ''
              }`}
            >
              {/* Preview image */}
              {theme.previewImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={theme.previewImageUrl}
                  alt={`Pratinjau ${theme.name}`}
                  className="w-full h-32 object-cover rounded-lg mb-3"
                />
              ) : (
                <div className="w-full h-32 bg-gradient-to-br from-rose-100 to-pink-50 rounded-lg mb-3 flex items-center justify-center">
                  <svg className="h-10 w-10 text-rose-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}

              {/* Theme info */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-sm font-semibold text-gray-900">{theme.name}</h3>
                <div className="flex gap-1 flex-shrink-0">
                  {theme.isFree && (
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                      Gratis
                    </span>
                  )}
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    theme.isActive ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {theme.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
              </div>

              {theme.description && (
                <p className="text-xs text-gray-500 mb-3 line-clamp-2">{theme.description}</p>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => openEditForm(theme)}
                  className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  aria-label={`Edit tema ${theme.name}`}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(theme)}
                  disabled={togglingId === theme.id}
                  className={`flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 disabled:opacity-50 ${
                    theme.isActive
                      ? 'border-amber-300 bg-white text-amber-700 hover:bg-amber-50 focus:ring-amber-500'
                      : 'border-green-300 bg-white text-green-700 hover:bg-green-50 focus:ring-green-500'
                  }`}
                  aria-label={theme.isActive ? `Nonaktifkan tema ${theme.name}` : `Aktifkan tema ${theme.name}`}
                >
                  {togglingId === theme.id
                    ? '...'
                    : theme.isActive
                    ? 'Nonaktifkan'
                    : 'Aktifkan'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
