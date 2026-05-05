export const dynamic = 'force-dynamic'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardShell from '@/components/layouts/DashboardShell'

/**
 * Dashboard layout — Server Component.
 *
 * Verifies the user is authenticated (middleware also guards this route,
 * but we do a secondary check here to get the user email for the sidebar).
 * Renders the responsive shell with sidebar navigation.
 *
 * Requirements: All dashboard-related requirements (1.3, 10.x, 11.x, etc.)
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Redirect to login if not authenticated
  if (!user) {
    redirect('/login')
  }

  const userEmail = user.email ?? ''

  return (
    <DashboardShell userEmail={userEmail}>
      {children}
    </DashboardShell>
  )
}

