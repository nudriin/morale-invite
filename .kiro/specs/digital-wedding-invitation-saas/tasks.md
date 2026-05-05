# Implementation Plan: Digital Wedding Invitation SaaS

## Overview

This implementation plan follows a 13-phase roadmap to build a complete Digital Wedding Invitation SaaS platform. The application uses Next.js 14+ (App Router) with TypeScript for the frontend, and Supabase (PostgreSQL, Authentication, Storage) for the backend. The system consists of four primary areas: Marketing Site, User Dashboard, Admin Dashboard, and Public Microsites accessible via custom slugs.

The implementation is structured to deliver incremental value, starting with core infrastructure and authentication, then building out the editor features, public microsites, and finally admin capabilities and deployment.

## Tasks

### Phase 1: Project Setup and Foundation

- [x] 1. Initialize Next.js project and install core dependencies
  - Create Next.js 14+ project with TypeScript, Tailwind CSS, and App Router
  - Install Supabase client libraries (@supabase/supabase-js, @supabase/auth-helpers-nextjs)
  - Install form handling libraries (react-hook-form, @hookform/resolvers, zod)
  - Install utility libraries (date-fns)
  - Create .env.local file with Supabase credentials
  - _Requirements: All requirements depend on this foundation_

- [x] 2. Set up Supabase project and database schema
  - Create Supabase project and note credentials
  - Create database tables: invitations, events, galleries, love_stories, rsvps, comments, themes
  - Implement database constraints (slug format, time range validation, guest name validation)
  - Create indexes for performance (slug, user_id, invitation_id)
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 15.1, 15.2_

- [x] 3. Configure Row Level Security (RLS) policies
  - Enable RLS on all tables
  - Create policies for invitations table (user CRUD, public SELECT by slug, admin access)
  - Create policies for events, galleries, love_stories tables (user management, public view for published)
  - Create policies for rsvps table (user view, public insert)
  - Create policies for comments table (user view all, public view approved, public insert)
  - Create policies for themes table (public view active, admin management)
  - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6_

- [x] 4. Configure Supabase Storage buckets
  - Create storage buckets: couple-photos, gallery-photos, love-story-photos, cover-images
  - Set up storage policies for public read access
  - Configure CORS settings if needed
  - _Requirements: 3.3, 3.4, 3.5, 5.1, 5.2, 8.2, 9.2, 9.3, 19.1, 19.2, 19.3, 19.4, 19.5, 19.6_

- [x] 5. Create project folder structure and Supabase client utilities
  - Set up folder structure (app routes, lib, components)
  - Create Supabase client utility for client components (lib/supabase/client.ts)
  - Create Supabase server utility for server components (lib/supabase/server.ts)
  - Create TypeScript types for all data models (User, Invitation, Event, Gallery, LoveStory, RSVP, Comment, Theme)
  - _Requirements: All requirements depend on this foundation_

### Phase 2: Authentication System

- [x] 6. Implement authentication service and utilities
  - Create AuthService class with register, login, logout, resetPassword, getCurrentUser methods
  - Implement user registration with email/password validation
  - Automatically assign Free_Plan and user role on registration
  - Implement login with session management
  - Implement password reset functionality
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [x] 7. Build authentication pages
  - Create registration page (app/(auth)/register/page.tsx) with form validation
  - Create login page (app/(auth)/login/page.tsx) with error handling
  - Create password reset page (app/(auth)/reset-password/page.tsx)
  - Display descriptive error messages for authentication failures
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [x] 8. Create authentication middleware for protected routes
  - Implement middleware.ts to check authentication status
  - Redirect unauthenticated users to login page
  - Check admin role for admin routes and redirect non-admins
  - Redirect authenticated users to dashboard after login
  - _Requirements: 1.3, 16.1_

- [x] 9. Write unit tests for authentication service
  - Test registration with valid and invalid data
  - Test login success and failure scenarios
  - Test password reset flow
  - Test user metadata assignment
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

### Phase 3: Dashboard Foundation

