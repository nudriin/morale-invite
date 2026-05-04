import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

/**
 * Admin layout — Server Component.
 *
 * Checks admin role from user metadata and redirects non-admins to dashboard.
 * Renders admin navigation menu.
 *
 * Requirement 16.1
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Redirect unauthenticated users
  if (!user) {
    redirect('/login')
  }

  // Check admin role from user_metadata — Requirement 16.1
  const isAdmin = user.user_metadata?.role === 'admin'
  if (!isAdmin) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin top navigation */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                Admin
              </span>
              <span className="text-sm font-semibold text-gray-900">
                Digital Wedding Invitation
              </span>
            </div>

            {/* Navigation links */}
            <nav className="flex items-center gap-6" aria-label="Admin navigation">
              <Link
                href="/admin"
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/admin/users"
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                Pengguna
              </Link>
              <Link
                href="/admin/themes"
                className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                Tema
              </Link>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
              >
                ← Dashboard
              </Link>
            </nav>

            {/* User info */}
            <div className="text-xs text-gray-500 truncate max-w-[200px]">
              {user.email}
            </div>
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
