-- =====================================================
-- Roku Channel Platform - Supabase Database Schema
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- CUSTOMERS TABLE
-- =====================================================
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    company_name VARCHAR(255),
    plan VARCHAR(50) DEFAULT 'starter' CHECK (plan IN ('starter', 'professional', 'enterprise')),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'cancelled')),
    stripe_customer_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- ROKU CHANNELS TABLE
-- =====================================================
CREATE TABLE roku_channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,

    -- Channel Information
    channel_name VARCHAR(255) NOT NULL,
    channel_description TEXT,
    channel_subtitle VARCHAR(255),

    -- Branding Assets
    logo_fhd_url VARCHAR(500), -- 540x405
    logo_hd_url VARCHAR(500),  -- 290x218
    logo_sd_url VARCHAR(500),  -- 214x144
    splash_fhd_url VARCHAR(500), -- 1920x1080
    splash_hd_url VARCHAR(500),  -- 1280x720

    -- Brand Colors
    primary_color VARCHAR(7) DEFAULT '#000000',
    secondary_color VARCHAR(7) DEFAULT '#FFFFFF',
    splash_color VARCHAR(7) DEFAULT '#000000',

    -- Channel Deployment
    access_code VARCHAR(50) UNIQUE, -- Private channel access code
    package_url VARCHAR(500), -- URL to download .zip package
    package_generated_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'private', 'submitted', 'published', 'rejected')),

    -- Manifest Configuration
    major_version INTEGER DEFAULT 1,
    minor_version INTEGER DEFAULT 0,
    build_version INTEGER DEFAULT 1,

    -- API Configuration
    feed_url VARCHAR(500), -- Auto-generated feed URL

    -- Timestamps
    deployed_at TIMESTAMP WITH TIME ZONE,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- CONTENT ITEMS TABLE (Videos)
-- =====================================================
CREATE TABLE content_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,

    -- Metadata
    title VARCHAR(255) NOT NULL,
    description TEXT,
    duration INTEGER, -- Duration in seconds

    -- Video URLs
    video_url VARCHAR(500) NOT NULL, -- HLS master.m3u8 URL
    video_sd_url VARCHAR(500),  -- SD quality
    video_hd_url VARCHAR(500),  -- HD quality
    video_fhd_url VARCHAR(500), -- Full HD quality

    -- Thumbnails
    thumbnail_url VARCHAR(500),
    thumbnail_sd_url VARCHAR(500),
    thumbnail_hd_url VARCHAR(500),

    -- BIF file for trick-play
    bif_url VARCHAR(500),

    -- Organization
    categories JSONB DEFAULT '[]', -- ["Featured", "New Releases"]
    tags JSONB DEFAULT '[]',

    -- Processing Status
    status VARCHAR(50) DEFAULT 'processing' CHECK (status IN ('processing', 'ready', 'error', 'deleted')),
    processing_error TEXT,

    -- Analytics
    view_count INTEGER DEFAULT 0,

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PLAYLISTS TABLE
-- =====================================================
CREATE TABLE playlists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    roku_channel_id UUID REFERENCES roku_channels(id) ON DELETE CASCADE,

    name VARCHAR(255) NOT NULL,
    description TEXT,
    order_index INTEGER DEFAULT 0,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PLAYLIST ITEMS TABLE (Many-to-Many)
-- =====================================================
CREATE TABLE playlist_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE,
    content_item_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    order_index INTEGER DEFAULT 0,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(playlist_id, content_item_id)
);

-- =====================================================
-- ANALYTICS EVENTS TABLE
-- =====================================================
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    roku_channel_id UUID REFERENCES roku_channels(id) ON DELETE CASCADE,
    content_item_id UUID REFERENCES content_items(id) ON DELETE SET NULL,

    -- Event Type
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('install', 'launch', 'view', 'play', 'pause', 'complete', 'error')),

    -- Session Information
    roku_device_id VARCHAR(255),
    session_id VARCHAR(255),

    -- Additional Event Data
    metadata JSONB DEFAULT '{}',

    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- VIDEO PROCESSING JOBS TABLE
-- =====================================================
CREATE TABLE video_processing_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_item_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,

    job_type VARCHAR(50) NOT NULL CHECK (job_type IN ('transcode', 'thumbnail', 'bif')),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),

    input_url VARCHAR(500),
    output_urls JSONB DEFAULT '{}',

    error_message TEXT,
    progress INTEGER DEFAULT 0, -- 0-100

    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES
-- =====================================================

-- Customers
CREATE INDEX idx_customers_user_id ON customers(user_id);
CREATE INDEX idx_customers_email ON customers(email);

