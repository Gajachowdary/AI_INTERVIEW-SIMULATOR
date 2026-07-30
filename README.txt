
================================================================================
              AI INTERVIEW SIMULATOR — COMPLETE PROJECT README
                  A Full-Stack AI-Powered Mock Interview Platform
================================================================================

Project Name  : AI Interview Simulator
Tech Stack    : React (Vite) + FastAPI (Python) + MongoDB + Google Gemini/OpenAI
Author        : Gaja Chowdary
Repository    : AI_INTERVIEW-SIMULATOR
Version       : 1.0.0
Last Updated  : July 2026

================================================================================
TABLE OF CONTENTS
================================================================================

  1.  Project Overview
  2.  Key Features
  3.  Technology Stack
  4.  Project Folder Structure
  5.  Prerequisites
  6.  Step-by-Step Local Setup
       5.1  Clone the Repository
       5.2  Backend Setup (FastAPI + Python)
       5.3  Frontend Setup (React + Vite)
       5.4  MongoDB Setup
  7.  Environment Variables (All Keys Explained)
       7.1  Backend — backend/.env
       7.2  Frontend — frontend/.env
  8.  How to Run the Application Locally
  9.  API Endpoints Reference
 10.  Page-by-Page Frontend Guide
 11.  AI Services Explained
 12.  Audio & Face Analysis Services
 13.  Database Schema
 14.  Deployment Guide
       14.1 Deploy Backend to Render
       14.2 Deploy Frontend to Vercel
 15.  Testing
 16.  Common Errors & Troubleshooting
 17.  Project File Reference

================================================================================
1. PROJECT OVERVIEW
================================================================================

The AI Interview Simulator is a full-stack web application that allows students
and job seekers to practice mock interviews with an AI-powered virtual
interviewer. Users upload their resume, set a target job role and difficulty
level, and are asked progressively structured technical and behavioural
questions by the AI. After the session, a detailed performance report is
generated with scores, strengths, weaknesses, and model "ideal answers."

The platform supports:
  - Resume parsing and AI-based resume scoring and gap analysis
  - Customizable interview difficulty (Entry Level / Mid Level / Senior)
  - Customizable interviewer tone (Professional / Supportive / Stress)
  - Real-time voice input (speech-to-text)
  - Text-to-speech question playback
  - Live facial emotion analysis via webcam
  - Per-question evaluation using Gemini/OpenAI AI models
  - Historical feedback dashboard and performance statistics
  - Full dark/light theme toggle
  - Fully responsive for Desktop, Tablet and Mobile

================================================================================
2. KEY FEATURES
================================================================================

  [1] USER AUTHENTICATION
      - Sign-up / Login with email and password
      - Passwords are securely hashed with bcrypt
      - JWT tokens for session management (1-week expiry)
      - Persistent login via localStorage

  [2] RESUME UPLOAD & AI ANALYSIS
      - Accepts PDF, DOCX, and plain text resumes
      - Text is extracted using PyMuPDF (PDF) and python-docx (DOCX)
      - AI (OpenAI or Gemini) analyzes the resume and returns:
          * Extracted skills
          * Resume quality score (0–100)
          * Strengths, skill gaps, and improvement tips

  [3] INTERVIEW SESSION
      - User selects difficulty (Entry / Mid / Senior) and tone
      - AI generates a personalized greeting and introductory question
      - Questions progress through 6 structured stages:
          Stage 1: Introduction / background
          Stage 2: Core technical skills (from resume)
          Stage 3: Project deep-dive / architecture decisions
          Stage 4: Situational / behavioural questions
          Stage 5: System design / analytical problem solving
          Stage 6+: Advanced industry best practices / DevOps / scaling
      - User can answer by typing OR by speaking (voice input via mic)
      - AI reads each question aloud via text-to-speech

  [4] REAL-TIME FACE EMOTION ANALYSIS
      - Webcam is activated during the interview
      - Frame snapshots are sent to a HuggingFace emotion detection model
      - Detected emotions (happy, sad, angry, neutral, fear, etc.) are tracked
        over the entire session and included in the final report

  [5] PER-QUESTION AI EVALUATION
      - After each answer, the AI evaluates the response and returns:
          * Score (1–10)
          * Strengths
          * Weaknesses
          * Actionable improvements
          * A model "better answer" rewritten using STAR format

  [6] INTERVIEW REPORT
      - End-of-session report showing:
          * Overall score (average of all question scores)
          * Question-by-question breakdown
          * Emotion summary over the session
          * Resume score (from upload phase)

  [7] PERFORMANCE STATISTICS & HISTORY
      - Stats page: Trend graph of past interview scores
      - Feedback History page: Full list of all past interview reports

  [8] PROFILE MANAGEMENT
      - View and update name and target role
      - View resume score and resume analysis feedback
      - See extracted skills from last uploaded resume

