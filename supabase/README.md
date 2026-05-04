# Supabase Database Setup

This directory contains the database migrations for the Digital Wedding Invitation SaaS application.

## How to Apply the Migration

Since we're using a hosted Supabase project, you need to apply the migration through the Supabase dashboard:

### Steps:

1. **Go to your Supabase Dashboard**
   - Visit: https://supabase.com/dashboard
   - Select your project: `hpnjeihfwrbllhfmxjni`

2. **Open the SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query" button

3. **Copy and Paste the Migration**
   - Open the file: `supabase/migrations/001_initial_schema.sql`
   - Copy the entire contents
   - Paste into the SQL Editor

4. **Run the Migration**
   - Click the "Run" button (or press Ctrl+Enter / Cmd+Enter)
   - Wait for the query to complete
   - You should see a success message

5. **Verify the Tables**
   - Click on "Table Editor" in the left sidebar
   - You should see the following tables:
     - invitations
     - events
     - galleries
     - love_stories
     - rsvps
     - comments
     - themes

## What This Migration Creates

### Tables:
1. **invitations** - Main table for wedding invitations
2. **events** - Event schedule information
3. **galleries** - Photo and video gallery items
4. **love_stories** - Love story timeline entries
5. **rsvps** - Guest RSVP responses
6. **comments** - Guest comments and wishes
7. **themes** - Theme templates

### Constraints:
- Slug format validation (lowercase, numbers, hyphens only)
- Time range validation (start_time < end_time)
- Guest name validation (not empty)
- Foreign key relationships with CASCADE delete

### Indexes:
- Performance indexes on slug, user_id, invitation_id
- Composite indexes for display_order queries
- Indexes for filtering by is_published, will_attend, is_approved

### Triggers:
- Automatic updated_at timestamp updates

## Applying Additional Migrations

After the initial schema migration, you need to apply the Row Level Security policies:

### Migration 002: Row Level Security

1. **Open the SQL Editor** in your Supabase Dashboard
2. **Copy the contents** of `supabase/migrations/002_row_level_security.sql`
3. **Paste and Run** the migration
4. **Verify** that RLS is enabled on all tables:
   - Go to "Table Editor"
   - Click on any table
   - Check that "Enable Row Level Security" is toggled ON
   - Click on "Policies" tab to see the created policies

## Next Steps

After applying all migrations, you should:
1. ✅ Configure Row Level Security (RLS) policies (Task 3) - COMPLETED
2. Configure Supabase Storage buckets (Task 4)

## Troubleshooting

If you encounter errors:
- Make sure you're connected to the correct project
- Check that you have the necessary permissions
- If tables already exist, you may need to drop them first (be careful!)
- Contact support if you need help
