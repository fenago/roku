import { CheckCircle, Tv, Video, BarChart3, Rocket, Code, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Tv className="h-8 w-8 text-purple-400" />
              <h1 className="text-2xl font-bold text-white">Roku Channel Platform</h1>
            </div>
            <div className="flex space-x-4">
              <Link to="/login" className="px-4 py-2 text-white hover:text-purple-300 transition">
                Sign In
              </Link>
              <Link to="/signup" className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-extrabold text-white mb-6">
            Build Your Own Roku Channel
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              In Under 2 Minutes
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
            No coding required. No complicated setup. Just enter your channel name and you're live.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/signup"
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white text-lg font-bold rounded-lg transition transform hover:scale-105"
            >
              Start Free Trial
            </Link>
            <a
              href="#how-it-works"
              className="px-8 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/30 hover:bg-white/20 text-white text-lg font-bold rounded-lg transition"
            >
              See How It Works
            </a>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <StatusCard
            icon={<CheckCircle className="h-6 w-6" />}
            title="Backend API"
            status="Complete"
            description="5 route modules with auth, channels, content, feed & analytics"
          />
          <StatusCard
            icon={<CheckCircle className="h-6 w-6" />}
            title="Database Schema"
            status="Complete"
            description="7 tables with RLS policies and automated triggers"
          />
          <StatusCard
            icon={<CheckCircle className="h-6 w-6" />}
            title="Roku Template"
            status="Complete"
            description="BrightScript channel with grid, player & details screen"
          />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Tv className="h-8 w-8 text-purple-400" />}
            title="Instant Deployment"
            description="Generate and deploy private Roku channels in minutes"
          />
          <FeatureCard
            icon={<Video className="h-8 w-8 text-purple-400" />}
            title="Content Management"
            description="Upload, organize, and manage your video library easily"
          />
          <FeatureCard
            icon={<BarChart3 className="h-8 w-8 text-purple-400" />}
            title="Analytics Dashboard"
            description="Track views, engagement, and audience insights"
          />
          <FeatureCard
            icon={<Rocket className="h-8 w-8 text-purple-400" />}
            title="Dynamic Updates"
            description="Update content without redeploying your channel"
          />
          <FeatureCard
            icon={<Code className="h-8 w-8 text-purple-400" />}
            title="API Access"
            description="Full REST API for programmatic access"
          />
          <FeatureCard
            icon={<Database className="h-8 w-8 text-purple-400" />}
            title="Multi-Tenant"
            description="Secure isolation with row-level security"
          />
        </div>

        <div id="how-it-works" className="mt-20 mb-16">
          <h3 className="text-3xl font-bold text-white text-center mb-12">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                1
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Sign Up</h4>
              <p className="text-gray-300">Create your free account in seconds</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                2
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Name Your Channel</h4>
              <p className="text-gray-300">Enter your channel name and description</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                3
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Launch!</h4>
              <p className="text-gray-300">Get your access code and add to Roku instantly</p>
            </div>
          </div>
        </div>

        <div className="mt-20 text-center">
          <h3 className="text-2xl font-bold text-white mb-8">Built With Modern Technology</h3>
          <div className="flex flex-wrap justify-center gap-4">
            <TechBadge name="React + TypeScript" />
            <TechBadge name="Node.js + Express" />
            <TechBadge name="Supabase" />
            <TechBadge name="TailwindCSS" />
            <TechBadge name="BrightScript" />
            <TechBadge name="PostgreSQL" />
          </div>
        </div>

        <div className="mt-16 bg-green-500/10 border border-green-500/30 rounded-xl p-6">
          <h4 className="text-green-300 font-semibold text-lg mb-2 flex items-center">
            <CheckCircle className="h-5 w-5 mr-2" /> Platform Ready!
          </h4>
          <p className="text-gray-300 mb-2">
            ✅ Backend API running on localhost:3000
          </p>
          <p className="text-gray-300 mb-2">
            ✅ Database schema applied to Supabase
          </p>
          <p className="text-gray-300">
            ✅ Authentication system configured
          </p>
        </div>
      </main>

      <footer className="border-t border-white/10 bg-black/20 backdrop-blur-lg mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-400">
            <p>Roku Channel Platform • Built for Content Creators</p>
            <p className="text-sm mt-2">Backend: localhost:3000 • Frontend: localhost:5173</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatusCard({ icon, title, status, description }: any) {
  return (
    <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-6 hover:border-purple-500/50 transition">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2 text-green-400">
          {icon}
          <span className="font-semibold">{status}</span>
        </div>
      </div>
      <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
    </div>
  );
}

function FeatureCard({ icon, title, description }: any) {
  return (
    <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-6 hover:border-purple-500/50 transition">
      <div className="mb-4">{icon}</div>
      <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
    </div>
  );
}

function TechBadge({ name }: { name: string }) {
  return (
    <span className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm font-medium">
      {name}
    </span>
  );
}
