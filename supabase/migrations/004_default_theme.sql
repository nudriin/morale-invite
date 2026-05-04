-- Migration: 004_default_theme.sql
-- Creates the default free theme for the Digital Wedding Invitation SaaS
-- Requirements: 12.1, 12.2

INSERT INTO themes (name, description, is_free, is_active, config) VALUES (
  'Elegant Rose',
  'Tema elegan dengan nuansa mawar yang romantis',
  true,
  true,
  '{
    "primaryColor": "#be185d",
    "secondaryColor": "#fdf2f8",
    "accentColor": "#f9a8d4",
    "headingFont": "Playfair Display",
    "contentFont": "Inter",
    "backgroundStyle": "light",
    "layout": "classic"
  }'
);
