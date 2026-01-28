const { supabaseAdmin } = require('../config/supabase');
const path = require('path');
const fs = require('fs');

/**
 * Save transcription to Supabase database
 * @param {Object} data - Transcription data
 * @returns {Promise<Object>} - Saved transcription record
 */
const saveTranscription = async ({ userId, fileName, fileUrl, transcriptionText, duration }) => {
  const { data, error } = await supabaseAdmin
    .from('transcriptions')
    .insert([
      {
        user_id: userId,
        file_name: fileName,
        file_url: fileUrl,
        transcription_text: transcriptionText,
        duration: duration || null,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error('Error saving transcription:', error);
    throw new Error('Failed to save transcription to database');
  }

  return data;
};

/**
 * Get all transcriptions for a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} - Array of transcription records
 */
const getTranscriptionsByUser = async (userId) => {
  const { data, error } = await supabaseAdmin
    .from('transcriptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching transcriptions:', error);
    throw new Error('Failed to fetch transcriptions');
  }

  return data;
};

/**
 * Get a single transcription by ID
 * @param {string} transcriptionId - Transcription ID
 * @param {string} userId - User ID (for authorization)
 * @returns {Promise<Object>} - Transcription record
 */
const getTranscriptionById = async (transcriptionId, userId) => {
  const { data, error } = await supabaseAdmin
    .from('transcriptions')
    .select('*')
    .eq('id', transcriptionId)
    .eq('user_id', userId)
    .single();

  if (error) {
    console.error('Error fetching transcription:', error);
    throw new Error('Transcription not found');
  }

  return data;
};

/**
 * Delete a transcription
 * @param {string} transcriptionId - Transcription ID
 * @param {string} userId - User ID (for authorization)
 */
const deleteTranscription = async (transcriptionId, userId) => {
  const { error } = await supabaseAdmin
    .from('transcriptions')
    .delete()
    .eq('id', transcriptionId)
    .eq('user_id', userId);

  if (error) {
    console.error('Error deleting transcription:', error);
    throw new Error('Failed to delete transcription');
  }
};

/**
 * Upload file to Supabase Storage
 * @param {string} filePath - Local file path
 * @param {string} fileName - File name for storage
 * @returns {Promise<string>} - Public URL of uploaded file
 */
const uploadToSupabaseStorage = async (filePath, fileName) => {
  const fileBuffer = fs.readFileSync(filePath);
  const storagePath = `audio/${fileName}`;

  const { data, error } = await supabaseAdmin.storage
    .from('audio-files')
    .upload(storagePath, fileBuffer, {
      contentType: 'audio/mpeg',
      upsert: false,
    });

  if (error) {
    console.error('Error uploading to storage:', error);
    throw new Error('Failed to upload file to storage');
  }

  // Get public URL
  const { data: urlData } = supabaseAdmin.storage
    .from('audio-files')
    .getPublicUrl(storagePath);

  return urlData.publicUrl;
};

module.exports = {
  saveTranscription,
  getTranscriptionsByUser,
  getTranscriptionById,
  deleteTranscription,
  uploadToSupabaseStorage,
};
