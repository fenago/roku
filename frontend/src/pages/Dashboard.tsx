import { useEffect, useState } from 'react';
import { useAuth } from '../lib/auth';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Tv, Home, Video, BarChart3, Settings, LogOut, Plus, Shield } from 'lucide-react';
import supabase from '../lib/supabase';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdmin();
  }, [user]);

  const checkAdmin = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('customers')
      .select('role')
      .eq('user_id', user.id)
      .single();

    setIsAdmin(data?.role === 'admin');
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-gradient-to-b from-purple-900 to-indigo-900 text-white">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-8">
            <Tv className="h-8 w-8 text-purple-300" />
            <h1 className="text-xl font-bold">Roku Platform</h1>
          </div>

          <nav className="space-y-2">
            <NavLink to="/dashboard" icon={<Home className="h-5 w-5" />} label="Home" />
            <NavLink to="/dashboard/channels" icon={<Tv className="h-5 w-5" />} label="Channels" />
            <NavLink to="/dashboard/content" icon={<Video className="h-5 w-5" />} label="Content" />
            <NavLink to="/dashboard/analytics" icon={<BarChart3 className="h-5 w-5" />} label="Analytics" />
            <NavLink to="/dashboard/settings" icon={<Settings className="h-5 w-5" />} label="Settings" />
            {isAdmin && (
              <>
                <div className="my-4 border-t border-white/20"></div>
                <NavLink to="/admin" icon={<Shield className="h-5 w-5" />} label="Admin Panel" />
              </>
            )}
          </nav>

          <div className="mt-8">
            <Link
              to="/dashboard/channels/new"
              className="flex items-center justify-center space-x-2 w-full py-3 bg-purple-600 hover:bg-purple-700 rounded-lg transition"
            >
              <Plus className="h-5 w-5" />
              <span className="font-semibold">New Channel</span>
            </Link>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/10">
          <div className="mb-4">
            <p className="text-sm text-gray-300">{user?.email}</p>
            <p className="text-xs text-gray-400">Starter Plan</p>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center space-x-2 text-gray-300 hover:text-white transition"
          >
            <LogOut className="h-5 w-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        <Outlet />
      </main>
    </div>
  );
}

function NavLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-white/10 transition"
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}