================================================================================
3. TECHNOLOGY STACK
================================================================================

  FRONTEND
  --------
  Framework    : React 19 (with Vite 8 as bundler)
  Language     : JavaScript (JSX)
  Routing      : React Router DOM v7
  HTTP Client  : Axios
  UI           : Vanilla CSS (custom design system with dark/light themes)
  Camera       : react-webcam
  Testing      : Playwright (E2E tests for Desktop / Tablet / Mobile)
  Deployment   : Vercel

  BACKEND
  -------
  Framework    : FastAPI (Python)
  Server       : Uvicorn (ASGI)
  Database     : MongoDB (via PyMongo)
  Auth         : JWT (python-jose) + bcrypt (passlib)
  PDF Parsing  : PyMuPDF (fitz)
  DOCX Parsing : python-docx
  AI (Primary) : OpenAI API — gpt-4o, gpt-4o-mini, gpt-3.5-turbo
  AI (Fallback): Google Gemini API — gemini-2.5-flash, gemini-2.5-pro, etc.
  TTS          : HuggingFace Inference API (facebook/mms-tts-eng)
  STT Primary  : AssemblyAI SDK
  STT Fallback : Google Gemini File API (gemini-2.5-flash)
  STT Backup   : HuggingFace Whisper (openai/whisper-large-v3)
  Face Analysis: HuggingFace (dima806/facial_emotions_image_detection)
  Config       : python-dotenv
  Deployment   : Render.com (with render.yaml)

================================================================================
4. PROJECT FOLDER STRUCTURE
================================================================================

  AI_Interview/
  │
  ├── backend/                         # Python / FastAPI backend
  │   ├── main.py                      # App entry point; CORS config; router registration
  │   ├── database.py                  # MongoDB connection setup
  │   ├── requirements.txt             # All Python package dependencies
  │   ├── .env                         # Your secret keys (NOT committed to Git)
  │   ├── .env.example                 # Template showing all required env vars
  │   ├── __init__.py                  # Makes backend a Python package
  │   ├── routers/
  │   │   ├── auth.py                  # /api/auth/signup and /api/auth/login routes
  │   │   └── interview.py             # All interview-related API routes
  │   ├── services/
  │   │   ├── ai_service.py            # OpenAI/Gemini AI logic + offline fallback engine
  │   │   └── audio_face_service.py    # TTS / STT / Face emotion analysis
  │   ├── dependencies/                # (Placeholder for future auth middleware)
  │   ├── models.txt                   # Database schema documentation (reference only)
  │   ├── test_e2e.py                  # Backend API integration tests
  │   ├── test_browser_e2e.py          # Full E2E browser test with Playwright
  │   └── test_gemini.py               # Standalone Gemini API connectivity test
  │
  ├── frontend/                        # React / Vite frontend
  │   ├── index.html                   # Root HTML entry point
  │   ├── vite.config.js               # Vite build configuration
  │   ├── package.json                 # NPM dependencies and scripts
  │   ├── vercel.json                  # Vercel deployment config (SPA routing fix)
  │   ├── .env                         # Frontend env var (VITE_BACKEND_URL)
  │   ├── .env.example                 # Template for frontend env var
  │   ├── playwright.config.ts         # Playwright E2E test configuration
  │   └── src/
  │       ├── main.jsx                 # React DOM mount + Router + ThemeProvider
  │       ├── App.jsx                  # Navbar component + all Route definitions
  │       ├── index.css                # Global CSS design system (variables, themes)
  │       ├── App.css                  # App-level animations and layout CSS
  │       ├── context/
  │       │   └── ThemeContext.jsx     # Dark/Light theme context provider
  │       ├── components/
  │       │   ├── HeroSection.jsx      # Landing page hero section
  │       │   ├── FeaturesSection.jsx  # Landing page features grid
  │       │   ├── WorkflowSection.jsx  # Landing page workflow demo / diagram
  │       │   ├── CTASection.jsx       # Call-to-action footer section
  │       │   ├── ProtectedRoute.jsx   # Auth guard component
  │       │   └── ErrorBoundary.jsx    # React error boundary wrapper
  │       └── pages/
  │           ├── Home.jsx             # Landing page (assembles all sections)
  │           ├── LoginSignup.jsx      # Login / Sign-up form (toggled)
  │           ├── Dashboard.jsx        # User dashboard with stats overview
  │           ├── ResumeUpload.jsx     # Resume upload form + analysis result
  │           ├── InterviewScreen.jsx  # Live interview session screen
  │           ├── Report.jsx           # Post-interview detailed report viewer
  │           ├── Stats.jsx            # Performance statistics charts
  │           ├── FeedbackHistory.jsx  # List of all past interview sessions
  │           └── Profile.jsx          # User profile view and editor
  │
  ├── .env.example                     # Root-level combined env variable template
  ├── render.yaml                      # Render.com deployment configuration
  ├── e2e_test.py                      # Root-level integration test runner
  ├── .gitignore                       # Files/folders excluded from Git
  ├── LICENSE                          # MIT License
  └── README.txt                       # THIS FILE — Full project documentation

