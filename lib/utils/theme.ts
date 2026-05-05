/**
 * Theme utilities — maps theme config JSON to CSS custom properties
 * and Tailwind-compatible class names for microsite rendering.
 *
 * All section-level style keys follow the pattern:
 *   <sectionName>Style  — controls layout/variant of that section
 *   cardShape           — global card border-radius token
 *   sectionHeaderStyle  — global section header style
 *   sections            — ordered list of sections to render (theme default)
 */

// ---------------------------------------------------------------------------
// Section key union
// ---------------------------------------------------------------------------

export type SectionKey =
  | 'hero'
  | 'couple'
  | 'events'
  | 'gallery'
  | 'loveStory'
  | 'gift'
  | 'rsvp'
  | 'comments'
  | 'thankYou'

// ---------------------------------------------------------------------------
// Section Background
// ---------------------------------------------------------------------------

export interface SectionBackgroundConfig {
  type: 'color' | 'image' | 'couple-photo' | 'cover-photo' | 'gallery-slideshow'
  color?: string
  imageUrl?: string
  backgroundAttachment?: 'fixed' | 'scroll'
  overlayColor?: string
  overlayOpacity?: number
  blurAmount?: number
  
  // Dividers
  dividerTop?: 'none' | 'wave' | 'arch' | 'slant'
  dividerBottom?: 'none' | 'wave' | 'arch' | 'slant'
  dividerColor?: string
  /**
   * Interval for gallery-slideshow in milliseconds (default: 3000)
   */
  slideshowInterval?: number
}

// ---------------------------------------------------------------------------
// ThemeConfig
// ---------------------------------------------------------------------------

export interface ThemeConfig {
  // ── Layout ────────────────────────────────────────────────────────────────
  layout?: 'classic' | 'split-panel' | 'centered' | 'full-bleed'

  // ── Colors ────────────────────────────────────────────────────────────────
  primaryColor?: string
  secondaryColor?: string
  accentColor?: string
  backgroundColor?: string
  surfaceColor?: string
  surfaceContainerColor?: string
  textColor?: string
  mutedColor?: string
  outlineColor?: string

  // ── Typography ────────────────────────────────────────────────────────────
  headingFont?: string
  contentFont?: string

  // ── Hero section ──────────────────────────────────────────────────────────
  backgroundStyle?: string
  heroStyle?:
    | 'default'
    | 'split-photo'
    | 'arch-frame'
    | 'full-bleed-photo'
    | 'stitch-olive'
    | 'wave-overlay'
    | 'ivory-silk'

  // ── Couple section ────────────────────────────────────────────────────────
  /**
   * Controls the layout variant of the couple/mempelai section.
   *
   * - 'pill-cards'      Tall pill-shaped cards with blurred photo background
   *                     (Elliott Wave / Ivory Silk style)
   * - 'portrait-row'    Side-by-side portrait photos with thin border,
   *                     name and details below each photo
   * - 'stacked-center'  Each person displayed full-width, vertically stacked,
   *                     centered — good for single-column mobile layouts
   * - 'horizontal-card' Landscape card: photo on the left, text on the right
   */
  coupleStyle?: 'pill-cards' | 'portrait-row' | 'stacked-center' | 'horizontal-card'

  // ── Events section ────────────────────────────────────────────────────────
  /**
   * Controls the layout variant of the events/jadwal section.
   *
   * - 'card-centered'   White card centered with countdown timer (current default)
   * - 'timeline-left'   Vertical line on the left, event cards on the right
   * - 'minimal-list'    Clean list with only thin dividers, no card chrome
   * - 'split-date'      Large date on the left, event details on the right
   *                     (editorial / magazine style)
   */
  eventsStyle?: 'card-centered' | 'timeline-left' | 'minimal-list' | 'split-date'

