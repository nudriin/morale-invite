export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import AdminThemesClient from './AdminThemesClient'
import type { Theme } from '@/lib/types'

/**
 * Admin themes management page — Server Component.
 * Fetches all themes server-side and passes to client component.
 *
 * Requirements: 16.4, 16.5
 */
export default async function AdminThemesPage() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('themes')
    .select('*')
    .order('created_at', { ascending: true })

  const themes: Theme[] = (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    previewImageUrl: row.preview_image_url,
    isFree: row.is_free,
    isActive: row.is_active,
    config: row.config,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }))

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Tema</h1>
        <p className="mt-1 text-sm text-gray-500">
          {error
            ? 'Gagal memuat daftar tema.'
            : `${themes.length} tema tersedia`}
        </p>
      </div>

      <AdminThemesClient initialThemes={themes} />
    </div>
  )
}

