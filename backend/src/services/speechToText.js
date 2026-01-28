const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const config = require('../config');

/**
 * Get the correct Content-Type based on file extension
 * @param {string} filePath - Path to the audio file
 * @returns {string} - MIME type
 */
const getAudioMimeType = (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.webm': 'audio/webm',
    '.ogg': 'audio/ogg',
    '.flac': 'audio/flac',
    '.m4a': 'audio/mp4',
    '.mp4': 'audio/mp4',
  };
  return mimeTypes[ext] || 'audio/mpeg';
};

/**
 * Transcribe audio using Deepgram Nova-2 API (Primary - FREE $200 credits)
 * Nova-2 is Deepgram's most accurate speech-to-text model
 * 
 * Features enabled:
 * - model=nova-2: Best accuracy model
 * - smart_format=true: Adds punctuation and formatting
 * - punctuate=true: Adds punctuation marks
 * - paragraphs=true: Splits into paragraphs
 * - utterances=true: Detects speech segments
 * - language=en: English (change for other languages)
 * 
 * @param {string} filePath - Path to the audio file
 * @returns {Promise<string>} - Transcription text
 */
const transcribeWithDeepgram = async (filePath) => {
  try {
    const audioBuffer = fs.readFileSync(filePath);
    const mimeType = getAudioMimeType(filePath);

    // Deepgram Nova-2 with optimal settings for accuracy
    const queryParams = new URLSearchParams({
      model: 'nova-2',           // Best accuracy model
      smart_format: 'true',      // Intelligent formatting
      punctuate: 'true',         // Add punctuation
      paragraphs: 'true',        // Split into paragraphs
      utterances: 'true',        // Detect speech segments
      detect_language: 'true',   // Auto-detect language
    });

    const response = await axios.post(
      `https://api.deepgram.com/v1/listen?${queryParams.toString()}`,
      audioBuffer,
      {
        headers: {
          'Authorization': `Token ${config.deepgram.apiKey}`,
          'Content-Type': mimeType,
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );

    // Extract transcript from response
    const transcript = response.data.results?.channels[0]?.alternatives[0]?.transcript;
    
    if (!transcript) {
      throw new Error('No transcription returned from Deepgram');
    }

    console.log('Deepgram transcription successful:', {
      duration: response.data.metadata?.duration,
      language: response.data.results?.channels[0]?.detected_language,
      confidence: response.data.results?.channels[0]?.alternatives[0]?.confidence,
    });

    return transcript;
  } catch (error) {
    console.error('Deepgram API error:', error.response?.data || error.message);
    
    // Provide more helpful error messages
    if (error.response?.status === 401) {
      throw new Error('Invalid Deepgram API key. Please check your DEEPGRAM_API_KEY.');
    } else if (error.response?.status === 400) {
      throw new Error('Invalid audio file format or corrupted file.');
    } else {
      throw new Error(
        error.response?.data?.err_msg || 
        error.response?.data?.error || 
        'Transcription failed with Deepgram API'
      );
    }
  }
};

/**
 * Transcribe audio using OpenAI Whisper API (Alternative - Paid)
 * @param {string} filePath - Path to the audio file
 * @returns {Promise<string>} - Transcription text
 */
const transcribeWithWhisper = async (filePath) => {
  try {
    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath));
    formData.append('model', 'whisper-1');
    formData.append('response_format', 'json');

    const response = await axios.post(
      'https://api.openai.com/v1/audio/transcriptions',
      formData,
      {
        headers: {
          'Authorization': `Bearer ${config.openai.apiKey}`,
          ...formData.getHeaders(),
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );

    return response.data.text;
  } catch (error) {
    console.error('Whisper API error:', error.response?.data || error.message);
    throw new Error(
      error.response?.data?.error?.message || 'Transcription failed with Whisper API'
    );
  }
};

/**
 * Main transcription function - uses configured provider
 * Priority: Deepgram (free credits) > OpenAI Whisper (paid)
 * 
 * @param {string} filePath - Path to the audio file
 * @returns {Promise<string>} - Transcription text
 */
const transcribeAudio = async (filePath) => {
  // Use Deepgram by default (free $200 credits), fallback to OpenAI Whisper
  if (config.deepgram.apiKey && config.deepgram.apiKey !== 'your-deepgram-api-key') {
    console.log('Using Deepgram Nova-2 for transcription...');
    return transcribeWithDeepgram(filePath);
  } else if (config.openai.apiKey && config.openai.apiKey !== 'your-openai-api-key') {
    console.log('Using OpenAI Whisper for transcription...');
    return transcribeWithWhisper(filePath);
  } else {
    throw new Error(
      'No Speech-to-Text API key configured. Please add DEEPGRAM_API_KEY to your .env file. ' +
      'Get your free API key at: https://console.deepgram.com'
    );
  }
};

module.exports = {
  transcribeAudio,
  transcribeWithDeepgram,
  transcribeWithWhisper,
};
