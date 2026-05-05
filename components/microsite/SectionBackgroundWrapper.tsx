'use client'

import React, { useState, useEffect } from 'react'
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
  style?: React.CSSProperties
}

export default function SectionBackgroundWrapper({
  sectionKey,
  theme,
  invitation,
  children,
  className = '',
  id,
  ariaLabel,
  style,
}: SectionBackgroundWrapperProps) {
  // SVG Paths for dividers
  const DIVIDER_PATHS = {
    wave: 'M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z',
    arch: 'M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z',
    slant: 'M1200 120L0 16.48V0h1200v120z',
  }

  const renderDivider = (type: 'none' | 'wave' | 'arch' | 'slant' | undefined, position: 'top' | 'bottom', color: string) => {
    if (!type || type === 'none') return null
    return (
      <div 
        className={`absolute left-0 w-full overflow-hidden leading-none z-20 pointer-events-none ${position === 'top' ? 'top-0' : 'bottom-0 rotate-180'}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-[30px] sm:h-[45px] md:h-[60px] block" style={{ fill: color || '#ffffff' }}>
          <path d={DIVIDER_PATHS[type as keyof typeof DIVIDER_PATHS]}></path>
        </svg>
      </div>
    )
  }
  // Resolve config: Invitation settings take precedence over theme default
  const userConfig = invitation?.settings?.sectionBackgrounds?.[sectionKey]
  const themeConfig = theme.sectionBackgrounds?.[sectionKey]
  const config = userConfig || themeConfig

  // Handle Gallery Slideshow
  const [slideIndex, setSlideIndex] = useState(0)
  const galleryPhotos = invitation?.galleries?.filter(g => g.mediaType === 'photo' && g.mediaUrl) || []

  useEffect(() => {
    if (config?.type !== 'gallery-slideshow' || galleryPhotos.length <= 1) return
    const timer = setInterval(() => {
      setSlideIndex(prev => (prev + 1) % galleryPhotos.length)
    }, config?.slideshowInterval || 3000)
    return () => clearInterval(timer)
  }, [config?.type, config?.slideshowInterval, galleryPhotos.length])

  // If no config or type is color, fallback to theme surfaceColor or config.color
  if (!config || config.type === 'color') {
    return (
      <section
        id={id}
        className={`relative overflow-hidden ${className}`}
        aria-label={ariaLabel}
        style={{ ...style, backgroundColor: config?.color || theme.surfaceColor }}
      >
        {renderDivider(config?.dividerTop, 'top', config?.dividerColor || '#ffffff')}
        <div className="relative z-10">{children}</div>
        {renderDivider(config?.dividerBottom, 'bottom', config?.dividerColor || '#ffffff')}
      </section>
    )
  }

  // Removed hooks from here

  if (config.type === 'gallery-slideshow' && galleryPhotos.length > 0) {
    return (
      <section
        id={id}
        className={`relative overflow-hidden ${className}`}
        aria-label={ariaLabel}
        style={style}
      >
        {/* Slideshow Layers */}
        {galleryPhotos.map((photo, index) => (
          <div
            key={photo.id}
            className="absolute -inset-10 bg-cover bg-center transition-opacity duration-1000 ease-in-out"
            style={{ 
              backgroundImage: `url(${photo.mediaUrl})`, 
              backgroundAttachment: config.backgroundAttachment === 'fixed' ? 'fixed' : 'scroll',
              filter: config.blurAmount ? `blur(${config.blurAmount}px)` : undefined,
              opacity: index === slideIndex ? 1 : 0,
              zIndex: 0
            }}
            aria-hidden="true"
          />
        ))}

        {/* Overlay Layer */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundColor: config.overlayColor || '#000000',
            opacity: config.overlayOpacity ?? 0.5,
          }}
          aria-hidden="true"
        />

        {/* Top Divider */}
        {renderDivider(config.dividerTop, 'top', config.dividerColor || '#ffffff')}

        {/* Content Layer */}
        <div className="relative z-10">
          {children}
        </div>

        {/* Bottom Divider */}
        {renderDivider(config.dividerBottom, 'bottom', config.dividerColor || '#ffffff')}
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
        className={`relative overflow-hidden ${className}`}
        aria-label={ariaLabel}
        style={{ ...style, backgroundColor: theme.surfaceColor }}
      >
        {renderDivider(config.dividerTop, 'top', config.dividerColor || '#ffffff')}
        <div className="relative z-10">{children}</div>
        {renderDivider(config.dividerBottom, 'bottom', config.dividerColor || '#ffffff')}
      </section>
    )
  }

  return (
    <section
      id={id}
      className={`relative overflow-hidden ${className}`}
      aria-label={ariaLabel}
      style={style}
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

      {/* Top Divider */}
      {renderDivider(config.dividerTop, 'top', config.dividerColor || '#ffffff')}

      {/* Content Layer */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Bottom Divider */}
      {renderDivider(config.dividerBottom, 'bottom', config.dividerColor || '#ffffff')}
    </section>
  )
}
