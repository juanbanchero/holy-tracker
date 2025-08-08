# Claude Code Context - Holy Tracker V2

## Project Overview
Holy Tracker V2 is a modern metrics and habit tracking PWA built with Next.js 15. It features a sophisticated architecture that separates:
- **Metrics**: Measurable data points (sleep hours, mood, weight, income)
- **Habits**: Recurring activities (exercise, meditation, reading)
- **Goals**: Targets linked to metrics or habits (40h deep work/week, gym 3x/week)

Designed with offline support, cross-device synchronization, and a professional power-user interface.

## Key Technical Decisions

### Architecture
- **Next.js 15 App Router**: Using server components by default, client components only when needed
- **Supabase**: Backend-as-a-service for auth, database, and real-time sync
- **TypeScript Strict Mode**: All code must pass strict type checking
- **PWA First**: Offline functionality is a core requirement

### State Management Strategy
- **Server State**: TanStack Query for caching and synchronization
- **Client State**: Zustand for UI state and offline data
- **Optimistic Updates**: All mutations update UI immediately, then sync

### Database Design (V2 Schema)
- **Row Level Security**: All data access controlled at database level
- **Four Core Tables**:
  - `metrics`: Measurable data types with configurable units and scales
  - `habits_v2`: Recurring activities with frequency targets
  - `goals`: Targets linked to metrics or habits with operators (>=, <=, =)
  - `entries`: Unified tracking for both metric values and habit completions
- **Unique Constraints**: One entry per metric/habit per day per user

## Common Commands

```bash
# Development
npm run dev          # Start with Turbopack

# Code Quality
npm run lint:fix     # Auto-fix linting issues
npm run type-check   # Verify TypeScript

# Database
npm run db:generate  # Generate migrations
npm run db:studio    # Visual database editor
```

## Current Implementation Status

### ✅ Completed
- Authentication flow (login/signup/logout)
- V2 Architecture with metrics, habits, and goals separation
- Advanced habit tracking with frequency targets
- Metric tracking with multiple types (numeric, scale, boolean, duration)
- Goals system with progress tracking
- PWA configuration with offline support
- Dark/light theme support
- Database schema with RLS policies
- State management with Zustand and TanStack Query
- Command palette for quick actions
- Data visualization with charts
- Keyboard-first navigation

### 🚧 In Progress
- Data persistence for offline mode
- Push notifications for reminders

### 📋 TODO (Priority Order)
1. Implement data export functionality
2. Add correlation analysis between metrics
3. Enhance offline sync queue
4. Add more chart types and visualizations
5. Implement habit templates
6. Add social features (optional)

## Known Issues & Solutions

### Issue: Hydration Mismatch
**Solution**: Ensure date formatting happens in useEffect or use suppressHydrationWarning

### Issue: Supabase Auth Token Refresh
**Solution**: Middleware handles token refresh automatically

### Issue: PWA Not Installing
**Solution**: Must be served over HTTPS, check manifest.json is valid

## Code Patterns to Follow

### Component Structure
```tsx
// Use this pattern for all components
'use client' // Only if needed

import { dependencies } from 'packages'
import { localImports } from '@/lib'
import { ComponentProps } from './types'

export function Component({ props }: ComponentProps) {
  // Hooks first
  // State second
  // Effects third
  // Handlers fourth
  // Return JSX
}
```

### API Calls Pattern
```tsx
// Always use TanStack Query hooks
const { data, isLoading, error } = useQuery({
  queryKey: ['unique', 'key'],
  queryFn: async () => {
    const { data, error } = await supabase
      .from('table')
      .select('*')
    if (error) throw error
    return data
  }
})
```

### Database Operations
```tsx
// Example for V2 schema
const { data: { user } } = await supabase.auth.getUser()
if (!user) throw new Error('Unauthorized')

// Creating a habit entry
try {
  const { data, error } = await supabase
    .from('entries')
    .insert({
      userId: user.id,
      entryType: 'habit',
      targetId: habitId,
      date: new Date().toISOString().split('T')[0],
      value: 1 // 1 for completed, 0 for not completed
    })
  if (error) throw error
  return data
} catch (error) {
  console.error('Operation failed:', error)
  throw error
}
```

## Environment Variables Required

```env
NEXT_PUBLIC_SUPABASE_URL=       # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=  # Supabase anonymous key
DATABASE_URL=                    # PostgreSQL connection string
SUPABASE_SERVICE_ROLE_KEY=      # Optional: for admin operations
```

## Testing Approach

Currently no tests implemented. When adding tests:
1. Use Vitest for unit tests
2. Use Playwright for E2E tests
3. Mock Supabase client in tests
4. Test offline functionality with service worker

## Performance Optimization Tips

1. Use dynamic imports for heavy components
2. Implement virtual scrolling for long habit lists
3. Use React.memo for expensive renders
4. Prefetch data on hover/focus
5. Lazy load images and icons

## Security Considerations

1. Never trust client-side validation
2. Always use RLS policies in Supabase
3. Sanitize user input before display
4. Use environment variables for secrets
5. Implement rate limiting for API calls

## Deployment Checklist

- [ ] Set all environment variables
- [ ] Run database migrations
- [ ] Test authentication flow
- [ ] Verify PWA installation
- [ ] Check offline functionality
- [ ] Test on multiple devices
- [ ] Monitor error tracking
- [ ] Set up backups

## Contact

**Developer**: Juan Banchero
**Project Start**: August 2025
**Stack Version**: Next.js 15, React 19, TypeScript 5.6