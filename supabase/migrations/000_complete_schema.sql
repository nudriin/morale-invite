-- ============================================================================
-- Digital Wedding Invitation SaaS - Complete Database Setup
-- Paste this entire file into the Supabase SQL Editor and click Run.
-- ============================================================================

-- 1. THEMES (created first — invitations references it)
CREATE TABLE IF NOT EXISTS themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(trim(name)) > 0),
  description text,
  preview_image_url text,
  is_free boolean DEFAULT false,
  is_active boolean DEFAULT true,
  config jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. INVITATIONS
CREATE TABLE IF NOT EXISTS invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9-]+$' AND length(trim(slug)) > 0),
  title text NOT NULL,
  theme_id uuid REFERENCES themes(id) ON DELETE SET NULL,
  is_published boolean DEFAULT false,
  mempelai1_name text NOT NULL DEFAULT '',
  mempelai2_name text NOT NULL DEFAULT '',
  subtitle text,
  couple_photo_url text,
  social_media jsonb DEFAULT '{}',
  settings jsonb DEFAULT '{"language":"id","headingFont":"Playfair Display","contentFont":"Inter","fontSize":"medium","coverImageUrl":"","openingMessage":"","closingMessage":"","whatsappTemplate":""}',
  music_config jsonb DEFAULT '{"source":"library","libraryTrackId":null,"youtubeVideoId":null}',
  comments_enabled boolean DEFAULT true,
  comments_public boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. EVENTS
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
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT events_valid_time_range CHECK (start_time < end_time)
);

-- 4. GALLERIES
CREATE TABLE IF NOT EXISTS galleries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  media_type text NOT NULL CHECK (media_type IN ('photo', 'video')),
  media_url text,
  youtube_video_id text,
  display_order int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT galleries_photo_or_video CHECK (
    (media_type = 'photo' AND media_url IS NOT NULL AND youtube_video_id IS NULL) OR
    (media_type = 'video' AND youtube_video_id IS NOT NULL)
  )
);

-- 5. LOVE_STORIES
CREATE TABLE IF NOT EXISTS love_stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  story_date date NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  display_order int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 6. RSVPS
CREATE TABLE IF NOT EXISTS rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_name text NOT NULL CHECK (length(trim(guest_name)) > 0),
  will_attend boolean NOT NULL,
  guest_count int DEFAULT 1 CHECK (guest_count > 0),
  message text,
  created_at timestamptz DEFAULT now()
);

-- 7. COMMENTS
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_name text NOT NULL CHECK (length(trim(guest_name)) > 0),
  message text NOT NULL CHECK (length(trim(message)) > 0),
  is_approved boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- 8. INDEXES
CREATE INDEX IF NOT EXISTS idx_invitations_slug ON invitations(slug);
CREATE INDEX IF NOT EXISTS idx_invitations_user_id ON invitations(user_id);
CREATE INDEX IF NOT EXISTS idx_invitations_is_published ON invitations(is_published);
CREATE INDEX IF NOT EXISTS idx_events_invitation_id ON events(invitation_id);
CREATE INDEX IF NOT EXISTS idx_events_display_order ON events(invitation_id, display_order);
CREATE INDEX IF NOT EXISTS idx_galleries_invitation_id ON galleries(invitation_id);
CREATE INDEX IF NOT EXISTS idx_galleries_display_order ON galleries(invitation_id, display_order);
CREATE INDEX IF NOT EXISTS idx_love_stories_invitation_id ON love_stories(invitation_id);
CREATE INDEX IF NOT EXISTS idx_love_stories_story_date ON love_stories(invitation_id, story_date);
CREATE INDEX IF NOT EXISTS idx_rsvps_invitation_id ON rsvps(invitation_id);
CREATE INDEX IF NOT EXISTS idx_comments_invitation_id ON comments(invitation_id);
CREATE INDEX IF NOT EXISTS idx_themes_is_free ON themes(is_free);
CREATE INDEX IF NOT EXISTS idx_themes_is_active ON themes(is_active);

-- 9. UPDATED_AT TRIGGER
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql AS
'BEGIN NEW.updated_at = now(); RETURN NEW; END;';

DROP TRIGGER IF EXISTS trg_invitations_updated_at ON invitations;
CREATE TRIGGER trg_invitations_updated_at BEFORE UPDATE ON invitations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_events_updated_at ON events;
CREATE TRIGGER trg_events_updated_at BEFORE UPDATE ON events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_love_stories_updated_at ON love_stories;
CREATE TRIGGER trg_love_stories_updated_at BEFORE UPDATE ON love_stories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_themes_updated_at ON themes;
CREATE TRIGGER trg_themes_updated_at BEFORE UPDATE ON themes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 10. ROW LEVEL SECURITY
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE love_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;