-- Roku Channels
CREATE INDEX idx_roku_channels_customer_id ON roku_channels(customer_id);
CREATE INDEX idx_roku_channels_access_code ON roku_channels(access_code);
CREATE INDEX idx_roku_channels_status ON roku_channels(status);

-- Content Items
CREATE INDEX idx_content_items_customer_id ON content_items(customer_id);
CREATE INDEX idx_content_items_status ON content_items(status);
CREATE INDEX idx_content_items_created_at ON content_items(created_at DESC);

-- Playlists
CREATE INDEX idx_playlists_customer_id ON playlists(customer_id);
CREATE INDEX idx_playlists_channel_id ON playlists(roku_channel_id);
CREATE INDEX idx_playlists_order ON playlists(order_index);

-- Playlist Items
CREATE INDEX idx_playlist_items_playlist_id ON playlist_items(playlist_id);
CREATE INDEX idx_playlist_items_content_id ON playlist_items(content_item_id);
CREATE INDEX idx_playlist_items_order ON playlist_items(order_index);

-- Analytics Events
CREATE INDEX idx_analytics_customer_id ON analytics_events(customer_id);
CREATE INDEX idx_analytics_channel_id ON analytics_events(roku_channel_id);
CREATE INDEX idx_analytics_content_id ON analytics_events(content_item_id);
CREATE INDEX idx_analytics_timestamp ON analytics_events(timestamp DESC);
CREATE INDEX idx_analytics_event_type ON analytics_events(event_type);

-- Video Processing Jobs
CREATE INDEX idx_video_jobs_content_id ON video_processing_jobs(content_item_id);
CREATE INDEX idx_video_jobs_status ON video_processing_jobs(status);
CREATE INDEX idx_video_jobs_created_at ON video_processing_jobs(created_at DESC);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE roku_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_processing_jobs ENABLE ROW LEVEL SECURITY;

-- Customers: Users can only see their own customer record
CREATE POLICY "Users can view own customer data" ON customers
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own customer data" ON customers
    FOR UPDATE USING (auth.uid() = user_id);

-- Roku Channels: Users can only access their own channels
CREATE POLICY "Users can view own channels" ON roku_channels
    FOR SELECT USING (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can insert own channels" ON roku_channels
    FOR INSERT WITH CHECK (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can update own channels" ON roku_channels
    FOR UPDATE USING (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can delete own channels" ON roku_channels
    FOR DELETE USING (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

-- Content Items: Users can only access their own content
CREATE POLICY "Users can view own content" ON content_items
    FOR SELECT USING (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can insert own content" ON content_items
    FOR INSERT WITH CHECK (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can update own content" ON content_items
    FOR UPDATE USING (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can delete own content" ON content_items
    FOR DELETE USING (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

-- Similar policies for playlists, playlist_items, analytics_events, and video_processing_jobs
CREATE POLICY "Users can manage own playlists" ON playlists
    FOR ALL USING (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can manage own playlist items" ON playlist_items
    FOR ALL USING (
        playlist_id IN (
            SELECT id FROM playlists WHERE customer_id IN (
                SELECT id FROM customers WHERE user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Users can view own analytics" ON analytics_events
    FOR SELECT USING (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can view own video jobs" ON video_processing_jobs
    FOR SELECT USING (
        customer_id IN (SELECT id FROM customers WHERE user_id = auth.uid())
    );

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_roku_channels_updated_at BEFORE UPDATE ON roku_channels
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_items_updated_at BEFORE UPDATE ON content_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_playlists_updated_at BEFORE UPDATE ON playlists
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to auto-create customer record on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO customers (user_id, email, name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1))
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create customer on user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =====================================================
-- STORAGE BUCKETS
-- =====================================================

-- Create storage buckets for assets
INSERT INTO storage.buckets (id, name, public)
VALUES
    ('roku-assets', 'roku-assets', true),
    ('customer-uploads', 'customer-uploads', false);

-- Storage policies for roku-assets bucket (public read)
CREATE POLICY "Public Access to Roku Assets"
ON storage.objects FOR SELECT
USING (bucket_id = 'roku-assets');

CREATE POLICY "Authenticated users can upload to roku-assets"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'roku-assets' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own assets"
ON storage.objects FOR UPDATE
USING (bucket_id = 'roku-assets' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for customer-uploads bucket (private)
CREATE POLICY "Users can upload their own files"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'customer-uploads'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own uploads"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'customer-uploads'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own uploads"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'customer-uploads'
    AND auth.uid()::text = (storage.foldername(name))[1]
);
