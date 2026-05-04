-- Digital Wedding Invitation SaaS - Row Level Security Policies
-- This migration enables RLS and creates policies for all tables

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ============================================================================

ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE love_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- INVITATIONS TABLE POLICIES
-- ============================================================================

-- Users can view their own invitations
CREATE POLICY "Users can view own invitations"
  ON invitations FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own invitations
CREATE POLICY "Users can create invitations"
  ON invitations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own invitations
CREATE POLICY "Users can update own invitations"
  ON invitations FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own invitations
CREATE POLICY "Users can delete own invitations"
  ON invitations FOR DELETE
  USING (auth.uid() = user_id);

-- Public can view published invitations by slug (for microsite access)
CREATE POLICY "Public can view published invitations"
  ON invitations FOR SELECT
  USING (is_published = true);

-- Admins can view all invitations
CREATE POLICY "Admins can view all invitations"
  ON invitations FOR SELECT
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Admins can manage all invitations
CREATE POLICY "Admins can manage all invitations"
  ON invitations FOR ALL
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- ============================================================================
-- EVENTS TABLE POLICIES
-- ============================================================================

-- Users can view events for their own invitations
CREATE POLICY "Users can view own invitation events"
  ON events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = events.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can insert events for their own invitations
CREATE POLICY "Users can create own invitation events"
  ON events FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = events.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can update events for their own invitations
CREATE POLICY "Users can update own invitation events"
  ON events FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = events.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can delete events for their own invitations
CREATE POLICY "Users can delete own invitation events"
  ON events FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = events.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Public can view events for published invitations
CREATE POLICY "Public can view events for published invitations"
  ON events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = events.invitation_id
      AND invitations.is_published = true
    )
  );

-- ============================================================================
-- GALLERIES TABLE POLICIES
-- ============================================================================

-- Users can view galleries for their own invitations
CREATE POLICY "Users can view own invitation galleries"
  ON galleries FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = galleries.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can insert galleries for their own invitations
CREATE POLICY "Users can create own invitation galleries"
  ON galleries FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = galleries.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can update galleries for their own invitations
CREATE POLICY "Users can update own invitation galleries"
  ON galleries FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = galleries.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can delete galleries for their own invitations
CREATE POLICY "Users can delete own invitation galleries"
  ON galleries FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = galleries.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Public can view galleries for published invitations
CREATE POLICY "Public can view galleries for published invitations"
  ON galleries FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = galleries.invitation_id
      AND invitations.is_published = true
    )
  );

-- ============================================================================
-- LOVE_STORIES TABLE POLICIES
-- ============================================================================

-- Users can view love stories for their own invitations
CREATE POLICY "Users can view own invitation love stories"
  ON love_stories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = love_stories.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can insert love stories for their own invitations
CREATE POLICY "Users can create own invitation love stories"
  ON love_stories FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = love_stories.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can update love stories for their own invitations
CREATE POLICY "Users can update own invitation love stories"
  ON love_stories FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = love_stories.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can delete love stories for their own invitations
CREATE POLICY "Users can delete own invitation love stories"
  ON love_stories FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = love_stories.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Public can view love stories for published invitations
CREATE POLICY "Public can view love stories for published invitations"
  ON love_stories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = love_stories.invitation_id
      AND invitations.is_published = true
    )
  );

-- ============================================================================
-- RSVPS TABLE POLICIES
-- ============================================================================

-- Users can view RSVPs for their own invitations
CREATE POLICY "Users can view own invitation rsvps"
  ON rsvps FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = rsvps.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Public can insert RSVPs for published invitations
CREATE POLICY "Public can submit rsvps"
  ON rsvps FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = rsvps.invitation_id
      AND invitations.is_published = true
    )
  );

-- ============================================================================
-- COMMENTS TABLE POLICIES
-- ============================================================================

-- Users can view all comments for their own invitations
CREATE POLICY "Users can view own invitation comments"
  ON comments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = comments.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Users can update comments for their own invitations (for moderation)
CREATE POLICY "Users can update own invitation comments"
  ON comments FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = comments.invitation_id
      AND invitations.user_id = auth.uid()
    )
  );

-- Public can view approved comments for published invitations with public comments enabled
CREATE POLICY "Public can view approved comments"
  ON comments FOR SELECT
  USING (
    is_approved = true AND
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = comments.invitation_id
      AND invitations.is_published = true
      AND invitations.comments_public = true
    )
  );

-- Public can insert comments for published invitations with comments enabled
CREATE POLICY "Public can submit comments"
  ON comments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invitations
      WHERE invitations.id = comments.invitation_id
      AND invitations.is_published = true
      AND invitations.comments_enabled = true
    )
  );

-- ============================================================================
-- THEMES TABLE POLICIES
-- ============================================================================

-- Everyone can view active themes
CREATE POLICY "Anyone can view active themes"
  ON themes FOR SELECT
  USING (is_active = true);

-- Admins can view all themes (including inactive)
CREATE POLICY "Admins can view all themes"
  ON themes FOR SELECT
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Admins can insert themes
CREATE POLICY "Admins can create themes"
  ON themes FOR INSERT
  WITH CHECK (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Admins can update themes
CREATE POLICY "Admins can update themes"
  ON themes FOR UPDATE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Admins can delete themes
CREATE POLICY "Admins can delete themes"
  ON themes FOR DELETE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON POLICY "Users can view own invitations" ON invitations IS 
  'Allows users to view only their own invitations';

COMMENT ON POLICY "Public can view published invitations" ON invitations IS 
  'Allows public access to published invitations for microsite viewing';

COMMENT ON POLICY "Admins can view all invitations" ON invitations IS 
  'Allows admins to view all invitations for management purposes';

COMMENT ON POLICY "Public can view events for published invitations" ON events IS 
  'Allows public to view events for published invitations on microsites';

COMMENT ON POLICY "Public can view galleries for published invitations" ON galleries IS 
  'Allows public to view gallery items for published invitations on microsites';

COMMENT ON POLICY "Public can view love stories for published invitations" ON love_stories IS 
  'Allows public to view love story entries for published invitations on microsites';

COMMENT ON POLICY "Public can submit rsvps" ON rsvps IS 
  'Allows guests to submit RSVP responses for published invitations';

COMMENT ON POLICY "Public can view approved comments" ON comments IS 
  'Allows public to view approved comments on published invitations with public comments enabled';

COMMENT ON POLICY "Public can submit comments" ON comments IS 
  'Allows guests to submit comments on published invitations with comments enabled';

COMMENT ON POLICY "Anyone can view active themes" ON themes IS 
  'Allows all users to view active themes for selection';

COMMENT ON POLICY "Admins can create themes" ON themes IS 
  'Allows admins to create new themes for the platform';