================================================================================
5. PREREQUISITES
================================================================================

Before you begin, make sure you have ALL of the following installed:

  [1] Python 3.10 or later
      Download: https://www.python.org/downloads/
      Verify:   python --version

  [2] Node.js 18 or later (includes npm)
      Download: https://nodejs.org/
      Verify:   node --version  and  npm --version

  [3] MongoDB Community Server (for local development)
      Download: https://www.mongodb.com/try/download/community
      Verify:   mongod --version
      NOTE: You can also use a free MongoDB Atlas cluster (cloud) instead
            of installing locally. Atlas URL format:
            mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/ai_interview_db

  [4] Git
      Download: https://git-scm.com/downloads
      Verify:   git --version

  [5] API Keys (obtain these before running)
      - OpenAI API key     : https://platform.openai.com/api-keys
      - Google Gemini key  : https://aistudio.google.com/app/apikey
      - HuggingFace key    : https://huggingface.co/settings/tokens
      - AssemblyAI key     : https://www.assemblyai.com/ (free tier available)

================================================================================
6. STEP-BY-STEP LOCAL SETUP
================================================================================

-------------------------------------
6.1  CLONE THE REPOSITORY
-------------------------------------

Open a terminal (PowerShell or Command Prompt) and run:

    git clone https://github.com/Gajachowdary/AI_INTERVIEW-SIMULATOR.git
    cd "AI_ Interview"

-------------------------------------
6.2  BACKEND SETUP (FastAPI + Python)
-------------------------------------

Step 1: Navigate to the backend folder
    cd backend

Step 2: Create a Python virtual environment
    python -m venv .venv

Step 3: Activate the virtual environment
    On Windows (PowerShell):
        .venv\Scripts\Activate.ps1
    On Windows (Command Prompt):
        .venv\Scripts\activate.bat
    On Mac/Linux:
        source .venv/bin/activate

    You will see (.venv) in your terminal prompt once activated.

Step 4: Install all Python dependencies
    pip install -r requirements.txt

    This installs:
    - fastapi             — Web framework
    - uvicorn             — ASGI server to run FastAPI
    - pymongo             — MongoDB driver for Python
    - python-jose[cryptography] — JWT token creation and decoding
    - passlib[bcrypt]     — Secure password hashing (bcrypt)
    - python-multipart    — For handling file uploads (resume)
    - google-generativeai — Google Gemini AI SDK
    - openai              — OpenAI (ChatGPT) API SDK
    - huggingface_hub     — HuggingFace model API access
    - PyMuPDF             — PDF text extraction
    - python-docx         — DOCX text extraction
    - python-dotenv       — Load .env file variables
    - requests            — HTTP requests library
    - email-validator     — Email validation in Pydantic models
    - assemblyai          — AssemblyAI speech-to-text SDK

Step 5: Copy and configure the environment file
    Copy .env.example to .env:
        copy .env.example .env         (Windows)
        cp .env.example .env           (Mac/Linux)

    Then open backend/.env and fill in your actual keys:
        OPENAI_API_KEY="sk-..."
        GEMINI_API_KEY="AIza..."
        HUGGINGFACE_API_KEY="hf_..."
        ASSEMBLYAI_API_KEY="..."
        MONGO_URI="mongodb://127.0.0.1:27017"
        JWT_SECRET="any-long-random-string-you-choose"

    (See Section 7 for full explanation of each variable.)

Step 6: Start MongoDB locally
    Open a NEW terminal window and run:
        mongod
    Leave this terminal open while running the project.
    (If using MongoDB Atlas, skip this step — just paste the Atlas URI.)

Step 7: Start the backend server
    From the ROOT project folder (NOT inside backend/), run:
        uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000

    You should see:
        [SUCCESS] Successfully connected to MongoDB.
        INFO:     Uvicorn running on http://127.0.0.1:8000

    The API is now available at: http://127.0.0.1:8000
    Interactive API docs (Swagger): http://127.0.0.1:8000/docs

-------------------------------------
6.3  FRONTEND SETUP (React + Vite)
-------------------------------------

Step 1: Open a NEW terminal window and navigate to the frontend folder
    cd frontend

Step 2: Install all Node.js dependencies
    npm install

Step 3: Copy and configure the environment file
    copy .env.example .env         (Windows)
    cp .env.example .env           (Mac/Linux)

    Open frontend/.env and set:
        VITE_BACKEND_URL=http://127.0.0.1:8000/api

    This tells the React app where the backend API is running.

