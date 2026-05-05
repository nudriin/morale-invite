/**
 * SectionHeader — reusable section header component.
 *
 * Supports three style variants controlled by theme.sectionHeaderStyle:
 *
 *   'centered-serif'  Small uppercase label + large serif italic title
 *                     + fade-out horizontal line below (default)
 *
 *   'ornament-line'   Thin lines flanking a center ornament glyph,
 *                     title above the ornament line
 *
 *   'left-aligned'    Left-aligned label + title, editorial / magazine style,
 *                     no decorative line
 *
 * Mobile-first: all variants are designed for 360–430px screens.
 */

interface SectionHeaderProps {
  /** Small uppercase label above the title, e.g. "Perjalanan Kami" */
  label?: string
  /** Main section title, e.g. "Kisah Cinta" */
  title: string
  style?: 'centered-serif' | 'ornament-line' | 'left-aligned'
  primaryColor: string
  secondaryColor: string
  headingFont: string
  bodyFont: string
  className?: string
}

export default function SectionHeader({
  label,
  title,
  style = 'centered-serif',
  primaryColor,
  secondaryColor,
  headingFont,
  bodyFont,
  className = '',
}: SectionHeaderProps) {

  // ── Centered Serif (default) ───────────────────────────────────────────────
  if (style === 'centered-serif') {
    return (
      <div className={`text-center space-y-2 ${className}`}>
        {label && (
          <p
            className="text-xs tracking-[0.25em] uppercase"
            style={{ color: secondaryColor, fontFamily: `"${bodyFont}", sans-serif` }}
          >
            {label}
          </p>
        )}
        <h2
          className="text-3xl font-light italic"
          style={{ fontFamily: `"${headingFont}", Georgia, serif`, color: primaryColor }}
        >
          {title}
        </h2>
        {/* Fade-out line */}
        <div
          className="mx-auto w-24 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${secondaryColor}80, transparent)`,
          }}
          aria-hidden="true"
        />
      </div>
    )
  }

  // ── Ornament Line ──────────────────────────────────────────────────────────
  if (style === 'ornament-line') {
    return (
      <div className={`text-center space-y-3 ${className}`}>
        {label && (
          <p
            className="text-xs tracking-[0.25em] uppercase"
            style={{ color: secondaryColor, fontFamily: `"${bodyFont}", sans-serif` }}
          >
            {label}
          </p>
        )}
        <h2
          className="text-3xl font-light italic"
          style={{ fontFamily: `"${headingFont}", Georgia, serif`, color: primaryColor }}
        >
          {title}
        </h2>
        {/* Ornament line: thin lines + center glyph */}
        <div className="flex items-center justify-center gap-3" aria-hidden="true">
          <div
            className="flex-1 h-px max-w-[80px]"
            style={{ background: `linear-gradient(to right, transparent, ${secondaryColor}60)` }}
          />
          <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            {/* Diamond ornament */}
            <path
              d="M8 1L10.5 6.5L16 8L10.5 9.5L8 15L5.5 9.5L0 8L5.5 6.5L8 1Z"
              fill={secondaryColor}
              opacity="0.55"
            />
          </svg>
          <div
            className="flex-1 h-px max-w-[80px]"
            style={{ background: `linear-gradient(to left, transparent, ${secondaryColor}60)` }}
          />
        </div>
      </div>
    )
  }

  // ── Left Aligned ───────────────────────────────────────────────────────────
  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <p
          className="text-xs tracking-[0.2em] uppercase"
          style={{ color: secondaryColor, fontFamily: `"${bodyFont}", sans-serif` }}
        >
          {label}
        </p>
      )}
      <h2
        className="text-3xl font-light italic"
        style={{ fontFamily: `"${headingFont}", Georgia, serif`, color: primaryColor }}
      >
        {title}
      </h2>
      {/* Short left-anchored accent line */}
      <div
        className="w-12 h-0.5 mt-1"
        style={{ backgroundColor: secondaryColor, opacity: 0.5 }}
        aria-hidden="true"
      />
    </div>
  )
}
