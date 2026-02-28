import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { ArrowLeft, AlertTriangle, MapPin, Clock } from 'lucide-react';
import { sosAPI } from '../services/api';

const SOSHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      loadHistory();
    }
  }, [user, navigate]);

  const loadHistory = async () => {
    try {
      const response = await sosAPI.getHistory();
      setAlerts(response.data);
    } catch (error) {
      console.error('Error loading history:', error);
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
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              SOS History
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <Card className="bg-white border border-pink-100 shadow-sm p-6">
          {loading ? (
            <p className="text-center text-slate-600 py-8">Loading history...</p>
          ) : alerts.length > 0 ? (
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  data-testid={`history-alert-${alert.id}`}
                  className={`p-4 rounded-xl border ${
                    alert.status === 'ACTIVE' 
                      ? 'bg-red-50 border-red-200' 
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          alert.status === 'ACTIVE' 
                            ? 'bg-red-600 text-white' 
                            : 'bg-green-600 text-white'
                        }`}>
                          {alert.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-slate-600 mb-1">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">
                          {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-slate-600">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">
                          {new Date(alert.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    
                    <Button
                      onClick={() => window.open(
                        `/map?lat=${alert.latitude}&lng=${alert.longitude}`,
                        '_blank'
                      )}
                      variant="outline"
                      className="border-rose-300 text-rose-600"
                    >
                      View on Map
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-600 py-8">No SOS alerts in history</p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default SOSHistory;
