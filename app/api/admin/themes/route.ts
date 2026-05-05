import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

/**
 * POST /api/admin/themes
 * Create a new theme. Requires admin role.
 */
export async function POST(request: NextRequest) {
  // Verify the caller is an admin
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.user_metadata?.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const adminClient = createAdminClient()

  const { data, error } = await adminClient
    .from('themes')
    .insert({
      name: body.name,
      description: body.description ?? null,
      preview_image_url: body.previewImageUrl ?? null,
      is_free: body.isFree ?? false,
      is_active: body.isActive ?? true,
      config: body.config ?? {},
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Map DB row back to camelCase for the client
  return NextResponse.json({
    data: {
      id: data.id,
      name: data.name,
      description: data.description,
      previewImageUrl: data.preview_image_url,
      isFree: data.is_free,
      isActive: data.is_active,
      config: data.config,
      createdAt: data.created_at,
    },
  })
}
