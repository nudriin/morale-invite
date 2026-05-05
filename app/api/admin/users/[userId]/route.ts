import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

/**
 * PATCH /api/admin/users/[userId]
 * Deactivate or reactivate a user account.
 * Requires admin role.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params

  // Verify the caller is an admin
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.user_metadata?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const { action } = body // 'deactivate' | 'reactivate'

  const adminClient = createAdminClient()

  const { error } = await adminClient.auth.admin.updateUserById(userId, {
    ban_duration: action === 'deactivate' ? '876600h' : 'none',
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

/**
 * GET /api/admin/users/[userId]
 * Get user details including their invitations.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params

  // Verify the caller is an admin
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.user_metadata?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const adminClient = createAdminClient()

  const { data: userData, error: userError } = await adminClient.auth.admin.getUserById(userId)

  if (userError || !userData.user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // Get user's invitations
  const { data: invitations } = await adminClient
    .from('invitations')
    .select('id, slug, title, is_published, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  return NextResponse.json({
    user: userData.user,
    invitations: invitations ?? [],
  })
}
