import React, { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { videoAPI } from '../services/api';
import { toast } from 'sonner';
import { Video, Circle, Square, X } from 'lucide-react';

const VideoRecorder = ({ onClose }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  const startPreview = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsPreviewing(true);
    } catch (error) {
      toast.error('Could not access camera. Please grant permission.');
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;

    chunksRef.current = [];
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'video/webm;codecs=vp9'
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setRecordedBlob(blob);
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();
    setIsRecording(true);
    toast.success('Recording started');
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.info('Recording stopped');
    }
  };

  const uploadVideo = async () => {
    if (!recordedBlob) return;

    try {
      const file = new File([recordedBlob], `recording_${Date.now()}.webm`, { type: 'video/webm' });
      await videoAPI.upload(file);
      toast.success('Video uploaded successfully!');
      handleClose();
    } catch (error) {
      toast.error('Failed to upload video');
    }
  };

  const handleClose = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="bg-white rounded-2xl p-6 max-w-2xl w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-slate-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Video Recorder
          </h3>
          <Button
            onClick={handleClose}
            variant="ghost"
            data-testid="close-recorder"
            className="text-slate-600"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="bg-slate-900 rounded-xl overflow-hidden mb-4 relative">
          <video
            ref={videoRef}
            autoPlay
            muted={isRecording}
            playsInline
            className="w-full aspect-video"
          />
          {isRecording && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-600 text-white px-3 py-1 rounded-full">
              <Circle className="w-3 h-3 fill-current animate-pulse" />
              <span className="text-sm font-semibold">REC</span>
            </div>
          )}
        </div>

        <div className="flex gap-3 justify-center">
          {!isPreviewing && (
            <Button
              onClick={startPreview}
              data-testid="start-preview-button"
              className="bg-rose-600 hover:bg-rose-700 text-white rounded-full"
            >
              <Video className="w-4 h-4 mr-2" />
              Start Camera
            </Button>
          )}

          {isPreviewing && !isRecording && !recordedBlob && (
            <Button
              onClick={startRecording}
              data-testid="start-recording-button"
              className="bg-red-600 hover:bg-red-700 text-white rounded-full"
            >
              <Circle className="w-4 h-4 mr-2 fill-current" />
              Start Recording
            </Button>
          )}

          {isRecording && (
            <Button
              onClick={stopRecording}
              data-testid="stop-recording-button"
              className="bg-red-600 hover:bg-red-700 text-white rounded-full"
            >
              <Square className="w-4 h-4 mr-2" />
              Stop Recording
            </Button>
          )}

          {recordedBlob && (
            <>
              <Button
                onClick={uploadVideo}
                data-testid="upload-video-button"
                className="bg-green-600 hover:bg-green-700 text-white rounded-full"
              >
                Upload Video
              </Button>
              <Button
                onClick={() => setRecordedBlob(null)}
                variant="outline"
                className="border-rose-300 text-rose-600 rounded-full"
              >
                Discard
              </Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

export default VideoRecorder;