Step 4: Start the Vite development server
    npm run dev

    You should see:
        VITE v8.x.x  ready in Xms
        ➜  Local:   http://localhost:5173/

    Open your browser to: http://localhost:5173

-------------------------------------
6.4  MONGODB SETUP NOTES
-------------------------------------

LOCAL (Default):
    - Install MongoDB Community Server and start `mongod`
    - The app automatically creates the database `ai_interview_db`
    - Two collections are auto-created: `users` and `reports`
    - No manual database creation needed

CLOUD (MongoDB Atlas — Recommended for production):
    - Create a free cluster at https://cloud.mongodb.com
    - Whitelist your IP (or allow 0.0.0.0/0 for Render deployment)
    - Create a database user with read/write access
    - Get the connection string and set it as MONGO_URI in backend/.env

================================================================================
7. ENVIRONMENT VARIABLES (ALL KEYS EXPLAINED)
================================================================================

-------------------------------------
7.1  BACKEND — backend/.env
-------------------------------------

Variable          : OPENAI_API_KEY
Required          : Recommended (primary AI provider)
Example           : sk-proj-abc123...
Purpose           : Used to call OpenAI ChatGPT models (gpt-4o, gpt-4o-mini,
                    gpt-3.5-turbo) for:
                    - Generating interview questions
                    - Evaluating candidate answers
                    - Analyzing and scoring resumes
                    - Extracting skills from resumes
Note              : If missing, the system automatically falls back to Gemini.

Variable          : GEMINI_API_KEY
Required          : Recommended (fallback AI provider)
Example           : AIzaSyB...
Purpose           : Google Gemini API used as AI fallback when OpenAI fails/
                    is unavailable. Also used for audio transcription fallback
                    via the Gemini File API.
Note              : The system tries these Gemini models in order:
                    gemini-2.5-flash → gemini-2.5-pro → gemini-2.0-flash → ...

Variable          : HUGGINGFACE_API_KEY
Required          : Optional (for TTS and face analysis)
Example           : hf_aBcDeFgH...
Purpose           : Used for:
                    - Text-to-Speech (facebook/mms-tts-eng model)
                    - Facial emotion detection (dima806/facial_emotions_image_detection)
                    - Fallback speech-to-text (openai/whisper-large-v3)

Variable          : ASSEMBLYAI_API_KEY
Required          : Optional (preferred STT provider)
Example           : aBcDeFgH...
Purpose           : Primary speech-to-text engine. AssemblyAI's free tier
                    provides $50 credits ≈ 185+ hours of transcription.
                    If missing, the system falls back to Gemini File API → Whisper.

Variable          : MONGO_URI
Required          : YES
Example (local)   : mongodb://127.0.0.1:27017
Example (Atlas)   : mongodb+srv://user:pass@cluster.mongodb.net/ai_interview_db
Purpose           : Connection string for MongoDB. The app uses this to
                    connect to the `ai_interview_db` database.

Variable          : JWT_SECRET
Required          : YES
Example           : myS3cr3tK3y_ch@ng3Th!s
Purpose           : Secret key used to sign and verify JWT authentication tokens.
                    Must be a long, random string. Change this in production!

-------------------------------------
7.2  FRONTEND — frontend/.env
-------------------------------------

Variable          : VITE_BACKEND_URL
Required          : YES
Example (local)   : http://127.0.0.1:8000/api
Example (prod)    : https://your-backend.onrender.com/api
Purpose           : The base URL the React frontend uses to make API calls.
                    All Axios requests in the frontend use this as a prefix.

-------------------------------------
7.3  ROOT-LEVEL — .env.example (reference)
-------------------------------------

The root .env.example shows:
    VITE_BACKEND_URL=http://127.0.0.1:8000/api
    MONGODB_URI=mongodb://127.0.0.1:27017/ai_interview_db
    FRONTEND_URL=http://localhost:5173

Note: FRONTEND_URL is used in backend/main.py to add the deployed frontend
origin to the CORS allowed origins list. Required when deploying to Render.

================================================================================
8. HOW TO RUN THE APPLICATION LOCALLY
================================================================================

Make sure ALL of the following are running simultaneously:

  Terminal 1 — MongoDB (local only)
    mongod

  Terminal 2 — Backend (from project ROOT folder)
    uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000

  Terminal 3 — Frontend (from frontend/ folder)
    npm run dev

Then open your browser: http://localhost:5173

FULL USER FLOW:
  1. Visit the landing page at /
  2. Click "Get Started" → redirected to /login
  3. Sign up with name, email, password, and target role
  4. After login, go to /upload → upload your resume (PDF or DOCX)
  5. The AI analyzes your resume and shows a score + skills
  6. Go to /dashboard → choose difficulty and tone → click "Start Interview"
  7. The interview session begins at /interview
  8. Answer questions by typing or using the microphone
  9. After 6 questions, click "End Interview" → redirected to /report
 10. View your detailed report with scores, feedback and model answers
 11. Explore /stats for trends and /feedback for past sessions

