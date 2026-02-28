import React from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from "./components/ui/sonner";

import UserLogin from "./pages/UserLogin";
import UserSignup from "./pages/UserSignup";
import AdminLogin from "./pages/AdminLogin";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import MapPage from "./pages/MapPage";
import MapDemo from "./pages/MapDemo";
import SOSHistory from "./pages/SOSHistory";
import DevicesPage from "./pages/DevicesPage";
import AdminVideos from "./pages/AdminVideos";
import AdminAlerts from "./pages/AdminAlerts";
import AdminDevices from "./pages/AdminDevices";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<UserLogin />} />
          <Route path="/signup" element={<UserSignup />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/map-demo" element={<MapDemo />} />
          <Route path="/history" element={<SOSHistory />} />
          <Route path="/devices" element={<DevicesPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/videos" element={<AdminVideos />} />
          <Route path="/admin/alerts" element={<AdminAlerts />} />
          <Route path="/admin/devices" element={<AdminDevices />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </AuthProvider>
  );
}

export default App;
