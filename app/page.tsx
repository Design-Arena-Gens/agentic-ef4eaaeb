'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';

interface VideoUpload {
  id: string;
  title: string;
  description: string;
  videoId?: string;
  status: 'pending' | 'generating' | 'uploading' | 'completed' | 'failed';
  timestamp: string;
  error?: string;
}

export default function Home() {
  const [uploads, setUploads] = useState<VideoUpload[]>([]);
  const [loading, setLoading] = useState(false);
  const [manualTopic, setManualTopic] = useState('');

  useEffect(() => {
    fetchUploads();
  }, []);

  const fetchUploads = async () => {
    try {
      const response = await fetch('/api/uploads');
      if (response.ok) {
        const data = await response.json();
        setUploads(data.uploads || []);
      }
    } catch (error) {
      console.error('Error fetching uploads:', error);
    }
  };

  const triggerManualUpload = async () => {
    if (!manualTopic.trim()) {
      alert('Please enter a video topic');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ topic: manualTopic }),
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Video generation started: ${data.title}`);
        setManualTopic('');
        fetchUploads();
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      alert('Failed to trigger upload');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      case 'generating':
      case 'uploading':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            🎥 YouTube Viral Agent
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Automated daily viral video generation and uploads
          </p>
        </header>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
            Manual Upload Trigger
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Generate and upload a video on-demand with a custom topic
          </p>
          <div className="flex gap-4">
            <input
              type="text"
              value={manualTopic}
              onChange={(e) => setManualTopic(e.target.value)}
              placeholder="Enter video topic (e.g., 'Top 10 Amazing Life Hacks')"
              className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none dark:bg-gray-700 dark:text-white"
              disabled={loading}
            />
            <button
              onClick={triggerManualUpload}
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
            >
              {loading ? 'Generating...' : 'Generate Video'}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
              Upload History
            </h2>
            <button
              onClick={fetchUploads}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition"
            >
              Refresh
            </button>
          </div>

          {uploads.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No uploads yet</p>
              <p className="text-sm mt-2">Videos are automatically generated daily at midnight UTC</p>
            </div>
          ) : (
            <div className="space-y-4">
              {uploads.map((upload) => (
                <div
                  key={upload.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                        {upload.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                        {upload.description.substring(0, 150)}...
                      </p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-500">
                          {format(new Date(upload.timestamp), 'PPpp')}
                        </span>
                        <span className={`font-semibold ${getStatusColor(upload.status)}`}>
                          {upload.status.toUpperCase()}
                        </span>
                      </div>
                      {upload.videoId && (
                        <a
                          href={`https://youtube.com/watch?v=${upload.videoId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-3 text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Watch on YouTube →
                        </a>
                      )}
                      {upload.error && (
                        <p className="mt-2 text-red-600 text-sm">Error: {upload.error}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 bg-blue-50 dark:bg-blue-900/30 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-3 text-blue-900 dark:text-blue-100">
            ℹ️ How It Works
          </h3>
          <ul className="space-y-2 text-blue-800 dark:text-blue-200 text-sm">
            <li>• Automated daily video generation at midnight UTC via cron job</li>
            <li>• AI-powered viral topic selection and script generation</li>
            <li>• Automatic video creation with voiceover and visuals</li>
            <li>• Direct upload to YouTube with optimized metadata</li>
            <li>• Manual trigger available for custom topics anytime</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
