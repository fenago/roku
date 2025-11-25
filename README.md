# Roku Channel Platform

A multi-tenant SaaS platform that allows content creators to build and deploy their own Roku channels without coding.

## 🏗️ Project Structure

```
RokuChannel/
├── backend/              # Node.js + Express API Server
│   ├── src/
│   │   ├── routes/      # API routes (auth, channels, content, feed, analytics)
│   │   ├── services/    # Business logic (package builder, storage)
│   │   ├── middleware/  # Authentication & error handling
│   │   ├── templates/   # Roku channel templates (BrightScript/SceneGraph)
│   │   ├── config/      # Supabase configuration
│   │   └── server.ts    # Express server entry point
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/            # React + TypeScript Dashboard
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── hooks/       # Custom React hooks
│   │   ├── lib/         # Utilities & API client
│   │   └── App.tsx      # Main app component
│   ├── package.json
│   └── vite.config.ts
│
└── Research/            # Documentation & guides
    └── ott-channel-platform-guide.md
```

## 🚀 What's Built So Far

### Backend API (✅ Complete)

**Technology Stack:**
- Node.js + TypeScript
- Express.js
- Supabase (PostgreSQL + Auth + Storage)
- Handlebars (template engine)
- roku-deploy (package builder)

**API Routes:**
1. **Authentication** (`/api/auth`)
   - POST `/signup` - User registration
   - POST `/signin` - User login
   - POST `/signout` - User logout
   - GET `/me` - Get current user

2. **Channels** (`/api/channels`)
   - GET `/` - List all channels
   - GET `/:id` - Get single channel
   - POST `/` - Create new channel
   - PATCH `/:id` - Update channel
   - DELETE `/:id` - Delete channel
   - POST `/:id/generate` - Generate channel package
   - GET `/:id/download` - Download package

3. **Content** (`/api/content`)
   - GET `/` - List all content
   - GET `/:id` - Get single content item
   - POST `/` - Create content item
   - POST `/upload` - Upload video file
   - POST `/upload-thumbnail` - Upload thumbnail
   - PATCH `/:id` - Update content
   - DELETE `/:id` - Delete content

4. **Feed** (`/api/feed`) - Public endpoints
   - GET `/:customer_id` - Get content feed for Roku channel
   - GET `/channel/:access_code` - Get feed by access code

5. **Analytics** (`/api/analytics`)
   - GET `/overview` - Analytics overview
   - GET `/channel/:channel_id` - Channel-specific analytics
   - POST `/track` - Track analytics event (called from Roku)

**Services:**
- `storage.service.ts` - Supabase Storage integration
- `package-builder.service.ts` - Roku package generation

### Database Schema (✅ Complete)

**Supabase Tables:**
- `customers` - User accounts
- `roku_channels` - Channel configurations
- `content_items` - Video content
- `playlists` - Content organization
- `playlist_items` - Playlist contents
- `analytics_events` - Usage tracking
- `video_processing_jobs` - Video transcoding queue

**Features:**
- Row Level Security (RLS) policies
- Auto-create customer on signup
- Storage buckets for assets
- Indexes for performance

### Roku Channel Template (✅ Complete)

**BrightScript Components:**
- `main.brs` - Entry point
- `utils.brs` - Utility functions
- `config.brs` - Channel configuration (generated per customer)
- `MainScene.xml/.brs` - Main UI scene
- `ContentGrid.xml/.brs` - Video browsing grid
- `VideoPlayer.xml/.brs` - Video playback
- `DetailsScreen.xml/.brs` - Video details view

**Features:**
- Dynamic content loading from API feed
- Category/playlist support
- Video playback with HLS streaming
- Navigation between screens
- Customizable branding (colors, logos)

### Frontend Dashboard (⏳ In Progress)

**Technology Stack:**
- React 18 + TypeScript
- Vite
- TailwindCSS
- Supabase Client
- React Router
- React Query
- Zustand (state management)
- React Hook Form + Zod

**Status:** Package.json configured, ready for implementation

## 🔧 Setup Instructions

