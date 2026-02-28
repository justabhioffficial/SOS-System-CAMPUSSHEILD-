import React, { useState, useRef } from 'react';
import { sosAPI } from '../services/api';
import { toast } from 'sonner';
import { AlertCircle } from 'lucide-react';

const SOSButton = () => {
  const [isTriggering, setIsTriggering] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const sirenRef = useRef(null);

  const playS siren = () => {
    if (!sirenRef.current) {
      sirenRef.current = new Audio('/siren.mp3');
      sirenRef.current.loop = true;
    }
    sirenRef.current.play().catch(() => {
      toast.error('Could not play siren');
    });
  };

  const stopSiren = () => {
    if (sirenRef.current) {
      sirenRef.current.pause();
      sirenRef.current.currentTime = 0;
    }
  };

  const triggerSOS = () => {
    if (isTriggering) return;

    setIsTriggering(true);
    
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            await sosAPI.trigger(latitude, longitude);
            setIsActive(true);
            playSiren();
            toast.success('SOS Alert Triggered! Help is on the way!');
            
            // Vibrate if supported
            if ('vibrate' in navigator) {
              navigator.vibrate([200, 100, 200, 100, 200]);
            }
          } catch (error) {
            toast.error('Failed to trigger SOS');
          } finally {
            setIsTriggering(false);
          }
        },
        (error) => {
          toast.error('Could not get your location. Please enable location services.');
          setIsTriggering(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser');
      setIsTriggering(false);
    }
  };

  const deactivate = () => {
    setIsActive(false);
    stopSiren();
    toast.info('SOS deactivated');
  };

  return (
    <>
      <button
        data-testid="sos-button"
        onClick={isActive ? deactivate : triggerSOS}
        disabled={isTriggering}
        className={
          `fixed bottom-8 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full flex items-center justify-center font-black text-xl z-50 border-4 border-white transition-all ${
            isActive 
              ? 'bg-green-600 shadow-[0_0_0_12px_rgba(22,163,74,0.3)] animate-pulse' 
              : 'bg-red-600 shadow-[0_0_0_12px_rgba(220,38,38,0.3)] hover:shadow-[0_0_0_16px_rgba(220,38,38,0.4)]'
          } ${isTriggering ? 'opacity-50 cursor-not-allowed' : ''}`
        }
        style={{
          boxShadow: isActive ? '0 0 0 12px rgba(22,163,74,0.3)' : '0 0 0 12px rgba(220,38,38,0.3)'
        }}
      >
        <div className="flex flex-col items-center text-white">
          <AlertCircle className="w-10 h-10" />
          <span className="text-sm mt-1">{isActive ? 'STOP' : 'SOS'}</span>
        </div>
      </button>
    </>
  );
};

export default SOSButton;
