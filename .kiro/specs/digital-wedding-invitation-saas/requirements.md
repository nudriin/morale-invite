# Requirements Document

## Introduction

Digital Wedding Invitation SaaS adalah aplikasi web yang memungkinkan pengguna membuat dan mengelola undangan pernikahan digital berbentuk microsite dengan custom path. Aplikasi ini dibangun menggunakan Next.js (App Router) untuk front-end dengan optimasi SEO, dan Supabase (PostgreSQL, Auth, Storage) untuk backend. Sistem ini terdiri dari empat area utama: Landing Page untuk pemasaran, User Dashboard untuk mengelola undangan, Admin Dashboard untuk manajemen sistem, dan Microsite Undangan sebagai halaman publik yang dapat diakses melalui custom slug.

## Glossary

- **System**: Keseluruhan aplikasi Digital Wedding Invitation SaaS
- **User**: Pengguna terdaftar yang membuat undangan pernikahan
- **Admin**: Administrator sistem yang mengelola user dan template
- **Guest**: Pengunjung yang mengakses microsite undangan
- **Invitation**: Undangan pernikahan digital yang dibuat oleh User
- **Microsite**: Halaman publik undangan yang dapat diakses melalui custom slug
- **Slug**: Path unik untuk mengakses microsite (contoh: taylor-swift dalam domain.com/taylor-swift)
- **Dashboard_Editor**: Interface untuk User mengelola konten undangan
- **Auth_System**: Supabase Authentication untuk manajemen user
- **Storage_System**: Supabase Storage untuk menyimpan file media
- **Database**: PostgreSQL database melalui Supabase
- **RLS**: Row Level Security untuk kontrol akses data
- **RSVP**: Konfirmasi kehadiran tamu
- **Theme**: Template desain visual untuk microsite
- **Free_Plan**: Paket gratis dengan akses 1 tema
- **SEO_Metadata**: OpenGraph dan Meta tags untuk optimasi mesin pencari

## Requirements

### Requirement 1: User Registration and Authentication

**User Story:** Sebagai calon pengguna, saya ingin mendaftar dan login ke sistem, sehingga saya dapat membuat undangan digital.

#### Acceptance Criteria

1. THE Auth_System SHALL provide email and password registration
2. WHEN a User completes registration, THE System SHALL automatically assign Free_Plan to the User
3. WHEN a User logs in successfully, THE System SHALL redirect the User to Dashboard_Editor
4. THE Auth_System SHALL validate email format before registration
5. WHEN registration fails, THE System SHALL display a descriptive error message
6. THE Auth_System SHALL support password reset functionality

### Requirement 2: Unique Slug Management

**User Story:** Sebagai User, saya ingin menentukan custom path untuk undangan saya, sehingga tamu dapat mengakses undangan melalui URL yang mudah diingat.

#### Acceptance Criteria

1. WHEN a User creates an Invitation, THE System SHALL require the User to provide a Slug
2. THE System SHALL validate that the Slug contains only lowercase letters, numbers, and hyphens
3. THE System SHALL verify that the Slug is unique in the Database before saving
4. WHEN a Slug is already taken, THE System SHALL display an error message and prompt for a different Slug
5. THE System SHALL store the Slug in the Database associated with the Invitation
6. THE System SHALL generate the microsite URL using the format domain.com/[slug]

### Requirement 3: Couple Information Management

**User Story:** Sebagai User, saya ingin mengisi data pengantin, sehingga informasi mempelai ditampilkan di microsite.

#### Acceptance Criteria

1. THE Dashboard_Editor SHALL provide input fields for Mempelai 1 name and Mempelai 2 name
2. THE Dashboard_Editor SHALL provide input fields for subtitle containing parent names
3. THE Dashboard_Editor SHALL allow User to upload couple photo with maximum size of 2MB
4. WHEN a User uploads a photo exceeding 2MB, THE System SHALL reject the upload and display an error message
5. THE Storage_System SHALL store uploaded photos and return a public URL
6. THE Dashboard_Editor SHALL provide input fields for social media links including Instagram, TikTok, Facebook, X, and YouTube
7. THE System SHALL validate social media URL formats before saving