-- INVITATIONS
CREATE POLICY "inv_select_own" ON invitations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "inv_insert_own" ON invitations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "inv_update_own" ON invitations FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "inv_delete_own" ON invitations FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "inv_select_published" ON invitations FOR SELECT USING (is_published = true);
CREATE POLICY "inv_admin_all" ON invitations FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- EVENTS
CREATE POLICY "events_user_all" ON events FOR ALL USING (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = events.invitation_id AND invitations.user_id = auth.uid()));
CREATE POLICY "events_public_select" ON events FOR SELECT USING (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = events.invitation_id AND invitations.is_published = true));

-- GALLERIES
CREATE POLICY "galleries_user_all" ON galleries FOR ALL USING (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = galleries.invitation_id AND invitations.user_id = auth.uid()));
CREATE POLICY "galleries_public_select" ON galleries FOR SELECT USING (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = galleries.invitation_id AND invitations.is_published = true));

-- LOVE_STORIES
CREATE POLICY "love_stories_user_all" ON love_stories FOR ALL USING (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = love_stories.invitation_id AND invitations.user_id = auth.uid()));
CREATE POLICY "love_stories_public_select" ON love_stories FOR SELECT USING (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = love_stories.invitation_id AND invitations.is_published = true));

-- RSVPS
CREATE POLICY "rsvps_user_select" ON rsvps FOR SELECT USING (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = rsvps.invitation_id AND invitations.user_id = auth.uid()));
CREATE POLICY "rsvps_public_insert" ON rsvps FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = rsvps.invitation_id AND invitations.is_published = true));

-- COMMENTS
CREATE POLICY "comments_user_select" ON comments FOR SELECT USING (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = comments.invitation_id AND invitations.user_id = auth.uid()));
CREATE POLICY "comments_user_update" ON comments FOR UPDATE USING (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = comments.invitation_id AND invitations.user_id = auth.uid()));
CREATE POLICY "comments_public_select" ON comments FOR SELECT USING (is_approved = true AND EXISTS (SELECT 1 FROM invitations WHERE invitations.id = comments.invitation_id AND invitations.is_published = true AND invitations.comments_public = true));
CREATE POLICY "comments_public_insert" ON comments FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM invitations WHERE invitations.id = comments.invitation_id AND invitations.is_published = true AND invitations.comments_enabled = true));

-- THEMES
CREATE POLICY "themes_public_select" ON themes FOR SELECT USING (is_active = true);
CREATE POLICY "themes_admin_all" ON themes FOR ALL USING ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- 11. STORAGE BUCKETS
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES
  ('couple-photos',     'couple-photos',     true, 2097152, ARRAY['image/jpeg','image/png','image/webp']),
  ('gallery-photos',    'gallery-photos',    true, 2097152, ARRAY['image/jpeg','image/png','image/webp']),
  ('love-story-photos', 'love-story-photos', true, 2097152, ARRAY['image/jpeg','image/png','image/webp']),
  ('cover-images',      'cover-images',      true, 2097152, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "storage_couple_photos_select"     ON storage.objects FOR SELECT USING (bucket_id = 'couple-photos');
CREATE POLICY "storage_couple_photos_insert"     ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'couple-photos' AND auth.role() = 'authenticated');
CREATE POLICY "storage_couple_photos_delete"     ON storage.objects FOR DELETE USING (bucket_id = 'couple-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "storage_gallery_photos_select"    ON storage.objects FOR SELECT USING (bucket_id = 'gallery-photos');
CREATE POLICY "storage_gallery_photos_insert"    ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'gallery-photos' AND auth.role() = 'authenticated');
CREATE POLICY "storage_gallery_photos_delete"    ON storage.objects FOR DELETE USING (bucket_id = 'gallery-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "storage_love_story_photos_select" ON storage.objects FOR SELECT USING (bucket_id = 'love-story-photos');
CREATE POLICY "storage_love_story_photos_insert" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'love-story-photos' AND auth.role() = 'authenticated');
CREATE POLICY "storage_love_story_photos_delete" ON storage.objects FOR DELETE USING (bucket_id = 'love-story-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "storage_cover_images_select"      ON storage.objects FOR SELECT USING (bucket_id = 'cover-images');
CREATE POLICY "storage_cover_images_insert"      ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'cover-images' AND auth.role() = 'authenticated');
CREATE POLICY "storage_cover_images_delete"      ON storage.objects FOR DELETE USING (bucket_id = 'cover-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 12. DEFAULT FREE THEME
INSERT INTO themes (name, description, is_free, is_active, config) VALUES (
  'Elegant Rose',
  'Tema elegan dengan nuansa mawar yang romantis',
  true, true,
  '{"primaryColor":"#be185d","secondaryColor":"#fdf2f8","accentColor":"#f9a8d4","headingFont":"Playfair Display","contentFont":"Inter","backgroundStyle":"light","layout":"classic"}'
) ON CONFLICT DO NOTHING;
