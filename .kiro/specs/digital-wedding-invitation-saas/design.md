# Design Document: Digital Wedding Invitation SaaS

## Overview

The Digital Wedding Invitation SaaS is a multi-tenant web application that enables users to create, customize, and share wedding invitation microsites with custom URLs. The system is built on a modern serverless architecture using Next.js 14+ (App Router) for the frontend and Supabase (PostgreSQL, Authentication, Storage) for the backend.

### System Architecture

The application consists of four primary areas:

1. **Marketing Site** - Public landing page with service information and registration CTA
2. **User Dashboard** - Authenticated area for invitation creation and management
3. **Admin Dashboard** - Administrative interface for user and template management
4. **Public Microsites** - Dynamic invitation pages accessible via custom slugs (e.g., `domain.com/[slug]`)

### Key Technical Decisions

- **Next.js App Router**: Leverages server-side rendering (SSR) for SEO optimization and dynamic metadata generation
- **Supabase**: Provides integrated authentication, PostgreSQL database with Row Level Security (RLS), and file storage
- **JSONB Storage**: Complex settings stored as JSONB for flexibility and performance
- **Slug-based Routing**: Dynamic routes using Next.js catch-all segments for microsite access
- **Server-Side Metadata**: Uses `generateMetadata` API for dynamic OpenGraph tags

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        Landing[Landing Page]
        Dashboard[User Dashboard]
        Admin[Admin Dashboard]
        Microsite[Public Microsite]
    end
    
    subgraph "Next.js App Router"
        AppRoutes[App Routes]
        ServerComponents[Server Components]
        ClientComponents[Client Components]
        Metadata[generateMetadata]
    end
    
    subgraph "Supabase Backend"
        Auth[Supabase Auth]
        DB[(PostgreSQL + RLS)]
        Storage[Supabase Storage]
    end
    
    Landing --> AppRoutes
    Dashboard --> AppRoutes
    Admin --> AppRoutes
    Microsite --> AppRoutes
    
    AppRoutes --> ServerComponents
    AppRoutes --> ClientComponents
    ServerComponents --> Metadata
    
    ServerComponents --> Auth
    ServerComponents --> DB
    ClientComponents --> Auth
    ClientComponents --> DB
    ClientComponents --> Storage
    
    Metadata --> DB
```

### Folder Structure

```
app/
├── (marketing)/
│   ├── page.tsx                 # Landing page
│   ├── pricing/
│   └── layout.tsx               # Marketing layout
├── (auth)/
│   ├── login/
│   ├── register/
│   └── reset-password/
├── dashboard/
│   ├── layout.tsx               # Dashboard layout with auth check
│   ├── page.tsx                 # Dashboard home with statistics
│   ├── editor/
│   │   ├── [invitationId]/
│   │   │   ├── page.tsx         # Main editor interface
│   │   │   ├── couple/
│   │   │   ├── events/
│   │   │   ├── gallery/
│   │   │   ├── love-story/
│   │   │   ├── settings/
│   │   │   └── theme/
│   └── rsvp/
│       └── [invitationId]/
├── admin/
│   ├── layout.tsx               # Admin layout with role check
│   ├── users/
│   └── themes/
├── [slug]/
│   ├── page.tsx                 # Dynamic microsite page
│   └── layout.tsx               # Microsite layout
└── api/
    ├── rsvp/
    ├── comments/
    └── upload/
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant NextJS
    participant SupabaseAuth
    participant Database
    
    User->>NextJS: Register with email/password
    NextJS->>SupabaseAuth: createUser()
    SupabaseAuth->>Database: Insert user record
    SupabaseAuth->>Database: Insert user_metadata (Free_Plan)
    SupabaseAuth-->>NextJS: User session
    NextJS-->>User: Redirect to Dashboard
    
    User->>NextJS: Login
    NextJS->>SupabaseAuth: signInWithPassword()
    SupabaseAuth-->>NextJS: Session token
    NextJS-->>User: Set session cookie, redirect to Dashboard
```

### Data Flow for Microsite Access

```mermaid
sequenceDiagram
    participant Guest
    participant NextJS
    participant Database
    participant Storage
    
    Guest->>NextJS: GET /[slug]
    NextJS->>Database: SELECT invitation WHERE slug = ?
    Database-->>NextJS: Invitation data (with RLS allowing public SELECT)
    NextJS->>NextJS: generateMetadata() for SEO
    NextJS->>Storage: Fetch cover image URL
    NextJS-->>Guest: Render microsite with SSR
```

## Components and Interfaces

### Core Components

#### 1. Authentication Module

**Responsibilities:**
- User registration and login
- Password reset functionality
- Session management
- Role-based access control (User vs Admin)

**Key Functions:**
```typescript
interface AuthService {
  register(email: string, password: string): Promise<User>
  login(email: string, password: string): Promise<Session>
  logout(): Promise<void>
  resetPassword(email: string): Promise<void>
  getCurrentUser(): Promise<User | null>
  checkAdminRole(): Promise<boolean>
}
```

#### 2. Invitation Management Module

**Responsibilities:**
- CRUD operations for invitations
- Slug validation and uniqueness checking
- Invitation data retrieval by slug
- Statistics calculation

**Key Functions:**
```typescript
interface InvitationService {
  createInvitation(userId: string, slug: string): Promise<Invitation>
  getInvitationBySlug(slug: string): Promise<Invitation | null>
  getInvitationById(id: string): Promise<Invitation>
  updateInvitation(id: string, data: Partial<Invitation>): Promise<Invitation>
  deleteInvitation(id: string): Promise<void>
  validateSlug(slug: string): Promise<boolean>
  getStatistics(invitationId: string): Promise<Statistics>
}
```

#### 3. Editor Module

**Responsibilities:**
- Form state management for complex invitation data
- Real-time validation
- Auto-save functionality
- File upload handling

**Key Components:**
```typescript
interface EditorState {
  coupleInfo: CoupleInfo
  events: Event[]
  gallery: Gallery
  loveStory: LoveStoryEntry[]
  settings: GlobalSettings
  theme: Theme
  isDirty: boolean
  isSaving: boolean
  errors: ValidationErrors
}

