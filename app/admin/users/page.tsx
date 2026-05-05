export const dynamic = 'force-dynamic'
import { createAdminClient } from '@/lib/supabase/admin'
import AdminUsersClient from './AdminUsersClient'

/**
 * Admin users management page — Server Component.
 * Uses service role client to list all auth users.
 *
 * Requirements: 16.2, 16.3, 16.6
 */
export default async function AdminUsersPage() {
  const supabase = createAdminClient()

  // Fetch all users via admin API (requires service role key)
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
            ? `Gagal memuat daftar pengguna: ${error.message}`
            : `${users.length} pengguna terdaftar`}
        </p>
      </div>

      <AdminUsersClient initialUsers={users} />
    </div>
  )
}

