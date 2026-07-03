# 🎙️ AI Mock Interview Platform

An advanced, voice-interactive AI Mock Interview platform designed to help candidates practice and refine their interviewing skills. The platform analyzes a candidate's uploaded resume, conducts a dynamic, voice-based interview using Gemini 2.5 Flash, and provides detailed, structured feedback on their performance.

## 🚀 Features

*   **Resume-Driven Interviews:** Extracts text from uploaded PDF resumes (using Tesseract.js / PDF.js) and tailors interview questions specifically to the candidate's experience.
*   **100% Voice-Based Interaction:** Bypasses standard, restrictive browser APIs by using a custom `MediaRecorder` audio engine. Captures raw audio across all browsers (including Brave, Safari, and Chrome) and streams it directly to the AI.
*   **Native AI Audio Processing:** Leverages **Gemini 2.5 Flash's** native audio understanding capabilities to process spoken responses directly without relying on clunky third-party Speech-to-Text services.
*   **Premium Glassmorphism UI:** Built with Vanilla CSS featuring a stunning, responsive dark mode, animated gradients, and interactive voice visualizers.
*   **Detailed Feedback Generation:** The AI concludes the interview by providing a structured JSON evaluation, including an overall score, identified strengths, areas for improvement, and actionable pro-tips.
*   **Firebase Authentication:** Secure login and registration using Firebase Auth.

## 🛠️ Tech Stack

*   **Frontend:** React, Vite, Vanilla CSS
*   **Backend:** Node.js, Express.js
*   **Database / Auth:** Firebase Authentication
*   **AI Engine:** Google Gemini API (Gemini 2.5 Flash)
*   **Resume OCR:** Tesseract.js & PDF.js

## ⚙️ Setup Instructions

### 1. Prerequisites
You will need Node.js installed on your machine. You will also need a Firebase Project and a Google Gemini API Key.

### 2. Clone the Repository
\`\`\`bash
git clone <your-github-repo-url>
cd AiInterview
\`\`\`

### 3. Backend Setup
1. Navigate to the server directory:
   \`\`\`bash
   cd server
   npm install
   \`\`\`
2. Create a \`.env\` file in the `server` directory and add your Gemini API Key:
   \`\`\`env
   GEMINI_API_KEY=your_gemini_api_key_here
   PORT=3001
   \`\`\`
3. Start the backend server:
   \`\`\`bash
   npm start
   \`\`\`

### 4. Frontend Setup
1. Open a new terminal and navigate to the client directory:
   \`\`\`bash
   cd client
   npm install
   \`\`\`
2. Create a \`.env\` file in the `client` directory and add your Firebase configuration:
   \`\`\`env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   \`\`\`
3. Start the React development server:
   \`\`\`bash
   npm run dev
   \`\`\`

## 📝 Usage

1. Open \`http://localhost:5173\` in your browser (Chrome, Safari, Brave, etc. all supported).
2. Create an account or log in.
3. Upload your PDF resume (the OCR process will run entirely locally in your browser).
4. Start the interview, allow microphone permissions, and speak your answers.
5. End the interview to receive your scored feedback!
