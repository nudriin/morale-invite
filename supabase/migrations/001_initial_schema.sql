-- Digital Wedding Invitation SaaS - Initial Database Schema
-- This migration creates all tables, constraints, and indexes

-- ============================================================================
-- TABLES
-- ============================================================================

-- 1. INVITATIONS TABLE
-- Main table for storing wedding invitation data
CREATE TABLE IF NOT EXISTS invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  theme_id uuid,
  is_published boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Couple Information
  mempelai1_name text NOT NULL,
  mempelai2_name text NOT NULL,
  subtitle text,
  couple_photo_url text,
  social_media jsonb DEFAULT '{}',
  
  -- Global Settings (JSONB for flexibility)
  settings jsonb DEFAULT '{
    "language": "id",
    "headingFont": "Playfair Display",
    "contentFont": "Inter",
    "fontSize": "medium",
    "coverImageUrl": "",
    "openingMessage": "",
    "closingMessage": "",
    "whatsappTemplate": ""
  }',
  
  -- Music Configuration
  music_config jsonb DEFAULT '{
    "source": "library",
    "libraryTrackId": null,
    "youtubeVideoId": null
  }',
  
  -- Comment Settings
  comments_enabled boolean DEFAULT true,
  comments_public boolean DEFAULT true,
  
  -- Constraints
  CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9-]+$'),
  CONSTRAINT slug_not_empty CHECK (length(trim(slug)) > 0),
  CONSTRAINT mempelai1_name_not_empty CHECK (length(trim(mempelai1_name)) > 0),
  CONSTRAINT mempelai2_name_not_empty CHECK (length(trim(mempelai2_name)) > 0)
);

-- 2. EVENTS TABLE
-- Stores event schedule information for each invitation
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  name text NOT NULL,
  location text NOT NULL,
  full_address text NOT NULL,
  event_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  timezone text DEFAULT 'Asia/Jakarta',
  google_maps_link text,
  display_order int DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Constraints
  CONSTRAINT valid_time_range CHECK (start_time < end_time),
  CONSTRAINT name_not_empty CHECK (length(trim(name)) > 0),
  CONSTRAINT location_not_empty CHECK (length(trim(location)) > 0),
  CONSTRAINT full_address_not_empty CHECK (length(trim(full_address)) > 0)
);

-- 3. GALLERIES TABLE
-- Stores photos and videos for invitation galleries
CREATE TABLE IF NOT EXISTS galleries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  media_type text NOT NULL CHECK (media_type IN ('photo', 'video')),
  media_url text,
  youtube_video_id text,
  display_order int DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  
  -- Constraints
  CONSTRAINT photo_or_video CHECK (
    (media_type = 'photo' AND media_url IS NOT NULL AND youtube_video_id IS NULL) OR
    (media_type = 'video' AND youtube_video_id IS NOT NULL)
  )
);

-- 4. LOVE_STORIES TABLE
-- Stores love story timeline entries
CREATE TABLE IF NOT EXISTS love_stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  story_date date NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  display_order int DEFAULT 0,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Constraints
  CONSTRAINT title_not_empty CHECK (length(trim(title)) > 0),
  CONSTRAINT description_not_empty CHECK (length(trim(description)) > 0)
);

-- 5. RSVPS TABLE
-- Stores guest RSVP responses
CREATE TABLE IF NOT EXISTS rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_name text NOT NULL,
  will_attend boolean NOT NULL,
  guest_count int DEFAULT 1,
  message text,
  created_at timestamp with time zone DEFAULT now(),
  
  -- Constraints
  CONSTRAINT valid_guest_name CHECK (length(trim(guest_name)) > 0),
  CONSTRAINT valid_guest_count CHECK (guest_count > 0)
);

-- 6. COMMENTS TABLE
-- Stores guest comments and wishes
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_name text NOT NULL,
  message text NOT NULL,
  is_approved boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  
  -- Constraints
  CONSTRAINT valid_comment_guest_name CHECK (length(trim(guest_name)) > 0),
  CONSTRAINT valid_message CHECK (length(trim(message)) > 0)
);