interface EditorActions {
  updateCoupleInfo(data: Partial<CoupleInfo>): void
  addEvent(event: Event): void
  updateEvent(id: string, data: Partial<Event>): void
  deleteEvent(id: string): void
  uploadPhoto(file: File, type: 'couple' | 'gallery' | 'love-story'): Promise<string>
  saveChanges(): Promise<void>
  autoSave(): void
}
```

#### 4. Storage Module

**Responsibilities:**
- File upload to Supabase Storage
- File validation (type, size)
- File name sanitization
- Public URL generation

**Key Functions:**
```typescript
interface StorageService {
  uploadImage(file: File, bucket: string, path: string): Promise<string>
  deleteImage(url: string): Promise<void>
  validateImage(file: File): ValidationResult
  sanitizeFileName(fileName: string): string
  getPublicUrl(bucket: string, path: string): string
}
```

#### 5. Microsite Renderer

**Responsibilities:**
- Server-side rendering of invitation microsites
- Theme application
- Dynamic metadata generation
- Background music integration

**Key Functions:**
```typescript
interface MicrositeService {
  renderMicrosite(slug: string): Promise<ReactElement>
  generateMetadata(slug: string): Promise<Metadata>
  applyTheme(invitation: Invitation, theme: Theme): StyledComponents
  loadBackgroundMusic(config: MusicConfig): AudioElement
}
```

#### 6. RSVP Module

**Responsibilities:**
- RSVP form submission
- RSVP data storage
- RSVP list retrieval
- Statistics update

**Key Functions:**
```typescript
interface RSVPService {
  submitRSVP(invitationId: string, data: RSVPData): Promise<RSVP>
  getRSVPList(invitationId: string): Promise<RSVP[]>
  getRSVPCount(invitationId: string): Promise<number>
}
```

#### 7. Comments Module

**Responsibilities:**
- Guest comment submission
- Comment moderation
- Public visibility control
- Comment retrieval

**Key Functions:**
```typescript
interface CommentService {
  submitComment(invitationId: string, data: CommentData): Promise<Comment>
  getComments(invitationId: string, publicOnly: boolean): Promise<Comment[]>
  getCommentCount(invitationId: string): Promise<number>
  toggleCommentVisibility(invitationId: string, enabled: boolean): Promise<void>
}
```

### State Management Strategy

For the Dashboard Editor, we recommend **React Hook Form + Zod** for the following reasons:

1. **Performance**: React Hook Form minimizes re-renders by using uncontrolled components
2. **Validation**: Zod provides type-safe schema validation that integrates seamlessly
3. **Developer Experience**: TypeScript types are automatically inferred from Zod schemas
4. **Form State**: Built-in dirty tracking, error handling, and submission state

**Example Implementation:**

```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const coupleInfoSchema = z.object({
  mempelai1Name: z.string().min(1, 'Name is required'),
  mempelai2Name: z.string().min(1, 'Name is required'),
  subtitle: z.string().optional(),
  couplePhotoUrl: z.string().url().optional(),
  socialMedia: z.object({
    instagram: z.string().url().optional(),
    tiktok: z.string().url().optional(),
    facebook: z.string().url().optional(),
    x: z.string().url().optional(),
    youtube: z.string().url().optional(),
  }).optional(),
})

type CoupleInfoForm = z.infer<typeof coupleInfoSchema>

function CoupleInfoEditor() {
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<CoupleInfoForm>({
    resolver: zodResolver(coupleInfoSchema),
    defaultValues: async () => fetchCoupleInfo(),
  })

  const onSubmit = async (data: CoupleInfoForm) => {
    await updateCoupleInfo(data)
  }

  // Auto-save every 30 seconds if dirty
  useEffect(() => {
    if (isDirty) {
      const timer = setTimeout(() => handleSubmit(onSubmit)(), 30000)
      return () => clearTimeout(timer)
    }
  }, [isDirty])

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Form fields */}
    </form>
  )
}
```

## Data Models

### Database Schema

#### Main Tables

**1. users** (managed by Supabase Auth)
```sql
-- Extended with user_metadata
{
  id: uuid PRIMARY KEY,
  email: text UNIQUE NOT NULL,
  encrypted_password: text NOT NULL,
  email_confirmed_at: timestamp,
  user_metadata: jsonb DEFAULT '{"plan": "free", "role": "user"}',
  created_at: timestamp DEFAULT now(),
  updated_at: timestamp DEFAULT now()
}
```

**2. invitations**
```sql
CREATE TABLE invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  theme_id uuid REFERENCES themes(id),
  is_published boolean DEFAULT false,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now(),
  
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
  
  CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9-]+$')
);

CREATE INDEX idx_invitations_slug ON invitations(slug);
CREATE INDEX idx_invitations_user_id ON invitations(user_id);
```

**3. events**
```sql
CREATE TABLE events (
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
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now(),
  
  CONSTRAINT valid_time_range CHECK (start_time < end_time)
);

CREATE INDEX idx_events_invitation_id ON events(invitation_id);
```

**4. galleries**
```sql
CREATE TABLE galleries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  media_type text NOT NULL CHECK (media_type IN ('photo', 'video')),
  media_url text NOT NULL,
  youtube_video_id text,
  display_order int DEFAULT 0,
  created_at timestamp DEFAULT now(),
  
  CONSTRAINT photo_or_video CHECK (
    (media_type = 'photo' AND media_url IS NOT NULL AND youtube_video_id IS NULL) OR
    (media_type = 'video' AND youtube_video_id IS NOT NULL)
  )
);

CREATE INDEX idx_galleries_invitation_id ON galleries(invitation_id);
```

**5. love_stories**
```sql
CREATE TABLE love_stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  photo_url text NOT NULL,
  story_date date NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  display_order int DEFAULT 0,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

CREATE INDEX idx_love_stories_invitation_id ON love_stories(invitation_id);
```

**6. rsvps**
```sql
CREATE TABLE rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_name text NOT NULL,
  will_attend boolean NOT NULL,
  guest_count int DEFAULT 1,
  message text,
  created_at timestamp DEFAULT now(),
  
  CONSTRAINT valid_guest_name CHECK (length(trim(guest_name)) > 0)
);

CREATE INDEX idx_rsvps_invitation_id ON rsvps(invitation_id);
```

**7. comments**
```sql
CREATE TABLE comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_name text NOT NULL,
  message text NOT NULL,
  is_approved boolean DEFAULT true,
  created_at timestamp DEFAULT now(),
  
  CONSTRAINT valid_guest_name CHECK (length(trim(guest_name)) > 0),
  CONSTRAINT valid_message CHECK (length(trim(message)) > 0)
);

