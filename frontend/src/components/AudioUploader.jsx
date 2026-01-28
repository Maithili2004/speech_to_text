import { useState, useCallback } from 'react';
import { FiUpload, FiFile, FiX, FiCheck, FiMusic } from 'react-icons/fi';
import api from '../lib/api';
import LoadingSpinner from './LoadingSpinner';
import toast from 'react-hot-toast';

const ALLOWED_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/wave',
  'audio/webm',
  'audio/ogg',
  'audio/flac',
  'audio/m4a',
  'audio/mp4',
];

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

const AudioUploader = ({ onTranscriptionComplete }) => {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const validateFile = (file) => {
    if (!file) {
      toast.error('Please select a file');
      return false;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Invalid file type. Please upload an audio file (MP3, WAV, WebM, OGG, FLAC, M4A)');
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error('File too large. Maximum size is 25MB');
      return false;
    }

    return true;
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (validateFile(droppedFile)) {
      setFile(droppedFile);
    }
  }, []);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (validateFile(selectedFile)) {
      setFile(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file first');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('audio', file);

    try {
      const response = await api.post('/transcriptions/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setUploadProgress(progress);
        },
      });

      toast.success('Audio transcribed successfully!');
      setFile(null);
      setUploadProgress(0);

      if (onTranscriptionComplete) {
        onTranscriptionComplete(response.data.data);
      }
    } catch (error) {
      console.error('Upload error:', error);
      const errorMessage =
        error.response?.data?.error || 'Failed to transcribe audio. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setUploadProgress(0);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
          <FiMusic className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Upload Audio</h2>
          <p className="text-sm text-gray-500">Drag and drop or click to upload</p>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer
          ${isDragging
            ? 'border-indigo-500 bg-indigo-50 scale-[1.02]'
            : 'border-gray-200 hover:border-indigo-400 hover:bg-gray-50'
          }
          ${file ? 'bg-green-50 border-green-400' : ''}
        `}
      >
        <input
          type="file"
          accept="audio/*"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isUploading}
        />

        {file ? (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-4">
              <FiCheck className="w-8 h-8 text-green-600" />
            </div>
            <div className="flex items-center space-x-2 mb-2">
              <FiFile className="w-5 h-5 text-gray-500" />
              <span className="font-medium text-gray-900 truncate max-w-xs">{file.name}</span>
            </div>
            <span className="text-sm text-gray-500">
              {formatFileSize(file.size)}
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
              <FiUpload className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-600 mb-2">
              <span className="font-semibold text-indigo-600">Click to upload</span> or drag and drop
            </p>
            <p className="text-sm text-gray-400">
              MP3, WAV, WebM, OGG, FLAC, M4A (Max 25MB)
            </p>
          </div>
        )}
      </div>

      {/* File Actions */}
      {file && (
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={removeFile}
            disabled={isUploading}
            className="flex items-center space-x-1 text-sm text-red-600 hover:text-red-700 font-medium transition-colors"
          >
            <FiX className="w-4 h-4" />
            <span>Remove file</span>
          </button>

          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="flex items-center space-x-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-sm hover:shadow-md transform hover:scale-[1.02]"
          >
            {isUploading ? (
              <>
                <LoadingSpinner size="small" />
                <span>Processing... {uploadProgress}%</span>
              </>
            ) : (
              <>
                <FiUpload className="w-4 h-4" />
                <span>Transcribe Audio</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Progress Bar */}
      {isUploading && (
        <div className="mt-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>{uploadProgress < 100 ? 'Uploading...' : 'Processing transcription...'}</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300 rounded-full"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default AudioUploader;
