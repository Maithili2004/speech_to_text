import { useState, useRef, useEffect } from 'react';
import { FiMic, FiSquare, FiTrash2, FiUpload } from 'react-icons/fi';
import api from '../lib/api';
import LoadingSpinner from './LoadingSpinner';
import toast from 'react-hot-toast';

const AudioRecorder = ({ onTranscriptionComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4',
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType,
        });
        setAudioBlob(audioBlob);
        setAudioUrl(URL.createObjectURL(audioBlob));

        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start(1000);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);

      toast.success('Recording started');
    } catch (error) {
      console.error('Error starting recording:', error);
      if (error.name === 'NotAllowedError') {
        toast.error('Microphone access denied. Please allow microphone access.');
      } else {
        toast.error('Failed to start recording. Please check your microphone.');
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      toast.success('Recording stopped');
    }
  };

  const resetRecording = () => {
    setAudioBlob(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setRecordingTime(0);
    audioChunksRef.current = [];
  };

  const handleUpload = async () => {
    if (!audioBlob) {
      toast.error('No recording to upload');
      return;
    }

    setIsUploading(true);

    const formData = new FormData();
    const fileName = `recording-${Date.now()}.webm`;
    formData.append('audio', audioBlob, fileName);

    try {
      const response = await api.post('/transcriptions/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Recording transcribed successfully!');
      resetRecording();

      if (onTranscriptionComplete) {
        onTranscriptionComplete(response.data.data);
      }
    } catch (error) {
      console.error('Upload error:', error);
      const errorMessage =
        error.response?.data?.error || 'Failed to transcribe recording. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
          <FiMic className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Record Audio</h2>
          <p className="text-sm text-gray-500">Record directly from your microphone</p>
        </div>
      </div>

      <div className="flex flex-col items-center py-4">
        {/* Recording visualization */}
        <div
          className={`
            relative w-32 h-32 rounded-full flex items-center justify-center mb-6 transition-all
            ${isRecording 
              ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-lg shadow-red-500/30' 
              : audioBlob 
              ? 'bg-gradient-to-br from-green-500 to-green-600'
              : 'bg-gradient-to-br from-gray-100 to-gray-200'
            }
          `}
        >
          {isRecording && (
            <>
              <div className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-30"></div>
              <div className="absolute inset-2 rounded-full bg-red-400 animate-pulse opacity-20"></div>
            </>
          )}
          <FiMic
            className={`w-12 h-12 ${isRecording || audioBlob ? 'text-white' : 'text-gray-400'}`}
          />
        </div>

        {/* Timer */}
        <div className={`text-4xl font-mono font-bold mb-6 ${isRecording ? 'text-red-600' : 'text-gray-900'}`}>
          {formatTime(recordingTime)}
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-4">
          {!isRecording && !audioBlob && (
            <button
              onClick={startRecording}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg transform hover:scale-[1.02] font-medium"
            >
              <FiMic className="w-5 h-5" />
              <span>Start Recording</span>
            </button>
          )}

          {isRecording && (
            <button
              onClick={stopRecording}
              className="flex items-center space-x-2 px-6 py-3 bg-gray-800 text-white rounded-xl hover:bg-gray-900 transition-all shadow-md font-medium"
            >
              <FiSquare className="w-5 h-5" />
              <span>Stop Recording</span>
            </button>
          )}

          {audioBlob && !isRecording && (
            <>
              <button
                onClick={resetRecording}
                className="flex items-center space-x-2 px-5 py-2.5 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all font-medium"
              >
                <FiTrash2 className="w-5 h-5" />
                <span>Discard</span>
              </button>

              <button
                onClick={handleUpload}
                disabled={isUploading}
                className="flex items-center space-x-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md font-medium transform hover:scale-[1.02]"
              >
                {isUploading ? (
                  <>
                    <LoadingSpinner size="small" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <FiUpload className="w-5 h-5" />
                    <span>Transcribe</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>

        {/* Audio Player */}
        {audioUrl && (
          <div className="mt-6 w-full bg-gray-50 rounded-xl p-4">
            <audio controls className="w-full" src={audioUrl}>
              Your browser does not support the audio element.
            </audio>
          </div>
        )}

        {/* Tips */}
        <p className="mt-6 text-sm text-gray-500 text-center">
          {isRecording
            ? '🔴 Recording in progress... Click Stop when done.'
            : audioBlob
            ? '✅ Recording ready! Click Transcribe to convert to text.'
            : 'Click the button above to start recording your voice.'}
        </p>
      </div>
    </div>
  );
};

export default AudioRecorder;
