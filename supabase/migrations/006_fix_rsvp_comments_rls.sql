-- Fix RLS policies to allow the owner to test RSVP and Comments forms during draft/preview mode

DROP POLICY IF EXISTS "Public can submit rsvps" ON rsvps;
CREATE POLICY "Public can submit rsvps" ON rsvps FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM invitations
    WHERE invitations.id = rsvps.invitation_id
    AND (invitations.is_published = true OR invitations.user_id = auth.uid())
  )
);

DROP POLICY IF EXISTS "Public can submit comments" ON comments;
CREATE POLICY "Public can submit comments" ON comments FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM invitations
    WHERE invitations.id = comments.invitation_id
    AND (invitations.is_published = true OR invitations.user_id = auth.uid())
  )
);
