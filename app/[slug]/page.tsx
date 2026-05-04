import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import type { GlobalSettings } from '@/lib/types'

interface MicrositePageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: MicrositePageProps): Promise<Metadata> {
  const supabase = await createClient()

  const { data: invitation } = await supabase
    .from('invitations')
    .select('*')
    .eq('slug', params.slug)
    .eq('is_published', true)
    .single()

  if (!invitation) {
    return { title: 'Invitation Not Found' }
  }

  const settings = invitation.settings as GlobalSettings

  return {
    title: invitation.title,
    description:
      settings.openingMessage ||
      `Wedding invitation for ${invitation.mempelai1_name} & ${invitation.mempelai2_name}`,
    openGraph: {
      title: invitation.title,
      description:
        settings.openingMessage ||
        `Wedding invitation for ${invitation.mempelai1_name} & ${invitation.mempelai2_name}`,
      images: [
        {
          url: settings.coverImageUrl || invitation.couple_photo_url || '/default-og-image.jpg',
          width: 1200,
          height: 630,
          alt: `${invitation.mempelai1_name} & ${invitation.mempelai2_name}`,
        },
      ],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: invitation.title,
      description:
        settings.openingMessage ||
        `Wedding invitation for ${invitation.mempelai1_name} & ${invitation.mempelai2_name}`,
      images: [settings.coverImageUrl || invitation.couple_photo_url || '/default-og-image.jpg'],
    },
  }
}

export default async function MicrositePage({ params }: MicrositePageProps) {
  const supabase = await createClient()

  const { data: invitation } = await supabase
    .from('invitations')
    .select('*')
    .eq('slug', params.slug)
    .eq('is_published', true)
    .single()

  if (!invitation) {
    notFound()
  }

  return (
    <main>
      {/* Microsite content will be rendered here in future tasks */}
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold">{invitation.title}</h1>
          <p className="mt-2 text-lg text-gray-600">
            {invitation.mempelai1_name} &amp; {invitation.mempelai2_name}
          </p>
        </div>
      </div>
    </main>
  )
}
