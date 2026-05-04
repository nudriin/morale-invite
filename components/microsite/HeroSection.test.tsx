/**
 * Tests for HeroSection microsite component
 * Requirements: 3.1, 3.2, 9.2, 9.8, 12.4, 12.5, 13.3, 13.5
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import HeroSection from './HeroSection'
import type { Invitation } from '@/lib/types'

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock('next/image', () => ({
  default: vi.fn(({ src, alt, ...rest }: { src: string; alt: string; [key: string]: unknown }) => (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img src={src} alt={alt} {...rest} />
  )),
}))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeInvitation(overrides: Partial<Invitation> = {}): Invitation {
  return {
    id: 'inv-1',
    userId: 'user-1',
    slug: 'budi-ani',
    title: 'Pernikahan Budi & Ani',
    themeId: null,
    isPublished: true,
    mempelai1Name: 'Budi Santoso',
    mempelai2Name: 'Ani Rahayu',
    subtitle: 'Putra dari Bapak Hendra & Ibu Sari',
    couplePhotoUrl: null,
    socialMedia: {},
    settings: {
      language: 'id',
      headingFont: 'Playfair Display',
      contentFont: 'Inter',
      fontSize: 'medium',
      coverImageUrl: '',
      openingMessage: 'Dengan penuh rasa syukur',
      closingMessage: 'Terima kasih',
      whatsappTemplate: '',
    },
    musicConfig: { source: 'library', libraryTrackId: null, youtubeVideoId: null },
    commentsEnabled: true,
    commentsPublic: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('HeroSection', () => {
  it('renders mempelai1Name', () => {
    render(<HeroSection invitation={makeInvitation()} />)
    expect(screen.getByText('Budi Santoso')).toBeInTheDocument()
  })

  it('renders mempelai2Name', () => {
    render(<HeroSection invitation={makeInvitation()} />)
    expect(screen.getByText('Ani Rahayu')).toBeInTheDocument()
  })

  it('renders "&" between couple names', () => {
    render(<HeroSection invitation={makeInvitation()} />)
    expect(screen.getByText('&')).toBeInTheDocument()
  })

  it('renders subtitle when present', () => {
    render(<HeroSection invitation={makeInvitation()} />)
    expect(screen.getByText('Putra dari Bapak Hendra & Ibu Sari')).toBeInTheDocument()
  })

  it('does not render subtitle when null', () => {
    render(<HeroSection invitation={makeInvitation({ subtitle: null })} />)
    expect(screen.queryByText('Putra dari Bapak Hendra & Ibu Sari')).not.toBeInTheDocument()
  })

  it('renders cover image when coverImageUrl is set', () => {
    const invitation = makeInvitation({
      settings: {
        language: 'id',
        headingFont: 'Playfair Display',
        contentFont: 'Inter',
        fontSize: 'medium',
        coverImageUrl: 'https://example.com/cover.jpg',
        openingMessage: '',
        closingMessage: '',
        whatsappTemplate: '',
      },
    })
    render(<HeroSection invitation={invitation} />)
    const img = screen.getByAltText('Foto Budi Santoso & Ani Rahayu')
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('src', 'https://example.com/cover.jpg')
  })

  it('renders couplePhotoUrl as fallback when coverImageUrl is empty', () => {
    const invitation = makeInvitation({
      couplePhotoUrl: 'https://example.com/couple.jpg',
    })
    render(<HeroSection invitation={invitation} />)
    const img = screen.getByAltText('Foto Budi Santoso & Ani Rahayu')
    expect(img).toHaveAttribute('src', 'https://example.com/couple.jpg')
  })

  it('does not render image when no cover or couple photo', () => {
    render(<HeroSection invitation={makeInvitation({ couplePhotoUrl: null })} />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('applies headingFont from settings', () => {
    const invitation = makeInvitation({
      settings: {
        language: 'id',
        headingFont: 'Great Vibes',
        contentFont: 'Inter',
        fontSize: 'medium',
        coverImageUrl: '',
        openingMessage: '',
        closingMessage: '',
        whatsappTemplate: '',
      },
    })
    render(<HeroSection invitation={invitation} />)
    // The heading container should have the font family applied
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading.closest('[style]')).toHaveStyle({ fontFamily: 'Great Vibes' })
  })
})
