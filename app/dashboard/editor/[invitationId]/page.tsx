import { redirect } from 'next/navigation'

interface EditorPageProps {
  params: Promise<{ invitationId: string }>
}

/**
 * Editor index page.
 *
 * Immediately redirects to the "couple" sub-route so that visiting
 * /dashboard/editor/[invitationId] always lands on the Couple Info tab.
 *
 * Requirements: 3.1, 20.3
 */
export default async function EditorPage({ params }: EditorPageProps) {
  const { invitationId } = await params
  redirect(`/dashboard/editor/${invitationId}/couple`)
}
