'use client'

import { useState } from 'react'
import type { Theme } from '@/lib/types'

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

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface AdminThemesClientProps {
  initialThemes: Theme[]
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
 *  - Edit button to modify theme configuration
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

  // -------------------------------------------------------------------------
  // Form handlers
  // -------------------------------------------------------------------------

  function openAddForm() {
    setEditingTheme(null)
    setFormData(emptyThemeForm)
    setConfigText('{}')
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
    setConfigText(JSON.stringify(theme.config, null, 2))
    setConfigError(null)
    setSaveError(null)
    setShowForm(true)
  }

  function handleConfigChange(value: string) {
    setConfigText(value)
    try {
      JSON.parse(value)
      setConfigError(null)
    } catch {
      setConfigError('JSON tidak valid')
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

    const data: ThemeData = { ...formData, config: parsedConfig }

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

          {/* Config JSON */}
          <div>
            <label htmlFor="theme-config" className="block text-sm font-medium text-gray-700 mb-1">
              Konfigurasi (JSON)
            </label>
            <textarea
              id="theme-config"
              value={configText}
              onChange={(e) => handleConfigChange(e.target.value)}
              rows={8}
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