### Requirement 4: Event Schedule Management

**User Story:** Sebagai User, saya ingin menambahkan jadwal acara pernikahan, sehingga tamu mengetahui waktu dan lokasi acara.

#### Acceptance Criteria

1. THE Dashboard_Editor SHALL allow User to create multiple events for one Invitation
2. THE Dashboard_Editor SHALL provide input fields for event name, location, full address, date, start time, end time, and timezone
3. THE Dashboard_Editor SHALL allow User to add Google Maps link for each event
4. THE System SHALL store each event as a separate record linked to the Invitation
5. THE Dashboard_Editor SHALL allow User to edit existing events
6. THE Dashboard_Editor SHALL allow User to delete events
7. THE System SHALL validate that start time is before end time

### Requirement 5: Gallery Management

**User Story:** Sebagai User, saya ingin mengunggah foto dan video, sehingga tamu dapat melihat galeri di microsite.

#### Acceptance Criteria

1. THE Dashboard_Editor SHALL allow User to upload multiple photos to Storage_System
2. THE Storage_System SHALL store gallery photos and return public URLs
3. THE Dashboard_Editor SHALL allow User to embed YouTube video links
4. THE System SHALL validate YouTube URL format before saving
5. THE Dashboard_Editor SHALL allow User to delete photos from gallery
6. THE System SHALL display gallery photos and videos on the Microsite

### Requirement 6: Background Music Configuration

**User Story:** Sebagai User, saya ingin mengatur musik latar, sehingga microsite memiliki suasana yang sesuai.

#### Acceptance Criteria

1. THE Dashboard_Editor SHALL provide a dropdown list of royalty-free music options
2. THE Dashboard_Editor SHALL allow User to select music from the library
3. THE Dashboard_Editor SHALL allow User to provide YouTube video ID as alternative background music
4. WHEN a User provides YouTube ID, THE System SHALL validate the format
5. THE System SHALL store the selected music configuration in the Database
6. THE Microsite SHALL play the selected background music when loaded

### Requirement 7: Guest Comments and Wishes

**User Story:** Sebagai User, saya ingin mengaktifkan fitur ucapan dan doa, sehingga tamu dapat meninggalkan pesan.

#### Acceptance Criteria

1. THE Dashboard_Editor SHALL provide a toggle to enable or disable comments feature
2. THE Dashboard_Editor SHALL provide a toggle to control public visibility of comments
3. WHEN comments are enabled, THE Microsite SHALL display a comment form for Guests
4. THE System SHALL store Guest comments in the Database linked to the Invitation
5. WHEN public visibility is enabled, THE Microsite SHALL display all approved comments
6. THE Dashboard_Editor SHALL display total count of comments received

### Requirement 8: Love Story Timeline

**User Story:** Sebagai User, saya ingin menambahkan kisah cinta, sehingga tamu dapat mengetahui perjalanan hubungan kami.

#### Acceptance Criteria

1. THE Dashboard_Editor SHALL allow User to create multiple love story entries for one Invitation
2. THE Dashboard_Editor SHALL provide input fields for photo upload, date, title, and description
3. THE Storage_System SHALL store love story photos and return public URLs
4. THE System SHALL store each love story entry as a separate record linked to the Invitation
5. THE Dashboard_Editor SHALL allow User to edit existing love story entries
6. THE Dashboard_Editor SHALL allow User to delete love story entries
7. THE Microsite SHALL display love story entries in chronological order

### Requirement 9: Global Settings Configuration

**User Story:** Sebagai User, saya ingin mengatur pengaturan global undangan, sehingga tampilan dan konten sesuai preferensi saya.

#### Acceptance Criteria

