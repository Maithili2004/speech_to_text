const express = require('express');
const fs = require('fs');
const path = require('path');
const upload = require('../config/multer');
const authMiddleware = require('../middleware/auth');
const { transcribeAudio } = require('../services/speechToText');
const {
  saveTranscription,
  getTranscriptionsByUser,
  getTranscriptionById,
  deleteTranscription,
  uploadToSupabaseStorage,
} = require('../services/transcription');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * POST /api/transcriptions/upload
 * Upload audio file and transcribe it
 */
router.post('/upload', upload.single('audio'), async (req, res, next) => {
  let filePath = null;

  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No audio file uploaded.',
      });
    }

    filePath = req.file.path;
    const fileName = req.file.filename;
    const originalName = req.file.originalname;

    console.log(`Processing file: ${originalName} for user: ${req.user.id}`);

    // Transcribe the audio
    const transcriptionText = await transcribeAudio(filePath);

    if (!transcriptionText || transcriptionText.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Could not transcribe audio. The file may be empty or unclear.',
      });
    }

    // Option 1: Use local file URL (for development)
    let fileUrl = `/uploads/${fileName}`;

    // Option 2: Upload to Supabase Storage (for production)
    // Uncomment the following lines to use Supabase Storage:
    // try {
    //   fileUrl = await uploadToSupabaseStorage(filePath, fileName);
    // } catch (storageError) {
    //   console.error('Storage upload failed, using local URL:', storageError);
    // }

    // Save transcription to database
    const transcription = await saveTranscription({
      userId: req.user.id,
      fileName: originalName,
      fileUrl,
      transcriptionText,
    });

    // Clean up local file after successful transcription (if using Supabase Storage)
    // fs.unlinkSync(filePath);

    res.status(201).json({
      success: true,
      message: 'Audio transcribed successfully.',
      data: transcription,
    });
  } catch (error) {
    // Clean up file on error
    if (filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }
    next(error);
  }
});

/**
 * GET /api/transcriptions
 * Get all transcriptions for the logged-in user
 */
router.get('/', async (req, res, next) => {
  try {
    const transcriptions = await getTranscriptionsByUser(req.user.id);

    res.json({
      success: true,
      data: transcriptions,
      count: transcriptions.length,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/transcriptions/:id
 * Get a single transcription by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const transcription = await getTranscriptionById(id, req.user.id);

    res.json({
      success: true,
      data: transcription,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/transcriptions/:id
 * Delete a transcription
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    await deleteTranscription(id, req.user.id);

    res.json({
      success: true,
      message: 'Transcription deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
