'use client'

import React, { useState } from 'react'
import type { AdminUser } from '@/lib/services/admin.service'

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface AdminUsersClientProps {
  initialUsers: AdminUser[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * AdminUsersClient — client component for managing users.
 * Uses API routes for mutations (requires service role on server).
 *
 * Requirements: 16.2, 16.3, 16.6
 */
export default function AdminUsersClient({ initialUsers }: AdminUsersClientProps) {
  const [users, setUsers] = useState<AdminUser[]>(initialUsers)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [userDetails, setUserDetails] = useState<{
    invitations: { id: string; slug: string; title: string; isPublished: boolean; createdAt: string }[]
  } | null>(null)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [deactivateDialogUserId, setDeactivateDialogUserId] = useState<string | null>(null)
  const [isDeactivating, setIsDeactivating] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionSuccess, setActionSuccess] = useState<string | null>(null)

  // -------------------------------------------------------------------------
  // View details — uses API route
  // -------------------------------------------------------------------------

  async function handleViewDetails(userId: string) {
    if (selectedUserId === userId) {
      setSelectedUserId(null)
      setUserDetails(null)
      return
    }

    setSelectedUserId(userId)
    setIsLoadingDetails(true)
    setUserDetails(null)

    setSelectedUserId(userId)
    setIsLoadingDetails(true)
    setUserDetails(null)

    try {
      const res = await fetch(`/api/admin/users/${userId}`)
      const json = await res.json()
      if (res.ok) {
        setUserDetails({
          invitations: (json.invitations ?? []).map((inv: Record<string, unknown>) => ({
            id: inv.id,
            slug: inv.slug,
            title: inv.title,
            isPublished: inv.is_published,
            createdAt: inv.created_at,
          })),
        })
      }
    } catch {
      // silently fail
    }

    setIsLoadingDetails(false)
  }

  // -------------------------------------------------------------------------
  // Deactivate / reactivate — uses API route
  // -------------------------------------------------------------------------

  async function handleConfirmDeactivate() {
    if (!deactivateDialogUserId) return

    const user = users.find((u) => u.id === deactivateDialogUserId)
    if (!user) return

    setIsDeactivating(true)
    setActionError(null)

    try {
      const res = await fetch(`/api/admin/users/${deactivateDialogUserId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: user.isDeactivated ? 'reactivate' : 'deactivate' }),
      })
      const json = await res.json()

      if (!res.ok) {
        setActionError(json.error ?? 'Gagal memproses permintaan.')
        setIsDeactivating(false)
        return
      }
    } catch {
      setActionError('Terjadi kesalahan jaringan.')
      setIsDeactivating(false)
      return
    }

    setIsDeactivating(false)

    // Update local state
    setUsers((prev) =>
      prev.map((u) =>
        u.id === deactivateDialogUserId ? { ...u, isDeactivated: !u.isDeactivated } : u,
      ),
    )

    setActionSuccess(
      user.isDeactivated
        ? 'Akun berhasil diaktifkan kembali.'
        : 'Akun berhasil dinonaktifkan.',
    )
    setDeactivateDialogUserId(null)
    setTimeout(() => setActionSuccess(null), 3000)
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Success / error messages */}
      {actionSuccess && (
        <div className="rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700" role="status">
          {actionSuccess}
        </div>
      )}
      {actionError && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert">
          {actionError}
        </div>
      )}

      {/* Users table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Paket
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-sm text-gray-500">
                  Belum ada pengguna terdaftar.
                </td>
              </tr>
            )}
            {users.map((user) => (
              <React.Fragment key={user.id}>
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-900 truncate max-w-[200px]">
                    {user.email}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 capitalize">
                      {user.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                      user.role === 'admin'
                        ? 'bg-purple-50 text-purple-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {user.isDeactivated ? (
                      <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
                        Nonaktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
                        Aktif
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {/* View details */}
                      <button
                        type="button"
                        onClick={() => handleViewDetails(user.id)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-500"
                        aria-label={`Lihat detail pengguna ${user.email}`}
                      >
                        {selectedUserId === user.id ? 'Tutup' : 'Detail'}
                      </button>

                      {/* Deactivate / reactivate */}
                      <button
                        type="button"
                        onClick={() => setDeactivateDialogUserId(user.id)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 ${
                          user.isDeactivated
                            ? 'border-green-300 bg-white text-green-700 hover:bg-green-50 focus:ring-green-500'
                            : 'border-red-300 bg-white text-red-700 hover:bg-red-50 focus:ring-red-500'
                        }`}
                        aria-label={user.isDeactivated ? `Aktifkan akun ${user.email}` : `Nonaktifkan akun ${user.email}`}
                      >
                        {user.isDeactivated ? 'Aktifkan' : 'Nonaktifkan'}
                      </button>
                    </div>
                  </td>
                </tr>

                {/* User details row */}
                {selectedUserId === user.id && (
                  <tr key={`${user.id}-details`} className="bg-gray-50">
                    <td colSpan={5} className="px-6 py-4">
                      {isLoadingDetails ? (
                        <p className="text-sm text-gray-500">Memuat detail...</p>
                      ) : userDetails ? (
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-2">
                            Undangan ({userDetails.invitations.length})
                          </p>
                          {userDetails.invitations.length === 0 ? (
                            <p className="text-sm text-gray-400">Belum ada undangan.</p>
                          ) : (
                            <ul className="space-y-1">
                              {userDetails.invitations.map((inv) => (
                                <li key={inv.id} className="flex items-center gap-3 text-sm">
                                  <span className="font-medium text-gray-800">{inv.title}</span>
                                  <span className="text-gray-400">/{inv.slug}</span>
                                  {inv.isPublished && (
                                    <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700">
                                      Aktif
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400">Gagal memuat detail.</p>
                      )}
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Deactivate confirmation dialog */}
      {deactivateDialogUserId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deactivate-dialog-title"
        >
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h3 id="deactivate-dialog-title" className="text-lg font-semibold text-gray-900">
              {users.find((u) => u.id === deactivateDialogUserId)?.isDeactivated
                ? 'Aktifkan Akun'
                : 'Nonaktifkan Akun'}
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              {users.find((u) => u.id === deactivateDialogUserId)?.isDeactivated
                ? 'Apakah Anda yakin ingin mengaktifkan kembali akun ini?'
                : 'Apakah Anda yakin ingin menonaktifkan akun ini? Pengguna tidak akan dapat login.'}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeactivateDialogUserId(null)}
                disabled={isDeactivating}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivate}
                disabled={isDeactivating}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isDeactivating ? 'Memproses...' : 'Konfirmasi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