================================================================================
9. API ENDPOINTS REFERENCE
================================================================================

BASE URL: http://127.0.0.1:8000/api  (local)

----------------------------------------
AUTH ROUTES — /api/auth
----------------------------------------

POST /api/auth/signup
  Body    : { name, email, password, target_role }
  Returns : { message: "User created successfully" }
  Notes   : If email exists but has no password (resume-only record),
            it completes the account instead of rejecting.

POST /api/auth/login
  Body    : { email, password }
  Returns : { access_token, token_type, name, target_role }
  Notes   : Token is a HS256-signed JWT valid for 7 days.

----------------------------------------
INTERVIEW ROUTES — /api/interview
----------------------------------------

POST /api/interview/upload-resume
  Form Data : file (PDF/DOCX/TXT), email (string), target_role (string)
  Returns   : { message, skills, resume_score, resume_feedback }
  Notes     : Extracts text, runs AI analysis, upserts user record in MongoDB.

POST /api/interview/generate-question
  Body    : {
              email, is_followup (bool), previous_answer,
              current_skill, asked_questions (list), difficulty, tone
            }
  Returns : { question: "..." }
  Notes   : is_followup=false → calls generate_initial_question()
            is_followup=true  → calls generate_followup_question()
            Falls back to offline question database if AI API fails.

POST /api/interview/process-audio
  Form Data : audio (file upload)
  Returns   : { text: "transcribed text" }
  Notes     : Tries AssemblyAI → Gemini File API → HuggingFace Whisper.

POST /api/interview/text-to-speech
  Body    : { text: "string to speak" }
  Returns : audio/flac binary content
  Notes   : Uses HuggingFace facebook/mms-tts-eng model.

POST /api/interview/process-face
  Form Data : image (file upload)
  Returns   : { emotions: [ { label, score }, ... ] }
  Notes     : Uses HuggingFace facial emotion detection model.

POST /api/interview/evaluate-answer
  Body    : { question, answer }
  Returns : { question, answer, score, strengths, weaknesses,
              improvements, better_answer }
  Notes   : AI evaluates the answer on a 1–10 scale with full feedback.
            Falls back to keyword-based offline evaluator if AI fails.

POST /api/interview/save-report
  Body    : { email, overall_score, score_data (list), skills }
  Returns : { message, report_id }
  Notes   : Saves the completed interview report to MongoDB `reports` collection.

GET  /api/interview/get-report/{report_id}
  Returns : Full report document by MongoDB ObjectId.

GET  /api/interview/get-reports?email=user@example.com
  Returns : List of all reports for a user, sorted newest first.

POST /api/interview/update-profile
  Body    : { email, name, target_role }
  Returns : { message: "Profile updated successfully" }
  Notes   : Also updates denormalized name/role in all existing reports.

GET  /api/interview/profile?email=user@example.com
  Returns : { name, email, target_role, skills, resume_score, resume_feedback }

================================================================================
10. PAGE-BY-PAGE FRONTEND GUIDE
================================================================================

/  — HOME PAGE (Home.jsx)
    - Public landing page with HeroSection, FeaturesSection,
      WorkflowSection, and CTASection components
    - "Get Started" button → redirects to /login

/login  — LOGIN / SIGNUP (LoginSignup.jsx)
    - Toggle between Login form and Sign-Up form
    - On success: saves token, email, and userName to localStorage
    - Redirects to /dashboard after login

/dashboard  — USER DASHBOARD (Dashboard.jsx)
    - Displays: resume score, extracted skills, recent interview summary
    - Settings panel: choose difficulty (Entry/Mid/Senior) and tone
    - "Start Interview" button → navigates to /interview with settings

/upload  — RESUME UPLOAD (ResumeUpload.jsx)
    - Drag-and-drop or click-to-browse file upload (PDF/DOCX/TXT)
    - After upload: displays AI resume score, strengths, gaps, improvements
    - Skills are saved to user profile for personalized question generation

/interview  — INTERVIEW SESSION (InterviewScreen.jsx)
    - Main interview screen with:
        * Webcam preview (facial emotion tracking)
        * AI question display with TTS playback button
        * Text input area for typed answers
        * Microphone button for voice answers (STT)
        * "Next Question" / "End Interview" buttons
    - Runs through 6 structured question stages
    - On end: saves report to backend → navigates to /report

/report  — INTERVIEW REPORT (Report.jsx)
    - Displays the full post-interview report:
        * Overall score
        * Question-by-question table with scores and feedback
        * Emotion data summary (if webcam was used)
        * Resume score (carried from upload)
        * Model "better answers" for each question
    - "Try Again" button → goes to /dashboard

