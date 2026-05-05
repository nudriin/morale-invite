import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import EditorNav from '@/components/layouts/EditorNav'

interface EditorLayoutProps {
  children: React.ReactNode
  params: Promise<{ invitationId: string }>
}

/**
 * Editor layout — Server Component.
 *
 * Fetches the invitation by ID using the server Supabase client (RLS ensures
 * only the owner can access it). Redirects to /dashboard if the invitation is
 * not found or the user is not authenticated.
 *
 * Renders the editor shell with:
 *  - EditorNav: sticky tab navigation (Couple Info, Events, Gallery,
 *               Love Story, Settings, Theme) + back-to-dashboard link
 *  - Main content area for the active editor section
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 18.1, 18.2, 18.3,
 *               18.4, 18.5, 20.1, 20.2, 20.3
 */
export default async function EditorLayout({ children, params }: EditorLayoutProps) {
  const { invitationId } = await params

  const supabase = await createClient()

  // Verify the user is authenticated
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Load invitation data — RLS ensures only the owner can read it
  const { data: invitation, error } = await supabase
    .from('invitations')
    .select('id, title, slug, is_published')
    .eq('id', invitationId)
    .maybeSingle()

  // Redirect to dashboard if invitation not found or access denied
  if (error || !invitation) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Sticky editor tab navigation */}
      <EditorNav
        invitationId={invitation.id}
        invitationTitle={invitation.title}
        invitationSlug={invitation.slug}
        isPublished={invitation.is_published}
      />

      {/* Editor content area */}
      <main
        className="flex-1 container mx-auto max-w-4xl px-4 py-8"
        id="editor-content"
      >
        {children}
      </main>
    </div>
  )
}
