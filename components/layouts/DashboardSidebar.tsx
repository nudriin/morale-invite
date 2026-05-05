'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Mail, LogOut, X } from 'lucide-react'
import { authService } from '@/lib/services/auth.service'

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

const navItems: NavItem[] = [
  {
    label: 'Undangan Saya',
    href: '/dashboard',
    icon: <Mail className="w-5 h-5" aria-hidden="true" />,
  },
]

interface DashboardSidebarProps {
  userEmail: string
  /** Controls whether the mobile sidebar overlay is open */
  mobileOpen?: boolean
  onMobileClose?: () => void
}

export default function DashboardSidebar({
  userEmail,
  mobileOpen = false,
  onMobileClose,
}: DashboardSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await authService.logout()
      router.push('/login')
    } catch {
      // Even if logout fails, redirect to login
      router.push('/login')
    } finally {
      setIsLoggingOut(false)
    }
  }

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard'
    }
    return pathname.startsWith(href)
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo / Brand */}
      <div className="flex items-center justify-between h-16 px-6 border-b border-dmc-163/20 flex-shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="font-serif text-lg font-semibold tracking-wide text-accent-ink">WeddingInvite</span>
        </Link>
        {/* Mobile close button */}
        {onMobileClose && (
          <button
            onClick={onMobileClose}
            className="lg:hidden p-1 rounded-md text-accent-mid hover:text-accent-ink hover:bg-accent-light/30 focus:outline-none focus:ring-2 focus:ring-accent"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onMobileClose}
            className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive(item.href)
                ? 'bg-accent-light text-accent-ink border-l-2 border-accent-dark'
                : 'text-accent-mid hover:bg-accent-light/40 hover:text-accent-ink'
            }`}
            aria-current={isActive(item.href) ? 'page' : undefined}
          >
            <span className={isActive(item.href) ? 'text-accent-dark' : 'text-accent-mid'}>
              {item.icon}
            </span>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* User profile + logout */}
      <div className="flex-shrink-0 border-t border-dmc-163/20 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-8 h-8 bg-accent-light flex items-center justify-center flex-shrink-0 border border-accent/20"
            aria-hidden="true"
          >
            <span className="text-accent-dark text-sm font-semibold font-serif">
              {userEmail.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-accent-mid truncate" title={userEmail}>
              {userEmail}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-accent-mid hover:bg-accent-light/40 hover:text-accent-ink transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-accent"
          aria-label="Sign out"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          {isLoggingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar — always visible on lg+ */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-cream border-r border-dmc-163/20 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar — slide-over overlay */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-accent-ink/50 z-40 lg:hidden"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-64 bg-cream border-r border-dmc-163/20 z-50 lg:hidden flex flex-col">
            {sidebarContent}
          </aside>
        </>
      )}
    </>
  )
}