CREATE INDEX idx_comments_invitation_id ON comments(invitation_id);
```

**8. themes**
```sql
CREATE TABLE themes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  preview_image_url text,
  is_free boolean DEFAULT false,
  is_active boolean DEFAULT true,
  config jsonb NOT NULL DEFAULT '{}',
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

CREATE INDEX idx_themes_is_free ON themes(is_free);
```

### Row Level Security (RLS) Policies

#### Invitations Table

```sql
-- Enable RLS
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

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
CREATE POLICY "Public can view invitations by slug"
  ON invitations FOR SELECT
  USING (is_published = true);

-- Admins can view all invitations
CREATE POLICY "Admins can view all invitations"
  ON invitations FOR SELECT
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );
```

#### Events Table

```sql
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Users can manage events for their own invitations
CREATE POLICY "Users can manage own invitation events"
  ON events FOR ALL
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
```

#### Galleries Table

```sql
ALTER TABLE galleries ENABLE ROW LEVEL SECURITY;

-- Users can manage galleries for their own invitations
CREATE POLICY "Users can manage own invitation galleries"
  ON galleries FOR ALL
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
```

#### Love Stories Table

```sql
ALTER TABLE love_stories ENABLE ROW LEVEL SECURITY;

-- Users can manage love stories for their own invitations
CREATE POLICY "Users can manage own invitation love stories"
  ON love_stories FOR ALL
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
```

#### RSVPs Table

```sql
ALTER TABLE rsvps ENABLE ROW LEVEL SECURITY;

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
```

#### Comments Table

```sql
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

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
```

#### Themes Table

```sql
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;

-- Everyone can view active themes
CREATE POLICY "Anyone can view active themes"
  ON themes FOR SELECT
  USING (is_active = true);

-- Only admins can manage themes
CREATE POLICY "Admins can manage themes"
  ON themes FOR ALL
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );
```

### TypeScript Types

```typescript
// Core Types
interface User {
  id: string
  email: string
  userMetadata: {
    plan: 'free' | 'premium'
    role: 'user' | 'admin'
  }
  createdAt: string
}

interface Invitation {
  id: string
  userId: string
  slug: string
  title: string
  themeId: string | null
  isPublished: boolean
  mempelai1Name: string
  mempelai2Name: string
  subtitle: string | null
  couplePhotoUrl: string | null
  socialMedia: SocialMedia
  settings: GlobalSettings
  musicConfig: MusicConfig
  commentsEnabled: boolean
  commentsPublic: boolean
  createdAt: string
  updatedAt: string
}

interface SocialMedia {
  instagram?: string
  tiktok?: string
  facebook?: string
  x?: string
  youtube?: string
}

interface GlobalSettings {
  language: 'id' | 'en'
  headingFont: string
  contentFont: string
  fontSize: 'small' | 'medium' | 'large'
  coverImageUrl: string
  openingMessage: string
  closingMessage: string
  whatsappTemplate: string
}

interface MusicConfig {
  source: 'library' | 'youtube'
  libraryTrackId: string | null
  youtubeVideoId: string | null
}

interface Event {
  id: string
  invitationId: string
  name: string
  location: string
  fullAddress: string
  eventDate: string
  startTime: string
  endTime: string
  timezone: string
  googleMapsLink: string | null
  displayOrder: number
  createdAt: string
  updatedAt: string
}

interface Gallery {
  id: string
  invitationId: string
  mediaType: 'photo' | 'video'
  mediaUrl: string | null
  youtubeVideoId: string | null
  displayOrder: number
  createdAt: string
}

interface LoveStory {
  id: string
  invitationId: string
  photoUrl: string
  storyDate: string
  title: string
  description: string
  displayOrder: number
  createdAt: string
  updatedAt: string
}

interface RSVP {
  id: string
  invitationId: string
  guestName: string
  willAttend: boolean
  guestCount: number
  message: string | null
  createdAt: string
}

interface Comment {
  id: string
  invitationId: string
  guestName: string
  message: string
  isApproved: boolean
  createdAt: string
}

interface Theme {
  id: string
  name: string
  description: string | null
  previewImageUrl: string | null
  isFree: boolean
  isActive: boolean
  config: Record<string, any>
  createdAt: string
  updatedAt: string
}

interface Statistics {
  totalGuests: number
  totalRSVPs: number
  totalComments: number
  attendingCount: number
  notAttendingCount: number
}
```

### SEO Metadata Generation

**Implementation using Next.js generateMetadata:**

```typescript
// app/[slug]/page.tsx
import { Metadata } from 'next'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

