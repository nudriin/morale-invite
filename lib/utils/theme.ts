/**
 * Theme utilities — maps theme config JSON to CSS custom properties
 * and Tailwind-compatible class names for microsite rendering.
 */

export interface ThemeConfig {
  layout?: 'classic' | 'split-panel' | 'centered' | 'full-bleed'
  primaryColor?: string
  secondaryColor?: string
  accentColor?: string
  backgroundColor?: string
  surfaceColor?: string
  surfaceContainerColor?: string
  textColor?: string
  mutedColor?: string
  outlineColor?: string
  headingFont?: string
  contentFont?: string
  backgroundStyle?: string
  heroStyle?: 'default' | 'split-photo' | 'arch-frame' | 'full-bleed-photo' | 'stitch-olive' | 'wave-overlay'
  coupleNameStyle?: string
  dividerStyle?: string
  cardStyle?: 'flat' | 'bordered' | 'glass'
  countdownStyle?: string
  rsvpStyle?: string
  colorScheme?: string
  overlayOpacity?: number
  borderRadius?: string
  sectionSpacing?: 'compact' | 'comfortable' | 'spacious'
  /** Ordered list of section keys to render. Omit to use default order. */
  sections?: Array<'hero' | 'couple' | 'events' | 'gallery' | 'loveStory' | 'rsvp' | 'comments' | 'thankYou'>
  showCountdown?: boolean
  showLoveStory?: boolean
  showGallery?: boolean
  showCouple?: boolean
  showThankYou?: boolean
  darkMode?: boolean
  goldAccents?: boolean
  archMotif?: boolean
  timelineStyle?: string
  /** Timeline style for love story section */
  loveStoryStyle?: 'alternating' | 'left-aligned' | 'centered-dots' | 'cards-only'
  /** Gallery layout style */
  galleryLayout?: 'grid-2' | 'grid-3' | 'masonry' | 'single-column' | 'carousel'
  /** Wave overlay color (hex). Defaults to white. */
  waveColor?: string
}

/**
 * Convert a theme config object into CSS custom properties string
 * to be injected as a style attribute on the microsite root element.
 */
export function themeToCssVars(config: ThemeConfig): Record<string, string> {
  const vars: Record<string, string> = {}

  if (config.primaryColor)    vars['--theme-primary']    = config.primaryColor
  if (config.secondaryColor)  vars['--theme-secondary']  = config.secondaryColor
  if (config.accentColor)     vars['--theme-accent']     = config.accentColor
  if (config.backgroundColor) vars['--theme-bg']         = config.backgroundColor
  if (config.textColor)       vars['--theme-text']       = config.textColor
  if (config.mutedColor)      vars['--theme-muted']      = config.mutedColor
  if (config.headingFont)     vars['--theme-heading-font'] = `"${config.headingFont}", Georgia, serif`
  if (config.contentFont)     vars['--theme-content-font'] = `"${config.contentFont}", system-ui, sans-serif`
  if (config.overlayOpacity !== undefined) vars['--theme-overlay'] = String(config.overlayOpacity)

  return vars
}

/**
 * Returns the CSS variable string for inline style injection.
 */
export function themeVarsToStyle(vars: Record<string, string>): React.CSSProperties {
  return vars as React.CSSProperties
}

/**
 * Determine if a theme uses a dark background.
 */
export function isDarkTheme(config: ThemeConfig): boolean {
  return config.darkMode === true || config.backgroundStyle === 'dark-forest'
}

/**
 * Get section background class based on theme and alternating index.
 */
export function getSectionBg(config: ThemeConfig, alternate = false): string {
  if (isDarkTheme(config)) {
    return alternate ? 'bg-[var(--theme-bg)] opacity-90' : 'bg-[var(--theme-bg)]'
  }
  return alternate ? 'bg-[var(--theme-secondary)]' : 'bg-[var(--theme-bg)]'
}
