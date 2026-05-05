export const dynamic = 'force-dynamic'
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
 * Fetches the invitation, user plan, and current theme to determine
 * whether the user can publish (free users cannot publish premium themes).
 *
 * Requirements: 3.1–3.7, 18.1–18.5, 20.1–20.3
 */
export default async function EditorLayout({ children, params }: EditorLayoutProps) {
  const { invitationId } = await params

  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Load invitation data — RLS ensures only the owner can read it
  const { data: invitation, error } = await supabase
    .from('invitations')
    .select('id, title, slug, is_published, theme_id')
    .eq('id', invitationId)
    .maybeSingle()

  if (error || !invitation) {
    redirect('/dashboard')
  }

  // Determine if the current theme is premium (not free)
  let themeIsPremium = false
  if (invitation.theme_id) {
    const { data: theme } = await supabase
      .from('themes')
      .select('is_free')
      .eq('id', invitation.theme_id)
      .maybeSingle()
    themeIsPremium = theme ? !theme.is_free : false
  }

  // Free users cannot publish invitations that use a premium theme
  const userPlan: 'free' | 'premium' = user.user_metadata?.plan ?? 'free'
  const canPublish = userPlan === 'premium' || !themeIsPremium

  return (
    <div className="min-h-screen bg-ivory flex flex-col">
      <EditorNav
        invitationId={invitation.id}
        invitationTitle={invitation.title}
        invitationSlug={invitation.slug}
        isPublished={invitation.is_published}
        canPublish={canPublish}
        userPlan={userPlan}
      />

      <main
        className="flex-1 container mx-auto max-w-4xl px-4 py-8"
        id="editor-content"
      >
        {children}
      </main>
    </div>
  )
}

