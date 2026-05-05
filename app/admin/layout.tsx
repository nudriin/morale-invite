export const dynamic = 'force-dynamic'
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
    <div className="min-h-screen bg-ivory">
      {/* Admin top navigation */}
      <header className="bg-cream border-b border-dmc-163/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center border border-accent/30 bg-accent-light px-2.5 py-0.5 text-xs font-medium text-accent-dark tracking-wide">
                Admin
              </span>
              <span className="font-serif text-base font-semibold tracking-wide text-accent-ink">
                WeddingInvite
              </span>
            </div>

            {/* Navigation links */}
            <nav className="flex items-center gap-6" aria-label="Admin navigation">
              <Link href="/admin" className="text-sm text-accent-mid hover:text-accent-ink transition-colors">
                Dashboard
              </Link>
              <Link href="/admin/users" className="text-sm text-accent-mid hover:text-accent-ink transition-colors">
                Pengguna
              </Link>
              <Link href="/admin/themes" className="text-sm text-accent-mid hover:text-accent-ink transition-colors">
                Tema
              </Link>
              <Link href="/dashboard" className="text-sm text-accent-mid/60 hover:text-accent-mid transition-colors">
                ← Dashboard
              </Link>
            </nav>

            {/* User info */}
            <div className="text-xs text-accent-mid truncate max-w-[200px]">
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