  // ── Love Story section ────────────────────────────────────────────────────
  /**
   * Controls the timeline layout of the love story section.
   *
   * - 'alternating'     Entries alternate left/right (desktop-friendly)
   * - 'left-aligned'    All entries on the right, dot on the left
   * - 'centered-dots'   Centered vertical line, content below each dot
   * - 'cards-only'      No timeline line, just a 2-col card grid
   * - 'top-dot'         Dot sits above each card, single column
   *                     (Ivory Silk / mobile-first style)
   */
  loveStoryStyle?:
    | 'alternating'
    | 'left-aligned'
    | 'centered-dots'
    | 'cards-only'
    | 'top-dot'

  // ── Gallery section ───────────────────────────────────────────────────────
  /**
   * Controls the photo grid layout of the gallery section.
   *
   * - 'grid-2'          2-column square grid (default)
   * - 'grid-3'          3-column square grid
   * - 'masonry'         Alternating aspect-ratio masonry columns
   * - 'single-column'   Full-width stacked photos (aspect-video)
   * - 'carousel'        Horizontal scroll strip
   */
  galleryLayout?: 'grid-2' | 'grid-3' | 'masonry' | 'single-column' | 'carousel'

  // ── Gift section ──────────────────────────────────────────────────────────
  /**
   * Controls the visual style of the gift/rekening section.
   *
   * - 'atm-card'        ATM-card visual with chip, bank logo, masked number,
   *                     account name, and tap-to-copy button (mobile-first)
   * - 'simple-list'     Plain list: bank name, account number, account name
   */
  giftStyle?: 'atm-card' | 'simple-list'

  /**
   * Whether to show the gift section.
   * Defaults to false — must be explicitly enabled per invitation.
   */
  showGift?: boolean

  // ── Global card shape ─────────────────────────────────────────────────────
  /**
   * Global border-radius token applied to all section cards.
   *
   * - 'rounded'   8px  (default, approachable)
   * - 'pill'      9999px (very rounded, soft)
   * - 'sharp'     0px  (editorial, no radius)
   * - 'arch'      arch top: 50% 50% 0 0 / 30% 30% 0 0
   */
  cardShape?: 'rounded' | 'pill' | 'sharp' | 'arch'

  // ── Global card background ────────────────────────────────────────────────
  /**
   * Global background style applied to all section cards.
   *
   * - 'solid'        Solid surfaceContainerColor (default)
   * - 'glass'        Frosted glass: white/10 fill + backdrop-blur-md
   * - 'glass-dark'   Dark frosted glass: black/20 fill + backdrop-blur-md
   * - 'transparent'  Fully transparent, only border visible
   * - 'outline'      Transparent fill, primary-colored border
   */
  cardBackground?: 'solid' | 'glass' | 'glass-dark' | 'transparent' | 'outline'

  // ── Section header style ──────────────────────────────────────────────────
  /**
   * Controls the visual style of section headers across all sections.
   *
   * - 'centered-serif'  Small uppercase label + large serif title + fade line
   * - 'ornament-line'   Thin lines flanking a center ornament/glyph
   * - 'left-aligned'    Left-aligned label + title, editorial style
   */
  sectionHeaderStyle?: 'centered-serif' | 'ornament-line' | 'left-aligned'

  // ── Section background ────────────────────────────────────────────────────
  sectionBackgrounds?: Partial<Record<SectionKey, SectionBackgroundConfig>>

  // ── Section visibility toggles ────────────────────────────────────────────
  showCountdown?: boolean
  showLoveStory?: boolean
  showGallery?: boolean
  showCouple?: boolean
  showThankYou?: boolean

  // ── Section order (theme default) ────────────────────────────────────────
  /**
   * Ordered list of section keys to render.
   * This is the theme's default order.
   * Can be overridden per-invitation via invitation.sectionOrder.
   * Omit to use the application DEFAULT_SECTION_ORDER.
   */
  sections?: SectionKey[]

