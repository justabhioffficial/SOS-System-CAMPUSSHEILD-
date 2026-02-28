import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { ArrowLeft, AlertTriangle, MapPin, Clock, CheckCircle } from 'lucide-react';
import { adminAPI } from '../services/api';
import { toast } from 'sonner';

const AdminAlerts = () => {
  const { admin } = useAuth();
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all'); // all, active, resolved
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!admin) {
      navigate('/admin/login');
    } else {
      loadAlerts();
    }
  }, [admin, navigate]);

  const loadAlerts = async () => {
    try {
      const response = await adminAPI.getAllAlerts();
      setAlerts(response.data);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (alertId) => {
    try {
      await adminAPI.resolveAlert(alertId);
      toast.success('Alert resolved');
      loadAlerts();
    } catch (error) {
      toast.error('Failed to resolve alert');
    }
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'active') return alert.status === 'ACTIVE';
    if (filter === 'resolved') return alert.status === 'RESOLVED';
    return true;
  });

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
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              All Alerts
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-3 mb-6">
          <Button
            onClick={() => setFilter('all')}
            variant={filter === 'all' ? 'default' : 'outline'}
            className={filter === 'all' ? 'bg-rose-600 text-white' : 'border-rose-300 text-rose-600'}
          >
            All ({alerts.length})
          </Button>
          <Button
            onClick={() => setFilter('active')}
            variant={filter === 'active' ? 'default' : 'outline'}
            className={filter === 'active' ? 'bg-red-600 text-white' : 'border-red-300 text-red-600'}
          >
            Active ({alerts.filter(a => a.status === 'ACTIVE').length})
          </Button>
          <Button
            onClick={() => setFilter('resolved')}
            variant={filter === 'resolved' ? 'default' : 'outline'}
            className={filter === 'resolved' ? 'bg-green-600 text-white' : 'border-green-300 text-green-600'}
          >
            Resolved ({alerts.filter(a => a.status === 'RESOLVED').length})
          </Button>
        </div>

        <Card className="bg-white border border-pink-100 shadow-sm p-6">
          {loading ? (
            <p className="text-center text-slate-600 py-8">Loading alerts...</p>
          ) : filteredAlerts.length > 0 ? (
            <div className="space-y-4">
              {filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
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
                      
                      <h3 className="font-semibold text-slate-900 mb-1">{alert.user_name}</h3>
                      <p className="text-sm text-slate-600 mb-1">Phone: {alert.user_phone}</p>
                      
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
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={() => window.open(
                          `/map?lat=${alert.latitude}&lng=${alert.longitude}`,
                          '_blank'
                        )}
                        variant="outline"
                        className="border-rose-300 text-rose-600"
                      >
                        View Map
                      </Button>
                      {alert.status === 'ACTIVE' && (
                        <Button
                          onClick={() => handleResolve(alert.id)}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Resolve
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-600 py-8">No alerts found</p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AdminAlerts;
