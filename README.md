# Morale Invite
 
A premium digital wedding invitation platform for creating and managing elegant wedding microsites with custom URLs, built with Next.js 14+ and Supabase.

## Features

- 🎨 Custom wedding invitation microsites with unique slugs
- 👰 Couple information management
- 📅 Event scheduling with multiple events support
- 🖼️ Photo gallery and video integration
- 💕 Love story timeline
- 📝 RSVP management
- 💬 Guest comments and wishes
- 🎵 Background music configuration
- 🔐 Secure authentication with Supabase
- 📱 Fully responsive design
- 🚀 SEO optimized with dynamic metadata

## Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Backend:** Supabase (PostgreSQL, Auth, Storage)
- **Form Handling:** React Hook Form + Zod
- **Date Utilities:** date-fns

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd digital-wedding-invitation-saas
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Copy `.env.example` to `.env.local`
   - Update the Supabase credentials with your project details:
     - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anonymous key

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── (marketing)/       # Landing page
│   ├── (auth)/            # Authentication pages
│   ├── dashboard/         # User dashboard
│   ├── admin/             # Admin dashboard
│   └── [slug]/            # Dynamic microsite pages
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── forms/            # Form components
│   └── layouts/          # Layout components
├── lib/                   # Utility libraries
│   ├── supabase/         # Supabase client configuration
│   ├── services/         # Business logic services
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript type definitions
│   └── utils/            # Utility functions
└── public/               # Static assets
```

## Supabase Setup

To set up your Supabase project:

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the database migrations (SQL scripts will be provided in the `/supabase` directory)
3. Configure storage buckets for images
4. Set up Row Level Security (RLS) policies
5. Copy your project URL and anon key to `.env.local`

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Code Style

This project uses:
- ESLint for code linting
- Prettier for code formatting (recommended)
- TypeScript for type safety

## Deployment

The application is optimized for deployment on Vercel:

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

## License

[Your License Here]

## Support

For support, please contact [your-email@example.com]
