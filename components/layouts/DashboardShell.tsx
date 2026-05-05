'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu } from 'lucide-react'
import DashboardSidebar from './DashboardSidebar'

interface DashboardShellProps {
  userEmail: string
  children: React.ReactNode
}

/**
 * Client wrapper that owns the mobile sidebar open/close state.
 * On editor routes (/dashboard/editor/...) the sidebar is hidden
 * so EditorNav can take full control of the layout.
 */
export default function DashboardShell({ userEmail, children }: DashboardShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const pathname = usePathname()

  // Editor pages have their own full-page layout (EditorNav) — no sidebar needed
  const isEditorRoute = pathname?.includes('/dashboard/editor/')

  if (isEditorRoute) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-ivory">
      {/* Sidebar */}
      <DashboardSidebar
        userEmail={userEmail}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />

      {/* Main content area — offset by sidebar width on desktop */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <header className="lg:hidden sticky top-0 z-20 bg-cream border-b border-dmc-163/20 flex items-center h-14 px-4 gap-3">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 text-accent-mid hover:text-accent-ink hover:bg-accent-light/30 focus:outline-none focus:ring-2 focus:ring-accent"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="font-serif text-base font-semibold tracking-wide text-accent-ink">WeddingInvite</span>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6" id="main-content">
          {children}
        </main>
      </div>
    </div>
  )
}