/stats  — STATISTICS (Stats.jsx)
    - Line chart / bar chart of all historical interview scores
    - Shows improvement trend over time
    - Fetches all reports for logged-in user from backend

/feedback  — FEEDBACK HISTORY (FeedbackHistory.jsx)
    - Table listing all past interview sessions with:
        * Date, target role, overall score
    - Clickable rows to view full report details

/profile  — USER PROFILE (Profile.jsx)
    - View and edit: name, target role
    - View: email, extracted resume skills, resume score
    - View: resume feedback (strengths, gaps, improvements)

================================================================================
11. AI SERVICES EXPLAINED  (backend/services/ai_service.py)
================================================================================

The AI service uses a DUAL-PROVIDER FALLBACK CHAIN:

    Primary   : OpenAI (ChatGPT) — tries gpt-4o → gpt-4o-mini → gpt-3.5-turbo
    Fallback  : Google Gemini    — tries gemini-2.5-flash → gemini-2.5-pro →
                                   gemini-2.0-flash → gemini-2.0-flash-lite → ...
    Last Resort: Offline engine  — pre-built question bank and keyword evaluator

FUNCTIONS:

  generate_initial_question(role, resume_skills, asked_questions, difficulty, tone)
    - Creates the opening interview question personalized to the candidate's
      resume skills and selected interview parameters.
    - The question always includes a warm greeting and introduction.

  generate_followup_question(role, resume_skills, previous_answer, asked_questions, difficulty, tone)
    - Generates each subsequent question, following the 6-stage progression.
    - Instructs the AI to NEVER repeat topics already covered.
    - Adjusts technical depth based on difficulty (Entry/Mid/Senior).
    - Adjusts personality based on tone (Supportive/Professional/Stress).

  evaluate_answer(question, answer)
    - Sends the Q&A pair to the AI for evaluation.
    - Returns JSON with: score, strengths, weaknesses, improvements, better_answer.
    - If AI fails, falls back to a keyword-matching offline evaluator.

  extract_skills_from_resume(resume_text)
    - Asks AI to extract and summarize skills from raw resume text.
    - Falls back to a regex-based skill keyword scanner.

  analyze_and_score_resume(resume_text, target_role)
    - Full resume analysis: score (0-100), strengths, gaps, improvements.
    - Falls back to an offline word-count and keyword based scorer.

OFFLINE FALLBACK ENGINE:
  - Contains pre-written question banks for 4 role groups:
      frontend, backend, datascience, fullstack
  - Each group has 6 pre-written questions covering all 6 stages
  - Offline evaluator uses keyword matching + word count to assign scores
  - This ensures the app ALWAYS works, even with no API keys configured

ROLE GROUP DETECTION:
  - The system automatically detects role group from the target role string:
      "React Developer" → frontend
      "Python Backend"  → backend
      "Data Scientist"  → datascience
      anything else     → fullstack

================================================================================
12. AUDIO & FACE ANALYSIS SERVICES  (backend/services/audio_face_service.py)
================================================================================

SPEECH-TO-TEXT (speech_to_text function)
  1. AssemblyAI (PRIMARY)
     - Saves audio bytes to a temp file
     - Uses AssemblyAI SDK with SpeechModel.best for highest accuracy
     - Free tier: $50 credits ≈ 185+ hours of transcription
     - Cleans up temp file after transcription
  2. Google Gemini File API (FALLBACK)
     - Uploads temp audio file to Gemini
     - Uses gemini-2.5-flash to transcribe
     - Deletes file from Gemini cloud storage after transcription
  3. HuggingFace Whisper (LAST RESORT)
     - Sends raw audio bytes to openai/whisper-large-v3 HuggingFace API

TEXT-TO-SPEECH (text_to_speech function)
  - Sends text to HuggingFace facebook/mms-tts-eng model
  - Returns FLAC audio bytes
  - Frontend receives and plays audio in <audio> element

FACIAL EMOTION ANALYSIS (analyze_face function)
  - Receives JPEG image bytes (webcam snapshot)
  - Sends to HuggingFace dima806/facial_emotions_image_detection model
  - Returns list of emotions with confidence scores:
      e.g. [{ "label": "happy", "score": 0.92 }, { "label": "neutral", ... }]
  - Called periodically during the interview session

AUDIO FORMAT SUPPORT:
  The system handles multiple audio MIME types from different browsers:
    audio/webm  → .webm file (Chrome/Edge)
    audio/mp4   → .mp4 file  (Safari)
    audio/ogg   → .ogg file  (Firefox)
    audio/wav   → .wav file  (some browsers)

================================================================================
13. DATABASE SCHEMA
================================================================================

