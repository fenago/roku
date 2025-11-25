import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tv, Rocket, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';

export default function QuickStart() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState<{
    accessCode: string;
    channelId: string;
    packageUrl?: string;
  } | null>(null);

  const handleCreate = async () => {
    if (!channelName.trim()) {
      alert('Please enter a channel name');
      return;
    }

    setLoading(true);
    try {
      // Create channel with sensible defaults
      const channel = await api.createChannel({
        name: channelName,
        description: description || `${channelName} - Powered by Roku Channel Platform`,
        categories: ['Entertainment'],
        primary_color: '#6B21A8', // Purple
        secondary_color: '#3B82F6', // Blue
        poster_art_url: null,
        splash_screen_url: null,
      });

      setResult({
        accessCode: channel.access_code,
        channelId: channel.id,
        packageUrl: channel.package_url,
      });
      setStep(2);
    } catch (error: any) {
      console.error('Error creating channel:', error);
      alert(error.message || 'Failed to create channel');
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePackage = async () => {
    if (!result?.channelId) return;

    setLoading(true);
    try {
      const packageData = await api.generatePackage(result.channelId);
      setResult({ ...result, packageUrl: packageData.package_url });
      setStep(3);
    } catch (error: any) {
      console.error('Error generating package:', error);
      alert(error.message || 'Failed to generate package');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Step 1: Channel Details */}
        {step === 1 && (
          <div className="bg-white rounded-2xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
                <Tv className="h-8 w-8 text-purple-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Launch Your Roku Channel
              </h1>
              <p className="text-gray-600">
                Get your channel live in under 2 minutes
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Channel Name *
                </label>
                <input
                  type="text"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-lg"
                  placeholder="My Awesome Channel"
                  autoFocus
                  onKeyPress={(e) => e.key === 'Enter' && handleCreate()}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Tell viewers what your channel is about..."
                />
              </div>

              <button
                onClick={handleCreate}
                disabled={loading || !channelName.trim()}
                className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed text-lg font-semibold"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Creating Channel...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="h-5 w-5" />
                    <span>Create My Channel</span>
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center">
                You can customize colors, artwork, and content later
              </p>
            </div>
          </div>
        )}

        {/* Step 2: Generate Package */}
        {step === 2 && result && (
          <div className="bg-white rounded-2xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Channel Created!
              </h1>
              <p className="text-gray-600">Now let's generate your channel package</p>
            </div>

            <div className="bg-purple-50 rounded-lg p-6 mb-6">
              <div className="text-center">
                <div className="text-sm text-gray-600 mb-1">Your Access Code</div>
                <div className="text-4xl font-bold text-purple-600 font-mono tracking-wider">
                  {result.accessCode}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Save this code - you'll need it to add the channel to your Roku
                </p>
              </div>
            </div>

            <button
              onClick={handleGeneratePackage}
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed text-lg font-semibold"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Generating Package...</span>
                </>
              ) : (
                <>
                  <Rocket className="h-5 w-5" />
                  <span>Generate Channel Package</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && result && (
          <div className="bg-white rounded-2xl p-8 shadow-2xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4 animate-bounce">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                You're All Set!
              </h1>
              <p className="text-gray-600">Your Roku channel is ready to deploy</p>
            </div>

            <div className="space-y-6">
              {/* Access Code */}
              <div className="bg-purple-50 rounded-lg p-6">
                <div className="text-center">
                  <div className="text-sm text-gray-600 mb-1">Access Code</div>
                  <div className="text-3xl font-bold text-purple-600 font-mono tracking-wider">
                    {result.accessCode}
                  </div>
                </div>
              </div>

              {/* Quick Add to Roku */}
              <a
                href={`https://my.roku.com/add/${result.accessCode}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-2 w-full px-6 py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg transition text-lg font-semibold"
              >
                <Rocket className="h-5 w-5" />
                <span>Add Channel to Roku Account</span>
              </a>

              {/* Download Package */}
              {result.packageUrl && (
                <a
                  href={result.packageUrl}
                  download
                  className="flex items-center justify-center space-x-2 w-full px-6 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition font-semibold"
                >
                  <Rocket className="h-5 w-5" />
                  <span>Download Channel Package</span>
                </a>
              )}

              {/* Instructions */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-bold text-gray-900 mb-3">How to Add Your Channel:</h3>
                <ol className="space-y-2 text-sm text-gray-700">
                  <li className="flex">
                    <span className="font-bold text-purple-600 mr-2">1.</span>
                    <span>
                      On your Roku device, go to <strong>Settings → System → System
                      update → Check now</strong>
                    </span>
                  </li>
                  <li className="flex">
                    <span className="font-bold text-purple-600 mr-2">2.</span>
                    <span>
                      Visit{' '}
                      <a
                        href={`https://my.roku.com/add/${result.accessCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-600 underline"
                      >
                        my.roku.com/add/{result.accessCode}
                      </a>
                    </span>
                  </li>
                  <li className="flex">
                    <span className="font-bold text-purple-600 mr-2">3.</span>
                    <span>Sign in and click "Add Channel"</span>
                  </li>
                  <li className="flex">
                    <span className="font-bold text-purple-600 mr-2">4.</span>
                    <span>
                      Your channel will appear on your Roku within a few minutes!
                    </span>
                  </li>
                </ol>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => navigate('/dashboard/content')}
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition font-semibold"
                >
                  Add Content
                </button>
                <button
                  onClick={() => navigate('/dashboard/channels')}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition font-semibold"
                >
                  View Channels
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