-- 7. THEMES TABLE
-- Stores theme templates for invitations
CREATE TABLE IF NOT EXISTS themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  preview_image_url text,
  is_free boolean DEFAULT false,
  is_active boolean DEFAULT true,
  config jsonb NOT NULL DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Constraints
  CONSTRAINT name_not_empty CHECK (length(trim(name)) > 0)
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Invitations indexes
CREATE INDEX IF NOT EXISTS idx_invitations_slug ON invitations(slug);
CREATE INDEX IF NOT EXISTS idx_invitations_user_id ON invitations(user_id);
CREATE INDEX IF NOT EXISTS idx_invitations_is_published ON invitations(is_published);

-- Events indexes
CREATE INDEX IF NOT EXISTS idx_events_invitation_id ON events(invitation_id);
CREATE INDEX IF NOT EXISTS idx_events_display_order ON events(invitation_id, display_order);

-- Galleries indexes
CREATE INDEX IF NOT EXISTS idx_galleries_invitation_id ON galleries(invitation_id);
CREATE INDEX IF NOT EXISTS idx_galleries_display_order ON galleries(invitation_id, display_order);

-- Love stories indexes
CREATE INDEX IF NOT EXISTS idx_love_stories_invitation_id ON love_stories(invitation_id);
CREATE INDEX IF NOT EXISTS idx_love_stories_display_order ON love_stories(invitation_id, display_order);
CREATE INDEX IF NOT EXISTS idx_love_stories_story_date ON love_stories(invitation_id, story_date);

-- RSVPs indexes
CREATE INDEX IF NOT EXISTS idx_rsvps_invitation_id ON rsvps(invitation_id);
CREATE INDEX IF NOT EXISTS idx_rsvps_will_attend ON rsvps(invitation_id, will_attend);

-- Comments indexes
CREATE INDEX IF NOT EXISTS idx_comments_invitation_id ON comments(invitation_id);
CREATE INDEX IF NOT EXISTS idx_comments_is_approved ON comments(invitation_id, is_approved);

-- Themes indexes
CREATE INDEX IF NOT EXISTS idx_themes_is_free ON themes(is_free);
CREATE INDEX IF NOT EXISTS idx_themes_is_active ON themes(is_active);

-- ============================================================================
-- FOREIGN KEY FOR THEMES (added after themes table creation)
-- ============================================================================

-- Add foreign key constraint for theme_id in invitations table
ALTER TABLE invitations 
  ADD CONSTRAINT fk_invitations_theme_id 
  FOREIGN KEY (theme_id) 
  REFERENCES themes(id) 
  ON DELETE SET NULL;

-- ============================================================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================================================

-- Create a function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at column
CREATE TRIGGER update_invitations_updated_at
  BEFORE UPDATE ON invitations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_love_stories_updated_at
  BEFORE UPDATE ON love_stories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_themes_updated_at
  BEFORE UPDATE ON themes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE invitations IS 'Main table for wedding invitations with couple info and settings';
COMMENT ON TABLE events IS 'Event schedule information for each invitation';
COMMENT ON TABLE galleries IS 'Photo and video gallery items for invitations';
COMMENT ON TABLE love_stories IS 'Love story timeline entries for invitations';
COMMENT ON TABLE rsvps IS 'Guest RSVP responses for invitations';
COMMENT ON TABLE comments IS 'Guest comments and wishes for invitations';
COMMENT ON TABLE themes IS 'Theme templates available for invitations';

COMMENT ON COLUMN invitations.slug IS 'Unique URL-friendly identifier for the invitation microsite';
COMMENT ON COLUMN invitations.settings IS 'Global settings stored as JSONB for flexibility';
COMMENT ON COLUMN invitations.music_config IS 'Background music configuration stored as JSONB';
COMMENT ON COLUMN events.display_order IS 'Order in which events should be displayed';
COMMENT ON COLUMN galleries.display_order IS 'Order in which gallery items should be displayed';
COMMENT ON COLUMN love_stories.display_order IS 'Order in which love story entries should be displayed';
COMMENT ON COLUMN themes.config IS 'Theme configuration including colors, fonts, and layout settings';
