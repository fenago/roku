import supabase from './supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function getAuthHeaders() {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error('No authentication token');
  }

  return {
    'Authorization': `Bearer ${session.access_token}`,
    'Content-Type': 'application/json',
  };
}

export const api = {
  // Channels
  async getChannels() {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/api/channels`, { headers });
    if (!response.ok) throw new Error('Failed to fetch channels');
    return response.json();
  },

  async getChannel(id: string) {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/api/channels/${id}`, { headers });
    if (!response.ok) throw new Error('Failed to fetch channel');
    return response.json();
  },

  async createChannel(data: any) {
    const headers = await getAuthHeaders();
    // Map frontend parameter names to backend expected names
    const payload = {
      channel_name: data.name || data.channel_name,
      channel_description: data.description || data.channel_description,
      channel_subtitle: data.subtitle || data.channel_subtitle,
      primary_color: data.primary_color,
      secondary_color: data.secondary_color,
    };
    const response = await fetch(`${API_URL}/api/channels`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create channel');
    }
    return response.json();
  },

  async updateChannel(id: string, data: any) {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/api/channels/${id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update channel');
    return response.json();
  },

  async generatePackage(id: string) {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/api/channels/${id}/generate`, {
      method: 'POST',
      headers,
    });
    if (!response.ok) throw new Error('Failed to generate package');
    return response.json();
  },

  // Content
  async getContent() {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/api/content`, { headers });
    if (!response.ok) throw new Error('Failed to fetch content');
    return response.json();
  },

  async createContent(data: any) {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/api/content`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create content');
    return response.json();
  },

  async uploadVideo(file: File) {
    const headers = await getAuthHeaders();
    delete (headers as any)['Content-Type']; // Let browser set Content-Type for FormData

    const formData = new FormData();
    formData.append('video', file);

    const response = await fetch(`${API_URL}/api/content/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!response.ok) throw new Error('Failed to upload video');
    return response.json();
  },

  // Analytics
  async getAnalyticsOverview() {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_URL}/api/analytics/overview`, { headers });
    if (!response.ok) throw new Error('Failed to fetch analytics');
    return response.json();
  },
};