1. THE Dashboard_Editor SHALL provide input fields for invitation title, language, heading font, content font, and font size
2. THE Dashboard_Editor SHALL allow User to upload cover image to Storage_System with maximum size of 2MB
3. WHEN cover image exceeds 2MB, THE System SHALL reject the upload and display an error message
4. THE Dashboard_Editor SHALL provide text input for opening message and closing message
5. THE Dashboard_Editor SHALL provide a template editor for WhatsApp auto-reply message
6. THE System SHALL support dynamic variables in WhatsApp template using [[variable_name]] format
7. THE System SHALL store all global settings in JSONB format in the Database
8. THE Microsite SHALL apply global settings to the display

### Requirement 10: Dashboard Statistics

**User Story:** Sebagai User, saya ingin melihat statistik undangan, sehingga saya dapat memantau respons tamu.

#### Acceptance Criteria

1. THE Dashboard_Editor SHALL display total count of invited guests
2. THE Dashboard_Editor SHALL display total count of RSVP confirmations
3. THE Dashboard_Editor SHALL display total count of guest comments
4. THE System SHALL calculate statistics in real-time from Database
5. THE Dashboard_Editor SHALL update statistics automatically when data changes

### Requirement 11: RSVP Management

**User Story:** Sebagai Guest, saya ingin mengkonfirmasi kehadiran, sehingga penyelenggara mengetahui jumlah tamu yang hadir.

#### Acceptance Criteria

1. THE Microsite SHALL display an RSVP form for Guests
2. THE Microsite SHALL require Guest name and attendance confirmation
3. WHEN a Guest submits RSVP, THE System SHALL store the response in the Database linked to the Invitation
4. THE System SHALL validate that Guest name is not empty before saving
5. THE Dashboard_Editor SHALL display list of all RSVP responses
6. THE System SHALL increment RSVP count in statistics when new response is received

### Requirement 12: Theme Selection

**User Story:** Sebagai User, saya ingin memilih tema untuk undangan, sehingga microsite memiliki tampilan visual yang menarik.

#### Acceptance Criteria

1. WHEN a User has Free_Plan, THE System SHALL provide access to 1 free Theme
2. THE Dashboard_Editor SHALL display available themes based on User plan
3. THE Dashboard_Editor SHALL allow User to preview Theme before applying
4. WHEN a User selects a Theme, THE System SHALL apply the Theme to the Microsite
5. THE System SHALL store the selected Theme ID in the Database linked to the Invitation

### Requirement 13: Public Microsite Access

**User Story:** Sebagai Guest, saya ingin mengakses undangan melalui custom URL, sehingga saya dapat melihat detail acara pernikahan.

#### Acceptance Criteria

1. WHEN a Guest accesses domain.com/[slug], THE System SHALL retrieve the Invitation data from Database using the Slug
2. WHEN the Slug does not exist, THE System SHALL display a 404 error page
3. THE Microsite SHALL display all invitation content including couple info, events, gallery, love story, and settings
4. THE Microsite SHALL be accessible without authentication
5. THE System SHALL apply the selected Theme to the Microsite display
6. THE Microsite SHALL load background music automatically when page loads

### Requirement 14: SEO Optimization

**User Story:** Sebagai User, saya ingin undangan saya mudah ditemukan di mesin pencari, sehingga tamu dapat menemukan undangan dengan mudah.

#### Acceptance Criteria

1. THE System SHALL generate dynamic OpenGraph meta tags for each Microsite based on Invitation data
2. THE System SHALL generate dynamic title meta tag using invitation title
3. THE System SHALL generate dynamic description meta tag using opening message
4. THE System SHALL generate dynamic image meta tag using cover image URL
5. WHEN a Microsite URL is shared on social media, THE System SHALL display correct preview with title, description, and image
6. THE System SHALL use Next.js generateMetadata function to create SEO_Metadata

### Requirement 15: Row Level Security

