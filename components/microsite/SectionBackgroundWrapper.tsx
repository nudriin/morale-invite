'use client'

import React from 'react'
import type { Invitation } from '@/lib/types'
import type { ThemeConfig, SectionKey } from '@/lib/utils/theme'

interface SectionBackgroundWrapperProps {
  sectionKey: SectionKey
  theme: ThemeConfig
  invitation?: Partial<Invitation> // Made optional for sections that don't have it yet, but ideally passed
  children: React.ReactNode
  className?: string
  id?: string
  ariaLabel?: string
}

export default function SectionBackgroundWrapper({
  sectionKey,
  theme,
  invitation,
  children,
  className = '',
  id,
  ariaLabel,
}: SectionBackgroundWrapperProps) {
  // Resolve config: Invitation settings take precedence over theme default
  const userConfig = invitation?.settings?.sectionBackgrounds?.[sectionKey]
  const themeConfig = theme.sectionBackgrounds?.[sectionKey]
  const config = userConfig || themeConfig

  // If no config or type is color, fallback to theme surfaceColor or config.color
  if (!config || config.type === 'color') {
    return (
      <section
        id={id}
        className={className}
        aria-label={ariaLabel}
        style={{ backgroundColor: config?.color || theme.surfaceColor }}
      >
        {children}
      </section>
    )
  }

  // Resolve Image URL
  let imageUrl = config.imageUrl
  if (config.type === 'couple-photo') {
    imageUrl = invitation?.couplePhotoUrl || invitation?.settings?.coverImageUrl
  } else if (config.type === 'cover-photo') {
    imageUrl = invitation?.settings?.coverImageUrl
  }

  // If we couldn't resolve an image URL, fallback to color
  if (!imageUrl) {
    return (
      <section
        id={id}
        className={className}
        aria-label={ariaLabel}
        style={{ backgroundColor: theme.surfaceColor }}
      >
        {children}
      </section>
    )
  }

  return (
    <section
      id={id}
      className={`relative overflow-hidden ${className}`}
      aria-label={ariaLabel}
    >
      {/* Background Image Layer */}
      <div
        className="absolute -inset-10 bg-cover bg-center"
        style={{ 
          backgroundImage: `url(${imageUrl})`, 
          backgroundAttachment: config.backgroundAttachment === 'fixed' ? 'fixed' : 'scroll',
          filter: config.blurAmount ? `blur(${config.blurAmount}px)` : undefined
        }}
        aria-hidden="true"
      />

      {/* Overlay Layer */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: config.overlayColor || '#000000',
          opacity: config.overlayOpacity ?? 0.5,
        }}
        aria-hidden="true"
      />

      {/* Content Layer */}
      <div className="relative z-10">
        {children}
      </div>
    </section>
  )
}
