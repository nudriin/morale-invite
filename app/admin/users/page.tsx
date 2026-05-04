import { createClient } from '@/lib/supabase/server'
import AdminUsersClient from './AdminUsersClient'

/**
 * Admin users management page — Server Component.
 * Fetches all users server-side and passes to client component.
 *
 * Requirements: 16.2, 16.3, 16.6
 */
export default async function AdminUsersPage() {
  const supabase = await createClient()

  // Fetch all users via admin API
  const { data, error } = await supabase.auth.admin.listUsers()

  const users = (data?.users ?? []).map((u) => {
    const meta = u.user_metadata ?? {}
    const bannedUntil = (u as { banned_until?: string | null }).banned_until
    const isDeactivated = !!(bannedUntil && new Date(bannedUntil) > new Date())

    return {
      id: u.id,
      email: u.email ?? '',
      plan: (meta.plan as string) ?? 'free',
      role: (meta.role as string) ?? 'user',
      createdAt: u.created_at,
      isDeactivated,
    }
  })

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Manajemen Pengguna</h1>
        <p className="mt-1 text-sm text-gray-500">
          {error
            ? 'Gagal memuat daftar pengguna.'
            : `${users.length} pengguna terdaftar`}
        </p>
      </div>

      <AdminUsersClient initialUsers={users} />
    </div>
  )
}
