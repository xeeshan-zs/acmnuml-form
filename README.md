# ACM Forms

A full-stack "Google Forms" clone for ACM NUML Lahore.

## Tech Stack
- **Frontend**: React (Vite), TypeScript, Tailwind CSS
- **Backend**: Firebase Cloud Functions (Node.js)
- **Database**: Cloud Firestore
- **Auth**: Firebase Authentication
- **Storage**: Supabase Storage

## Prerequisites
- Node.js v18+
- Firebase CLI (`npm install -g firebase-tools`)
- Java (for Firebase Emulators, optional)

## Setup

### 1. Clone & Install
```bash
# Install Frontend Dependencies
cd frontend
npm install

# Install Backend Dependencies
cd ../functions
npm install
```

### 2. Environment Variables
Create `.env` in `/frontend`:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Run Locally
```bash
# Run Frontend
cd frontend
npm run dev

# Run Functions (Emulator)
cd functions
npm run serve
```

## Deployment
```bash
# Deploy Frontend (Firebase Hosting)
cd frontend
npm run build
firebase deploy --only hosting

# Deploy Functions
cd functions
npm run deploy
```
