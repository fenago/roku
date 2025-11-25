import { CheckCircle, Tv, Video, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardHome() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Your Dashboard</h1>
        <p className="text-gray-600">Manage your Roku channels and content from here</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <StatCard icon={<Tv />} title="Channels" value="0" color="purple" />
        <StatCard icon={<Video />} title="Videos" value="0" color="blue" />
        <StatCard icon={<BarChart3 />} title="Total Views" value="0" color="green" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Get Started</h2>
        <div className="space-y-4">
          <Step
            number={1}
            title="Create Your First Channel"
            description="Set up your Roku channel with custom branding and colors"
            action={
              <Link
                to="/dashboard/channels/new"
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg inline-block"
              >
                Create Channel
              </Link>
            }
          />
          <Step
            number={2}
            title="Upload Content"
            description="Add videos to your content library"
            action={
              <Link
                to="/dashboard/content"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg inline-block"
              >
                Add Content
              </Link>
            }
          />
          <Step
            number={3}
            title="Generate & Deploy"
            description="Generate your channel package and deploy to Roku"
            completed={false}
          />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, color }: any) {
  const colorClasses = {
    purple: 'bg-purple-500',
    blue: 'bg-blue-500',
    green: 'bg-green-500',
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

function Step({ number, title, description, action, completed }: any) {
  return (
    <div className="flex items-start space-x-4">
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          completed ? 'bg-green-500' : 'bg-gray-200'
        }`}
      >
        {completed ? (
          <CheckCircle className="h-5 w-5 text-white" />
        ) : (
          <span className="text-sm font-semibold text-gray-700">{number}</span>
        )}
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-gray-600 text-sm mb-2">{description}</p>
        {action && <div>{action}</div>}
      </div>
    </div>
  );
}