  // ── Misc ──────────────────────────────────────────────────────────────────
  coupleNameStyle?: string
  dividerStyle?: string
  cardStyle?: 'flat' | 'bordered' | 'glass'
  countdownStyle?: string
  rsvpStyle?: string
  colorScheme?: string
  overlayOpacity?: number
  borderRadius?: string
  sectionSpacing?: 'compact' | 'comfortable' | 'spacious'
  darkMode?: boolean
  goldAccents?: boolean
  archMotif?: boolean
  timelineStyle?: string
  /** Wave overlay color (hex). Defaults to white. */
  waveColor?: string
}

// ---------------------------------------------------------------------------
// Default section order
// ---------------------------------------------------------------------------

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  'hero',
  'couple',
  'events',
  'loveStory',
  'gallery',
  'gift',
  'rsvp',
  'comments',
  'thankYou',
]

// ---------------------------------------------------------------------------
// Card shape → CSS border-radius helper
// ---------------------------------------------------------------------------

/**
 * Returns the CSS border-radius value for a given cardShape token.
 * Used by section components to apply consistent card shapes.
 */
export function cardShapeRadius(shape: ThemeConfig['cardShape']): string {
  switch (shape) {
    case 'pill':    return '9999px'
    case 'sharp':   return '0px'
    case 'arch':    return '9999px 9999px 0.5rem 0.5rem'
    case 'rounded':
    default:        return '0.5rem'
  }
}

export function innerCardRadius(shape: ThemeConfig['cardShape']): string {
  switch (shape) {
    case 'pill':    return '9999px'
    case 'sharp':   return '0px'
    case 'arch':    return '9999px 9999px 0.25rem 0.25rem'
    case 'rounded':
    default:        return '0.25rem'
  }
}

// ---------------------------------------------------------------------------
// Card background → CSS style helper
// ---------------------------------------------------------------------------

/**
 * Returns inline CSS style object for a card's background based on the
 * cardBackground token. Pass the theme's surfaceContainerColor and
 * outlineColor for solid/outline fallbacks.
 *
 * Usage:
 *   <div style={{ ...cardBgStyle(theme.cardBackground, container, outline), borderRadius: cardRadius }}>
 */
export function cardBgStyle(
  bg: ThemeConfig['cardBackground'],
  containerColor: string,
  outlineColor: string,
  primaryColor?: string,
): React.CSSProperties {
  switch (bg) {
    case 'glass':
      return {
        backgroundColor: 'rgba(255,255,255,0.12)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: `1px solid rgba(255,255,255,0.2)`,
      }
    case 'glass-dark':
      return {
        backgroundColor: 'rgba(0,0,0,0.22)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: `1px solid rgba(255,255,255,0.1)`,
      }
    case 'transparent':
      return {
        backgroundColor: 'transparent',
        border: `1px solid ${outlineColor}30`,
      }
    case 'outline':
      return {
        backgroundColor: 'transparent',
        border: `1.5px solid ${primaryColor ?? outlineColor}`,
      }
    case 'solid':
    default:
      return {
        backgroundColor: containerColor,
        border: `1px solid ${outlineColor}30`,
      }
  }
}

// ---------------------------------------------------------------------------
// CSS custom properties
// ---------------------------------------------------------------------------

/**
 * Convert a theme config object into CSS custom properties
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

/**
 * Resolve the final section render order for a microsite.
 *
 * Priority:
 *   1. invitation.sectionOrder  (user drag-reorder from dashboard)
 *   2. theme.sections           (theme default order)
 *   3. DEFAULT_SECTION_ORDER    (application fallback)
 */
export function resolveSectionOrder(
  invitationSectionOrder: SectionKey[] | null | undefined,
  themeSections: SectionKey[] | undefined,
): SectionKey[] {
  if (invitationSectionOrder && invitationSectionOrder.length > 0) {
    return invitationSectionOrder
  }
  if (themeSections && themeSections.length > 0) {
    return themeSections
  }
  return DEFAULT_SECTION_ORDER
}
