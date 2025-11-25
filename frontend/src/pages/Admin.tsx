import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Tv, Video, Activity, Shield } from 'lucide-react';
import { useAuth } from '../lib/auth';
import supabase from '../lib/supabase';

export default function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalChannels: 0,
    totalContent: 0,
    activeChannels: 0,
  });
  const [users, setUsers] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      // Load all customers
      const { data: customersData } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });

      setUsers(customersData || []);

      // Load all channels
      const { data: channelsData } = await supabase
        .from('roku_channels')
        .select('*, customers(name, email)')
        .order('created_at', { ascending: false });

      setChannels(channelsData || []);

      // Load all content
      const { data: contentData } = await supabase
        .from('content_items')
        .select('id');

      // Calculate stats
      setStats({
        totalUsers: customersData?.length || 0,
        totalChannels: channelsData?.length || 0,
        totalContent: contentData?.length || 0,
        activeChannels: channelsData?.filter((c: any) => c.status === 'active').length || 0,
      });
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-purple-600" />
              <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
            </div>
            <Link
              to="/dashboard"
              className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<Users className="h-6 w-6" />}
            title="Total Users"
            value={stats.totalUsers}
            color="blue"
          />
          <StatCard
            icon={<Tv className="h-6 w-6" />}
            title="Total Channels"
            value={stats.totalChannels}
            color="purple"
          />
          <StatCard
            icon={<Video className="h-6 w-6" />}
            title="Total Content"
            value={stats.totalContent}
            color="green"
          />
          <StatCard
            icon={<Activity className="h-6 w-6" />}
            title="Active Channels"
            value={stats.activeChannels}
            color="orange"
          />
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">All Users</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {u.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {u.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {u.role || 'user'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Channels Table */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">All Channels</h2>
          <div className="space-y-4">
            {channels.map((c) => (
              <ChannelCard key={c.id} channel={c} />
            ))}
            {channels.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                No channels created yet
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, title, value, color }: any) {
  const colorClasses: any = {
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className={`inline-flex p-3 rounded-lg ${colorClasses[color]} text-white mb-4`}>
        {icon}
      </div>
      <p className="text-gray-600 text-sm mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function ChannelCard({ channel }: { channel: any }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h3 className="text-xl font-bold text-gray-900">{channel.channel_name}</h3>
              <span
                className={`px-3 py-1 text-xs font-semibold rounded-full ${
                  channel.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : channel.status === 'private'
                    ? 'bg-purple-100 text-purple-800'
                    : channel.status === 'draft'
                    ? 'bg-gray-100 text-gray-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {channel.status}
              </span>
            </div>
            <p className="text-gray-700 mb-3">{channel.channel_description}</p>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-500" />
                <span className="text-gray-600">Owner: {channel.customers?.name || 'Unknown'}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-600">
                  Created: {new Date(channel.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm font-medium"
          >
            {expanded ? 'Hide Details' : 'Show Details'}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="p-6 bg-white border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Access Information */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                Access Information
              </h4>
              <div className="space-y-3">
                <InfoRow
                  label="Access Code"
                  value={channel.access_code}
                  mono
                  copyable
                />
                <InfoRow
                  label="Channel ID"
                  value={channel.id}
                  mono
                  copyable
                />
                <InfoRow
                  label="Customer ID"
                  value={channel.customer_id}
                  mono
                />
              </div>
            </div>

            {/* API & URLs */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                API & URLs
              </h4>
              <div className="space-y-3">
                <InfoRow
                  label="Feed URL"
                  value={channel.feed_url || 'Not generated'}
                  link={channel.feed_url}
                  copyable={!!channel.feed_url}
                />
                <InfoRow
                  label="Package URL"
                  value={channel.package_url || 'Not generated'}
                  link={channel.package_url}
                  copyable={!!channel.package_url}
                />
              </div>
            </div>

            {/* Branding */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                Branding
              </h4>
              <div className="space-y-3">
                <InfoRow
                  label="Subtitle"
                  value={channel.channel_subtitle || 'None'}
                />
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Primary Color</p>
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-8 h-8 rounded border border-gray-300"
                        style={{ backgroundColor: channel.primary_color }}
                      />
                      <span className="text-sm font-mono text-gray-700">
                        {channel.primary_color}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Secondary Color</p>
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-8 h-8 rounded border border-gray-300"
                        style={{ backgroundColor: channel.secondary_color }}
                      />
                      <span className="text-sm font-mono text-gray-700">
                        {channel.secondary_color}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Deployment Info */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                Deployment
              </h4>
              <div className="space-y-3">
                <InfoRow
                  label="Package Generated"
                  value={
                    channel.package_generated_at
                      ? new Date(channel.package_generated_at).toLocaleString()
                      : 'Not generated'
                  }
                />
                <InfoRow
                  label="Deployed"
                  value={
                    channel.deployed_at
                      ? new Date(channel.deployed_at).toLocaleString()
                      : 'Not deployed'
                  }
                />
                <InfoRow
                  label="Last Updated"
                  value={new Date(channel.updated_at || channel.created_at).toLocaleString()}
                />
              </div>
            </div>
          </div>

          {/* Installation Instructions */}
          {channel.access_code && (
            <div className="mt-6 space-y-4">
              {/* Quick Add URL */}
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="text-sm font-semibold text-green-900 mb-2">
                  ⚡ Quick Add to Roku Account
                </h4>
                <p className="text-sm text-green-800 mb-3">
                  Add this private channel directly to your Roku account:
                </p>
                <div className="flex items-center space-x-2">
                  <a
                    href={`https://my.roku.com/add/${channel.access_code}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-center font-medium"
                  >
                    Add Channel to Roku Account
                  </a>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`https://my.roku.com/add/${channel.access_code}`);
                    }}
                    className="px-4 py-2 bg-white border border-green-300 rounded-lg hover:bg-green-50 transition text-sm"
                    title="Copy URL"
                  >
                    Copy URL
                  </button>
                </div>
                <p className="text-xs text-green-700 mt-2">
                  Direct link: <code className="bg-green-100 px-2 py-1 rounded">https://my.roku.com/add/{channel.access_code}</code>
                </p>
              </div>

              {/* Developer Installation */}
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <h4 className="text-sm font-semibold text-purple-900 mb-2">
                  🔧 Developer Installation (Side-loading)
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-purple-800">
                  <li>On your Roku device, go to Settings → System → System Update</li>
                  <li>Go to Settings → Developer → Developer Settings</li>
                  <li>Enable "Developer Mode" and note the device IP address</li>
                  <li>Visit http://[ROKU-IP] in your browser</li>
                  <li>Enter the access code: <code className="px-2 py-1 bg-purple-100 rounded font-mono">{channel.access_code}</code></li>
                  <li>{channel.package_url ? 'Upload the channel package from the Package URL above' : 'Generate the channel package first'}</li>
                </ol>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, mono, link, copyable }: any) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <p className="text-xs text-gray-600 mb-1">{label}</p>
      <div className="flex items-center space-x-2">
        {link ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-sm text-purple-600 hover:text-purple-700 underline break-all ${
              mono ? 'font-mono' : ''
            }`}
          >
            {value}
          </a>
        ) : (
          <p className={`text-sm text-gray-900 ${mono ? 'font-mono' : ''}`}>
            {value}
          </p>
        )}
        {copyable && (
          <button
            onClick={handleCopy}
            className="p-1 hover:bg-gray-100 rounded transition"
            title="Copy to clipboard"
          >
            {copied ? (
              <span className="text-xs text-green-600">✓</span>
            ) : (
              <svg
                className="h-4 w-4 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
