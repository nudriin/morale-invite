-- ============================================================================
-- Olive Garden Premium Theme
-- Based on Google Stitch design system:
--   - Fonts: Noto Serif (headings) + Manrope (body)
--   - Colors: Olive primary (#424b2e), amber secondary (#735a35), cream bg (#fbf9f4)
--   - Hero: full-bleed photo + gradient overlay + frosted arch greeting card
--   - Cards: left-border accent, rounded-xl
--   - Inputs: borderless underline style
--   - CTA: rounded-full pill buttons
-- ============================================================================

INSERT INTO themes (name, description, is_free, is_active, config) VALUES
(
  'Olive Garden',
  'Tema premium elegan dengan nuansa olive hijau dan krem hangat. Foto penuh layar dengan kartu sambutan frosted glass, tipografi Noto Serif yang klasik, dan detail amber yang mewah.',
  false,
  true,
  '{
    "layout": "centered",
    "heroStyle": "stitch-olive",
    "primaryColor": "#424b2e",
    "secondaryColor": "#735a35",
    "accentColor": "#5a6344",
    "backgroundColor": "#fbf9f4",
    "surfaceColor": "#fbf9f4",
    "surfaceContainerColor": "#f0eee9",
    "textColor": "#1b1c19",
    "mutedColor": "#77786e",
    "outlineColor": "#c7c7bb",
    "headingFont": "Noto Serif",
    "contentFont": "Manrope",
    "backgroundStyle": "warm-olive",
    "cardStyle": "bordered",
    "borderRadius": "rounded",
    "overlayOpacity": 0.4,
    "colorScheme": "olive-garden",
    "sectionSpacing": "comfortable",
    "showCountdown": true,
    "showLoveStory": true,
    "showGallery": true,
    "darkMode": false,
    "goldAccents": true,
    "archMotif": true,
    "timelineStyle": "vertical-dot"
  }'
)
ON CONFLICT DO NOTHING;
