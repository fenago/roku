import express from 'express';
import { supabaseAdmin } from '../config/supabase.js';

const router = express.Router();

// Public content feed for Roku channels
// GET /api/feed/:customer_id
router.get('/:customer_id', async (req, res) => {
  try {
    const { customer_id } = req.params;

    // Get customer info
    const { data: customer, error: customerError } = await supabaseAdmin
      .from('customers')
      .select('name, company_name')
      .eq('id', customer_id)
      .single();

    if (customerError || !customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Get channel info
    const { data: channel } = await supabaseAdmin
      .from('roku_channels')
      .select('*')
      .eq('customer_id', customer_id)
      .single();

    // Get content items
    const { data: contentItems, error: contentError } = await supabaseAdmin
      .from('content_items')
      .select('*')
      .eq('customer_id', customer_id)
      .eq('status', 'ready')
      .order('created_at', { ascending: false });

    if (contentError) {
      console.error('Content fetch error:', contentError);
      return res.status(500).json({ error: 'Failed to fetch content' });
    }

    // Get playlists
    const { data: playlists } = await supabaseAdmin
      .from('playlists')
      .select(`
        *,
        playlist_items (
          order_index,
          content_item_id,
          content_items (*)
        )
      `)
      .eq('customer_id', customer_id)
      .order('order_index', { ascending: true });

    // Build feed in Roku-compatible format
    const categories: any[] = [];

    // Add "All Videos" category
    if (contentItems && contentItems.length > 0) {
      categories.push({
        name: 'All Videos',
        playlistId: 'all',
        items: contentItems.map((item: any) => ({
          id: item.id,
          title: item.title,
          description: item.description || '',
          duration: item.duration || 0,
          thumbnail: item.thumbnail_url || '',
          url: item.video_url,
          hdPosterUrl: item.thumbnail_hd_url || item.thumbnail_url,
          sdPosterUrl: item.thumbnail_sd_url || item.thumbnail_url
        }))
      });
    }

    // Add custom playlists
    if (playlists && playlists.length > 0) {
      playlists.forEach((playlist: any) => {
        const playlistItems = playlist.playlist_items
          ?.sort((a: any, b: any) => a.order_index - b.order_index)
          .map((pi: any) => pi.content_items)
          .filter((item: any) => item && item.status === 'ready')
          .map((item: any) => ({
            id: item.id,
            title: item.title,
            description: item.description || '',
            duration: item.duration || 0,
            thumbnail: item.thumbnail_url || '',
            url: item.video_url,
            hdPosterUrl: item.thumbnail_hd_url || item.thumbnail_url,
            sdPosterUrl: item.thumbnail_sd_url || item.thumbnail_url
          }));

        if (playlistItems && playlistItems.length > 0) {
          categories.push({
            name: playlist.name,
            playlistId: playlist.id,
            description: playlist.description,
            items: playlistItems
          });
        }
      });
    }

    // Build the feed response
    const feed = {
      providerName: channel?.channel_name || customer.company_name || customer.name,
      lastUpdated: new Date().toISOString(),
      language: 'en',
      categories
    };

    // Set cache headers (5 minutes)
    res.set('Cache-Control', 'public, max-age=300');
    res.json(feed);

  } catch (error) {
    console.error('Feed generation error:', error);
    res.status(500).json({ error: 'Failed to generate feed' });
  }
});

// Get feed by channel access code (alternative endpoint)
router.get('/channel/:access_code', async (req, res) => {
  try {
    const { access_code } = req.params;

    // Get channel by access code
    const { data: channel, error } = await supabaseAdmin
      .from('roku_channels')
      .select('customer_id')
      .eq('access_code', access_code)
      .single();

    if (error || !channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    // Redirect to customer feed
    return req.app.handle(
      { ...req, params: { customer_id: channel.customer_id } } as any,
      res
    );

  } catch (error) {
    console.error('Feed by access code error:', error);
    res.status(500).json({ error: 'Failed to generate feed' });
  }
});

export default router;
