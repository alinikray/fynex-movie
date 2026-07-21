# Fynex Movies - Project Knowledge

## Project Purpose

Fynex Movies is a premium streaming platform designed for the Iranian market. It provides a modern, bilingual (English/Persian) interface for discovering and watching movies and TV series. The platform features a Netflix-inspired UI with advanced content discovery, user personalization, and subscription-based access tiers.

**Key Value Propositions:**
- Bilingual content support (English/Persian with RTL layout)
- Premium streaming experience with cinematic UI
- Personalized recommendations and watchlist management
- Multiple subscription tiers (Free, Basic, Premium, Family)
- Social features (comments, ratings, trending clips)

---

## Architecture

### Technology Stack

**Frontend:**
- React 18.2.0 - UI framework
- TypeScript 5.3.0 - Type safety (strict mode enabled)
- Vite 5.1.0 - Build tool and dev server
- React Router DOM 6.22.0 - Client-side routing
- Framer Motion 11.0.0 - Animations
- TailwindCSS 3.4.1 - Utility-first CSS
- Lucide React 0.312.0 - Icon library

**Backend:**
- Supabase 2.39.0 - Backend-as-a-Service
  - PostgreSQL database
  - Authentication (email/password)
  - Storage (for images/videos)
  - Edge Functions (TMDb proxy)
- TMDb API - Movie/TV metadata (proxied through Supabase)

**Build Tools:**
- PostCSS 8.4.35 + Autoprefixer 10.4.17 - CSS processing
- @vitejs/plugin-react 4.2.0 - React plugin for Vite

### Architecture Pattern

**Client-Side SPA with BaaS:**
- Single Page Application (SPA) architecture
- Supabase as Backend-as-a-Service
- No custom backend server required
- Edge Functions for API proxying
- Context API for state management
- Custom hooks for data fetching patterns

**Data Flow:**
1. Component triggers data fetch via custom hook
2. Hook calls Supabase API or TMDb proxy
3. Data flows back through React state
4. Components re-render with new data
5. Auth state managed via Context API

---

## Folder Structure

```
website-main/
├── public/                 # Static assets
├── src/
│   ├── api/               # TMDb API integration
│   │   ├── tmdb.config.ts # TMDb configuration
│   │   ├── tmdb.ts        # TMDb client with proxy
│   │   └── tmdb.types.ts  # TMDb type definitions
│   ├── components/        # Reusable UI components (15)
│   │   ├── CinematicLoader.tsx
│   │   ├── ContentRow.tsx
│   │   ├── ContinueWatching.tsx
│   │   ├── DiscoverSection.tsx
│   │   ├── DiscoveryBar.tsx
│   │   ├── ExplorePreview.tsx
│   │   ├── FeaturedSection.tsx
│   │   ├── Footer.tsx
│   │   ├── GenreSection.tsx
│   │   ├── Header.tsx
│   │   ├── HeroBanner.tsx
│   │   ├── Layout.tsx
│   │   ├── MostDiscussed.tsx
│   │   ├── RecommendedRow.tsx
│   │   └── TrendingClipsRow.tsx
│   ├── data/              # Static data files
│   ├── hooks/             # Custom React hooks
│   │   └── useTmdb.ts     # TMDb data fetching hooks
│   ├── lib/               # Core utilities
│   │   ├── api.ts         # Supabase API functions
│   │   ├── auth.tsx       # Authentication context
│   │   ├── database.types.ts # Database type definitions
│   │   ├── mappers.ts     # Data transformation utilities
│   │   ├── supabase.ts    # Supabase client initialization
│   │   └── tmdbService.ts # TMDb service layer
│   ├── mappers/           # TMDb data mappers
│   ├── pages/             # Page components (25)
│   │   ├── AboutPage.tsx
│   │   ├── ActorProfilePage.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── AdvertisePage.tsx
│   │   ├── AuthPage.tsx
│   │   ├── CareersPage.tsx
│   │   ├── ContactPage.tsx
│   │   ├── ExplorePage.tsx
│   │   ├── FAQPage.tsx
│   │   ├── HomePage.tsx
│   │   ├── MovieDetailPage.tsx
│   │   ├── MoviesPage.tsx
│   │   ├── OnboardingPage.tsx
│   │   ├── PrivacyPage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── RequestPage.tsx
│   │   ├── SearchPage.tsx
│   │   ├── SeriesDetailPage.tsx
│   │   ├── SeriesPage.tsx
│   │   ├── SettingsPage.tsx
│   │   ├── SubscriptionPage.tsx
│   │   ├── SupportPage.tsx
│   │   ├── TermsPage.tsx
│   │   ├── WatchPage.tsx
│   │   └── WatchlistPage.tsx
│   ├── services/          # Service layer
│   │   └── tmdb.service.ts
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/             # Utility functions
│   ├── App.tsx            # Main app component with routing
│   ├── index.css          # Global styles
│   ├── main.tsx           # Application entry point
│   └── vite-env.d.ts      # Vite type definitions
├── supabase/              # Supabase configuration
│   ├── functions/         # Edge Functions
│   │   ├── tmdb-proxy/    # TMDb API proxy
│   │   └── tmdb-sync/     # TMDb data sync
│   └── migrations/        # Database migrations (21)
├── dist/                  # Production build output
├── .env                   # Environment variables (NOT in git)
├── .env.example          # Environment variables template
├── index.html            # HTML entry point
├── package.json          # Dependencies and scripts
├── postcss.config.js     # PostCSS configuration
├── tailwind.config.js    # TailwindCSS configuration
├── tsconfig.json         # TypeScript configuration
├── tsconfig.node.json    # TypeScript config for Node
└── vite.config.ts        # Vite configuration
```

