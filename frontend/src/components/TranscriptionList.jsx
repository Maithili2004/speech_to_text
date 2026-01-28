import { useState, useEffect } from 'react';
import { FiFileText, FiClock, FiTrash2, FiCopy, FiRefreshCw, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import api from '../lib/api';
import LoadingSpinner from './LoadingSpinner';
import toast from 'react-hot-toast';

const TranscriptionList = ({ refreshTrigger }) => {
  const [transcriptions, setTranscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const fetchTranscriptions = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/transcriptions');
      setTranscriptions(response.data.data || []);
    } catch (error) {
      console.error('Error fetching transcriptions:', error);
      toast.error('Failed to load transcriptions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTranscriptions();
  }, [refreshTrigger]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transcription?')) {
      return;
    }

    setDeletingId(id);
    try {
      await api.delete(`/transcriptions/${id}`);
      setTranscriptions((prev) => prev.filter((t) => t.id !== id));
      toast.success('Transcription deleted');
    } catch (error) {
      console.error('Error deleting transcription:', error);
      toast.error('Failed to delete transcription');
    } finally {
      setDeletingId(null);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="flex flex-col items-center justify-center py-8">
          <LoadingSpinner size="large" />
          <p className="mt-4 text-gray-500">Loading transcriptions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gray-50/50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
            <FiFileText className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Transcription History</h2>
            <p className="text-sm text-gray-500">{transcriptions.length} transcriptions</p>
          </div>
        </div>
        <button
          onClick={fetchTranscriptions}
          className="flex items-center space-x-2 px-4 py-2 text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors font-medium"
        >
          <FiRefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* List */}
      {transcriptions.length === 0 ? (
        <div className="p-12 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FiFileText className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No transcriptions yet
          </h3>
          <p className="text-gray-500 max-w-sm mx-auto">
            Upload an audio file or record directly to see your transcriptions here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
          {transcriptions.map((transcription) => (
            <div 
              key={transcription.id} 
              className="p-5 hover:bg-gray-50/50 transition-colors"
            >
              {/* File info */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiFileText className="w-4 h-4 text-indigo-600" />
                  </div>
                  <span className="font-medium text-gray-900 truncate">
                    {transcription.file_name}
                  </span>
                </div>
                <div className="flex items-center space-x-1 flex-shrink-0 ml-4">
                  <button
                    onClick={() => copyToClipboard(transcription.transcription_text)}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Copy transcription"
                  >
                    <FiCopy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(transcription.id)}
                    disabled={deletingId === transcription.id}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    title="Delete transcription"
                  >
                    {deletingId === transcription.id ? (
                      <LoadingSpinner size="small" />
                    ) : (
                      <FiTrash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Transcription text */}
              <div 
                className="bg-gray-50 rounded-xl p-4 cursor-pointer group"
                onClick={() => toggleExpand(transcription.id)}
              >
                <p className={`text-gray-700 text-sm leading-relaxed ${expandedId === transcription.id ? '' : 'line-clamp-3'}`}>
                  {transcription.transcription_text}
                </p>
                {transcription.transcription_text.length > 200 && (
                  <button className="flex items-center space-x-1 text-xs text-indigo-600 mt-2 font-medium">
                    {expandedId === transcription.id ? (
                      <>
                        <span>Show less</span>
                        <FiChevronUp className="w-3 h-3" />
                      </>
                    ) : (
                      <>
                        <span>Show more</span>
                        <FiChevronDown className="w-3 h-3" />
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Timestamp */}
              <div className="flex items-center text-xs text-gray-500 mt-3">
                <FiClock className="w-3 h-3 mr-1" />
                {formatDate(transcription.created_at)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TranscriptionList;
