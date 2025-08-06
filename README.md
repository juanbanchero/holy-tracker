# Holy Tracker - Habit Tracking App

A modern, PWA-enabled habit tracking application built with Next.js 15, Supabase, and TypeScript.

## Features

- 📱 **Progressive Web App** - Install on any device, works offline
- 🔐 **Authentication** - Secure login with Supabase Auth
- 📊 **Habit Types** - Track binary (Yes/No) and numeric habits
- 💾 **Real-time Sync** - Data syncs across all devices
- 🌓 **Dark Mode** - Automatic theme switching
- ⚡ **Fast & Responsive** - Built with Next.js 15 and Turbopack

## Tech Stack

- **Framework:** Next.js 15 with App Router
- **Language:** TypeScript
- **Database:** Supabase (PostgreSQL)
- **ORM:** Drizzle ORM
- **State Management:** Zustand + TanStack Query
- **UI Components:** shadcn/ui + Tailwind CSS
- **PWA:** next-pwa with Workbox

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Supabase account
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/holy-tracker.git
cd holy-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
DATABASE_URL=your_database_url
```

4. Set up the database:

Run the migration script in your Supabase SQL editor:
```sql
-- Execute the contents of supabase/migrations/001_initial_schema.sql
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Available Scripts

```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run Biome linter
npm run lint:fix     # Fix linting issues
npm run format       # Format code with Biome
npm run type-check   # Check TypeScript types
npm run db:generate  # Generate Drizzle migrations
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Drizzle Studio
```

## Project Structure

```
holy-tracker/
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Protected dashboard page
│   ├── login/            # Authentication pages
│   └── layout.tsx        # Root layout with providers
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── habit-form.tsx    # Habit creation form
│   └── habit-list.tsx    # Habit display list
├── lib/                   # Utility functions and configurations
│   ├── auth/             # Authentication utilities
│   ├── db/               # Database schema and connection
│   ├── hooks/            # Custom React hooks
│   ├── stores/           # Zustand stores
│   └── supabase/         # Supabase clients
├── public/                # Static assets and PWA files
├── supabase/             # Database migrations
└── types/                # TypeScript type definitions
```

## Database Schema

The app uses three main tables:

- **habits** - Stores habit definitions
- **habit_completions** - Tracks daily completions
- **user_settings** - User preferences and settings

All tables include Row Level Security (RLS) policies for data isolation.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project to Vercel
3. Add environment variables
4. Deploy

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- AWS Amplify
- Self-hosted with Docker

## Development Phases Completed

✅ **Phase 1: Foundation**
- Project setup with Next.js 15 + Supabase
- Database schema implementation
- Authentication setup
- Basic UI components with shadcn/ui
- State management configuration
- PWA setup
- Basic habit CRUD operations

## Upcoming Features (Phase 2-4)

- 📈 Advanced analytics and charts
- 🏆 Streak tracking and achievements
- 📅 Calendar view with heatmaps
- 📊 Progress reports and insights
- 📤 Data export to Google Sheets
- 🔔 Push notifications for reminders
- 🎨 Custom themes and icons
- 📱 Native mobile apps

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues and questions, please open a GitHub issue.

---

Built with by Juan Banchero