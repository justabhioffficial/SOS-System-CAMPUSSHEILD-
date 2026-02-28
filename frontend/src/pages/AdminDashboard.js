import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { ShieldCheck, Users, AlertTriangle, Video, Smartphone, LogOut, Bell } from 'lucide-react';
import { adminAPI } from '../services/api';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [alertSound] = useState(new Audio('/alert.mp3'));

  useEffect(() => {
    if (!admin) {
      navigate('/admin/login');
    } else {
      loadData();
      const interval = setInterval(loadData, 5000);
      return () => clearInterval(interval);
    }
  }, [admin, navigate]);

  const loadData = async () => {
    try {
      const [statsRes, alertsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getActiveAlerts()
      ]);
      
      const prevAlertCount = activeAlerts.length;
      setStats(statsRes.data);
      setActiveAlerts(alertsRes.data);
      
      // Play alert sound if new alerts
      if (alertsRes.data.length > prevAlertCount && alertsRes.data.length > 0) {
        alertSound.play().catch(() => {});
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    }
  };

  const handleResolve = async (alertId) => {
    try {
      await adminAPI.resolveAlert(alertId);
      toast.success('Alert resolved');
      loadData();
    } catch (error) {
      toast.error('Failed to resolve alert');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-pink-50 to-rose-100">
      {/* Header */}
      <div className="bg-white border-b border-pink-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rose-600 rounded-full flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>Admin Portal</h1>
              <p className="text-sm text-slate-600">CampusShield Control Center</p>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            variant="outline"
            data-testid="admin-logout-button"
            className="border-rose-300 text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border border-pink-100 shadow-sm p-6">
            <Users className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-3xl font-bold text-slate-900">{stats?.total_users || 0}</h3>
            <p className="text-sm text-slate-600 mt-1">Total Users</p>
          </Card>

          <Card className="bg-white border border-pink-100 shadow-sm p-6">
            <AlertTriangle className="w-10 h-10 text-red-600 mb-3" />
            <h3 className="text-3xl font-bold text-slate-900">{stats?.active_alerts || 0}</h3>
            <p className="text-sm text-slate-600 mt-1">Active Alerts</p>
          </Card>

          <Card className="bg-white border border-pink-100 shadow-sm p-6">
            <Video className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-3xl font-bold text-slate-900">{stats?.total_videos || 0}</h3>
            <p className="text-sm text-slate-600 mt-1">Videos Recorded</p>
          </Card>

          <Card className="bg-white border border-pink-100 shadow-sm p-6">
            <Smartphone className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-3xl font-bold text-slate-900">{stats?.total_devices || 0}</h3>
            <p className="text-sm text-slate-600 mt-1">Connected Devices</p>
          </Card>
        </div>

        {/* Active Alerts */}
        <Card className="bg-white border border-pink-100 shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Active SOS Alerts
            </h3>
            {activeAlerts.length > 0 && (
              <div className="flex items-center gap-2 text-red-600 animate-pulse">
                <Bell className="w-5 h-5" />
                <span className="font-semibold">{activeAlerts.length} Active</span>
              </div>
            )}
          </div>

          {activeAlerts.length > 0 ? (
            <div className="space-y-4">
              {activeAlerts.map((alert) => (
                <div
                  key={alert.id}
                  data-testid={`alert-${alert.id}`}
                  className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-xl"
                >
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900">{alert.user_name}</h4>
                    <p className="text-sm text-slate-600">Phone: {alert.user_phone}</p>
                    <p className="text-sm text-slate-600">
                      Location: {alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(alert.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => window.open(`/map?alert=${alert.id}`, '_blank')}
                      variant="outline"
                      className="border-rose-300 text-rose-600"
                    >
                      View Map
                    </Button>
                    <Button
                      onClick={() => handleResolve(alert.id)}
                      data-testid={`resolve-${alert.id}`}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      Resolve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-600 py-8">No active alerts</p>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card
            onClick={() => navigate('/admin/alerts')}
            className="bg-white border border-pink-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-6"
          >
            <AlertTriangle className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-lg font-semibold text-slate-900">All Alerts</h3>
            <p className="text-sm text-slate-600 mt-1">View complete history</p>
          </Card>

          <Card
            onClick={() => navigate('/admin/videos')}
            className="bg-white border border-pink-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-6"
          >
            <Video className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-lg font-semibold text-slate-900">Videos</h3>
            <p className="text-sm text-slate-600 mt-1">Review recordings</p>
          </Card>

          <Card
            onClick={() => navigate('/admin/devices')}
            className="bg-white border border-pink-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-6"
          >
            <Smartphone className="w-10 h-10 text-rose-600 mb-3" />
            <h3 className="text-lg font-semibold text-slate-900">Devices</h3>
            <p className="text-sm text-slate-600 mt-1">Monitor all devices</p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
