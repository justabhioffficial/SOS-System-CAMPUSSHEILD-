import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { aiAPI } from '../services/api';
import { Shield, AlertTriangle } from 'lucide-react';

const AIStatus = () => {
  const [aiStatus, setAiStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAIStatus();
    const interval = setInterval(loadAIStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadAIStatus = async () => {
    try {
      const response = await aiAPI.getStatus();
      setAiStatus(response.data);
    } catch (error) {
      console.error('Error loading AI status:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="bg-white border border-pink-100 shadow-sm p-6">
        <p className="text-slate-600">Loading AI status...</p>
      </Card>
    );
  }

  const isThreat = aiStatus?.status === 'THREAT';

  return (
    <Card className={`border shadow-sm p-6 ${
      isThreat ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
    }`}>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
            AI Threat Detection
          </h3>
          <div className="flex items-center gap-2 mb-3">
            {isThreat ? (
              <AlertTriangle className="w-6 h-6 text-red-600" />
            ) : (
              <Shield className="w-6 h-6 text-green-600" />
            )}
            <span className={`text-2xl font-bold ${
              isThreat ? 'text-red-600' : 'text-green-600'
            }`}>
              {aiStatus?.status}
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Confidence: {(aiStatus?.confidence * 100).toFixed(0)}%
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Last scan: {aiStatus?.last_scan ? new Date(aiStatus.last_scan).toLocaleTimeString() : 'N/A'}
          </p>
        </div>
      </div>
    </Card>
  );
};

export default AIStatus;
