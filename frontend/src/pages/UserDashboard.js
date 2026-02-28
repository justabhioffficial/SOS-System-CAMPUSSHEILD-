import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Shield, Video, MapPin, Smartphone, AlertTriangle, LogOut, Siren } from 'lucide-react';
import SOSButton from '../components/SOSButton';
import VideoRecorder from '../components/VideoRecorder';
import AIStatus from '../components/AIStatus';
import { deviceAPI } from '../services/api';
import { toast } from 'sonner';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [showVideoRecorder, setShowVideoRecorder] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      loadDevices();
    }
  }, [user, navigate]);

  const loadDevices = async () => {
    try {
      const response = await deviceAPI.simulate();
      setDevices(response.data);
    } catch (error) {
      console.error('Error loading devices:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-rose-100">
      {/* Header */}
      <div className="bg-white border-b border-pink-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-600 rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>CampusShield</h1>
              <p className="text-sm text-slate-600">Welcome, {user?.name}</p>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            data-testid="logout-button"
            className="border-rose-300 text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Quick Actions */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card
            data-testid="map-card"
            className="bg-white border border-pink-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-6"
            onClick={() => navigate('/map')}
          >
            <MapPin className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-lg font-semibold text-slate-900">Live Location</h3>
            <p className="text-sm text-slate-600 mt-1">Track your location</p>
          </Card>

          <Card
            data-testid="video-card"
            className="bg-white border border-pink-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-6"
            onClick={() => setShowVideoRecorder(true)}
          >
            <Video className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-lg font-semibold text-slate-900">Record Video</h3>
            <p className="text-sm text-slate-600 mt-1">Capture evidence</p>
          </Card>

          <Card
            data-testid="history-card"
            className="bg-white border border-pink-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-6"
            onClick={() => navigate('/history')}
          >
            <AlertTriangle className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-lg font-semibold text-slate-900">SOS History</h3>
            <p className="text-sm text-slate-600 mt-1">View past alerts</p>
          </Card>

          <Card
            data-testid="devices-card"
            className="bg-white border border-pink-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-6"
            onClick={() => navigate('/devices')}
          >
            <Smartphone className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-lg font-semibold text-slate-900">Devices</h3>
            <p className="text-sm text-slate-600 mt-1">{devices.length} connected</p>
          </Card>
        </div>

        {/* AI Status and Info */}
        <div className="grid md:grid-cols-2 gap-6">
          <AIStatus />

          <Card className="bg-white border border-pink-100 shadow-sm p-6">
            <h3 className="text-xl font-semibold text-slate-900 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Emergency Contacts
            </h3>
            {user?.emergency_contacts && user.emergency_contacts.length > 0 ? (
              <div className="space-y-3">
                {user.emergency_contacts.map((contact, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-pink-50 rounded-xl">
                    <div>
                      <p className="font-medium text-slate-900">{contact.name}</p>
                      <p className="text-sm text-slate-600">{contact.relation}</p>
                    </div>
                    <p className="text-rose-600 font-semibold">{contact.phone}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-600">No emergency contacts added</p>
            )}
          </Card>
        </div>
      </div>

      {/* SOS Button - Always Visible */}
      <SOSButton />

      {/* Video Recorder Modal */}
      {showVideoRecorder && (
        <VideoRecorder onClose={() => setShowVideoRecorder(false)} />
      )}
    </div>
  );
};

export default UserDashboard;
