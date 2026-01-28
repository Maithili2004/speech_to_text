import { useState, useEffect } from 'react';
import { FiMic, FiFileText, FiClock, FiTrendingUp } from 'react-icons/fi';
import AudioUploader from '../components/AudioUploader';
import AudioRecorder from '../components/AudioRecorder';
import TranscriptionList from '../components/TranscriptionList';
import api from '../lib/api';

const Dashboard = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [stats, setStats] = useState({
    totalTranscriptions: 0,
    thisMonth: 0,
    totalMinutes: 0,
  });

  const handleTranscriptionComplete = () => {
    setRefreshKey((prev) => prev + 1);
    fetchStats();
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/transcriptions');
      const transcriptions = response.data.data || [];
      
      const now = new Date();
      const thisMonth = transcriptions.filter((t) => {
        const created = new Date(t.created_at);
        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
      });

      setStats({
        totalTranscriptions: transcriptions.length,
        thisMonth: thisMonth.length,
        totalMinutes: Math.round(transcriptions.length * 2.5), // Estimate
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Upload audio files or record directly to get transcriptions.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Upload & Record */}
          <div className="space-y-6">
            <AudioUploader onTranscriptionComplete={handleTranscriptionComplete} />
            <AudioRecorder onTranscriptionComplete={handleTranscriptionComplete} />
          </div>

          {/* Right Column - Transcription History */}
          <div>
            <TranscriptionList refreshTrigger={refreshKey} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
