import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { ArrowLeft, Video, Download, Play } from 'lucide-react';
import { adminAPI, videoAPI } from '../services/api';

const AdminVideos = () => {
  const { admin } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!admin) {
      navigate('/admin/login');
    } else {
      loadVideos();
    }
  }, [admin, navigate]);

  const loadVideos = async () => {
    try {
      const response = await adminAPI.getVideos();
      setVideos(response.data);
    } catch (error) {
      console.error('Error loading videos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-rose-100">
      <div className="bg-white border-b border-pink-100 shadow-sm px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <Button
            onClick={() => navigate('/admin/dashboard')}
            variant="outline"
            className="border-rose-300 text-rose-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-rose-600" />
            <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              All Videos
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <Card className="bg-white border border-pink-100 shadow-sm p-6">
          {loading ? (
            <p className="text-center text-slate-600 py-8">Loading videos...</p>
          ) : videos.length > 0 ? (
            <div className="space-y-4">
              {videos.map((video) => (
                <div
                  key={video.id}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center"
                >
                  <div>
                    <h3 className="font-semibold text-slate-900">{video.user_name}</h3>
                    <p className="text-sm text-slate-600">{video.filename}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(video.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => window.open(videoAPI.download(video.filename), '_blank')}
                      variant="outline"
                      className="border-rose-300 text-rose-600"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Play
                    </Button>
                    <Button
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = videoAPI.download(video.filename);
                        a.download = video.filename;
                        a.click();
                      }}
                      className="bg-rose-600 hover:bg-rose-700 text-white"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-600 py-8">No videos recorded</p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AdminVideos;