### Prerequisites
- Node.js 20+
- PostgreSQL (via Supabase)
- Supabase account
- Roku developer account

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   npm install
   ```

2. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables in `.env`:**
   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_KEY=your_supabase_service_role_key
   PORT=3000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   API_BASE_URL=http://localhost:3000
   ```

4. **Set up Supabase database:**
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Run the SQL from `backend/supabase-schema.sql`

5. **Start development server:**
   ```bash
   npm run dev
   ```

The API will be running at `http://localhost:3000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   npm install
   ```

2. **Create `.env.local` file:**
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_API_URL=http://localhost:3000
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

The dashboard will be running at `http://localhost:5173`

## 📋 Next Steps

### Immediate Tasks

1. **Complete Frontend Dashboard**
   - [ ] Initialize TailwindCSS configuration
   - [ ] Set up routing (React Router)
   - [ ] Create Supabase client
   - [ ] Build authentication pages (Login/Signup)
   - [ ] Create dashboard layout
   - [ ] Build channel setup form
   - [ ] Build content management interface
   - [ ] Build deployment interface

2. **Test End-to-End Flow**
   - [ ] User signup and login
   - [ ] Create channel
   - [ ] Upload content
   - [ ] Generate package
   - [ ] Test Roku channel on device

3. **MVP Polish**
   - [ ] Error handling improvements
   - [ ] Loading states
   - [ ] Form validation
   - [ ] Better UX/UI
   - [ ] Documentation

### Future Enhancements

4. **Video Processing Pipeline**
   - [ ] Set up FFmpeg or Mux integration
   - [ ] HLS transcoding
   - [ ] Multiple quality variants
   - [ ] Thumbnail generation
   - [ ] BIF file creation (Roku trick-play)

5. **Analytics Dashboard**
   - [ ] Real-time viewer metrics
   - [ ] Content performance charts
   - [ ] Geographic data visualization
   - [ ] Export reports

6. **Monetization Features**
   - [ ] Stripe integration for subscriptions
   - [ ] Roku Pay integration
   - [ ] Ad configuration (AVOD)
   - [ ] Subscription tier management

7. **Advanced Features**
   - [ ] Live streaming support
   - [ ] Playlist management UI
   - [ ] Content scheduling
   - [ ] Multi-user collaboration
   - [ ] White-label customization

## 🎯 Business Model

### Pricing Tiers

| Tier | Price | Features |
|------|-------|----------|
| **Starter** | $99/mo | Private channel, 50 videos, 100GB storage |
| **Professional** | $199/mo | Public channel (managed), unlimited videos, 500GB |
| **Enterprise** | Custom | White-label, priority support, custom features |

### Target Customers
- Content creators
- Churches & religious organizations
- Fitness instructors
- Educational institutions
- Small media companies
- Niche content providers

## 🔐 Security Features

- Supabase Authentication
- Row Level Security (RLS)
- JWT token validation
- Rate limiting
- Input validation with Zod
- File upload restrictions
- CORS configuration
- Helmet.js security headers

## 📚 API Documentation

### Authentication Flow

1. User signs up via `/api/auth/signup`
2. Supabase creates auth user and customer record
3. User receives JWT token
4. Include token in `Authorization: Bearer <token>` header for protected routes

### Content Feed Format (for Roku)

```json
{
  "providerName": "Channel Name",
  "lastUpdated": "2024-01-15T10:30:00Z",
  "categories": [
    {
      "name": "Category Name",
      "playlistId": "uuid",
      "items": [
        {
          "id": "uuid",
          "title": "Video Title",
          "description": "Description",
          "duration": 180,
          "thumbnail": "https://cdn.../thumb.jpg",
          "url": "https://cdn.../video.m3u8"
        }
      ]
    }
  ]
}
```

## 🤝 Contributing

This is a proprietary SaaS platform. Internal team contributions only.

## 📄 License

Proprietary - All Rights Reserved

## 📞 Support

For questions or issues, contact the development team.

---

**Last Updated:** November 2024
**Version:** 1.0.0 (MVP Development)
