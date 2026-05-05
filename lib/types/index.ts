// Core Types for Digital Wedding Invitation SaaS

export interface User {
  id: string
  email: string
  userMetadata: {
    plan: 'free' | 'premium'
    role: 'user' | 'admin'
  }
  createdAt: string
}

export interface SocialMedia {
  instagram?: string
  tiktok?: string
  facebook?: string
  x?: string
  youtube?: string
}

export interface GlobalSettings {
  language: 'id' | 'en'
  headingFont: string
  contentFont: string
  fontSize: 'small' | 'medium' | 'large'
  coverImageUrl: string
  openingMessage: string
  closingMessage: string
  whatsappTemplate: string
  quote?: string
  quoteAuthor?: string
}

export interface MusicConfig {
  source: 'library' | 'youtube'
  libraryTrackId: string | null
  youtubeVideoId: string | null
}

export interface Invitation {
  id: string
  userId: string
  slug: string
  title: string
  themeId: string | null
  isPublished: boolean
  mempelai1Name: string
  mempelai2Name: string
  /** @deprecated Use mempelai1Parent / mempelai2Parent instead */
  subtitle: string | null
  couplePhotoUrl: string | null
  /** Individual photo for mempelai 1 */
  mempelai1PhotoUrl: string | null
  /** Individual photo for mempelai 2 */
  mempelai2PhotoUrl: string | null
  /** Parent info for mempelai 1, e.g. "Bapak X & Ibu Y" */
  mempelai1Parent: string | null
  /** Parent info for mempelai 2 */
  mempelai2Parent: string | null
  /** Instagram handle for mempelai 1 */
  mempelai1Instagram: string | null
  /** Instagram handle for mempelai 2 */
  mempelai2Instagram: string | null
  /** Role label for mempelai 1, e.g. "Putri dari" */
  mempelai1Role: string
  /** Role label for mempelai 2, e.g. "Putra dari" */
  mempelai2Role: string
  socialMedia: SocialMedia
  settings: GlobalSettings
  musicConfig: MusicConfig
  commentsEnabled: boolean
  commentsPublic: boolean
  createdAt: string
  updatedAt: string
}

export interface Event {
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

export interface Gallery {
  id: string
  invitationId: string
  mediaType: 'photo' | 'video'
  mediaUrl: string | null
  youtubeVideoId: string | null
  displayOrder: number
  createdAt: string
}

export interface LoveStory {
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

export interface RSVP {
  id: string
  invitationId: string
  guestName: string
  willAttend: boolean
  guestCount: number
  message: string | null
  createdAt: string
}

export interface Comment {
  id: string
  invitationId: string
  guestName: string
  message: string
  isApproved: boolean
  createdAt: string
}

export interface Theme {
  id: string
  name: string
  description: string | null
  previewImageUrl: string | null
  isFree: boolean
  isActive: boolean
  config: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

export interface Statistics {
  totalGuests: number
  totalRSVPs: number
  totalComments: number
  attendingCount: number
  notAttendingCount: number
}

// Error Types
export interface ValidationError {
  field: string
  message: string
  code: 'REQUIRED' | 'INVALID_FORMAT' | 'TOO_LARGE' | 'DUPLICATE'
}

export interface ErrorResponse {
  error: string
  details?: ValidationError[]
}
