import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

/** Shared admin auth check */
async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.user_metadata?.role !== 'admin') return null
  return user
}

/** Map camelCase body fields to snake_case DB columns */
function buildPayload(body: Record<string, unknown>): Record<string, unknown> {
  const payload: Record<string, unknown> = {}
  if (body.name !== undefined) payload.name = body.name
  if (body.description !== undefined) payload.description = body.description
  if (body.previewImageUrl !== undefined) payload.preview_image_url = body.previewImageUrl
  if (body.isFree !== undefined) payload.is_free = body.isFree
  if (body.isActive !== undefined) payload.is_active = body.isActive
  if (body.config !== undefined) payload.config = body.config
  return payload
}

/**
 * PUT /api/admin/themes/[themeId]
 * Full update of a theme (all fields). Requires admin role.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ themeId: string }> }
) {
  const { themeId } = await params

  const user = await requireAdmin()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const adminClient = createAdminClient()

  const payload = buildPayload(body)

  const { data, error } = await adminClient
    .from('themes')
    .update(payload)
    .eq('id', themeId)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!data) {
    return NextResponse.json({ error: 'Tema tidak ditemukan.' }, { status: 404 })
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

/**
 * PATCH /api/admin/themes/[themeId]
 * Partial update of a theme (e.g. toggle isActive). Requires admin role.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ themeId: string }> }
) {
  const { themeId } = await params

  const user = await requireAdmin()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }

  const body = await request.json()
  const adminClient = createAdminClient()

  const payload = buildPayload(body)

  const { data, error } = await adminClient
    .from('themes')
    .update(payload)
    .eq('id', themeId)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!data) {
    return NextResponse.json({ error: 'Tema tidak ditemukan.' }, { status: 404 })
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
