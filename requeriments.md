# Habit Tracker App - Technical Requirements

## Project Overview
Personal habit tracking application with custom metrics, analytics, and cross-device synchronization. Built for mobile-first PWA experience with offline capabilities.

## Tech Stack

### Core Framework
- **Next.js 15** with App Router
- **React 19** with Server Components
- **TypeScript** for type safety
- **Turbopack** for fast builds

### Styling & UI
- **Tailwind CSS 4.0** for styling
- **shadcn/ui v2** for component library (includes Recharts for charts)
- **Framer Motion** for selective animations (loading states, transitions)
- **Lucide React** for icons

### Database & Backend
- **Supabase** for:
  - PostgreSQL database
  - Real-time subscriptions
  - Authentication
  - Row Level Security (RLS)
- **Drizzle ORM** for database operations
- **Zod** for runtime validation

### State Management
- **Zustand** for global state
- **TanStack Query v5** for server state and caching
- **React Hook Form** for form handling

### PWA & Offline
- **next-pwa** for service worker
- **Workbox** for offline strategies
- **IndexedDB** for offline data persistence

### Dev Tools
- **Biome** for linting and formatting
- **TypeScript strict mode**
- **Tailwind CSS IntelliSense**

### Deployment
- **Vercel** for hosting
- **Supabase** for backend services

## Core Features

### F1: Habit Management
- Create/edit/delete habits
- Two habit types:
  - **Binary**: Si/No/Saltar states with color coding
  - **Numeric**: Custom metrics (hours, count, score)
- Icon and color customization per habit
- Frequency targets (daily, weekly, custom)

### F2: Daily Tracking
- Quick habit completion interface
- Calendar view for historical data
- Bulk editing capabilities
- Offline-first data entry

### F3: Custom Metrics
- User-defined numeric tracking
- Custom units and goals
- Flexible data input types

### F4: Analytics & Reports
- **Streak tracking** with longest/current streaks
- **Weekly/Monthly/Quarterly summaries**
- **Completion percentage** calculations
- **Trend analysis** (improving/declining)
- **Moving averages** for numeric metrics

### F5: Data Visualizations
- **GitHub-style heatmaps** for habit consistency
- **Line charts** for numeric metric trends
- **Progress bars** for goal completion
- **Calendar views** with color-coded states
- **Weekly/monthly overview** charts

### F6: Sync & Export
- **Real-time sync** across devices
- **Google Sheets export** functionality
- **Data backup/restore** capabilities
- **Import/export** for data portability

### F7: PWA Features
- **Offline functionality** with sync when online
- **Push notifications** for habit reminders
- **Home screen installation**
- **Native app experience**

## Database Schema

### Tables
```sql
-- Users (handled by Supabase Auth)
-- Habits
habits {
  id: uuid (pk)
  user_id: uuid (fk)
  name: text
  type: 'binary' | 'numeric'
  icon: text
  color: text
  frequency_type: 'daily' | 'weekly' | 'custom'
  frequency_target: integer
  unit: text (for numeric habits)
  goal: numeric (optional)
  created_at: timestamp
  updated_at: timestamp
}

-- Habit Completions
habit_completions {
  id: uuid (pk)
  habit_id: uuid (fk)
  date: date
  value: numeric (1/0/-1 for binary, actual value for numeric)
  created_at: timestamp
}

-- User Settings
user_settings {
  id: uuid (pk)
  user_id: uuid (fk)
  timezone: text
  theme: 'light' | 'dark' | 'auto'
  notifications_enabled: boolean
  reminder_time: time
}
```

## UI/UX Requirements

### Design System
- Mobile-first responsive design
- Dark/light theme support
- Consistent spacing using Tailwind scale
- Accessible color contrast ratios
- Touch-friendly interactive elements (min 44px)

### Key Views
1. **Dashboard**: Today's habits with quick actions
2. **Calendar View**: Historical data with heatmap
3. **Analytics**: Charts and progress summaries
4. **Habit Editor**: Create/edit habit configuration
5. **Settings**: Theme, notifications, export options

### Performance Goals
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Time to Interactive**: < 3.0s
- **Offline functionality**: Full CRUD operations

## Development Phases

### Phase 1: Foundation (Week 1)
- Project setup with Next.js 15 + Supabase
- Database schema implementation
- Authentication setup
- Basic UI components with shadcn/ui

### Phase 2: Core Features (Week 2)
- Habit CRUD operations
- Daily tracking interface
- Basic data visualization
- PWA configuration

### Phase 3: Analytics (Week 3)
- Advanced charts and heatmaps
- Streak calculations
- Export functionality
- Notification system

### Phase 4: Polish (Week 4)
- Performance optimization
- Advanced animations
- Testing and bug fixes
- Deployment setup

## Technical Constraints

### Browser Support
- Modern browsers (Chrome 90+, Safari 14+, Firefox 88+)
- Mobile Safari iOS 14+
- Chrome Android 90+

### Performance
- Bundle size < 500KB gzipped
- Database queries optimized with proper indexing
- Lazy loading for non-critical components

### Security
- Row Level Security (RLS) for all database operations
- Environment variables for sensitive data
- HTTPS enforcement
- Content Security Policy headers

## Success Metrics
- App installs (PWA)
- Daily active usage
- Data sync reliability
- Offline functionality effectiveness
- User habit completion rates tracking
