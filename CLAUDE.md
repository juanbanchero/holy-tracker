# Claude Code Context - Holy Tracker

## Project Overview
Holy Tracker is a personal habit tracking PWA built with Next.js 15, designed for tracking daily habits with offline support and cross-device synchronization.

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

### Database Design
- **Row Level Security**: All data access controlled at database level
- **Soft Deletes**: Consider implementing for habits (not yet implemented)
- **Unique Constraints**: One completion per habit per day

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
- Basic habit CRUD operations
- PWA configuration with offline support
- Dark/light theme support
- Database schema with RLS policies
- State management setup

### 🚧 In Progress
- Habit completion tracking UI
- Data persistence for offline mode
- Calendar view component

### 📋 TODO (Priority Order)
1. Fix habit completion toggle functionality
2. Add visual feedback for completed habits
3. Implement streak calculation
4. Create calendar heatmap view
5. Add habit statistics dashboard
6. Implement data export functionality
7. Add push notifications for reminders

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
// Always check auth before database operations
const { data: { user } } = await supabase.auth.getUser()
if (!user) throw new Error('Unauthorized')

// Use proper error handling
try {
  const { data, error } = await supabase
    .from('habits')
    .insert({ ...values, userId: user.id })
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
**Project Start**: January 2025
**Stack Version**: Next.js 15, React 19, TypeScript 5.6