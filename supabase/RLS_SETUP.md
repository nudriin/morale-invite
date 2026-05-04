# Row Level Security (RLS) Setup Guide

This document explains the Row Level Security policies implemented for the Digital Wedding Invitation SaaS application.

## Overview

Row Level Security (RLS) is a PostgreSQL feature that allows you to control which rows users can access in database tables. This is crucial for multi-tenant applications where users should only access their own data.

## Migration File

The RLS policies are defined in: `supabase/migrations/002_row_level_security.sql`

## How to Apply

1. **Open Supabase Dashboard**
   - Visit: https://supabase.com/dashboard
   - Select your project: `hpnjeihfwrbllhfmxjni`

2. **Open SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "New query"

3. **Run the Migration**
   - Copy the entire contents of `002_row_level_security.sql`
   - Paste into the SQL Editor
   - Click "Run" (or press Ctrl+Enter / Cmd+Enter)

4. **Verify RLS is Enabled**
   - Go to "Table Editor"
   - Click on any table (e.g., "invitations")
   - Verify "Enable Row Level Security" is ON
   - Click "Policies" tab to see the policies

## Policy Summary

### 1. Invitations Table

**User Policies:**
- ✅ Users can SELECT their own invitations
- ✅ Users can INSERT their own invitations
- ✅ Users can UPDATE their own invitations
- ✅ Users can DELETE their own invitations

**Public Policies:**
- ✅ Public can SELECT published invitations (for microsite access)

**Admin Policies:**
- ✅ Admins can SELECT all invitations
- ✅ Admins can perform all operations on all invitations

**Requirements Satisfied:** 15.1, 15.2, 15.3, 15.4, 15.6

### 2. Events Table

**User Policies:**
- ✅ Users can SELECT events for their own invitations
- ✅ Users can INSERT events for their own invitations
- ✅ Users can UPDATE events for their own invitations
- ✅ Users can DELETE events for their own invitations

**Public Policies:**
- ✅ Public can SELECT events for published invitations

**Requirements Satisfied:** 15.1, 15.2, 15.3

### 3. Galleries Table

**User Policies:**
- ✅ Users can SELECT galleries for their own invitations
- ✅ Users can INSERT galleries for their own invitations
- ✅ Users can UPDATE galleries for their own invitations
- ✅ Users can DELETE galleries for their own invitations

**Public Policies:**
- ✅ Public can SELECT galleries for published invitations

**Requirements Satisfied:** 15.1, 15.2, 15.3

### 4. Love Stories Table

**User Policies:**
- ✅ Users can SELECT love stories for their own invitations
- ✅ Users can INSERT love stories for their own invitations
- ✅ Users can UPDATE love stories for their own invitations
- ✅ Users can DELETE love stories for their own invitations

**Public Policies:**
- ✅ Public can SELECT love stories for published invitations

**Requirements Satisfied:** 15.1, 15.2, 15.3

### 5. RSVPs Table

**User Policies:**
- ✅ Users can SELECT RSVPs for their own invitations

**Public Policies:**
- ✅ Public can INSERT RSVPs for published invitations

**Requirements Satisfied:** 15.1, 15.2, 15.4

### 6. Comments Table

**User Policies:**
- ✅ Users can SELECT all comments for their own invitations
- ✅ Users can UPDATE comments for their own invitations (for moderation)

**Public Policies:**
- ✅ Public can SELECT approved comments for published invitations with public comments enabled
- ✅ Public can INSERT comments for published invitations with comments enabled

**Requirements Satisfied:** 15.1, 15.2, 15.5

### 7. Themes Table

**Public Policies:**
- ✅ Anyone can SELECT active themes

**Admin Policies:**
- ✅ Admins can SELECT all themes (including inactive)
- ✅ Admins can INSERT themes
- ✅ Admins can UPDATE themes
- ✅ Admins can DELETE themes

**Requirements Satisfied:** 15.6

## Security Features

### 1. User Isolation
- Users can only access data for invitations they own
- Implemented using `auth.uid() = user_id` checks
- Prevents unauthorized access to other users' data

### 2. Public Access Control
- Public can only view published invitations (`is_published = true`)
- Public can only submit RSVPs and comments for published invitations
- Public can only view approved comments when `comments_public = true`

### 3. Admin Access
- Admins identified by `user_metadata.role = 'admin'`
- Admins have full access to all invitations
- Admins have full control over themes

### 4. Cascading Permissions
- Child tables (events, galleries, love_stories) inherit permissions from parent invitation
- Implemented using EXISTS subqueries that check invitation ownership
- Ensures consistent access control across related data

## Testing RLS Policies

### Test User Access

```sql
-- As a logged-in user, you should only see your own invitations
SELECT * FROM invitations;

-- You should NOT be able to see other users' invitations
SELECT * FROM invitations WHERE user_id != auth.uid();
```

### Test Public Access

```sql
-- As an anonymous user, you should only see published invitations
SELECT * FROM invitations WHERE is_published = true;

-- You should be able to submit an RSVP
INSERT INTO rsvps (invitation_id, guest_name, will_attend, guest_count)
VALUES ('invitation-uuid', 'John Doe', true, 2);
```

### Test Admin Access

```sql
-- As an admin, you should see all invitations
SELECT * FROM invitations;

-- You should be able to manage themes
INSERT INTO themes (name, description, is_free, is_active, config)
VALUES ('New Theme', 'Description', true, true, '{}');
```

## Common Issues and Solutions

### Issue: "new row violates row-level security policy"

**Cause:** Trying to insert/update data that doesn't satisfy the policy's WITH CHECK clause

**Solution:**
- Ensure you're authenticated (for user operations)
- Ensure the invitation is published (for public operations)
- Ensure you own the invitation (for user operations)

### Issue: "No rows returned" when data exists

**Cause:** RLS policy is filtering out rows you don't have permission to see

**Solution:**
- Check if you're authenticated
- Check if you're querying your own data
- Check if the invitation is published (for public access)

### Issue: Admin can't access data

**Cause:** User metadata doesn't have `role = 'admin'`

**Solution:**
- Update user metadata in Supabase Auth:
  ```sql
  UPDATE auth.users
  SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
  WHERE email = 'admin@example.com';
  ```

## Verification Checklist

After applying the migration, verify:

- [ ] RLS is enabled on all 7 tables
- [ ] Invitations table has 7 policies
- [ ] Events table has 5 policies
- [ ] Galleries table has 5 policies
- [ ] Love_stories table has 5 policies
- [ ] RSVPs table has 2 policies
- [ ] Comments table has 4 policies
- [ ] Themes table has 5 policies

## Next Steps

After RLS is configured:
1. ✅ Task 3 is complete
2. Proceed to Task 4: Configure Supabase Storage buckets
3. Test RLS policies with actual user authentication

## References

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL RLS Documentation](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6
