import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * PATCH /api/invitations/[id]/publish
 *
 * Toggles is_published on an invitation.
 * Enforces: free-tier users cannot publish invitations that use a premium theme.
 * Premium users can publish any theme.
 * Both tiers can always unpublish (set is_published = false).
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()

  // Auth check
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const isPublished: boolean = body.isPublished

  if (typeof isPublished !== 'boolean') {
    return NextResponse.json({ error: 'isPublished must be a boolean' }, { status: 400 })
  }

  // Fetch the invitation (RLS ensures ownership)
  const { data: invitation, error: invError } = await supabase
    .from('invitations')
    .select('id, user_id, theme_id, is_published')
    .eq('id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (invError || !invitation) {
    return NextResponse.json({ error: 'Undangan tidak ditemukan.' }, { status: 404 })
  }

  // Enforce premium-theme publish restriction for free users
  if (isPublished) {
    const userPlan: string = user.user_metadata?.plan ?? 'free'

    if (userPlan !== 'premium' && invitation.theme_id) {
      const { data: theme } = await supabase
        .from('themes')
        .select('is_free')
        .eq('id', invitation.theme_id)
        .maybeSingle()

      if (theme && !theme.is_free) {
        return NextResponse.json(
          {
            error: 'Tema premium tidak dapat dipublikasikan oleh pengguna Free. Upgrade ke Premium untuk mempublikasikan undangan ini.',
            code: 'PREMIUM_THEME_PUBLISH_BLOCKED',
          },
          { status: 403 }
        )
      }
    }
  }

  // Apply the update
  const { data: updated, error: updateError } = await supabase
    .from('invitations')
    .update({ is_published: isPublished })
    .eq('id', id)
    .select('id, is_published')
    .single()

  if (updateError || !updated) {
    return NextResponse.json({ error: 'Gagal memperbarui status publikasi.' }, { status: 500 })
  }

  return NextResponse.json({ data: { id: updated.id, isPublished: updated.is_published } })
}
