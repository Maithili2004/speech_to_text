# 🎙️ Speech-to-Text Web Application

A full-stack web application that converts audio to text using AI-powered speech recognition. Built with React, Node.js/Express, Supabase, and OpenAI Whisper API.

![Tech Stack](https://img.shields.io/badge/React-18.2-blue) ![Node](https://img.shields.io/badge/Node.js-18+-green) ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-orange) ![Tailwind](https://img.shields.io/badge/Tailwind-3.3-cyan)

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Folder Structure](#-folder-structure)
- [Prerequisites](#-prerequisites)
- [Setup Instructions](#-setup-instructions)
- [Supabase Setup](#-supabase-setup)
- [API Documentation](#-api-documentation)
- [Authentication Flow](#-authentication-flow)
- [Deployment](#-deployment)
- [Environment Variables](#-environment-variables)
- [Troubleshooting](#-troubleshooting)

## ✨ Features

- **User Authentication**: Secure signup/login using Supabase Auth
- **Audio Upload**: Upload audio files (MP3, WAV, WebM, OGG, FLAC, M4A)
- **Audio Recording**: Record audio directly from the browser using MediaRecorder
- **Speech-to-Text**: Convert audio to text using OpenAI Whisper API
- **Transcription History**: View all past transcriptions
- **User-Specific Data**: Each user can only see their own transcriptions (RLS)
- **Loading States**: Visual feedback during processing
- **Error Handling**: Comprehensive error messages
- **Responsive Design**: Works on desktop and mobile

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  React Frontend │────▶│  Express API    │────▶│    Supabase     │
│    (Vite)       │     │   (Node.js)     │     │   (PostgreSQL)  │
│                 │     │                 │     │                 │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │                 │
                        │  OpenAI Whisper │
                        │      API        │
                        │                 │
                        └─────────────────┘
```

### Flow:
1. User authenticates via Supabase Auth (frontend)
2. User uploads/records audio → sent to Express backend
3. Backend transcribes audio using OpenAI Whisper API
4. Transcription saved to Supabase PostgreSQL
5. Frontend displays transcription history

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite, Tailwind CSS |
| **Backend** | Node.js, Express.js |
| **Database** | Supabase (PostgreSQL) |
| **Authentication** | Supabase Auth |
| **File Upload** | Multer |
| **Speech-to-Text** | OpenAI Whisper API |
| **HTTP Client** | Axios |
| **Notifications** | React Hot Toast |
| **Icons** | React Icons |

## 📁 Folder Structure

```
speech_to_text/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── index.js          # App configuration
│   │   │   ├── supabase.js       # Supabase client setup
│   │   │   └── multer.js         # File upload config
│   │   ├── middleware/
│   │   │   ├── auth.js           # JWT verification
│   │   │   └── errorHandler.js   # Error handling
│   │   ├── routes/
│   │   │   ├── index.js          # Route aggregator
│   │   │   ├── auth.js           # Auth routes
│   │   │   └── transcriptions.js # Transcription routes
│   │   ├── services/
│   │   │   ├── speechToText.js   # Whisper API integration
│   │   │   └── transcription.js  # Database operations
│   │   └── server.js             # Express app entry
│   ├── uploads/                  # Uploaded files (gitignored)
│   ├── .env                      # Environment variables
│   ├── .env.example              # Example env file
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── microphone.svg        # App icon
│   ├── src/
│   │   ├── components/
│   │   │   ├── AudioUploader.jsx    # File upload component
│   │   │   ├── AudioRecorder.jsx    # Recording component
│   │   │   ├── TranscriptionList.jsx # History display
│   │   │   ├── Navbar.jsx           # Navigation bar
│   │   │   ├── ProtectedRoute.jsx   # Route guard
│   │   │   └── LoadingSpinner.jsx   # Loading indicator
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Auth state management
│   │   ├── lib/
│   │   │   ├── supabase.js       # Supabase client
│   │   │   └── api.js            # Axios instance
│   │   ├── pages/
│   │   │   ├── Login.jsx         # Login page
│   │   │   ├── Register.jsx      # Registration page
│   │   │   └── Dashboard.jsx     # Main dashboard
│   │   ├── App.jsx               # Root component
│   │   ├── main.jsx              # Entry point
│   │   └── index.css             # Global styles
│   ├── .env                      # Environment variables
│   ├── .env.example              # Example env file
│   ├── index.html                # HTML template
│   ├── tailwind.config.js        # Tailwind config
│   ├── postcss.config.js         # PostCSS config
│   ├── vite.config.js            # Vite config
│   └── package.json
│
├── database/
│   └── schema.sql                # Supabase table schema
│
└── README.md                     # This file
```

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **Supabase Account** (free tier works)
- **OpenAI API Key** (for Whisper API)

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
cd speech_to_text
```

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your credentials (see Environment Variables section)

# Start development server
npm run dev
```

### 3. Frontend Setup

```bash
# Navigate to frontend (in a new terminal)
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your credentials

# Start development server
npm run dev
```

### 4. Open the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## 🗄️ Supabase Setup

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for the project to be ready

### 2. Enable Email Authentication

1. Go to **Authentication** → **Providers**
2. Ensure **Email** is enabled
3. Optionally disable email confirmation for development

### 3. Run Database Schema

1. Go to **SQL Editor**
2. Copy the contents of `database/schema.sql`
3. Run the SQL script

This creates:
- `transcriptions` table with proper columns
- Row Level Security (RLS) policies
- Indexes for performance
- Optional storage bucket for audio files

### 4. Get API Keys

1. Go to **Settings** → **API**
2. Copy:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** key → `SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (keep secret!)

## 📡 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication

All protected routes require a Bearer token:
```
Authorization: Bearer <supabase_access_token>
```

### Endpoints

#### Auth Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login user | No |
| POST | `/auth/logout` | Logout user | No |
| GET | `/auth/me` | Get current user | Yes |

**Register Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}
```

**Login Response:**
```json
{
  "success": true,
  "user": { "id": "...", "email": "...", "fullName": "..." },
  "session": {
    "accessToken": "...",
    "refreshToken": "...",
    "expiresAt": 1234567890
  }
}
```

#### Transcription Routes

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/transcriptions/upload` | Upload & transcribe audio | Yes |
| GET | `/transcriptions` | Get all transcriptions | Yes |
| GET | `/transcriptions/:id` | Get single transcription | Yes |
| DELETE | `/transcriptions/:id` | Delete transcription | Yes |

**Upload Request (multipart/form-data):**
```
audio: <audio file>
```

**Upload Response:**
```json
{
  "success": true,
  "message": "Audio transcribed successfully.",
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "file_name": "audio.mp3",
    "file_url": "/uploads/xxx.mp3",
    "transcription_text": "Transcribed text here...",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

## 🔐 Authentication Flow

```
┌───────────────────────────────────────────────────────────────┐
│                     AUTHENTICATION FLOW                        │
└───────────────────────────────────────────────────────────────┘

1. REGISTRATION
   User → Frontend → Supabase Auth → User Created → Redirect to Login

2. LOGIN
   User → Frontend → Supabase Auth → JWT Token → Store in Memory/LocalStorage

3. PROTECTED API CALLS
   Frontend → Add Bearer Token → Express Backend → Verify with Supabase → Process Request

4. TOKEN REFRESH
   Token Expired → Supabase Auto-Refresh → New Token → Continue Session

5. LOGOUT
   User → Clear Session → Redirect to Login
```

### Key Points:
- Supabase handles all authentication logic
- Backend verifies tokens using Supabase Admin SDK
- Row Level Security ensures data isolation
- Tokens auto-refresh for seamless experience

## 🌐 Deployment

### Backend Deployment (Render)

1. Create account at [render.com](https://render.com)
2. Create new **Web Service**
3. Connect GitHub repository
4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add environment variables
6. Deploy!

### Frontend Deployment (Vercel)

1. Create account at [vercel.com](https://vercel.com)
2. Import GitHub repository
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_API_URL` (your Render backend URL)
5. Deploy!

### Post-Deployment

1. Update backend `FRONTEND_URL` to Vercel URL
2. Update frontend `VITE_API_URL` to Render URL
3. Redeploy both if needed

## 🔧 Environment Variables

### Backend (.env)

```env
# Server
PORT=5000
NODE_ENV=development

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Speech-to-Text (choose one)
OPENAI_API_KEY=sk-...
# DEEPGRAM_API_KEY=...

# CORS
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)

```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Backend API
VITE_API_URL=http://localhost:5000/api
```

## 🐛 Troubleshooting

### Common Issues

**1. "Invalid or expired token"**
- Ensure you're logged in
- Try logging out and back in
- Check that Supabase keys are correct

**2. "Transcription failed"**
- Verify OpenAI API key is valid
- Check audio file format (must be MP3, WAV, etc.)
- Ensure file is under 25MB

**3. CORS errors**
- Verify `FRONTEND_URL` in backend `.env`
- Ensure backend is running

**4. "No transcriptions found"**
- Check RLS policies are set up correctly
- Verify user is authenticated

**5. Recording not working**
- Allow microphone access in browser
- Use HTTPS in production

### Debug Tips

```bash
# Check backend logs
npm run dev

# Verify Supabase connection
curl http://localhost:5000/api/health
```

## 📄 License

MIT License - feel free to use this project for learning or production!

---

Built with ❤️ using React, Express, Supabase, and OpenAI Whisper by Maithili