export async function generateMetadata({ 
  params 
}: { 
  params: { slug: string } 
}): Promise<Metadata> {
  const supabase = createServerComponentClient({ cookies })
  
  const { data: invitation } = await supabase
    .from('invitations')
    .select('*')
    .eq('slug', params.slug)
    .eq('is_published', true)
    .single()
  
  if (!invitation) {
    return {
      title: 'Invitation Not Found',
    }
  }
  
  const settings = invitation.settings as GlobalSettings
  
  return {
    title: invitation.title,
    description: settings.openingMessage || `Wedding invitation for ${invitation.mempelai1Name} & ${invitation.mempelai2Name}`,
    openGraph: {
      title: invitation.title,
      description: settings.openingMessage || `Wedding invitation for ${invitation.mempelai1Name} & ${invitation.mempelai2Name}`,
      images: [
        {
          url: settings.coverImageUrl || invitation.couplePhotoUrl || '/default-og-image.jpg',
          width: 1200,
          height: 630,
          alt: `${invitation.mempelai1Name} & ${invitation.mempelai2Name}`,
        },
      ],
      type: 'website',
      url: `https://yourdomain.com/${params.slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: invitation.title,
      description: settings.openingMessage || `Wedding invitation for ${invitation.mempelai1Name} & ${invitation.mempelai2Name}`,
      images: [settings.coverImageUrl || invitation.couplePhotoUrl || '/default-og-image.jpg'],
    },
  }
}

export default async function MicrositePage({ 
  params 
}: { 
  params: { slug: string } 
}) {
  // Render microsite
}
```


## Error Handling

### Error Categories

#### 1. Validation Errors

**Client-Side Validation:**
- Form input validation using Zod schemas
- Real-time feedback on invalid inputs
- Display error messages next to relevant fields

**Server-Side Validation:**
- Duplicate slug detection
- File type and size validation
- URL format validation
- Time range validation (start_time < end_time)

**Error Response Format:**
```typescript
interface ValidationError {
  field: string
  message: string
  code: 'REQUIRED' | 'INVALID_FORMAT' | 'TOO_LARGE' | 'DUPLICATE'
}

interface ErrorResponse {
  error: string
  details?: ValidationError[]
}
```

#### 2. Authentication Errors

**Scenarios:**
- Invalid credentials
- Email already registered
- Unverified email
- Expired session
- Insufficient permissions (non-admin accessing admin routes)

**Handling Strategy:**
```typescript
// Middleware for protected routes
export async function middleware(request: NextRequest) {
  const supabase = createMiddlewareClient({ req: request, res: NextResponse.next() })
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  // Check admin role for admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const userMetadata = session.user.user_metadata
    if (userMetadata.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }
  
  return NextResponse.next()
}
```

#### 3. Database Errors

**Scenarios:**
- RLS policy violations
- Foreign key constraint violations
- Unique constraint violations (slug)
- Connection timeouts
- Transaction failures

**Handling Strategy:**
```typescript
async function handleDatabaseOperation<T>(
  operation: () => Promise<T>
): Promise<{ data: T | null; error: string | null }> {
  try {
    const data = await operation()
    return { data, error: null }
  } catch (error) {
    if (error.code === '23505') {
      // Unique violation
      return { data: null, error: 'This slug is already taken' }
    }
    if (error.code === '23503') {
      // Foreign key violation
      return { data: null, error: 'Referenced resource not found' }
    }
    if (error.message.includes('RLS')) {
      return { data: null, error: 'You do not have permission to perform this action' }
    }
    
    // Log unexpected errors
    console.error('Database error:', error)
    return { data: null, error: 'An unexpected error occurred. Please try again.' }
  }
}
```

#### 4. Storage Errors

**Scenarios:**
- File upload failures
- Invalid file types
- File size exceeds limit
- Storage quota exceeded
- Network interruptions during upload

**Handling Strategy:**
```typescript
async function uploadWithRetry(
  file: File,
  bucket: string,
  path: string,
  maxRetries = 3
): Promise<{ url: string | null; error: string | null }> {
  // Validate before upload
  const validation = validateImage(file)
  if (!validation.valid) {
    return { url: null, error: validation.error }
  }
  
  let attempt = 0
  while (attempt < maxRetries) {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file)
      
      if (error) throw error
      
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(path)
      
      return { url: publicUrl, error: null }
    } catch (error) {
      attempt++
      if (attempt >= maxRetries) {
        return { url: null, error: 'Upload failed after multiple attempts' }
      }
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, attempt)))
    }
  }
  
  return { url: null, error: 'Upload failed' }
}

function validateImage(file: File): { valid: boolean; error?: string } {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp']
  const maxSize = 2 * 1024 * 1024 // 2MB
  
  if (!validTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPEG, PNG, and WebP images are allowed' }
  }
  
  if (file.size > maxSize) {
    return { valid: false, error: 'Image size must not exceed 2MB' }
  }
  
  return { valid: true }
}
```

#### 5. Not Found Errors

**Scenarios:**
- Slug does not exist
- Invitation not found
- Resource deleted

**Handling Strategy:**
```typescript
// app/[slug]/page.tsx
export default async function MicrositePage({ params }: { params: { slug: string } }) {
  const supabase = createServerComponentClient({ cookies })
  
  const { data: invitation, error } = await supabase
    .from('invitations')
    .select('*, events(*), galleries(*), love_stories(*)')
    .eq('slug', params.slug)
    .eq('is_published', true)
    .single()
  
  if (error || !invitation) {
    notFound() // Renders 404 page
  }
  
  return <MicrositeRenderer invitation={invitation} />
}

// app/[slug]/not-found.tsx
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Invitation Not Found</h1>
        <p className="text-gray-600 mb-8">
          The invitation you're looking for doesn't exist or has been removed.
        </p>
        <Link href="/" className="btn-primary">
          Go to Homepage
        </Link>
      </div>
    </div>
  )
}
```

#### 6. Concurrent Edit Conflicts

**Scenario:** User edits invitation in multiple browser tabs

**Handling Strategy:**
```typescript
// Optimistic locking using updated_at timestamp
async function updateInvitation(
  id: string,
  data: Partial<Invitation>,
  lastKnownUpdatedAt: string
): Promise<{ success: boolean; error?: string }> {
  const { data: result, error } = await supabase
    .from('invitations')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('updated_at', lastKnownUpdatedAt)
    .select()
    .single()
  
  if (error || !result) {
    return {
      success: false,
      error: 'This invitation was modified by another session. Please refresh and try again.'
    }
  }
  
  return { success: true }
}
```

### Error Logging and Monitoring

**Client-Side Error Boundary:**
```typescript
'use client'

import { Component, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: any) {
    // Log to error tracking service (e.g., Sentry)
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="btn-primary"
          >
            Try again
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
```

## Testing Strategy

### Overview

This application requires a comprehensive testing strategy that combines **unit tests**, **integration tests**, **end-to-end tests**, and **manual testing**. Property-based testing is **not applicable** for this feature because:

1. The application is primarily CRUD operations with no complex transformation logic
2. Most operations involve side effects (database writes, file uploads, authentication)
3. The system heavily depends on external services (Supabase Auth, Storage, Database)
4. UI rendering and form validation are better suited for example-based tests

### Testing Pyramid

```
        /\
       /  \
      / E2E \
     /--------\
    /          \
   / Integration \
  /--------------\
 /                \
/   Unit Tests     \
--------------------
```

### 1. Unit Tests

**Purpose:** Test individual functions and components in isolation

**Tools:**
- Jest for test runner
- React Testing Library for component tests
- MSW (Mock Service Worker) for API mocking

**Coverage Areas:**

**A. Validation Functions**
```typescript
// __tests__/validation.test.ts
describe('Slug Validation', () => {
  it('should accept valid slugs', () => {
    expect(validateSlug('taylor-swift')).toBe(true)
    expect(validateSlug('john-doe-2024')).toBe(true)
  })
  
  it('should reject invalid slugs', () => {
    expect(validateSlug('Taylor Swift')).toBe(false) // uppercase
    expect(validateSlug('taylor_swift')).toBe(false) // underscore
    expect(validateSlug('taylor.swift')).toBe(false) // period
  })
  
  it('should reject empty slugs', () => {
    expect(validateSlug('')).toBe(false)
  })
})

describe('Image Validation', () => {
  it('should accept valid image types', () => {
    const jpegFile = new File([''], 'test.jpg', { type: 'image/jpeg' })
    expect(validateImage(jpegFile).valid).toBe(true)
  })
  
  it('should reject invalid image types', () => {
    const pdfFile = new File([''], 'test.pdf', { type: 'application/pdf' })
    expect(validateImage(pdfFile).valid).toBe(false)
  })
  
  it('should reject images exceeding size limit', () => {
    const largeFile = new File([new ArrayBuffer(3 * 1024 * 1024)], 'large.jpg', { 
      type: 'image/jpeg' 
    })
    expect(validateImage(largeFile).valid).toBe(false)
  })
})

describe('Time Range Validation', () => {
  it('should accept valid time ranges', () => {
    expect(validateTimeRange('10:00', '12:00')).toBe(true)
  })
  
  it('should reject invalid time ranges', () => {
    expect(validateTimeRange('12:00', '10:00')).toBe(false)
  })
})
```

**B. Component Tests**
```typescript
// __tests__/components/CoupleInfoEditor.test.tsx
describe('CoupleInfoEditor', () => {
  it('should render form fields', () => {
    render(<CoupleInfoEditor />)
    expect(screen.getByLabelText(/mempelai 1 name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/mempelai 2 name/i)).toBeInTheDocument()
  })
  
  it('should display validation errors for empty required fields', async () => {
    render(<CoupleInfoEditor />)
    const submitButton = screen.getByRole('button', { name: /save/i })
    
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText(/name is required/i)).toBeInTheDocument()
    })
  })
  
  it('should call onSubmit with form data when valid', async () => {
    const onSubmit = jest.fn()
    render(<CoupleInfoEditor onSubmit={onSubmit} />)
    
    fireEvent.change(screen.getByLabelText(/mempelai 1 name/i), {
      target: { value: 'John Doe' }
    })
    fireEvent.change(screen.getByLabelText(/mempelai 2 name/i), {
      target: { value: 'Jane Smith' }
    })
    
    fireEvent.click(screen.getByRole('button', { name: /save/i }))
    
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        mempelai1Name: 'John Doe',
        mempelai2Name: 'Jane Smith',
        // ...
      })
    })
  })
})
```

**C. Service Layer Tests**
```typescript
// __tests__/services/invitation.test.ts
describe('InvitationService', () => {
  beforeEach(() => {
    // Setup MSW handlers
  })
  
  it('should create invitation with valid data', async () => {
    const result = await createInvitation('user-123', 'taylor-swift')
    expect(result.data).toBeDefined()
    expect(result.data.slug).toBe('taylor-swift')
  })
  
  it('should return error for duplicate slug', async () => {
    const result = await createInvitation('user-123', 'existing-slug')
    expect(result.error).toBe('This slug is already taken')
  })
  
  it('should retrieve invitation by slug', async () => {
    const result = await getInvitationBySlug('taylor-swift')
    expect(result.data).toBeDefined()
    expect(result.data.slug).toBe('taylor-swift')
  })
})
```

### 2. Integration Tests

**Purpose:** Test interactions between components and external services

**Tools:**
- Jest
- Supabase local development environment
- Test database

**Coverage Areas:**

**A. Database Operations with RLS**
```typescript
// __tests__/integration/rls.test.ts
describe('Row Level Security', () => {
  let userClient: SupabaseClient
  let anonClient: SupabaseClient
  
  beforeEach(async () => {
    // Setup test users and clients
    userClient = createClient(SUPABASE_URL, SUPABASE_KEY, { 
      auth: { persistSession: false } 
    })
    await userClient.auth.signInWithPassword({ 
      email: 'test@example.com', 
      password: 'password' 
    })
    
    anonClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  })
  
  it('should allow user to view their own invitations', async () => {
    const { data, error } = await userClient
      .from('invitations')
      .select('*')
      .eq('user_id', 'user-123')
    
    expect(error).toBeNull()
    expect(data).toBeDefined()
  })
  
  it('should prevent user from viewing other users invitations', async () => {
    const { data, error } = await userClient
      .from('invitations')
      .select('*')
      .eq('user_id', 'other-user-456')
    
    expect(data).toHaveLength(0)
  })
  
  it('should allow anonymous users to view published invitations by slug', async () => {
    const { data, error } = await anonClient
      .from('invitations')
      .select('*')
      .eq('slug', 'taylor-swift')
      .eq('is_published', true)
      .single()
    
    expect(error).toBeNull()
    expect(data).toBeDefined()
  })
  
  it('should prevent anonymous users from viewing unpublished invitations', async () => {
    const { data, error } = await anonClient
      .from('invitations')
      .select('*')
      .eq('slug', 'unpublished-slug')
      .eq('is_published', false)
      .single()
    
    expect(data).toBeNull()
  })
})
```

**B. File Upload Integration**
```typescript
// __tests__/integration/storage.test.ts
describe('Storage Integration', () => {
  it('should upload image and return public URL', async () => {
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })
    const result = await uploadImage(file, 'couple-photos', 'user-123/test.jpg')
    
    expect(result.url).toMatch(/^https:\/\//)
    expect(result.error).toBeNull()
  })
  
  it('should reject invalid file types', async () => {
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' })
    const result = await uploadImage(file, 'couple-photos', 'user-123/test.pdf')
    
    expect(result.url).toBeNull()
    expect(result.error).toContain('Only JPEG, PNG, and WebP')
  })
})
```

**C. Authentication Flow**
```typescript
// __tests__/integration/auth.test.ts
describe('Authentication Flow', () => {
  it('should register new user and assign free plan', async () => {
    const { data, error } = await supabase.auth.signUp({
      email: 'newuser@example.com',
      password: 'password123',
    })
    
    expect(error).toBeNull()
    expect(data.user?.user_metadata.plan).toBe('free')
    expect(data.user?.user_metadata.role).toBe('user')
  })
  
  it('should redirect to dashboard after successful login', async () => {
    // Test with Next.js middleware
  })
  
  it('should prevent access to dashboard without authentication', async () => {
    // Test with Next.js middleware
  })
})
```

### 3. End-to-End Tests

**Purpose:** Test complete user workflows from browser perspective

**Tools:**
- Playwright or Cypress
- Test database

**Coverage Areas:**

**A. User Registration and Invitation Creation**
```typescript
// e2e/invitation-creation.spec.ts
test('complete invitation creation flow', async ({ page }) => {
  // Register
  await page.goto('/register')
  await page.fill('[name="email"]', 'test@example.com')
  await page.fill('[name="password"]', 'password123')
  await page.click('button[type="submit"]')
  
  // Should redirect to dashboard
  await expect(page).toHaveURL('/dashboard')
  
  // Create new invitation
  await page.click('text=Create New Invitation')
  await page.fill('[name="slug"]', 'test-wedding')
  await page.fill('[name="mempelai1Name"]', 'John Doe')
  await page.fill('[name="mempelai2Name"]', 'Jane Smith')
  await page.click('button:has-text("Save")')
  
  // Should show success message
  await expect(page.locator('text=Saved successfully')).toBeVisible()
  
  // Visit microsite
  await page.goto('/test-wedding')
  await expect(page.locator('text=John Doe')).toBeVisible()
  await expect(page.locator('text=Jane Smith')).toBeVisible()
})
```

**B. RSVP Submission**
```typescript
// e2e/rsvp.spec.ts
test('guest can submit RSVP', async ({ page }) => {
  await page.goto('/test-wedding')
  
  // Fill RSVP form
  await page.fill('[name="guestName"]', 'Guest Name')
  await page.check('[name="willAttend"]')
  await page.fill('[name="message"]', 'Looking forward to it!')
  await page.click('button:has-text("Submit RSVP")')
  
  // Should show confirmation
  await expect(page.locator('text=Thank you for your RSVP')).toBeVisible()
  
  // Owner should see RSVP in dashboard
  // Login as owner and check
})
```

**C. SEO Metadata Verification**
```typescript
// e2e/seo.spec.ts
test('microsite has correct SEO metadata', async ({ page }) => {
  await page.goto('/test-wedding')
  
  // Check title
  await expect(page).toHaveTitle(/John Doe.*Jane Smith/)
  
  // Check OpenGraph tags
  const ogTitle = await page.locator('meta[property="og:title"]').getAttribute('content')
  expect(ogTitle).toContain('John Doe')
  
  const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect(ogImage).toMatch(/^https:\/\//)
})
```

### 4. Manual Testing Checklist

**A. Cross-Browser Testing**
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

**B. Responsive Design**
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

**C. Accessibility**
- [ ] Keyboard navigation works
- [ ] Screen reader compatibility
- [ ] Color contrast meets WCAG AA
- [ ] Form labels are properly associated
- [ ] Focus indicators are visible

**D. Performance**
- [ ] Lighthouse score > 90
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3s
- [ ] Images are optimized
- [ ] Fonts are preloaded

**E. Security**
- [ ] RLS policies prevent unauthorized access
- [ ] File uploads are validated
- [ ] SQL injection is prevented (via Supabase)
- [ ] XSS is prevented (via React)
- [ ] CSRF protection is enabled

### Test Coverage Goals

- **Unit Tests:** > 80% code coverage
- **Integration Tests:** All critical database operations and RLS policies
- **E2E Tests:** All major user workflows
- **Manual Tests:** All browsers and devices

### Continuous Integration

```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:unit
      
  integration-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: supabase/postgres
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:integration
      
  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install
      - run: npm run test:e2e
```


## Implementation Roadmap

### MVP Development Phases

This roadmap provides a step-by-step guide to building the MVP, organized into logical phases that can be developed incrementally.

---

### Phase 1: Project Setup and Foundation (Week 1)

**Goal:** Set up the development environment and core infrastructure

#### Tasks:

1. **Initialize Next.js Project**
   ```bash
   npx create-next-app@latest digital-wedding-invitation --typescript --tailwind --app
   cd digital-wedding-invitation
   ```

2. **Install Dependencies**
   ```bash
   npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
   npm install react-hook-form @hookform/resolvers zod
   npm install date-fns
   npm install -D @types/node
   ```

3. **Set Up Supabase Project**
   - Create new Supabase project at supabase.com
   - Note down project URL and anon key
   - Create `.env.local`:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your-project-url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
     ```

4. **Create Database Schema**
   - Run SQL migrations in Supabase SQL Editor
   - Create tables: `invitations`, `events`, `galleries`, `love_stories`, `rsvps`, `comments`, `themes`
   - Set up RLS policies for each table
   - Create indexes for performance

5. **Configure Supabase Storage**
   - Create buckets: `couple-photos`, `gallery-photos`, `love-story-photos`, `cover-images`
   - Set up storage policies for public read access
   - Configure CORS if needed

6. **Set Up Folder Structure**
   ```
   app/
   ├── (marketing)/
   ├── (auth)/
   ├── dashboard/
   ├── admin/
   ├── [slug]/
   └── api/
   
   lib/
   ├── supabase/
   │   ├── client.ts
   │   ├── server.ts
   │   └── middleware.ts
   ├── services/
   ├── hooks/
   ├── types/
   └── utils/
   
   components/
   ├── ui/
   ├── forms/
   └── layouts/
   ```

**Deliverables:**
- ✅ Next.js project initialized
- ✅ Supabase project configured
- ✅ Database schema created
- ✅ Storage buckets configured
- ✅ Folder structure established

---

### Phase 2: Authentication System (Week 1-2)

**Goal:** Implement user registration, login, and session management

#### Tasks:

1. **Create Supabase Client Utilities**
   ```typescript
   // lib/supabase/client.ts
   import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
   
   export const createClient = () => createClientComponentClient()
   ```

   ```typescript
   // lib/supabase/server.ts
   import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
   import { cookies } from 'next/headers'
   
   export const createServerClient = () => createServerComponentClient({ cookies })
   ```

2. **Build Authentication Pages**
   - `app/(auth)/register/page.tsx` - Registration form
   - `app/(auth)/login/page.tsx` - Login form
   - `app/(auth)/reset-password/page.tsx` - Password reset

3. **Implement Auth Service**
   ```typescript
   // lib/services/auth.service.ts
   export class AuthService {
     async register(email: string, password: string) { }
     async login(email: string, password: string) { }
     async logout() { }
     async resetPassword(email: string) { }
   }
   ```

4. **Create Auth Middleware**
   ```typescript
   // middleware.ts
   export async function middleware(request: NextRequest) {
     // Check authentication for protected routes
     // Redirect to login if not authenticated
   }
   ```

5. **Add User Metadata Hook**
   - Automatically assign `Free_Plan` on registration
   - Set default role to `user`

**Deliverables:**
- ✅ Registration flow working
- ✅ Login/logout working
- ✅ Password reset working
- ✅ Protected routes enforced
- ✅ Free plan assigned on registration

---

### Phase 3: Dashboard Foundation (Week 2)

**Goal:** Create the dashboard layout and navigation

#### Tasks:

1. **Build Dashboard Layout**
   ```typescript
   // app/dashboard/layout.tsx
   export default function DashboardLayout({ children }) {
     return (
       <div className="flex h-screen">
         <Sidebar />
         <main className="flex-1 overflow-y-auto">
           {children}
         </main>
       </div>
     )
   }
   ```

2. **Create Dashboard Home Page**
   - Display user's invitations list
   - Show "Create New Invitation" button
   - Display basic statistics

3. **Implement Invitation Service**
   ```typescript
   // lib/services/invitation.service.ts
   export class InvitationService {
     async createInvitation(userId: string, slug: string) { }
     async getInvitationBySlug(slug: string) { }
     async getInvitationById(id: string) { }
     async updateInvitation(id: string, data: Partial<Invitation>) { }
   }
   ```

4. **Build Slug Validation**
   - Client-side validation (format check)
   - Server-side uniqueness check
   - Real-time feedback

**Deliverables:**
- ✅ Dashboard layout complete
- ✅ Invitation list displayed
- ✅ Create invitation flow working
- ✅ Slug validation working

---

### Phase 4: Editor - Couple Information (Week 3)

**Goal:** Build the couple information editor

#### Tasks:

1. **Create Editor Layout**
   ```typescript
   // app/dashboard/editor/[invitationId]/layout.tsx
   export default function EditorLayout({ children }) {
     return (
       <div className="max-w-4xl mx-auto p-6">
         <EditorNavigation />
         {children}
       </div>
     )
   }
   ```

2. **Build Couple Info Form**
   - Form fields for names, subtitle
   - Photo upload component
   - Social media links inputs
   - Zod schema validation

3. **Implement File Upload**
   ```typescript
   // lib/services/storage.service.ts
   export class StorageService {
     async uploadImage(file: File, bucket: string, path: string) { }
     validateImage(file: File) { }
     sanitizeFileName(fileName: string) { }
   }
   ```

4. **Add Auto-Save Functionality**
   - Debounced auto-save every 30 seconds
   - Visual indicator for save status
   - Error handling

**Deliverables:**
- ✅ Couple info form working
- ✅ Photo upload working
- ✅ Social media links working
- ✅ Auto-save implemented

---

### Phase 5: Editor - Events Management (Week 3-4)

**Goal:** Build the events management interface

#### Tasks:

1. **Create Events List Component**
   - Display all events for invitation
   - Add/Edit/Delete buttons
   - Drag-and-drop reordering (optional for MVP)

2. **Build Event Form**
   - All event fields (name, location, date, time, etc.)
   - Time range validation
   - Google Maps link input
   - Zod schema validation

3. **Implement Events Service**
   ```typescript
   // lib/services/events.service.ts
   export class EventsService {
     async createEvent(invitationId: string, data: EventData) { }
     async updateEvent(id: string, data: Partial<EventData>) { }
     async deleteEvent(id: string) { }
     async getEvents(invitationId: string) { }
   }
   ```

**Deliverables:**
- ✅ Events list displayed
- ✅ Add event working
- ✅ Edit event working
- ✅ Delete event working
- ✅ Time validation working

---

### Phase 6: Editor - Gallery & Love Story (Week 4)

**Goal:** Build gallery and love story management

#### Tasks:

1. **Build Gallery Manager**
   - Photo upload (multiple files)
   - YouTube video embed
   - Delete photos
   - Preview gallery

2. **Build Love Story Manager**
   - Add/Edit/Delete love story entries
   - Photo upload for each entry
   - Date, title, description fields
   - Chronological ordering

3. **Implement Services**
   ```typescript
   // lib/services/gallery.service.ts
   export class GalleryService {
     async uploadPhoto(invitationId: string, file: File) { }
     async addYouTubeVideo(invitationId: string, videoId: string) { }
     async deleteMedia(id: string) { }
   }
   
   // lib/services/love-story.service.ts
   export class LoveStoryService {
     async createEntry(invitationId: string, data: LoveStoryData) { }
     async updateEntry(id: string, data: Partial<LoveStoryData>) { }
     async deleteEntry(id: string) { }
   }
   ```

**Deliverables:**
- ✅ Gallery upload working
- ✅ YouTube embed working
- ✅ Love story CRUD working
- ✅ Chronological ordering working

---

### Phase 7: Editor - Settings & Theme (Week 5)

**Goal:** Build global settings and theme selection

#### Tasks:

1. **Build Settings Form**
   - Title, language, fonts, font size
   - Cover image upload
   - Opening/closing messages
   - WhatsApp template with variables
   - Music configuration

2. **Build Theme Selector**
   - Display available themes
   - Preview functionality
   - Apply theme to invitation

3. **Create Default Theme**
   - Design one free theme
   - Implement theme configuration structure
   - Test theme application

4. **Implement Comments Toggle**
   - Enable/disable comments
   - Public visibility toggle

**Deliverables:**
- ✅ Settings form working
- ✅ Theme selection working
- ✅ One free theme available
- ✅ Comments toggle working

---

### Phase 8: Public Microsite (Week 5-6)

**Goal:** Build the public-facing invitation microsite

#### Tasks:

1. **Create Dynamic Route**
   ```typescript
   // app/[slug]/page.tsx
   export default async function MicrositePage({ params }) {
     const invitation = await getInvitationBySlug(params.slug)
     if (!invitation) notFound()
     return <MicrositeRenderer invitation={invitation} />
   }
   ```

2. **Implement SEO Metadata**
   ```typescript
   // app/[slug]/page.tsx
   export async function generateMetadata({ params }) {
     const invitation = await getInvitationBySlug(params.slug)
     return {
       title: invitation.title,
       description: invitation.settings.openingMessage,
       openGraph: { /* ... */ }
     }
   }
   ```

3. **Build Microsite Components**
   - Hero section with cover image
   - Couple information display
   - Events timeline
   - Gallery grid
   - Love story timeline
   - RSVP form
   - Comments section
   - Background music player

4. **Apply Theme Styling**
   - Load theme configuration
   - Apply fonts, colors, layout
   - Ensure responsive design

5. **Implement RSVP Form**
   ```typescript
   // components/microsite/RSVPForm.tsx
   export function RSVPForm({ invitationId }) {
     const onSubmit = async (data) => {
       await submitRSVP(invitationId, data)
     }
     return <form onSubmit={handleSubmit(onSubmit)}>...</form>
   }
   ```

6. **Implement Comments Section**
   - Display approved comments
   - Submit comment form
   - Real-time updates (optional)

**Deliverables:**
- ✅ Microsite accessible via slug
- ✅ SEO metadata working
- ✅ All sections displayed
- ✅ Theme applied correctly
- ✅ RSVP form working
- ✅ Comments working

---

### Phase 9: Dashboard Statistics & RSVP Management (Week 6)

**Goal:** Display statistics and manage RSVPs

#### Tasks:

1. **Build Statistics Dashboard**
   ```typescript
   // app/dashboard/page.tsx
   export default async function DashboardHome() {
     const stats = await getStatistics(invitationId)
     return (
       <div className="grid grid-cols-3 gap-4">
         <StatCard title="Total Guests" value={stats.totalGuests} />
         <StatCard title="RSVPs" value={stats.totalRSVPs} />
         <StatCard title="Comments" value={stats.totalComments} />
       </div>
     )
   }
   ```

2. **Build RSVP List Page**
   - Display all RSVPs for invitation
   - Filter by attendance status
   - Export to CSV (optional)

3. **Implement Statistics Service**
   ```typescript
   // lib/services/statistics.service.ts
   export class StatisticsService {
     async getStatistics(invitationId: string) {
       // Calculate from database
     }
   }
   ```

**Deliverables:**
- ✅ Statistics displayed
- ✅ RSVP list working
- ✅ Real-time updates working

---

### Phase 10: Admin Dashboard (Week 7)

**Goal:** Build admin interface for user and theme management

#### Tasks:

1. **Create Admin Layout**
   ```typescript
   // app/admin/layout.tsx
   export default async function AdminLayout({ children }) {
     const isAdmin = await checkAdminRole()
     if (!isAdmin) redirect('/dashboard')
     return <div>{children}</div>
   }
   ```

2. **Build Users Management**
   - List all users
   - View user details
   - Deactivate accounts
   - View user invitations

3. **Build Themes Management**
   - List all themes
   - Add new theme
   - Edit theme configuration
   - Activate/deactivate themes

4. **Implement Admin Services**
   ```typescript
   // lib/services/admin.service.ts
   export class AdminService {
     async getUsers() { }
     async deactivateUser(userId: string) { }
     async getThemes() { }
     async createTheme(data: ThemeData) { }
   }
   ```

**Deliverables:**
- ✅ Admin dashboard accessible
- ✅ User management working
- ✅ Theme management working
- ✅ Role-based access enforced

---

### Phase 11: Landing Page (Week 7)

**Goal:** Create marketing landing page

#### Tasks:

1. **Build Landing Page**
   - Hero section with CTA
   - Features section
   - Pricing section (Free plan)
   - Testimonials (optional)
   - Footer with links

2. **Optimize for SEO**
   - Meta tags
   - Structured data
   - Sitemap
   - robots.txt

3. **Add Analytics**
   - Google Analytics (optional)
   - Track conversions

**Deliverables:**
- ✅ Landing page live
- ✅ SEO optimized
- ✅ CTA working

---

### Phase 12: Testing & Polish (Week 8)

**Goal:** Test thoroughly and fix bugs

#### Tasks:

1. **Write Unit Tests**
   - Validation functions
   - Service layer
   - Components

2. **Write Integration Tests**
   - Database operations
   - RLS policies
   - File uploads

3. **Write E2E Tests**
   - Registration flow
   - Invitation creation
   - Microsite access
   - RSVP submission

4. **Manual Testing**
   - Cross-browser testing
   - Mobile responsiveness
   - Accessibility audit
   - Performance optimization

5. **Bug Fixes**
   - Fix identified issues
   - Improve error messages
   - Enhance UX

**Deliverables:**
- ✅ Test coverage > 80%
- ✅ All critical bugs fixed
- ✅ Performance optimized
- ✅ Accessibility compliant

---

### Phase 13: Deployment (Week 8)

**Goal:** Deploy to production

#### Tasks:

1. **Set Up Production Environment**
   - Vercel account (recommended for Next.js)
   - Production Supabase project
   - Environment variables configured

2. **Deploy Application**
   ```bash
   vercel --prod
   ```

3. **Configure Custom Domain**
   - Add domain to Vercel
   - Configure DNS
   - Enable SSL

4. **Set Up Monitoring**
   - Error tracking (Sentry)
   - Performance monitoring
   - Uptime monitoring

5. **Create Backup Strategy**
   - Database backups
   - Storage backups

**Deliverables:**
- ✅ Application deployed
- ✅ Custom domain configured
- ✅ Monitoring enabled
- ✅ Backups configured

---

### Post-MVP Enhancements (Future)

**Phase 14: Premium Features**
- Multiple theme options
- Custom domain for microsites
- Advanced analytics
- Email notifications
- Guest list management
- QR code generation
- Gift registry integration

**Phase 15: Performance Optimization**
- Image optimization (Next.js Image)
- Code splitting
- Caching strategy
- CDN integration

**Phase 16: Internationalization**
- Multi-language support
- RTL support
- Currency localization

---

### Development Best Practices

1. **Version Control**
   - Use Git with feature branches
   - Write meaningful commit messages
   - Create pull requests for review

2. **Code Quality**
   - Use ESLint and Prettier
   - Write TypeScript types
   - Follow Next.js conventions

3. **Documentation**
   - Document API endpoints
   - Write component documentation
   - Maintain README

4. **Security**
   - Never commit secrets
   - Use environment variables
   - Keep dependencies updated
   - Follow OWASP guidelines

5. **Performance**
   - Optimize images
   - Minimize bundle size
   - Use server components when possible
   - Implement caching

---

### Estimated Timeline

- **Total MVP Development:** 8 weeks
- **Team Size:** 1-2 developers
- **Deployment:** Week 8
- **Post-MVP:** Ongoing

### Key Milestones

- ✅ Week 2: Authentication complete
- ✅ Week 4: Editor complete
- ✅ Week 6: Microsite complete
- ✅ Week 7: Admin & Landing complete
- ✅ Week 8: Testing & Deployment complete

