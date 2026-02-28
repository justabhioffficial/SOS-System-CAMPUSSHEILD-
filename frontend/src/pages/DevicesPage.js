import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { ArrowLeft, Smartphone, CheckCircle, Circle } from 'lucide-react';
import { deviceAPI } from '../services/api';

const DevicesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      loadDevices();
    }
  }, [user, navigate]);

  const loadDevices = async () => {
    try {
      const response = await deviceAPI.getList();
      setDevices(response.data);
    } catch (error) {
      console.error('Error loading devices:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-rose-100">
      <div className="bg-white border-b border-pink-100 shadow-sm px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <Button
            onClick={() => navigate('/dashboard')}
            variant="outline"
            data-testid="back-button"
            className="border-rose-300 text-rose-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-rose-600" />
            <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Connected Devices
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <Card className="bg-white border border-pink-100 shadow-sm p-6">
          {loading ? (
            <p className="text-center text-slate-600 py-8">Loading devices...</p>
          ) : devices.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {devices.map((device) => (
                <div
                  key={device.id}
                  data-testid={`device-${device.id}`}
                  className="p-4 bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-100 rounded-xl"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{device.device_name}</h3>
                      <p className="text-sm text-slate-600 capitalize">{device.device_type}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {device.status === 'connected' ? (
                        <>
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="text-sm font-semibold text-green-600">Connected</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-5 h-5 text-slate-400" />
                          <span className="text-sm font-semibold text-slate-400">Disconnected</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-600 mb-4">No devices connected</p>
              <Button
                onClick={loadDevices}
                className="bg-rose-600 hover:bg-rose-700 text-white rounded-full"
              >
                Simulate Devices
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DevicesPage;