- [x] 10. Build dashboard layout and navigation
  - Create dashboard layout (app/dashboard/layout.tsx) with sidebar
  - Implement navigation menu with links to editor sections
  - Add user profile section with logout button
  - Ensure layout is responsive for mobile and desktop
  - _Requirements: All dashboard-related requirements_

- [x] 11. Implement invitation service
  - Create InvitationService class with CRUD methods
  - Implement createInvitation with slug validation
  - Implement getInvitationBySlug for microsite access
  - Implement getInvitationById for editor access
  - Implement updateInvitation with optimistic locking
  - Implement deleteInvitation with cascade handling
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 13.1, 13.2, 18.1, 18.2, 20.1, 20.2, 20.3, 20.4, 20.5_

- [x] 12. Create dashboard home page with invitation list
  - Display list of user's invitations with title and slug
  - Show "Create New Invitation" button
  - Implement create invitation modal with slug input
  - Validate slug format (lowercase, numbers, hyphens only)
  - Check slug uniqueness and display error if taken
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

- [x] 13. Write integration tests for invitation service
  - Test invitation creation with valid and duplicate slugs
  - Test RLS policies for user access control
  - Test invitation retrieval by slug and ID
  - Test invitation update and delete operations
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 15.1, 15.2, 15.3, 15.4_

### Phase 4: Editor - Couple Information

- [x] 14. Create editor layout and navigation
  - Create editor layout (app/dashboard/editor/[invitationId]/layout.tsx)
  - Implement editor navigation tabs (Couple Info, Events, Gallery, Love Story, Settings, Theme)
  - Add save status indicator (saving, saved, error)
  - Load invitation data on mount
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 18.1, 18.2, 18.3, 18.4, 18.5, 20.1, 20.2, 20.3_

- [x] 15. Implement storage service for file uploads
  - Create StorageService class with uploadImage, deleteImage, validateImage methods
  - Implement file type validation (JPEG, PNG, WebP only)
  - Implement file size validation (max 2MB)
  - Implement file name sanitization
  - Return public URL after successful upload
  - Implement retry logic with exponential backoff
  - _Requirements: 3.3, 3.4, 3.5, 5.1, 5.2, 8.2, 9.2, 9.3, 19.1, 19.2, 19.3, 19.4, 19.5, 19.6_

- [x] 16. Build couple information form
  - Create form with fields for Mempelai 1 name, Mempelai 2 name, subtitle
  - Implement Zod schema validation for required fields
  - Add photo upload component with preview
  - Validate photo size (max 2MB) and display error if exceeded
  - Add social media link inputs (Instagram, TikTok, Facebook, X, YouTube)
  - Validate social media URL formats
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

- [x] 17. Implement auto-save functionality for couple info
  - Implement debounced auto-save every 30 seconds for text inputs
  - Save changes to database when user clicks save button
  - Display visual feedback during save operation
  - Display success message after successful save
  - Display error message and retain unsaved changes on failure
  - _Requirements: 18.1, 18.2, 18.3, 18.4, 18.5, 20.1, 20.2, 20.3, 20.4, 20.5, 20.6_

- [x] 18. Write unit tests for couple info form
  - Test form validation for required fields
  - Test photo upload validation (type and size)
  - Test social media URL validation
  - Test auto-save functionality
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 19.1, 19.2, 19.3, 19.4_

### Phase 5: Editor - Events Management

- [x] 19. Implement events service
  - Create EventsService class with CRUD methods
  - Implement createEvent with validation
  - Implement updateEvent with time range validation
  - Implement deleteEvent with confirmation
  - Implement getEvents with ordering by display_order
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [x] 20. Build events list component
  - Display all events for invitation with name, date, and location
  - Add "Add Event" button
  - Add edit and delete buttons for each event
  - Implement delete confirmation dialog
  - _Requirements: 4.1, 4.2, 4.5, 4.6_

- [x] 21. Build event form with validation
  - Create form with fields for name, location, full address, date, start time, end time, timezone
  - Add Google Maps link input field
  - Implement Zod schema validation for all fields
  - Validate that start time is before end time
  - Display validation errors next to relevant fields
  - _Requirements: 4.2, 4.3, 4.4, 4.7_

