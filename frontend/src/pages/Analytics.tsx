import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, Eye, Clock, Video } from 'lucide-react';
import api from '../lib/api';

export default function Analytics() {
  const [stats, setStats] = useState({
    totalViews: 0,
    totalWatchTime: 0,
    activeUsers: 0,
    topContent: [],
    recentActivity: []
  });
  const [channels, setChannels] = useState<any[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedChannel]);

  const loadData = async () => {
    try {
      setLoading(true);
      const channelsData = await api.getChannels();
      setChannels(channelsData);

      // TODO: Implement analytics API endpoint
      // For now, showing placeholder data
      setStats({
        totalViews: 12547,
        totalWatchTime: 8923,
        activeUsers: 342,
        topContent: [
          { id: 1, title: 'Getting Started Tutorial', views: 2341, watchTime: 1245 },
          { id: 2, title: 'Advanced Features', views: 1823, watchTime: 982 },
          { id: 3, title: 'Tips & Tricks', views: 1456, watchTime: 756 },
        ],
        recentActivity: [
          { id: 1, action: 'Video viewed', content: 'Getting Started Tutorial', time: '2 hours ago' },
          { id: 2, action: 'Channel accessed', content: 'Main Channel', time: '5 hours ago' },
          { id: 3, action: 'Content uploaded', content: 'New Tutorial', time: '1 day ago' },
        ]
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatWatchTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">Track your channel performance and viewer engagement</p>
        </div>
        <select
          value={selectedChannel}
          onChange={(e) => setSelectedChannel(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="all">All Channels</option>
          {channels.map((channel) => (
            <option key={channel.id} value={channel.id}>
              {channel.channel_name}
            </option>
          ))}
        </select>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          icon={<Eye className="h-6 w-6" />}
          title="Total Views"
          value={stats.totalViews.toLocaleString()}
          change="+12.5%"
          changeType="positive"
          color="blue"
        />
        <StatCard
          icon={<Clock className="h-6 w-6" />}
          title="Watch Time"
          value={formatWatchTime(stats.totalWatchTime)}
          change="+8.2%"
          changeType="positive"
          color="green"
        />
        <StatCard
          icon={<Users className="h-6 w-6" />}
          title="Active Users"
          value={stats.activeUsers.toLocaleString()}
          change="+5.7%"
          changeType="positive"
          color="purple"
        />
        <StatCard
          icon={<TrendingUp className="h-6 w-6" />}
          title="Engagement Rate"
          value="68%"
          change="+3.1%"
          changeType="positive"
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Content */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <Video className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Top Content</h2>
          </div>
          <div className="space-y-4">
            {stats.topContent.map((item: any, index: number) => (
              <div key={item.id} className="flex items-center justify-between pb-4 border-b border-gray-100 last:border-0">
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-semibold">{index + 1}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{item.title}</p>
                    <p className="text-sm text-gray-500">{formatWatchTime(item.watchTime)} watch time</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{item.views.toLocaleString()}</p>
                  <p className="text-sm text-gray-500">views</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <BarChart3 className="h-6 w-6 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
          </div>
          <div className="space-y-4">
            {stats.recentActivity.map((activity: any) => (
              <div key={activity.id} className="flex items-start space-x-4 pb-4 border-b border-gray-100 last:border-0">
                <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{activity.action}</p>
                  <p className="text-sm text-gray-600">{activity.content}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart Placeholder */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Views Over Time</h2>
        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
          <div className="text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">Chart visualization coming soon</p>
            <p className="text-sm text-gray-500">Integrate with charting library for detailed analytics</p>
          </div>
        </div>
      </div>

      {/* Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Analytics data is currently showing sample data.
          Full analytics tracking will be implemented with the analytics events table and Roku channel integration.
        </p>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, change, changeType, color }: any) {
  const colorClasses: any = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  const changeColor = changeType === 'positive' ? 'text-green-600' : 'text-red-600';

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className={`inline-flex p-3 rounded-lg ${colorClasses[color]} text-white mb-4`}>
        {icon}
      </div>
      <p className="text-gray-600 text-sm mb-1">{title}</p>
      <div className="flex items-end justify-between">
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        <span className={`text-sm font-semibold ${changeColor}`}>{change}</span>
      </div>
    </div>
  );
}
