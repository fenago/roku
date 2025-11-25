import express from 'express';
import multer from 'multer';
import { supabaseAdmin } from '../config/supabase.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { AppError } from '../middleware/error.middleware.js';
import { uploadToSupabase } from '../services/storage.service.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024 // 2GB limit
  }
});

// Get all content items for current user
router.get('/', async (req: AuthRequest, res) => {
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

    const { data: content, error } = await supabaseAdmin
      .from('content_items')
      .select('*')
      .eq('customer_id', customer.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json(content || []);
  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json({ error: 'Failed to fetch content' });
  }
});

// Get single content item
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

    const { data: contentItem, error } = await supabaseAdmin
      .from('content_items')
      .select('*')
      .eq('id', id)
      .eq('customer_id', customer.id)
      .single();

    if (error || !contentItem) {
      throw new AppError('Content not found', 404);
    }

    res.json({ content: contentItem });
  } catch (error) {
    console.error('Get content item error:', error);
    res.status(500).json({ error: 'Failed to fetch content' });
  }
});

// Create new content item (with video URL)
router.post('/', async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const {
      title,
      description,
      video_url,
      thumbnail_url,
      duration,
      categories,
      tags
    } = req.body;

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    const { data: contentItem, error } = await supabaseAdmin
      .from('content_items')
      .insert({
        customer_id: customer.id,
        title,
        description,
        video_url,
        thumbnail_url,
        duration,
        categories: categories || [],
        tags: tags || [],
        status: 'ready'
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ content: contentItem });
  } catch (error) {
    console.error('Create content error:', error);
    res.status(500).json({ error: 'Failed to create content' });
  }
});

// Upload video file
router.post('/upload', upload.single('video'), async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const file = req.file;

    if (!file) {
      throw new AppError('No file uploaded', 400);
    }

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    // Upload to Supabase Storage
    const videoUrl = await uploadToSupabase(
      file.buffer,
      `${customer.id}/videos/${Date.now()}-${file.originalname}`,
      file.mimetype
    );

    res.json({ video_url: videoUrl });
  } catch (error) {
    console.error('Upload video error:', error);
    res.status(500).json({ error: 'Failed to upload video' });
  }
});

// Upload thumbnail
router.post('/upload-thumbnail', upload.single('thumbnail'), async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const file = req.file;

    if (!file) {
      throw new AppError('No file uploaded', 400);
    }

    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (!customer) {
      throw new AppError('Customer not found', 404);
    }

    // Upload to Supabase Storage
    const thumbnailUrl = await uploadToSupabase(
      file.buffer,
      `${customer.id}/thumbnails/${Date.now()}-${file.originalname}`,
      file.mimetype
    );

    res.json({ thumbnail_url: thumbnailUrl });
  } catch (error) {
    console.error('Upload thumbnail error:', error);
    res.status(500).json({ error: 'Failed to upload thumbnail' });
  }
});

// Update content item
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

    delete updates.id;
    delete updates.customer_id;
    delete updates.created_at;

    const { data: contentItem, error } = await supabaseAdmin
      .from('content_items')
      .update(updates)
      .eq('id', id)
      .eq('customer_id', customer.id)
      .select()
      .single();

    if (error || !contentItem) {
      throw new AppError('Content not found or update failed', 404);
    }

    res.json({ content: contentItem });
  } catch (error) {
    console.error('Update content error:', error);
    res.status(500).json({ error: 'Failed to update content' });
  }
});

// Delete content item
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
      .from('content_items')
      .delete()
      .eq('id', id)
      .eq('customer_id', customer.id);

    if (error) throw error;

    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    console.error('Delete content error:', error);
    res.status(500).json({ error: 'Failed to delete content' });
  }
});

export default router;