- [x] 22. Implement event CRUD operations
  - Wire up add event functionality to create new event records
  - Wire up edit event functionality to update existing records
  - Wire up delete event functionality with cascade handling
  - Update events list after each operation
  - _Requirements: 4.1, 4.2, 4.4, 4.5, 4.6_

- [x] 23. Write unit tests for events management
  - Test event form validation
  - Test time range validation
  - Test event CRUD operations
  - Test events list display and ordering
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

### Phase 6: Editor - Gallery Management

- [x] 24. Implement gallery service
  - Create GalleryService class with methods for photo and video management
  - Implement uploadPhoto to store photos in Storage and create gallery records
  - Implement addYouTubeVideo with video ID validation
  - Implement deleteMedia to remove gallery records and storage files
  - Implement getGallery with ordering by display_order
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [x] 25. Build gallery manager component
  - Display gallery grid with photos and YouTube video embeds
  - Add photo upload component supporting multiple files
  - Add YouTube video embed input with URL validation
  - Add delete button for each gallery item
  - Implement delete confirmation dialog
  - Display gallery preview
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [x] 26. Write unit tests for gallery management
  - Test photo upload validation
  - Test YouTube URL validation
  - Test gallery CRUD operations
  - Test gallery display and ordering
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

### Phase 7: Editor - Love Story Timeline

- [x] 27. Implement love story service
  - Create LoveStoryService class with CRUD methods
  - Implement createEntry with photo upload
  - Implement updateEntry with validation
  - Implement deleteEntry with cascade handling
  - Implement getEntries with chronological ordering by story_date
  - _Requirements: 8.1, ik.2, 8.3, 8.4, 8.5, 8.6, 8.7_

- [x] 28. Build love story manager component
  - Display love story entries in chronological order with photo, date, title, description
  - Add "Add Entry" button
  - Add edit and delete buttons for each entry
  - Implement delete confirmation dialog
  - _Requirements: 8.1, 8.2, 8.4, 8.5, 8.6, 8.7_

- [x] 29. Build love story entry form
  - Create form with fields for photo upload, date, title, description
  - Implement Zod schema validation
  - Add photo preview
  - Wire up create and update operations
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [x] 30. Write unit tests for love story management
  - Test love story form validation
  - Test photo upload for entries
  - Test CRUD operations
  - Test chronological ordering
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

### Phase 8: Editor - Global Settings and Theme

- [x] 31. Build global settings form
  - Create form with fields for title, language, heading font, content font, font size
  - Add cover image upload with 2MB validation
  - Add text inputs for opening message and closing message
  - Add WhatsApp template editor with dynamic variable support ([[variable_name]])
  - Store all settings in JSONB format
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8_

- [x] 32. Implement background music configuration
  - Add dropdown list of royalty-free music options
  - Add YouTube video ID input as alternative
  - Validate YouTube ID format
  - Store music configuration in JSONB format
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 33. Implement comments toggle settings
  - Add toggle to enable/disable comments feature
  - Add toggle to control public visibility of comments
  - Store settings in database
  - _Requirements: 7.1, 7.2_

- [x] 34. Create default free theme
  - Design one free theme with color scheme and layout
  - Create theme configuration structure in JSONB
  - Insert theme record into themes table
  - Set theme as free (is_free = true)
  - _Requirements: 12.1, 12.2_

- [x] 35. Build theme selector component
  - Display available themes based on user plan (Free_Plan = 1 theme)
  - Add theme preview functionality
  - Implement theme selection to update invitation theme_id
  - Apply theme configuration to microsite
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [x] 36. Write unit tests for settings and theme
  - Test settings form validation
  - Test cover image upload validation
  - Test WhatsApp template variable parsing
  - Test music configuration validation
  - Test theme selection
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 12.1, 12.2, 12.3, 12.4, 12.5_

### Phase 9: Dashboard Statistics

