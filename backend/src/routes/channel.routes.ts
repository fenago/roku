import express from 'express';
import { supabaseAdmin } from '../config/supabase.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { generateChannelPackage } from '../services/package-builder.service.js';
import { AppError } from '../middleware/error.middleware.js';

const router = express.Router();

// Get all channels for current user
router.get('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;

    // Get customer_id from user_id
    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    const { data: channels, error } = await supabaseAdmin
      .from('roku_channels')
      .select('*')
      .eq('customer_id', customer.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(channels || []);
  } catch (error) {
    console.error('Get channels error:', error);
    res.status(500).json({ error: 'Failed to fetch channels' });
  }
});

// Get single channel by ID
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    const { data: channel, error } = await supabaseAdmin
      .from('roku_channels')
      .select('*')
      .eq('id', id)
      .eq('customer_id', customer.id)
      .single();

    if (error || !channel) {
      throw new AppError('Channel not found', 404);
    }

    res.json({ channel });
  } catch (error) {
    console.error('Get channel error:', error);
    res.status(500).json({ error: 'Failed to fetch channel' });
  }
});

// Create new channel
router.post('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const {
      channel_name,
      channel_description,
      channel_subtitle,
      primary_color,
      secondary_color
    } = req.body;

    // Get customer_id
    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    // Generate unique access code
    const accessCode = Math.random().toString(36).substring(2, 10).toUpperCase();

    // Generate feed URL
    const feedUrl = `${process.env.API_BASE_URL}/api/feed/${customer.id}`;

    const { data: channel, error } = await supabaseAdmin
      .from('roku_channels')
      .insert({
        customer_id: customer.id,
        channel_name,
        channel_description,
        channel_subtitle,
        primary_color: primary_color || '#000000',
        secondary_color: secondary_color || '#FFFFFF',
        access_code: accessCode,
        feed_url: feedUrl,
        status: 'draft'
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ channel });
  } catch (error) {
    console.error('Create channel error:', error);
    res.status(500).json({ error: 'Failed to create channel' });
  }
});

// Update channel
router.patch('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const updates = req.body;

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    // Remove fields that shouldn't be directly updated
    delete updates.id;
    delete updates.customer_id;
    delete updates.access_code;
    delete updates.created_at;

    const { data: channel, error } = await supabaseAdmin
      .from('roku_channels')
      .update(updates)
      .eq('id', id)
      .eq('customer_id', customer.id)
      .select()
      .single();

    if (error || !channel) {
      throw new AppError('Channel not found or update failed', 404);
    }

    res.json({ channel });
  } catch (error) {
    console.error('Update channel error:', error);
    res.status(500).json({ error: 'Failed to update channel' });
  }
});

// Delete channel
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    const { error } = await supabaseAdmin
      .from('roku_channels')
      .delete()
      .eq('id', id)
      .eq('customer_id', customer.id);

    if (error) throw error;

    res.json({ message: 'Channel deleted successfully' });
  } catch (error) {
    console.error('Delete channel error:', error);
    res.status(500).json({ error: 'Failed to delete channel' });
  }
});

// Generate channel package
router.post('/:id/generate', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    const { data: channel, error } = await supabaseAdmin
      .from('roku_channels')
      .select('*')
      .eq('id', id)
      .eq('customer_id', customer.id)
      .single();

    if (error || !channel) {
      throw new AppError('Channel not found', 404);
    }

    // Generate the package (this will be implemented in package-builder.service.ts)
    const packageResult = await generateChannelPackage(channel, customer);

    // Update channel with package URL
    const { data: updatedChannel } = await supabaseAdmin
      .from('roku_channels')
      .update({
        package_url: packageResult.packageUrl,
        package_generated_at: new Date().toISOString(),
        status: 'private',
        deployed_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    res.json({
      channel: updatedChannel,
      package: packageResult
    });
  } catch (error) {
    console.error('Generate package error:', error);
    res.status(500).json({ error: 'Failed to generate channel package' });
  }
});

// Download channel package
router.get('/:id/download', async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    const { data: channel } = await supabaseAdmin
      .from('roku_channels')
      .select('package_url, channel_name')
      .eq('id', id)
      .eq('customer_id', customer.id)
      .single();

    if (!channel || !channel.package_url) {
      throw new AppError('Package not found. Please generate the package first.', 404);
    }

    // Redirect to the package URL (Supabase Storage URL)
    res.redirect(channel.package_url);
  } catch (error) {
    console.error('Download package error:', error);
    res.status(500).json({ error: 'Failed to download package' });
  }
});

export default router;