**User Story:** Sebagai User, saya ingin data undangan saya aman, sehingga hanya saya yang dapat mengedit undangan saya.

#### Acceptance Criteria

1. THE Database SHALL implement RLS policies for all invitation-related tables
2. THE RLS SHALL allow User to SELECT, INSERT, UPDATE, and DELETE only their own Invitation records
3. THE RLS SHALL allow public SELECT access to Invitation data when queried by Slug
4. THE RLS SHALL prevent User from accessing other users' Invitation data
5. WHEN unauthorized access is attempted, THE Database SHALL reject the query
6. THE RLS SHALL allow Admin to access all Invitation records

### Requirement 16: Admin Dashboard

**User Story:** Sebagai Admin, saya ingin mengelola user dan template, sehingga sistem dapat dikelola dengan efektif.

#### Acceptance Criteria

1. THE System SHALL provide Admin Dashboard accessible only to Admin users
2. THE Admin Dashboard SHALL display list of all registered Users
3. THE Admin Dashboard SHALL allow Admin to view User details and their Invitations
4. THE Admin Dashboard SHALL allow Admin to manage Theme templates
5. THE Admin Dashboard SHALL allow Admin to add new Theme templates
6. THE Admin Dashboard SHALL allow Admin to deactivate User accounts

### Requirement 17: Landing Page

**User Story:** Sebagai pengunjung, saya ingin melihat informasi layanan, sehingga saya dapat memutuskan untuk mendaftar.

#### Acceptance Criteria

1. THE System SHALL provide a public Landing Page accessible without authentication
2. THE Landing Page SHALL display service features and benefits
3. THE Landing Page SHALL provide a registration call-to-action button
4. WHEN a visitor clicks registration button, THE System SHALL redirect to registration page
5. THE Landing Page SHALL display pricing information including Free_Plan details
6. THE Landing Page SHALL be optimized for SEO with appropriate meta tags

### Requirement 18: Real-time Editor Updates

**User Story:** Sebagai User, saya ingin melihat perubahan secara real-time, sehingga saya dapat melihat hasil edit langsung.

#### Acceptance Criteria

1. WHEN a User saves changes in Dashboard_Editor, THE System SHALL update the Database immediately
2. THE System SHALL validate all form inputs before saving to Database
3. WHEN validation fails, THE System SHALL display error messages next to the relevant fields
4. THE Dashboard_Editor SHALL provide visual feedback when save operation is in progress
5. WHEN save operation completes successfully, THE System SHALL display a success message
6. THE Microsite SHALL reflect changes after Database update without requiring cache clear

### Requirement 19: File Upload Validation

**User Story:** Sebagai User, saya ingin sistem memvalidasi file yang saya upload, sehingga hanya file yang sesuai yang dapat disimpan.

#### Acceptance Criteria

1. THE System SHALL validate file type for image uploads to accept only JPEG, PNG, and WebP formats
2. THE System SHALL validate file size for all image uploads to not exceed 2MB
3. WHEN invalid file type is uploaded, THE System SHALL reject the upload and display an error message
4. WHEN file size exceeds limit, THE System SHALL reject the upload and display an error message
5. THE System SHALL sanitize file names before storing in Storage_System
6. THE Storage_System SHALL return a public URL after successful upload

### Requirement 20: Data Persistence and State Management

**User Story:** Sebagai User, saya ingin perubahan saya tersimpan dengan aman, sehingga data tidak hilang saat saya menutup browser.

#### Acceptance Criteria

1. THE Dashboard_Editor SHALL save all form data to Database when User clicks save button
2. THE System SHALL persist all Invitation data in Database across sessions
3. WHEN a User returns to Dashboard_Editor, THE System SHALL load existing Invitation data from Database
4. THE System SHALL handle concurrent edits by using optimistic locking or last-write-wins strategy
5. WHEN save operation fails, THE System SHALL display an error message and retain unsaved changes in the form
6. THE System SHALL provide auto-save functionality every 30 seconds for text inputs