- [x] 37. Implement statistics service
  - Create StatisticsService class to calculate statistics from database
  - Implement getStatistics to count total guests, RSVPs, comments
  - Calculate attending and not attending counts from RSVPs
  - Implement real-time statistics updates
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 38. Build statistics dashboard
  - Display statistics cards on dashboard home page
  - Show total invited guests count
  - Show total RSVP confirmations count
  - Show total guest comments count
  - Update statistics automatically when data changes
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 39. Build RSVP management page
  - Create RSVP list page (app/dashboard/rsvp/[invitationId]/page.tsx)
  - Display all RSVP responses with guest name, attendance status, guest count, message
  - Add filter by attendance status (attending, not attending)
  - Display RSVP count in statistics
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6_

- [x] 40. Write unit tests for statistics
  - Test statistics calculation
  - Test real-time updates
  - Test RSVP list display and filtering
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 11.5, 11.6_

### Phase 10: Public Microsite

- [x] 41. Create dynamic microsite route
  - Create dynamic route (app/[slug]/page.tsx)
  - Implement getInvitationBySlug to retrieve invitation data
  - Handle 404 for non-existent slugs
  - Ensure microsite is accessible without authentication
  - _Requirements: 13.1, 13.2, 13.4_

- [x] 42. Implement SEO metadata generation
  - Implement generateMetadata function for dynamic meta tags
  - Generate title meta tag using invitation title
  - Generate description meta tag using opening message
  - Generate OpenGraph tags with title, description, image
  - Generate Twitter card tags
  - Ensure correct preview when shared on social media
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6_

- [x] 43. Build microsite hero section
  - Display cover image from settings
  - Display couple names and subtitle
  - Apply theme styling (fonts, colors)
  - Ensure responsive design
  - _Requirements: 3.1, 3.2, 9.2, 9.8, 12.4, 12.5, 13.3, 13.5_

- [x] 44. Build microsite events section
  - Display all events in timeline format
  - Show event name, location, full address, date, time
  - Add Google Maps link button for each event
  - Apply theme styling
  - _Requirements: 4.2, 4.3, 13.3, 13.5_

- [x] 45. Build microsite gallery section
  - Display gallery photos in grid layout
  - Embed YouTube videos
  - Implement lightbox for photo viewing
  - Apply theme styling
  - _Requirements: 5.1, 5.2, 5.6, 13.3, 13.5_

- [x] 46. Build microsite love story section
  - Display love story entries in chronological timeline
  - Show photo, date, title, description for each entry
  - Apply theme styling
  - _Requirements: 8.2, 8.7, 13.3, 13.5_

- [x] 47. Implement background music player
  - Load selected music from library or YouTube
  - Auto-play music when page loads
  - Add play/pause controls
  - Handle music loading errors gracefully
  - _Requirements: 6.5, 6.6, 13.6_

- [x] 48. Build RSVP form on microsite
  - Display RSVP form with guest name and attendance confirmation fields
  - Validate that guest name is not empty
  - Submit RSVP to database linked to invitation
  - Display success message after submission
  - Increment RSVP count in statistics
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6_

- [x] 49. Build comments section on microsite
  - Display comment form when comments are enabled
  - Validate guest name and message are not empty
  - Submit comment to database linked to invitation
  - Display approved comments when public visibility is enabled
  - Show comment count
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

- [x] 50. Write integration tests for microsite
  - Test microsite access by slug
  - Test 404 handling for invalid slugs
  - Test SEO metadata generation
  - Test RSVP submission
  - Test comment submission
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 14.1, 14.2, 14.3, 14.4, 14.5, 14.6_

### Phase 11: Admin Dashboard

- [x] 51. Create admin layout with role check
  - Create admin layout (app/admin/layout.tsx)
  - Check admin role from user metadata
  - Redirect non-admin users to dashboard
  - Add admin navigation menu
  - _Requirements: 16.1_

- [x] 52. Implement admin service
  - Create AdminService class with user and theme management methods
  - Implement getUsers to list all registered users
  - Implement getUserDetails to view user information and invitations
  - Implement deactivateUser to disable user accounts
  - Implement getThemes, createTheme, updateTheme methods
  - _Requirements: 16.2, 16.3, 16.4, 16.5, 16.6_

