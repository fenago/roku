import express from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { AppError } from '../middleware/error.middleware.js';

const router = express.Router();

// Get analytics overview for customer
router.get('/overview', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    // Get total events
    const { count: totalEvents } = await supabaseAdmin
      .from('analytics_events')
      .select('*', { count: 'exact', head: true })
      .eq('customer_id', customer.id);

    // Get total installs
    const { count: totalInstalls } = await supabaseAdmin
      .from('analytics_events')
      .select('*', { count: 'exact', head: true })
      .eq('customer_id', customer.id)
      .eq('event_type', 'install');

    // Get total views
    const { count: totalViews } = await supabaseAdmin
      .from('analytics_events')
      .select('*', { count: 'exact', head: true })
      .eq('customer_id', customer.id)
      .eq('event_type', 'view');

    // Get total completions
    const { count: totalCompletions } = await supabaseAdmin
      .from('analytics_events')
      .select('*', { count: 'exact', head: true })
      .eq('customer_id', customer.id)
      .eq('event_type', 'complete');

    // Get top content
    const { data: topContent } = await supabaseAdmin
      .from('analytics_events')
      .select('content_item_id, content_items(title)')
      .eq('customer_id', customer.id)
      .eq('event_type', 'view')
      .order('timestamp', { ascending: false })
      .limit(10);

    res.json({
      overview: {
        totalEvents: totalEvents || 0,
        totalInstalls: totalInstalls || 0,
        totalViews: totalViews || 0,
        totalCompletions: totalCompletions || 0
      },
      topContent
    });
  } catch (error) {
    console.error('Get analytics overview error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Get analytics for specific channel
router.get('/channel/:channel_id', async (req: AuthRequest, res) => {
  try {
    const { channel_id } = req.params;
    const userId = req.user?.id;
    const { days = 30 } = req.query;

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    // Verify channel belongs to customer
    const { data: channel } = await supabaseAdmin
      .from('roku_channels')
      .select('id')
      .eq('id', channel_id)
      .eq('customer_id', customer.id)
      .single();

    if (!channel) {
      throw new AppError('Channel not found', 404);
    }

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - Number(days));

    // Get events for this channel
    const { data: events } = await supabaseAdmin
      .from('analytics_events')
      .select('*')
      .eq('roku_channel_id', channel_id)
      .gte('timestamp', daysAgo.toISOString())
      .order('timestamp', { ascending: false });

    // Aggregate by event type
    const eventsByType = events?.reduce((acc: any, event: any) => {
      acc[event.event_type] = (acc[event.event_type] || 0) + 1;
      return acc;
    }, {});

    res.json({
      channel_id,
      period_days: Number(days),
      events_by_type: eventsByType,
      total_events: events?.length || 0,
      recent_events: events?.slice(0, 50)
    });
  } catch (error) {
    console.error('Get channel analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch channel analytics' });
  }
});

// Track analytics event (called from Roku channel)
router.post('/track', async (req, res) => {
  try {
    const {
      channel_id,
      customer_id,
      event_type,
      content_item_id,
      roku_device_id,
      session_id,
      metadata
    } = req.body;

    const { data: event, error } = await supabaseAdmin
      .from('analytics_events')
      .insert({
        customer_id,
        roku_channel_id: channel_id,
        content_item_id,
        event_type,
        roku_device_id,
        session_id,
        metadata: metadata || {}
      })
      .select()
      .single();

    if (error) throw error;

    // If it's a view event, increment view count on content item
    if (event_type === 'view' && content_item_id) {
      await supabaseAdmin.rpc('increment_view_count', {
        item_id: content_item_id
      });
    }

    res.json({ success: true, event_id: event.id });
  } catch (error) {
    console.error('Track analytics error:', error);
    res.status(500).json({ error: 'Failed to track analytics' });
  }
});

export default router;