MongoDB Database: ai_interview_db

----------------------------------------
COLLECTION: users
----------------------------------------

Field           Type      Description
-----------     ------    -----------
_id             ObjectId  Auto-generated MongoDB ID
name            String    User's full name
email           String    User's email (unique identifier)
password        String    bcrypt-hashed password
target_role     String    e.g. "Frontend Developer", "Data Scientist"
resume_text     String    Raw extracted text from uploaded resume
skills          String    AI-extracted skills summary (comma-separated)
resume_score    Integer   AI resume quality score (0–100)
resume_feedback Object    {
                            strengths: [String],
                            gaps: [String],
                            improvements: [String]
                          }

----------------------------------------
COLLECTION: reports
----------------------------------------

Field           Type      Description
-----------     ------    -----------
_id             ObjectId  Auto-generated MongoDB ID (used as report_id)
email           String    User's email (links to users collection)
name            String    User's name (denormalized)
target_role     String    Role user interviewed for (denormalized)
timestamp       String    ISO 8601 UTC timestamp of interview completion
overall_score   Integer   Average score across all questions (0–10 scale)
score_data      Array     List of per-question objects:
                          [
                            {
                              question:     String,
                              answer:       String,
                              score:        Integer (1–10),
                              strengths:    String,
                              weaknesses:   String,
                              improvements: String,
                              better_answer: String,
                              emotions:     Array (optional)
                            },
                            ...
                          ]
skills          String    Skills at time of interview

================================================================================
14. DEPLOYMENT GUIDE
================================================================================

-------------------------------------
14.1 DEPLOY BACKEND TO RENDER
-------------------------------------

The project includes a render.yaml that auto-configures the Render deployment.

Step 1: Push your code to GitHub (ensure backend/ folder is in root)

Step 2: Go to https://render.com → New → Web Service
        Select "Deploy from GitHub repo"

Step 3: Render will auto-detect render.yaml and configure:
        Build Command : pip install -r backend/requirements.txt
        Start Command : uvicorn backend.main:app --host 0.0.0.0 --port $PORT
        Runtime       : Python

Step 4: Set Environment Variables in Render Dashboard:
        OPENAI_API_KEY      = your OpenAI key
        GEMINI_API_KEY      = your Gemini key
        HUGGINGFACE_API_KEY = your HuggingFace key
        ASSEMBLYAI_API_KEY  = your AssemblyAI key
        MONGO_URI           = your MongoDB Atlas connection string
        JWT_SECRET          = your secret key
        FRONTEND_URL        = https://your-app.vercel.app

Step 5: Deploy. Your backend URL will be:
        https://ai-interview-backend.onrender.com

NOTE: Free-tier Render services spin down after 15 minutes of inactivity.
      First request may be slow (cold start). Upgrade to Starter plan for
      always-on service.

-------------------------------------
14.2 DEPLOY FRONTEND TO VERCEL
-------------------------------------

Step 1: Install Vercel CLI (optional) or use GitHub integration

Step 2: Set the VITE_BACKEND_URL in Vercel environment variables:
        VITE_BACKEND_URL = https://ai-interview-backend.onrender.com/api

Step 3: Deploy from Vercel dashboard or CLI:
        npm install -g vercel
        cd frontend
        vercel

Step 4: Vercel auto-detects Vite and sets:
        Build Command  : npm run build
        Output Dir     : dist
        Install Command: npm install

Step 5: The vercel.json in the frontend folder handles SPA routing:
        All routes → /index.html (prevents 404 on page refresh)