---

## Components

### Layout Components

**Layout.tsx**
- Wraps all pages with Header and Footer
- Conditionally shows/hides header/footer on specific routes
- Adds ambient background effects and noise texture
- Routes without header: `/auth`, `/onboarding`
- Routes without footer: `/explore`, `/auth`, `/onboarding`

**Header.tsx**
- Fixed navigation header with scroll-based styling
- Logo, navigation links, search, notifications, user menu
- Premium search overlay with keyboard shortcuts (Ctrl/Cmd+K)
- Mobile responsive menu
- Mock notifications system
- Profile dropdown with user actions

**Footer.tsx**
- Site navigation links
- Social media links
- Legal links (Privacy, Terms)
- Copyright information

#### Hero Components

**HeroBanner.tsx**
- Full-screen hero carousel with auto-advance
- Displays featured movies/series with backdrop images
- Badge system (Trending, Editor's Pick, Most Discussed, New Release, Featured)
- CTA buttons: Watch Now, More Info, Watchlist toggle
- Vertical slide indicators (right side)
- Progress bar for auto-advance timing
- Fallback to mock data if no content available
- Removed navigation arrows (Previous/Next buttons removed)

#### Content Display Components

**ContentRow.tsx**
- Horizontal scrolling row of movie/series cards
- Title with English and Persian translations
- Hover effects with scale animation
- Link to detail pages

**GenreSection.tsx**
- Grid of genre cards
- Clickable genre navigation
- Gradient backgrounds per genre

**FeaturedSection.tsx**
- Highlighted content section
- Larger card sizes
- Special styling for featured content

**DiscoverSection.tsx**
- Discovery recommendations
- Mixed content types
- Personalized suggestions

**TrendingClipsRow.tsx**
- Horizontal scrolling of video clips
- TikTok-style short video previews
- Engagement metrics (likes, views, shares)

**MostDiscussed.tsx**
- Community-driven content
- High engagement content display

**RecommendedRow.tsx**
- Personalized recommendations
- Based on user preferences

**ContinueWatching.tsx**
- Resume watching functionality
- Progress indicators
- Last watched content

**ExplorePreview.tsx**
- Preview of explore page content
- Teaser for discovery features

**DiscoveryBar.tsx**
- Quick discovery filters
- Category shortcuts

#### Utility Components

**CinematicLoader.tsx**
- Loading animation with cinematic effect
- Used during data fetching

---

## Pages

### Main Pages

**HomePage.tsx**
- Hero banner with featured content
- Multiple content rows (Trending, Popular, Top Rated)
- Genre section
- Continue watching
- Trending clips
- Most discussed
- Recommendations
- Error handling for TMDb and catalog data

**MoviesPage.tsx**
- Grid of all movies
- Filter options
- Pagination
- Search integration

**SeriesPage.tsx**
- Grid of all series
- Filter options
- Pagination
- Search integration

**SearchPage.tsx**
- Search results display
- Filter by category (Movies, Series, Actors)
- Search suggestions
- Recent searches

**ExplorePage.tsx**
- Discovery-focused interface
- Trending clips feed
- Category exploration
- Social content

### Detail Pages

**MovieDetailPage.tsx**
- Full movie information
- Cast and crew
- Similar movies
- Watch options
- Comments section
- Rating system
- Add to watchlist

**SeriesDetailPage.tsx**
- Full series information
- Season/episode breakdown
- Cast and crew
- Similar series
- Watch options
- Comments section
- Rating system

**ActorProfilePage.tsx**
- Actor biography
- Filmography
- Known for
- Related content

**WatchPage.tsx**
- Video player interface
- Stream quality selection
- Download options
- Progress tracking
- Related content

### User Pages

**AuthPage.tsx**
- Login form
- Registration form
- Password reset
- Email confirmation handling

**ProfilePage.tsx**
- User profile management
- Avatar upload
- Bio editing
- Language preference
- Viewing history

**WatchlistPage.tsx**
- Saved movies and series
- Remove from watchlist
- Quick access to content

**SettingsPage.tsx**
- Account settings
- Notification preferences
- Privacy settings
- Subscription management

**OnboardingPage.tsx**
- New user onboarding flow
- Preference selection
- Genre preferences

### Admin Pages

**AdminDashboard.tsx**
- Content management
- User management
- Analytics dashboard
- System settings

### Support Pages

**SubscriptionPage.tsx**
- Plan comparison
- Pricing tiers (Free, Basic, Premium, Family)
- Feature breakdown
- Subscription management

**SupportPage.tsx**
- Help center
- FAQ access
- Contact form
- Ticket system

**RequestPage.tsx**
- Content request form
- Suggest movies/series

**ContactPage.tsx**
- Contact information
- Business inquiries
- Partnership opportunities

### Legal Pages

**AboutPage.tsx**
- Company information
- Team
- Mission

**FAQPage.tsx**
- Frequently asked questions
- Help topics

**PrivacyPage.tsx**
- Privacy policy
- Data handling

**TermsPage.tsx**
- Terms of service
- User agreement

**CareersPage.tsx**
- Job openings
- Company culture

**AdvertisePage.tsx**
- Advertising options
- Partnership details

---

## APIs

### Supabase API

**Authentication (src/lib/auth.tsx)**
- `signIn(email, password)` - User login
- `signUp(email, password, username)` - User registration
- `signOut()` - User logout
- `resetPassword(email)` - Password reset
- `updateProfile(updates)` - Profile updates

**Database API (src/lib/api.ts)**

Movies:
- `getMovieById(id)` - Get single movie
- `getMovies(limit, offset)` - Get paginated movies
- `getMovieBySlug(slug)` - Get movie by slug
- `searchMovies(query, limit)` - Search movies
- `getSimilarMovies(movieId, limit)` - Get similar movies

Series:
- `getSeries(limit, offset)` - Get paginated series
- `getSeriesById(id)` - Get single series
- `getSeriesBySlug(slug)` - Get series by slug
- `searchSeries(query, limit)` - Search series
- `getSimilarSeries(seriesId, limit)` - Get similar series

Genres:
- `getGenres()` - Get all genres
- `getMovieGenres(movieId)` - Get movie genres
- `getSeriesGenres(seriesId)` - Get series genres

Streaming:
- `getMovieStreams(movieId)` - Get streaming URLs
- `getMovieDownloads(movieId)` - Get download URLs

Explore Clips:
- `getExploreClips(limit, offset)` - Get trending clips
- `getClipsByMovie(movieId)` - Get clips for movie

User Interactions:
- `getContinueWatching(userId)` - Get continue watching list
- `saveWatchProgress(userId, movieId, progress, total)` - Save progress
- `recordViewingHistory(userId, movieId, watched, total)` - Record history
- `getMovieComments(movieId)` - Get comments
- `addComment(userId, movieId, content)` - Add comment

Watchlist:
- `getWatchlist(userId)` - Get user watchlist
- `addToWatchlist(userId, movieId, seriesId)` - Add to watchlist
- `removeFromWatchlist(userId, movieId, seriesId)` - Remove from watchlist
- `isInWatchlist(userId, contentId)` - Check if in watchlist

Ratings:
- `getUserRating(userId, movieId)` - Get user rating
- `rateMovie(userId, movieId, rating)` - Rate movie

Subscription:
- `getSubscriptionPlans()` - Get available plans

TMDb Sync:
- `triggerTmdbSync(action, pages)` - Trigger TMDb data sync

### TMDb API (Proxied)

**TMDb Client (src/api/tmdb.ts)**
- Routes all requests through Supabase Edge Function proxy
- API key never reaches browser
- Allowed paths: `/movie/`, `/tv/`, `/person/`, `/genre/`, `/search/`, `/trending/`, `/discover/`, `/configuration`

**TMDb Service (src/services/tmdb.service.ts)**
- `getTrendingMovies(timeWindow, page)` - Trending movies
- `getPopularMovies(page)` - Popular movies
- `getTopRatedMovies(page)` - Top rated movies
- `getDiscoverMovies(page)` - Discover movies
- `getDiscoverSeries(page)` - Discover TV series
- `getMovieDetails(tmdbId)` - Movie details with credits
- `getSimilarMovies(tmdbId)` - Similar movies

**Custom Hooks (src/hooks/useTmdb.ts)**
- `useTrendingMovies(timeWindow, page)` - Trending movies hook
- `usePopularMovies(page)` - Popular movies hook
- `useTopRatedMovies(page)` - Top rated movies hook
- `useDiscoverMovies(page)` - Discover movies hook
- `useDiscoverSeries(page)` - Discover series hook
- `useMovieDetails(tmdbId)` - Movie details hook
- `useSimilarMovies(tmdbId)` - Similar movies hook

---

## Database

### Supabase PostgreSQL Schema

**Core Tables:**

**profiles**
- User profiles linked to Supabase Auth
- Fields: id, username, email, avatar_url, bio, language, role, subscription_plan, created_at, updated_at

**movies**
- Movie catalog
- Fields: id, tmdb_id, title, original_title, title_fa, overview, overview_fa, poster_url, backdrop_url, release_date, runtime, imdb_rating, tmdb_rating, trailer_url, trailer_key, country, language, status, is_featured, slug, created_at, updated_at

**series**
- TV series catalog
- Fields: id, tmdb_id, title, original_title, title_fa, overview, overview_fa, poster_url, backdrop_url, release_date, runtime, imdb_rating, tmdb_rating, trailer_url, trailer_key, country, language, status, is_featured, seasons_count, episodes_count, slug, created_at, updated_at

**genres**
- Genre definitions
- Fields: id, name, name_fa, slug, created_at

**actors**
- Actor profiles
- Fields: id, tmdb_id, name, name_fa, biography, birth_date, profile_image, created_at

**movie_genres** (junction table)
- Links movies to genres

**series_genres** (junction table)
- Links series to genres

**movie_streams**
- Streaming URLs for movies
- Fields: id, movie_id, quality, stream_url, is_active, created_at

**movie_downloads**
- Download URLs for movies
- Fields: id, movie_id, quality, file_size, download_url, created_at

**explore_clips**
- Short video clips for discovery
- Fields: id, movie_id, series_id, title, hook_text, video_url, thumbnail_url, views_count, likes_count, comments_count, shares_count, created_at

**watchlists**
- User watchlists
- Fields: id, user_id, movie_id, series_id, created_at

**viewing_history**
- User viewing history
- Fields: id, user_id, movie_id, series_id, watched_duration, total_duration, watched_at

**continue_watching**
- Continue watching tracking
- Fields: id, user_id, movie_id, series_id, progress_seconds, total_duration, updated_at

**ratings**
- User ratings
- Fields: id, user_id, movie_id, series_id, rating, created_at

**comments**
- User comments
- Fields: id, user_id, movie_id, series_id, content, parent_id, created_at, updated_at

**subscription_plans**
- Subscription tiers
- Fields: id, name, price, currency, billing_cycle, features, is_active, sort_order, created_at

### Database Migrations

21 migration files covering:
- Core table creation
- Streaming and explore tables
- User interaction tables
- TMDb ID columns
- HTTP extension installation
- Data seeding (movies, series, genres, streams, clips)
- Performance indexes
- Triggers and auto-profile creation
- Featured flags

---

## User Flows

### Authentication Flow

1. **Sign Up**
   - User navigates to `/auth`
   - Enters email, password, optional username
   - Supabase creates user account
   - Email confirmation if enabled
   - Redirect to onboarding or home

2. **Sign In**
   - User navigates to `/auth`
   - Enters email, password
   - Supabase authenticates
   - Session stored in browser
   - Redirect to home

3. **Sign Out**
   - User clicks sign out in profile menu
   - Supabase session cleared
   - Redirect to home

### Content Discovery Flow

1. **Browse Home**
   - Hero banner auto-rotates through featured content
   - User scrolls through content rows
   - Click on content card → Detail page

2. **Search**
   - User opens search (Ctrl/Cmd+K or search icon)
   - Types query
   - Results filtered by category (Movies/Series/Actors)
   - Click result → Detail page

3. **Explore**
   - User navigates to `/explore`
   - Views trending clips
   - Discovers new content
   - Interacts with social features

### Content Consumption Flow

1. **Watch Movie**
   - User clicks "Watch Now" on movie
   - Navigates to `/watch/{movieSlug}`
   - Video player loads
   - Progress tracked automatically
   - Added to continue watching

2. **Continue Watching**
   - User sees continue watching section
   - Clicks on item
   - Resumes from saved progress

3. **Rate Content**
   - User navigates to detail page
   - Clicks rating stars
   - Rating saved to database

### Personalization Flow

1. **Add to Watchlist**
   - User clicks bookmark icon
   - If not authenticated → redirect to auth
   - If authenticated → add to watchlist
   - Icon changes to saved state

2. **View Watchlist**
   - User navigates to `/watchlist`
   - Sees all saved content
   - Can remove items

3. **Profile Management**
   - User navigates to `/profile`
   - Updates avatar, bio, preferences
   - Changes saved to database

### Subscription Flow

1. **View Plans**
   - User navigates to `/subscription`
   - Sees plan comparison
   - Features breakdown

2. **Upgrade**
   - User selects plan
   - Redirected to payment (not implemented)
   - Subscription updated in profile

---

## Features

### Implemented Features

**Content Discovery:**
- Hero banner with auto-rotating featured content
- Trending, Popular, Top Rated sections
- Genre-based browsing
- Advanced search with filters
- Explore page with trending clips
- Similar content recommendations

**User Personalization:**
- Watchlist management
- Continue watching tracking
- Viewing history
- User ratings
- Profile customization
- Language preference (English/Persian)

**Social Features:**
- Comments on movies/series
- Like/share clips
- Trending content
- Most discussed content

**Content Management:**
- Movie and series catalogs
- Actor profiles
- Genre categorization
- Quality selection (4K, 1080p, 720p, 480p)
- Streaming and download options

**UI/UX:**
- Bilingual interface (English/Persian)
- RTL layout support
- Cinematic animations (Framer Motion)
- Glass morphism design
- Responsive design (mobile-first)
- Dark theme
- Keyboard shortcuts (search, escape)
- Loading states and skeletons

**Admin Features:**
- Admin dashboard
- Content management
- User management
- Analytics

**Legal/Support:**
- Privacy policy
- Terms of service
- FAQ
- Contact form
- Support tickets
- Content requests

### Partially Implemented

**Subscription System:**
- Plan display and comparison
- Subscription tiers defined
- Payment integration not implemented

**TMDb Integration:**
- TMDb API proxy via Supabase Edge Functions
- Data sync triggers
- Partial data seeding

---

## Known Issues

### Security Issues

1. **Exposed Supabase Anon Key**
   - Anon key is committed to `.env` file
   - Should be in `.env.example` only
   - Key should be rotated

2. **Incorrect Supabase URL Format**
   - `.env` has `/rest/v1` suffix in URL
   - Should be base URL without suffix
   - May cause API connection issues

3. **Missing Content Security Policy**
   - No CSP headers configured in Vite
   - Vulnerable to XSS attacks

4. **No Rate Limiting**
   - API calls lack client-side rate limiting
   - Could abuse API quotas

### Code Quality Issues

1. **TypeScript Any Types**
   - 29 `any` type usages across 15 files
   - Violates strict mode
   - Should be replaced with proper types

2. **Minimal Error Handling**
   - Some API calls lack comprehensive error boundaries
   - Could cause unhandled promise rejections

3. **Console Logging in Production**
   - 1 console.error in HomePage.tsx:76
   - Should be removed or replaced with proper error handling

### Performance Issues

1. **No Lazy Loading**
   - All page components imported statically
   - Large initial bundle size
   - Should use React.lazy()

2. **No Image Optimization**
   - Direct TMDb image URLs
   - No CDN optimization
   - No responsive images

3. **Large Bundle Size Expected**
   - Framer Motion loaded upfront
   - Full component tree loaded
   - No code splitting

### Accessibility Issues

1. **Missing ARIA Labels**
   - Some interactive elements lack accessibility attributes
   - Screen reader support incomplete

2. **Partial Keyboard Navigation**
   - Escape key works
   - No full focus management
   - Tab order may be inconsistent

3. **No Skip-to-Content Link**
   - Fixed header impedes keyboard users
   - Should add skip link

### SEO Issues

1. **Basic Meta Tags Only**
   - Missing structured data (JSON-LD)
   - No rich snippets

2. **No Sitemap**
   - Not generated
   - Search engine discovery limited

3. **No robots.txt**
   - Not configured
   - Crawler control missing

4. **SPA Without SSR**
   - Dynamic routes not pre-rendered
   - Poor SEO for content pages

### Dependency Issues

1. **Security Vulnerabilities**
   - 2 vulnerabilities (1 moderate, 1 high)
   - Run `npm audit fix`

2. **Mixed Package Managers**
   - `pnpm-lock.yaml` present but npm used
   - Can cause dependency conflicts

---

## Deployment Requirements

### Environment Variables

Required in `.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Optional:
```env
VITE_TMDB_PROXY_URL=https://your-project.supabase.co/functions/v1/tmdb-proxy
VITE_TMDB_IMAGE_BASE=https://image.tmdb.org/t/p
```

### Build Commands

```bash
# Install dependencies
npm install

# Development server
npm run dev
# Runs on http://localhost:5173

# Production build
npm run build
# Output: dist/

# Preview production build
npm run preview
```

### Supabase Setup

1. **Create Supabase Project**
   - Sign up at supabase.com
   - Create new project
   - Get project URL and anon key

2. **Run Migrations**
   - Apply all 21 migration files
   - Seed initial data
   - Set up RLS policies

3. **Configure Edge Functions**
   - Deploy `tmdb-proxy` function
   - Deploy `tmdb-sync` function
   - Add TMDb API key to environment variables

### Deployment Platforms

**Vercel:**
- Connect GitHub repository
- Add environment variables
- Automatic deployments on push
- Preview URLs for PRs

**Netlify:**
- Connect GitHub repository
- Add environment variables
- Automatic deployments
- Netlify Functions for backend

**Static Hosting (Vercel/Netlify/GitHub Pages):**
- Build static files
- Deploy `dist/` folder
- Configure SPA routing

### Production Checklist

- [ ] Rotate Supabase anon key
- [ ] Fix Supabase URL format (remove /rest/v1)
- [ ] Add CSP headers
- [ ] Implement rate limiting
- [ ] Fix TypeScript any types
- [ ] Add error boundaries
- [ ] Remove console logging
- [ ] Implement lazy loading
- [ ] Add image optimization
- [ ] Implement code splitting
- [ ] Add ARIA labels
- [ ] Improve keyboard navigation
- [ ] Add skip-to-content link
- [ ] Add structured data (JSON-LD)
- [ ] Generate sitemap
- [ ] Add robots.txt
- [ ] Consider SSR for SEO
- [ ] Run `npm audit fix`
- [ ] Choose single package manager
- [ ] Set up monitoring/analytics
- [ ] Configure error tracking (Sentry)
- [ ] Set up CI/CD pipeline
- [ ] Configure backup strategy
- [ ] Set up staging environment

### Performance Optimization Recommendations

1. **Code Splitting**
   - Use React.lazy() for routes
   - Split vendor chunks
   - Dynamic imports for heavy components

2. **Image Optimization**
   - Use next/image or similar
   - Implement responsive images
   - Add WebP support
   - Use CDN for static assets

3. **Caching Strategy**
   - Implement SWR or React Query
   - Cache API responses
   - Use service worker for offline

4. **Bundle Optimization**
   - Analyze bundle size
   - Remove unused dependencies
   - Tree shaking
   - Minification

### Monitoring & Analytics

Recommended tools:
- **Vercel Analytics** - Web vitals
- **Sentry** - Error tracking
- **Google Analytics** - User behavior
- **Supabase Dashboard** - Database metrics
- **LogRocket** - Session replay

---

## Development Guidelines

### Code Style

- Use TypeScript strict mode
- Follow existing component patterns
- Use functional components with hooks
- Prefer custom hooks for reusable logic
- Use TailwindCSS for styling
- Follow naming conventions (PascalCase for components, camelCase for functions)

### Git Workflow

- Feature branches for new features
- Descriptive commit messages
- PR reviews required
- Run tests before merging
- Update documentation

### Testing

- Unit tests for utilities
- Integration tests for API calls
- E2E tests for critical flows
- Visual regression tests for UI

### Documentation

- Update this file for architecture changes
- Add JSDoc comments for complex functions
- Document API endpoints
- Keep README updated

---

## Contact & Support

For questions about this project, refer to:
- Supabase documentation: https://supabase.com/docs
- React documentation: https://react.dev
- Vite documentation: https://vitejs.dev
- TailwindCSS documentation: https://tailwindcss.com/docs

---

**Last Updated:** July 6, 2026
**Project Version:** 1.0.0
