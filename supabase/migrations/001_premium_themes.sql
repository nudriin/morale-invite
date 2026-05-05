-- ============================================================================
-- Premium Themes Seed
-- Based on Elliott Invitation reference designs:
--   - New-Sky  (stevany-arya)  : Soft blue-grey, photo-forward, modern clean
--   - Elegan-Grey (faiz-tya)   : Warm grey/cream, arch motif, serif typography
--   - Elegan-Picture (alenko-lindae): Dark forest green, full-bleed photo, luxury
-- ============================================================================

INSERT INTO themes (name, description, is_free, is_active, config) VALUES

-- ── Theme 1: New-Sky ────────────────────────────────────────────────────────
-- Inspired by stevany-arya: soft dusty-blue palette, split-panel layout,
-- photo on the right, clean sans-serif headings, countdown timer prominent.
(
  'New-Sky',
  'Tema modern dengan nuansa biru langit yang lembut. Tata letak split-panel dengan foto mempelai di sisi kanan dan teks elegan di sisi kiri.',
  false,
  true,
  '{
    "layout": "split-panel",
    "primaryColor": "#6b8fa3",
    "secondaryColor": "#dce8ef",
    "accentColor": "#4a7a94",
    "backgroundColor": "#f0f5f8",
    "textColor": "#1e3a4a",
    "mutedColor": "#7a9aaa",
    "headingFont": "Cormorant Garamond",
    "contentFont": "Lato",
    "backgroundStyle": "light",
    "heroStyle": "split-photo",
    "coupleNameStyle": "serif-italic",
    "dividerStyle": "thin-line",
    "cardStyle": "flat",
    "countdownStyle": "boxed",
    "rsvpStyle": "minimal",
    "colorScheme": "blue-sky",
    "overlayOpacity": 0.15,
    "borderRadius": "none",
    "sectionSpacing": "comfortable",
    "showCountdown": true,
    "showLoveStory": true,
    "showGallery": true
  }'
),

-- ── Theme 2: Elegan-Grey ────────────────────────────────────────────────────
-- Inspired by faiz-tya: warm grey/cream tones, arch/arch-window motif,
-- serif italic headings, ornamental gold dividers, centered layout.
(
  'Elegan-Grey',
  'Tema elegan dengan nuansa abu-abu hangat dan krem. Menampilkan motif lengkung klasik, tipografi serif miring, dan ornamen emas yang mewah.',
  false,
  true,
  '{
    "layout": "centered",
    "primaryColor": "#8c7b6b",
    "secondaryColor": "#f5f0e8",
    "accentColor": "#b8975a",
    "backgroundColor": "#faf7f2",
    "textColor": "#2c2420",
    "mutedColor": "#9a8878",
    "headingFont": "Cormorant Garamond",
    "contentFont": "Lato",
    "backgroundStyle": "warm-cream",
    "heroStyle": "arch-frame",
    "coupleNameStyle": "serif-italic-large",
    "dividerStyle": "ornamental-gold",
    "cardStyle": "bordered",
    "countdownStyle": "elegant-circle",
    "rsvpStyle": "card",
    "colorScheme": "warm-grey",
    "overlayOpacity": 0.1,
    "borderRadius": "arch",
    "sectionSpacing": "spacious",
    "showCountdown": true,
    "showLoveStory": true,
    "showGallery": true,
    "archMotif": true,
    "goldAccents": true
  }'
),

-- ── Theme 3: Elegan-Picture ─────────────────────────────────────────────────
-- Inspired by alenko-lindae: dark forest green / deep teal, full-bleed
-- couple photo hero, white serif text overlay, luxury feel, timeline
-- love story, prominent gallery grid.
(
  'Elegan-Picture',
  'Tema mewah dengan foto mempelai penuh layar dan nuansa hijau hutan yang dalam. Teks putih elegan di atas foto, kisah cinta bergaya timeline, dan galeri foto yang menonjol.',
  false,
  true,
  '{
    "layout": "full-bleed",
    "primaryColor": "#1e6b52",
    "secondaryColor": "#d4eee8",
    "accentColor": "#b8975a",
    "backgroundColor": "#0f3d2e",
    "textColor": "#f5f0e8",
    "mutedColor": "#7ab5a0",
    "headingFont": "Cormorant Garamond",
    "contentFont": "Lato",
    "backgroundStyle": "dark-forest",
    "heroStyle": "full-bleed-photo",
    "coupleNameStyle": "serif-light-white",
    "dividerStyle": "gold-leaf",
    "cardStyle": "glass",
    "countdownStyle": "minimal-white",
    "rsvpStyle": "dark-card",
    "colorScheme": "dark-forest-green",
    "overlayOpacity": 0.55,
    "borderRadius": "none",
    "sectionSpacing": "comfortable",
    "showCountdown": true,
    "showLoveStory": true,
    "showGallery": true,
    "darkMode": true,
    "goldAccents": true,
    "timelineStyle": "vertical-line"
  }'
)

ON CONFLICT DO NOTHING;
