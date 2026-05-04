# RLS Quick Reference

Quick reference for Row Level Security policies in the Digital Wedding Invitation SaaS.

## Policy Matrix

| Table | User CRUD | Public Read | Public Write | Admin Full Access |
|-------|-----------|-------------|--------------|-------------------|
| **invitations** | ✅ Own only | ✅ Published only | ❌ | ✅ |
| **events** | ✅ Own invitations | ✅ Published invitations | ❌ | Via invitations |
| **galleries** | ✅ Own invitations | ✅ Published invitations | ❌ | Via invitations |
| **love_stories** | ✅ Own invitations | ✅ Published invitations | ❌ | Via invitations |
| **rsvps** | 👁️ View only | ❌ | ✅ Insert only | Via invitations |
| **comments** | 👁️ View + Update | ✅ Approved only | ✅ Insert only | Via invitations |
| **themes** | 👁️ Active only | 👁️ Active only | ❌ | ✅ |

## Key Concepts

### User Access Pattern
```sql
-- Users can only access their own invitations
auth.uid() = user_id
```

### Child Table Access Pattern
```sql
-- Users can access child records if they own the parent invitation
EXISTS (
  SELECT 1 FROM invitations
  WHERE invitations.id = child_table.invitation_id
  AND invitations.user_id = auth.uid()
)
```

### Public Access Pattern
```sql
-- Public can only access published invitations
EXISTS (
  SELECT 1 FROM invitations
  WHERE invitations.id = child_table.invitation_id
  AND invitations.is_published = true
)
```

### Admin Access Pattern
```sql
-- Admins identified by user metadata
(auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
```

## Common Queries

### As Authenticated User

```typescript
// Get my invitations
const { data } = await supabase
  .from('invitations')
  .select('*')
// RLS automatically filters to user's own invitations

// Get events for my invitation
const { data } = await supabase
  .from('events')
  .select('*')
  .eq('invitation_id', myInvitationId)
// RLS checks if I own the invitation

// Create new invitation
const { data } = await supabase
  .from('invitations')
  .insert({ user_id: userId, slug: 'my-wedding', ... })
// RLS checks user_id matches auth.uid()
```

### As Anonymous User (Public)

```typescript
// Get published invitation by slug
const { data } = await supabase
  .from('invitations')
  .select('*, events(*), galleries(*), love_stories(*)')
  .eq('slug', 'taylor-swift')
  .eq('is_published', true)
  .single()
// RLS allows access to published invitations

// Submit RSVP
const { data } = await supabase
  .from('rsvps')
  .insert({
    invitation_id: invitationId,
    guest_name: 'John Doe',
    will_attend: true,
    guest_count: 2
  })
// RLS checks invitation is published

// Submit comment
const { data } = await supabase
  .from('comments')
  .insert({
    invitation_id: invitationId,
    guest_name: 'Jane Smith',
    message: 'Congratulations!'
  })
// RLS checks invitation is published and comments_enabled = true
```

### As Admin

```typescript
// Get all invitations
const { data } = await supabase
  .from('invitations')
  .select('*')
// RLS allows admin to see all

// Manage themes
const { data } = await supabase
  .from('themes')
  .insert({ name: 'New Theme', ... })
// RLS allows admin to create themes
```

## Policy Count by Table

- **invitations**: 7 policies
- **events**: 5 policies
- **galleries**: 5 policies
- **love_stories**: 5 policies
- **rsvps**: 2 policies
- **comments**: 4 policies
- **themes**: 5 policies

**Total**: 33 policies

## Debugging Tips

### Check if RLS is enabled
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

### List all policies for a table
```sql
SELECT * FROM pg_policies WHERE tablename = 'invitations';
```

### Test as specific user
```sql
-- In Supabase SQL Editor, you can't easily impersonate users
-- Use the Supabase client with actual authentication instead
```

### Bypass RLS (for debugging only, requires service role key)
```typescript
// NEVER use in production client code!
const supabase = createClient(url, serviceRoleKey)
// This bypasses all RLS policies
```

## Security Checklist

- [ ] Never expose service role key to client
- [ ] Always use anon key for client-side operations
- [ ] Test policies with actual user authentication
- [ ] Verify public can't access unpublished invitations
- [ ] Verify users can't access other users' data
- [ ] Verify admins can access all data
- [ ] Test RSVP and comment submission as anonymous user

## Related Files

- Migration: `supabase/migrations/002_row_level_security.sql`
- Full Guide: `supabase/RLS_SETUP.md`
- Requirements: See `requirements.md` section 15