Step 6: After deploy, update FRONTEND_URL in Render environment variables
        to your Vercel app URL (e.g. https://ai-interview-xyz.vercel.app)
        so CORS is properly configured.

================================================================================
15. TESTING
================================================================================

FRONTEND E2E TESTS (Playwright):

  Run all E2E tests:
    cd frontend
    npm run test:e2e

  Run only Desktop tests:
    npm run test:e2e:desktop

  Run only Tablet tests:
    npm run test:e2e:tablet

  Run only Mobile tests:
    npm run test:e2e:mobile

  Test configuration is in: frontend/playwright.config.ts
  Test files are in: frontend/tests/

  The tests check:
  - Landing page loads correctly
  - Login/signup flow works
  - Resume upload functions
  - Interview session operates end-to-end
  - Report page renders correctly

BACKEND API TESTS:

  Run backend integration tests:
    cd backend
    python test_e2e.py

  Run Gemini API connectivity check:
    python test_gemini.py

  These tests verify:
  - API endpoints respond correctly
  - Authentication flow (signup/login)
  - Resume upload and parsing
  - Question generation
  - Answer evaluation
  - Report saving and retrieval

================================================================================
16. COMMON ERRORS & TROUBLESHOOTING
================================================================================

ERROR: "Could not connect to MongoDB on startup"
  Fix : Make sure mongod is running in a separate terminal.
        OR check that MONGO_URI is correctly set in backend/.env

ERROR: "GEMINI_API_KEY is not configured" / "OPENAI_API_KEY is not configured"
  Fix : Add the missing key to backend/.env.
        The system will still work using its offline fallback engine.

ERROR: "Network Error" or "Failed to fetch" in browser
  Fix : Confirm the backend is running on port 8000.
        Check that VITE_BACKEND_URL in frontend/.env matches the backend URL.
        Check that CORS is allowing your frontend URL (set FRONTEND_URL).

ERROR: "CORS policy: No 'Access-Control-Allow-Origin'"
  Fix : Add your frontend URL to FRONTEND_URL in backend/.env (or Render env vars).
        Restart the backend after changing .env.

ERROR: "ModuleNotFoundError: No module named 'backend'"
  Fix : Run uvicorn from the PROJECT ROOT folder, not from inside backend/:
        cd "AI_ Interview"
        uvicorn backend.main:app --reload

ERROR: "pyrefly: ignore [missing-import]" warnings in editor
  Fix : These are harmless editor annotations used for type-checking suppression.
        They do not affect runtime behavior.

ERROR: TTS audio is not playing
  Fix : Check HUGGINGFACE_API_KEY is valid and has inference credits.
        The HuggingFace free inference API has rate limits.

ERROR: Microphone button not working
  Fix : Your browser must have microphone permission granted for localhost.
        Check browser settings → site permissions → allow microphone.
        HTTPS is required in production for microphone access.

ERROR: Face analysis always returns empty emotions
  Fix : Ensure webcam is enabled and allowed in browser permissions.
        Check HUGGINGFACE_API_KEY is valid.
        The facial emotion model may have a HuggingFace cold-start delay.

ERROR: Render deployment - app crashes on start
  Fix : Ensure MONGO_URI points to MongoDB Atlas (not localhost).
        Ensure all required env vars are set in the Render dashboard.
        Check Render logs for the specific Python error.

ERROR: Vercel - 404 on page refresh (e.g. /dashboard)
  Fix : The frontend/vercel.json file handles this. Make sure it exists with:
        { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }

================================================================================
17. PROJECT FILE REFERENCE
================================================================================

KEY FILE               LOCATION                          PURPOSE
-------------------    ------------------------------    ----------------------
main.py                backend/main.py                   FastAPI app, CORS, routers
database.py            backend/database.py               MongoDB client + db ref
auth.py                backend/routers/auth.py           signup, login endpoints
interview.py           backend/routers/interview.py      All interview API routes
ai_service.py          backend/services/ai_service.py    All AI logic + fallbacks
audio_face_service.py  backend/services/audio_face_service.py  TTS, STT, face
requirements.txt       backend/requirements.txt          Python dependencies
.env.example           backend/.env.example              Env var template

App.jsx                frontend/src/App.jsx              Navbar + all Routes
main.jsx               frontend/src/main.jsx             React DOM entry + providers
index.css              frontend/src/index.css            Global CSS design system
ThemeContext.jsx       frontend/src/context/             Dark/Light theme provider
Home.jsx               frontend/src/pages/               Landing page
LoginSignup.jsx        frontend/src/pages/               Auth forms
Dashboard.jsx          frontend/src/pages/               Main user dashboard
ResumeUpload.jsx       frontend/src/pages/               Resume upload & analysis
InterviewScreen.jsx    frontend/src/pages/               Live interview session
Report.jsx             frontend/src/pages/               Post-interview report
Stats.jsx              frontend/src/pages/               Score trend statistics
FeedbackHistory.jsx    frontend/src/pages/               Past session history
Profile.jsx            frontend/src/pages/               User profile editor

package.json           frontend/package.json             NPM deps + scripts
vite.config.js         frontend/vite.config.js           Vite build config
vercel.json            frontend/vercel.json              Vercel SPA routing fix
playwright.config.ts   frontend/playwright.config.ts     E2E test config

render.yaml            render.yaml                       Render.com deploy config
.env.example           .env.example                      Root env var template
.gitignore             .gitignore                        Git ignore rules

================================================================================
                          QUICK REFERENCE CHEAT SHEET
================================================================================

START BACKEND (from project root):
    uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000

START FRONTEND (from frontend/ folder):
    npm run dev

API BASE URL (local):
    http://127.0.0.1:8000/api

API DOCS (Swagger UI):
    http://127.0.0.1:8000/docs

APP URL (local):
    http://localhost:5173

RUN TESTS:
    cd frontend && npm run test:e2e
    cd backend  && python test_e2e.py

================================================================================
                END OF README — AI INTERVIEW SIMULATOR PROJECT
================================================================================
