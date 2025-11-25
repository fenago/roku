# Getting Started with Roku Channel Platform

## Quick Start Guide

This guide will help you get the Roku Channel Platform up and running on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 20+** - [Download](https://nodejs.org/)
- **npm** or **yarn** package manager
- **Supabase account** - [Sign up](https://supabase.com/)
- **Roku Developer account** (for testing) - [Sign up](https://developer.roku.com/)

## Step 1: Set Up Supabase

1. **Create a new Supabase project:**
   - Go to [supabase.com](https://supabase.com)
   - Click "New Project"
   - Fill in project details and wait for setup to complete

2. **Get your Supabase credentials:**
   - Go to Project Settings → API
   - Copy your `Project URL` and `anon/public` key
   - Copy your `service_role` key (keep this secret!)

3. **Set up the database:**
   - Go to SQL Editor in Supabase dashboard
   - Copy the contents of `backend/supabase-schema.sql`
   - Paste and execute the SQL script
   - This creates all tables, policies, and triggers

4. **Create storage buckets:**
   - Go to Storage section
   - Create a bucket named `roku-assets` (make it public)
   - Create a bucket named `customer-uploads` (keep it private)

## Step 2: Set Up Backend

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` with your Supabase credentials:**
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your_anon_key_here
   SUPABASE_SERVICE_KEY=your_service_role_key_here
   PORT=3000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   API_BASE_URL=http://localhost:3000
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

6. **Verify it's running:**
   - Open browser to `http://localhost:3000/health`
   - You should see: `{"status":"ok","timestamp":"..."}`

## Step 3: Set Up Frontend

1. **Open a new terminal and navigate to frontend:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   cp .env.example .env.local
   ```

4. **Edit `.env.local` with your Supabase credentials:**
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key_here
   VITE_API_URL=http://localhost:3000
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

6. **Open the dashboard:**
   - Browser should automatically open to `http://localhost:5173`
   - If not, open it manually

## Step 4: Create Your First User

Currently the frontend UI is minimal, so you'll use the API directly:

1. **Sign up a new user:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "password123",
       "name": "Test User"
     }'
   ```

2. **Copy the access token from the response**

3. **Verify you can access protected routes:**
   ```bash
   curl -X GET http://localhost:3000/api/channels \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
   ```

## Step 5: Create Your First Channel

1. **Create a channel:**
   ```bash
   curl -X POST http://localhost:3000/api/channels \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "channel_name": "My Test Channel",
       "channel_description": "This is my first Roku channel",
       "primary_color": "#FF0000",
       "secondary_color": "#FFFFFF"
     }'
   ```

2. **Copy the channel ID from the response**

## Step 6: Add Content

1. **Add a video (using a public URL):**
   ```bash
   curl -X POST http://localhost:3000/api/content \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "title": "Sample Video",
       "description": "This is a test video",
       "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
       "thumbnail_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg",
       "duration": 600
     }'
   ```

## Step 7: Generate Channel Package

1. **Generate the Roku channel package:**
   ```bash
   curl -X POST http://localhost:3000/api/channels/YOUR_CHANNEL_ID/generate \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
   ```

2. **Download the package:**
   ```bash
   curl -X GET http://localhost:3000/api/channels/YOUR_CHANNEL_ID/download \
     -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -o channel.zip
   ```

## Step 8: Test on Roku Device

1. **Enable Developer Mode on your Roku:**
   - Press Home 3 times, Up 2 times, Right, Left, Right, Left, Right
   - Enable developer settings
   - Set a password

2. **Find your Roku's IP address:**
   - Go to Settings → Network → About

3. **Open Roku Development Application Installer:**
   - Open browser to `http://YOUR_ROKU_IP`
   - Login with developer password

4. **Upload channel.zip:**
   - Click "Choose File" and select the downloaded channel.zip
   - Click "Install"
   - Wait for installation to complete

5. **Test your channel:**
   - Channel should automatically launch
   - You should see your content loaded from the API

## Next Steps

### Build the Dashboard UI

The frontend currently has the basic structure but needs UI components:

1. **Authentication Pages:**
   - Login page
   - Signup page
   - Password reset

2. **Dashboard Layout:**
   - Navigation sidebar
   - Header with user menu
   - Main content area

3. **Channel Management:**
   - Channel list view
   - Channel creation form
   - Channel branding setup
   - Logo/splash screen upload

4. **Content Management:**
   - Content library view
   - Video upload interface
   - Playlist management
   - Content organization

5. **Deployment Interface:**
   - Package generation button
   - Access code display
   - Installation instructions
   - Download package button

6. **Analytics Dashboard:**
   - Viewer metrics
   - Content performance
   - Charts and graphs

### Implement Video Processing

For production, you'll need to transcode videos to HLS format:

- Option 1: Use FFmpeg (self-hosted)
- Option 2: Use Mux API (managed service)
- Option 3: Use AWS MediaConvert

### Add Payment Integration

Integrate Stripe for subscription billing:

- Stripe Checkout
- Subscription management
- Usage-based billing
- Customer portal

## Common Issues

### "Supabase connection error"
- Verify your Supabase URL and keys in `.env`
- Check if your Supabase project is active
- Ensure you ran the database schema SQL

### "CORS error"
- Verify `FRONTEND_URL` in backend `.env`
- Check that backend is running on port 3000
- Frontend should be on port 5173

### "Channel won't load on Roku"
- Check that content feed is accessible
- Verify feed URL in channel configuration
- Check Roku developer console for errors
- Ensure videos are in supported format (MP4, HLS)

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Roku Developer Portal](https://developer.roku.com)
- [React Documentation](https://react.dev)
- [TailwindCSS Documentation](https://tailwindcss.com)

## Support

For questions or issues, refer to the main `README.md` or contact the development team.

---

**Happy Building! 🚀**
