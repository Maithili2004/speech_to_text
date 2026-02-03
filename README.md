# Speech to Text

This project is a user-friendly full-stack web application that allows users to convert audio into text quickly and accurately. It is designed to make the transcription process easy, whether users want to upload existing audio files or record new audio directly in the browser. This is especially useful for students, professionals, journalists, and anyone who needs to convert speech to text efficiently.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database & Authentication:** Supabase (PostgreSQL)
- **Speech-to-Text Engine:** Deepgram API
- **Deployment:**
	- Frontend – Vercel: https://speech-to-text-xi-five.vercel.app/
	- Backend – Render: https://speech-to-text-bdls.onrender.com

**Demo link:** https://speech-to-text-xi-five.vercel.app/

## Features
- **User Authentication:** Secure registration and login using Supabase Auth.
- **Audio Upload:** Upload audio files (MP3, WAV, etc.) for transcription.
- **Audio Recording:** Record audio directly in the browser.
- **Speech-to-Text:** Fast and accurate transcription using Deepgram's API.
- **Transcription History:** View and manage your past transcriptions.
- **Responsive Design:** Works smoothly on both desktop and mobile devices.
- **Notifications:** Real-time feedback for actions like login, registration, and transcription completion.
- **Error Handling & Feedback:** The app provides clear loading indicators and error messages for a smooth user experience.

## Functionality & Details
- **Landing Page:** Introduces the app and its features. Users can choose to log in or register.
- **Authentication:** New users can register with their email and password. Existing users can log in securely. Auth state is managed globally using React Context and Supabase.
- **Dashboard:** After login, users access a dashboard where they can upload audio files or record new audio. The dashboard displays a list of all previous transcriptions for the user.
- **Audio Upload & Recording:** Users can upload supported audio files or use the in-browser recorder. Uploaded/recorded audio is sent to the backend for processing.
- **Transcription Process:** The backend receives the audio and sends it to Deepgram's API for transcription. The transcribed text is saved in the database and returned to the user.
- **Transcription History:** Users can view, review, and manage their past transcriptions from the dashboard.
- **Notifications & Error Handling:** The app provides clear notifications for successful actions and errors, improving user experience.

## API & Authentication
- **Authentication:** Uses JWT tokens from Supabase. The backend verifies tokens for protected routes.
- **Endpoints:** Include user registration, login, logout, fetching user info, uploading audio for transcription, retrieving transcription history, and deleting transcriptions.
- **Security:** Row Level Security in Supabase ensures users can only access their own data.

## Folder Structure
- **backend/**: Express server, API routes, authentication middleware, file upload config, and services for speech-to-text and database operations.
- **frontend/**: React app with components for audio upload/recording, authentication, dashboard, and UI elements. Uses Tailwind CSS for styling.
- **database/**: Contains the SQL schema for Supabase, including tables and security policies.
- **uploads/**: Stores uploaded audio files.

## Snapshots

### Welcome Page
![Welcome Page](/speech_to_text/screenshots/welcome_page.png) 

### Login Page
![Login Page](/speech_to_text/screenshots/Login_page.png) 

### Register Page
![Register Page](/speech_to_text/screenshots/Register_page.png) 

### Audio Recorder
![Audio recorder](/speech_to_text/screenshots/audio_recorder.png)

### Transcribing the Audio
 ![Transcribing Audio](/speech_to_text/screenshots/record_audio_transcribbing.png) 

### Transcription History
 ![Transcription History](/speech_to_text/screenshots/Transcrib_history.png) 

### Dashboard
 ![Dashboard](/speech_to_text/screenshots/Dashboard.png) 

## Conclusion
This project demonstrates a modern, full-stack approach to solving the problem of manual transcription. By integrating Deepgram's API, Supabase authentication, and a clean React frontend, the app delivers a seamless experience for converting speech to text. The platform is scalable, easy to use, and can be extended with more features in the future.


---

Built with ❤️ using React, Express, Supabase, and OpenAI Whisper by Maithili
