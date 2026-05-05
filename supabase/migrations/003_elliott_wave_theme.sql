-- ============================================================================
-- Elliott Wave Premium Theme
-- Inspired by elliottinvitation.com/stevany-arya design:
--   - Hero: full-bleed photo top half, white wave SVG slides up
--   - Couple section: pill-shaped cards with arch photo + parent info
--   - Thank You: full-bleed photo with dark green overlay + couple names
--   - Section order: hero → couple → events → gallery → loveStory → rsvp → comments → thankYou
-- ============================================================================

INSERT INTO themes (name, description, is_free, is_active, config) VALUES
(
  'Elliott Wave',
  'Tema premium dengan foto penuh di bagian atas dan gelombang putih yang elegan meluncur ke bawah. Menampilkan kartu profil mempelai berbentuk pil dan penutup "Terima Kasih" yang dramatis.',
  false,
  true,
  '{
    "layout": "centered",
    "heroStyle": "wave-overlay",
    "primaryColor": "#2d5a3d",
    "secondaryColor": "#4a8c6a",
    "accentColor": "#7ab5a0",
    "backgroundColor": "#ffffff",
    "surfaceColor": "#ffffff",
    "surfaceContainerColor": "#f5f5f0",
    "textColor": "#1a2e1f",
    "mutedColor": "#6b7c6e",
    "outlineColor": "#c8d5cb",
    "waveColor": "#ffffff",
    "headingFont": "Noto Serif",
    "contentFont": "Manrope",
    "backgroundStyle": "wave",
    "cardStyle": "glass",
    "borderRadius": "full",
    "overlayOpacity": 0.75,
    "colorScheme": "forest-green",
    "sectionSpacing": "comfortable",
    "sections": ["hero", "couple", "events", "gallery", "loveStory", "rsvp", "comments", "thankYou"],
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
