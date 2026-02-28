import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Card } from '../components/ui/card';
import { MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapDemo = () => {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setPosition([pos.coords.latitude, pos.coords.longitude]);
          setError(null);
        },
        (err) => {
          // If geolocation fails, use a default location (San Francisco)
          setPosition([37.7749, -122.4194]);
          setError('Using default location (San Francisco)');
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    } else {
      // If geolocation not supported, use default location
      setPosition([37.7749, -122.4194]);
      setError('Geolocation not supported. Showing San Francisco.');
    }
  }, []);

  return (
    <div className=\"min-h-screen bg-gradient-to-br from-white via-pink-50 to-rose-100 py-12 px-4\">
      <div className=\"max-w-7xl mx-auto\">
        <div className=\"text-center mb-8\">
          <div className=\"flex items-center justify-center gap-2 mb-4\">
            <MapPin className=\"w-8 h-8 text-rose-600\" />
            <h1 className=\"text-4xl font-bold text-slate-900\" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Live Map Demo
            </h1>
          </div>
          <p className=\"text-slate-600\">CampusShield Location Tracking</p>
        </div>

        <Card className=\"bg-white border border-pink-100 shadow-lg rounded-2xl overflow-hidden\">
          {error && (
            <div className=\"p-4 bg-yellow-50 border-b border-yellow-200 text-yellow-800\">
              {error}
            </div>
          )}
          
          {position ? (
            <div className=\"h-[600px]\" data-testid=\"map-demo-container\">
              <MapContainer
                center={position}
                zoom={16}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> contributors'
                  url=\"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png\"
                />
                <Marker position={position}>
                  <Popup>
                    Your location<br />
                    {position[0].toFixed(4)}, {position[1].toFixed(4)}
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          ) : (
            <div className=\"h-[600px] flex items-center justify-center\">
              <div className=\"text-center\">
                <div className=\"animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto mb-4\"></div>
                <p className=\"text-slate-600\">Loading map...</p>
              </div>
            </div>
          )}
        </Card>

        <div className=\"mt-8 text-center\">
          <p className=\"text-slate-600\">
            This map uses Leaflet.js with OpenStreetMap tiles.
            <br />
            The marker shows your current location or a default location if geolocation is unavailable.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MapDemo;
