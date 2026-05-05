-- ============================================================================
-- Ivory Silk Premium Theme
-- Based on Google Stitch "Ethereal Union" design system:
--   - Palette: cream (#fbf9f4), olive primary (#424b2e), amber secondary (#735a35)
--   - Fonts: Noto Serif (headlines) + Manrope (body)
--   - Hero: full-screen photo with centered arch greeting card overlay
--     (arch-top card, frosted glass, "Buka Undangan" pill CTA)
--   - Couple: pill-shaped portrait cards with individual photos
--   - Gallery: 2-column grid with lightbox
--   - Love Story: alternating timeline with tonal cards
--   - Section order: hero → couple → events → loveStory → gallery → rsvp → comments → thankYou
-- ============================================================================

INSERT INTO themes (name, description, is_free, is_active, config) VALUES
(
  'Ivory Silk',
  'Tema premium dengan nuansa krem sutra dan olive elegan. Kartu sambutan berbentuk lengkung di atas foto penuh layar, tipografi Noto Serif yang romantis, dan detail amber hangat yang mewah.',
  false,
  true,
  '{
    "layout": "centered",
    "heroStyle": "ivory-silk",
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
    "backgroundStyle": "ivory-silk",
    "heroStyle": "ivory-silk",
    "cardStyle": "bordered",
    "borderRadius": "rounded",
    "overlayOpacity": 0.35,
    "colorScheme": "ivory-silk",
    "sectionSpacing": "spacious",
    "loveStoryStyle": "alternating",
    "galleryLayout": "grid-2",
    "sections": ["hero", "couple", "events", "loveStory", "gallery", "rsvp", "comments", "thankYou"],
    "showCountdown": true,
    "showLoveStory": true,
    "showGallery": true,
    "showCouple": true,
    "showThankYou": true,
    "darkMode": false,
    "goldAccents": false,
    "archMotif": true,
    "timelineStyle": "vertical-dot"
  }'
)
ON CONFLICT DO NOTHING;