- [x] 53. Build users management page
  - Display list of all registered users with email, plan, role
  - Add view details button to see user invitations
  - Add deactivate account button with confirmation
  - _Requirements: 16.2, 16.3, 16.6_

- [x] 54. Build themes management page
  - Display list of all themes with name, description, preview image
  - Add "Add Theme" button to create new themes
  - Add edit button to modify theme configuration
  - Add activate/deactivate toggle
  - _Requirements: 16.4, 16.5_

- [x] 55. Write integration tests for admin dashboard
  - Test admin role check and redirect
  - Test user management operations
  - Test theme management operations
  - Test RLS policies for admin access
  - _Requirements: 15.6, 16.1, 16.2, 16.3, 16.4, 16.5, 16.6_

### Phase 12: Landing Page

- [x] 56. Build landing page
  - Create landing page (app/(marketing)/page.tsx)
  - Add hero section with service description and registration CTA
  - Add features section highlighting key benefits
  - Add pricing section with Free_Plan details
  - Add footer with links
  - Ensure page is accessible without authentication
  - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5_

- [x] 57. Optimize landing page for SEO
  - Add meta tags for title, description, keywords
  - Add structured data (JSON-LD) for organization
  - Create sitemap.xml
  - Create robots.txt
  - _Requirements: 17.6_

- [x] 58. Wire up registration CTA
  - Add click handler to registration button
  - Redirect to registration page
  - _Requirements: 17.3, 17.4_

### Phase 13: Testing and Deployment

- [ ] 59. Checkpoint - Ensure all features are working
  - Test complete user flow from registration to microsite creation
  - Test all editor sections (couple info, events, gallery, love story, settings, theme)
  - Test microsite access and all sections
  - Test RSVP and comments functionality
  - Test admin dashboard
  - Ask the user if questions arise.

- [ ] 60. Write end-to-end tests
  - Test registration and login flow
  - Test invitation creation flow
  - Test microsite access and RSVP submission
  - Test comment submission
  - _Requirements: All requirements_

- [ ] 61. Perform manual testing
  - Test on Chrome, Firefox, Safari, Edge browsers
  - Test on desktop, tablet, and mobile devices
  - Test responsive design at various screen sizes
  - Perform accessibility audit (keyboard navigation, screen reader, color contrast)
  - _Requirements: All requirements_

- [ ] 62. Optimize performance
  - Run Lighthouse audit and address issues
  - Optimize images using Next.js Image component
  - Implement code splitting
  - Optimize bundle size
  - Ensure First Contentful Paint < 1.5s and Time to Interactive < 3s
  - _Requirements: All requirements_

- [ ] 63. Set up production environment
  - Create Vercel account for deployment
  - Create production Supabase project
  - Configure environment variables in Vercel
  - Set up custom domain and DNS
  - Enable SSL certificate
  - _Requirements: All requirements_

- [ ] 64. Deploy application to production
  - Deploy to Vercel using vercel --prod command
  - Verify deployment is successful
  - Test production application
  - _Requirements: All requirements_

- [ ] 65. Set up monitoring and backups
  - Set up error tracking (Sentry or similar)
  - Set up performance monitoring
  - Set up uptime monitoring
  - Configure database backups in Supabase
  - Configure storage backups
  - _Requirements: All requirements_

- [ ] 66. Final checkpoint - Production verification
  - Verify all features work in production
  - Test complete user flows
  - Verify SEO metadata is correct
  - Verify monitoring is working
  - Ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional testing tasks and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- Checkpoints (tasks 59, 66) ensure incremental validation and provide opportunities for user feedback
- The implementation follows the 13-phase roadmap from the design document
- All code will be written in TypeScript using Next.js 14+ App Router conventions
- Testing tasks include unit tests, integration tests, and end-to-end tests for comprehensive coverage
- The design document does not include correctness properties, so property-based tests are not included
- Focus is on CRUD operations, form validation, authentication, and UI rendering which are best tested with example-based tests
