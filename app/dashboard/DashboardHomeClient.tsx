'use client'

import { useState } from 'react'
import CreateInvitationModal from '@/components/ui/CreateInvitationModal'

interface DashboardHomeClientProps {
  userId: string
}

/**
 * Thin client wrapper that owns the "Create Invitation" modal open/close state.
 * Rendered inside the server DashboardPage so the rest of the page stays static.
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 */
export default function DashboardHomeClient({ userId }: DashboardHomeClientProps) {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 transition-colors"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Buat Undangan Baru
      </button>

      <CreateInvitationModal
        userId={userId}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  )
}
