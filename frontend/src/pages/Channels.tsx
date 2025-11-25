import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Tv, Download, Eye, Settings } from 'lucide-react';
import { api } from '../lib/api';

interface Channel {
  id: string;
  name: string;
  description: string;
  access_code: string;
  primary_color: string;
  secondary_color: string;
  created_at: string;
  package_url?: string;
}

export default function Channels() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChannels();
  }, []);

  const loadChannels = async () => {
    try {
      const data = await api.getChannels();
      setChannels(data);
    } catch (error) {
      console.error('Error loading channels:', error);
      alert('Failed to load channels');
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePackage = async (channelId: string) => {
    try {
      await api.generatePackage(channelId);
      alert('Package generation started! This may take a few minutes.');
      loadChannels(); // Reload to get updated package_url
    } catch (error) {
      console.error('Error generating package:', error);
      alert('Failed to generate package');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading channels...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Channels</h1>
          <p className="text-gray-600 mt-2">Manage your Roku channels</p>
        </div>
        <Link
          to="/dashboard/channels/new"
          className="flex items-center space-x-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
        >
          <Plus className="h-5 w-5" />
          <span>New Channel</span>
        </Link>
      </div>

      {channels.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <Tv className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No channels yet</h2>
          <p className="text-gray-600 mb-6">
            Create your first Roku channel to get started
          </p>
          <Link
            to="/dashboard/channels/new"
            className="inline-flex items-center space-x-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition"
          >
            <Plus className="h-5 w-5" />
            <span>Create Channel</span>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {channels.map((channel) => (
            <div
              key={channel.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition"
            >
              <div
                className="h-32 relative"
                style={{
                  background: `linear-gradient(135deg, ${channel.primary_color} 0%, ${channel.secondary_color} 100%)`,
                }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <Tv className="h-12 w-12 text-white opacity-50" />
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{channel.name}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {channel.description}
                </p>

                <div className="mb-4">
                  <div className="text-xs text-gray-500 mb-1">Access Code</div>
                  <div className="font-mono text-lg font-bold text-purple-600">
                    {channel.access_code}
                  </div>
                </div>

                <div className="space-y-2">
                  {channel.package_url ? (
                    <a
                      href={channel.package_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center space-x-2 w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-sm"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download Package</span>
                    </a>
                  ) : (
                    <button
                      onClick={() => handleGeneratePackage(channel.id)}
                      className="flex items-center justify-center space-x-2 w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition text-sm"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Generate Package</span>
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to={`/dashboard/channels/${channel.id}`}
                      className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition text-sm"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View</span>
                    </Link>
                    <Link
                      to={`/dashboard/channels/${channel.id}/edit`}
                      className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition text-sm"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Edit</span>
                    </Link>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500">
                    Created {new Date(channel.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
