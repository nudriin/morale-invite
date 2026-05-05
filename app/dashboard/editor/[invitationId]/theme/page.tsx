export const dynamic = 'force-dynamic'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ThemeSelector from '@/components/forms/ThemeSelector'

interface ThemePageProps {
  params: Promise<{ invitationId: string }>
}

/**
 * Theme selector editor page — Server Component.
 * Requirements: 12.1, 12.2, 12.3, 12.4, 12.5
 */
export default async function ThemePage({ params }: ThemePageProps) {
  const { invitationId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) notFound()

  // Fetch invitation to get current theme_id
  const { data: inv, error: invError } = await supabase
    .from('invitations')
    .select('id, theme_id')
    .eq('id', invitationId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (invError || !inv) notFound()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Pilih Tema</h1>
        <p className="mt-1 text-sm text-gray-500">
          Pilih tema visual untuk undangan Anda.
        </p>
      </div>

      <div className="rounded-2xl bg-white shadow-sm border border-gray-100 p-6 sm:p-8">
        <ThemeSelector
          invitationId={invitationId}
          initialThemeId={inv.theme_id ?? null}
          userPlan={user.user_metadata?.plan ?? 'free'}
        />
      </div>
    </div>
  )
}

