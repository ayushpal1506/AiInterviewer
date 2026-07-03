import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import VoiceVisualizer from '../components/VoiceVisualizer';
import '../styles/interview.css';

const API_URL = 'http://localhost:3001/api/interview';

export default function Interview() {
  const [interviewState, setInterviewState] = useState('ready');
  const [aiState, setAiState] = useState('idle');
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [timer, setTimer] = useState(0);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [voices, setVoices] = useState([]);
  const [textInput, setTextInput] = useState('');

  const [mediaRecorder, setMediaRecorder] = useState(null);
  const audioChunksRef = useRef([]);

  const transcriptRef = useRef(null);
  const navigate = useNavigate();

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Load voices
  useEffect(() => {
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
  }, []);

  // Timer
  useEffect(() => {
    let interval = null;
    if (interviewState === 'active') {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [interviewState]);

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [messages]);



  const speakText = useCallback(
    (text) => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1;

      const availableVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();
      const preferredVoice = availableVoices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Google') ||
            v.name.includes('Samantha') ||
            v.name.includes('Daniel') ||
            v.name.includes('Karen'))
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      } else {
        const englishVoice = availableVoices.find((v) => v.lang.startsWith('en'));
        if (englishVoice) utterance.voice = englishVoice;
      }

      setAiState('speaking');
        setAiState('idle');

      window.speechSynthesis.speak(utterance);
    },
    [voices]
  );

  const startInterview = async () => {
    const resumeText = sessionStorage.getItem('resumeText');
    if (!resumeText) {
      navigate('/resume');
      return;
    }

    setInterviewState('active');
    setAiState('thinking');

    try {
      const res = await fetch(`${API_URL}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText }),
      });
      const data = await res.json();
      setSessionId(data.sessionId);
      setMessages([
        { role: 'ai', text: data.message, timestamp: new Date().toLocaleTimeString() },
      ]);
      speakText(data.message);
    } catch (err) {
      console.error('Failed to start interview:', err);
      setAiState('idle');
    }
  };

  const sendUserResponse = async (userText, audioBase64 = null) => {
    if (userText) {
      setMessages((prev) => [
        ...prev,
        { role: 'user', text: userText, timestamp: new Date().toLocaleTimeString() },
      ]);
    } else if (audioBase64) {
      setMessages((prev) => [
        ...prev,
        { role: 'user', text: '🎤 (Audio sent)', timestamp: new Date().toLocaleTimeString() },
      ]);
    }

    setAiState('thinking');

    try {
      const res = await fetch(`${API_URL}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: userText, audioBase64 }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate response');
      }

      setMessages((prev) => {
        // If we sent audio, update the last user message with the actual transcript
        const newMessages = [...prev];
        if (audioBase64 && newMessages.length >= 2) {
           newMessages[newMessages.length - 2].text = data.transcript || '🎤 (Audio transcribed)';
        }
        return [
          ...newMessages,
          { role: 'ai', text: data.message, timestamp: new Date().toLocaleTimeString() },
        ];
      });
      speakText(data.message);
    } catch (err) {
      console.error('Failed to send response:', err);
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: 'Sorry, there was an error connecting to the server. Please start a new interview.', timestamp: new Date().toLocaleTimeString() },
      ]);
      setAiState('idle');
    }
  };

  const endInterview = async () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
    window.speechSynthesis.cancel();
    setInterviewState('ended');
    setAiState('idle');
    setShowEndConfirm(false);

    try {
      const res = await fetch(`${API_URL}/end`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      setFeedback(data.feedback);
    } catch (err) {
      console.error('Failed to end interview:', err);
      setFeedback({
        overallScore: 0,
        strengths: ['Interview ended'],
        improvements: ['Could not retrieve feedback'],
        tips: 'Try again later.',
      });
    }
  };

  const getStatusLabel = () => {
    switch (aiState) {
      case 'listening':
        return 'Listening';
      case 'thinking':
        return 'Thinking';
      case 'speaking':
        return 'Speaking';
      default:
        return 'Ready';
    }
  };

  const getStatusColor = () => {
    switch (aiState) {
      case 'listening':
        return '#22c55e';
      case 'thinking':
        return '#f59e0b';
      case 'speaking':
        return '#6366f1';
      default:
        return '#64748b';
    }
  };

  // Ready state
  if (interviewState === 'ready') {
    return (
      <div className="interview-page main-content">
        <div className="ready-overlay animate-fade-in">
          <div className="ready-card glass-card">
            <h1>🎙️ AI Mock Interview</h1>
            <p className="ready-description">
              Your resume has been analyzed. The AI interviewer will ask you personalized
              questions based on your experience.
            </p>
            <div className="ready-tips">
              <h3>💡 Tips for Success</h3>
              <ul>
                <li>Speak clearly and at a natural pace</li>
                <li>Take a moment to think before answering</li>
                <li>Use the STAR method for behavioral questions</li>
                <li>Be specific with examples from your experience</li>
              </ul>
            </div>

            <button className="btn-primary start-btn" onClick={startInterview}>
              🚀 Start Interview
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Ended state
  if (interviewState === 'ended') {
    return (
      <div className="interview-page main-content">
        <div className="ended-overlay animate-fade-in">
          <div className="ended-card glass-card">
            <h1>🎉 Interview Complete!</h1>
            <p className="ended-duration">Duration: {formatTime(timer)}</p>

            {feedback ? (
              <div className="feedback-container">
                <div className="score-circle">
                  <span className="score-value">{feedback.overallScore}</span>
                  <span className="score-label">/ 10</span>
                </div>

                <div className="feedback-section">
                  <h3>💪 Strengths</h3>
                  <ul>
                    {feedback.strengths &&
                      feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>

                <div className="feedback-section">
                  <h3>📈 Areas for Improvement</h3>
                  <ul>
                    {feedback.improvements &&
                      feedback.improvements.map((imp, i) => <li key={i}>{imp}</li>)}
                  </ul>
                </div>

                <div className="feedback-section">
                  <h3>🎯 Pro Tips</h3>
                  <p>{feedback.tips}</p>
                </div>
              </div>
            ) : (
              <div className="feedback-loading">
                <div className="loading-spinner"></div>
                <p>Generating feedback...</p>
              </div>
            )}

            <div className="ended-actions">
              <button className="btn-secondary" onClick={() => navigate('/resume')}>
                📄 New Interview
              </button>
              <button className="btn-primary" onClick={() => navigate('/')}>
                🏠 Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active state
  return (
    <div className="interview-page main-content">
      <div className="interview-header">
        <div className="header-left">
          <span className="timer">⏱️ {formatTime(timer)}</span>
          <span className="status-pill" style={{ '--status-color': getStatusColor() }}>
            <span className="status-dot"></span>
            {getStatusLabel()}
          </span>
        </div>
        <button className="btn-end" onClick={() => setShowEndConfirm(true)}>
          End Interview
        </button>
      </div>

      <div className="interview-main">
        <div className="visualizer-panel glass-card">
          <VoiceVisualizer isActive={interviewState === 'active'} mode={aiState} />

        </div>

        <div className="transcript-panel glass-card" ref={transcriptRef}>
          <h3>📝 Transcript</h3>
          {messages.length === 0 && (
            <p className="transcript-empty">Conversation will appear here...</p>
          )}
          {messages.map((msg, idx) => (
            <div key={idx} className={`transcript-message ${msg.role}-message`}>
              <div className="message-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span className="message-role">{msg.role === 'ai' ? '🤖 AI' : '👤 You'}</span>
                <span className="message-time" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{msg.timestamp}</span>
              </div>
              <p>{msg.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="interview-controls-wrapper">
        <div className="interview-controls">
          <button
            className={`mic-btn ${aiState === 'listening' ? 'listening' : ''}`}
            onClick={async () => {
              if (aiState === 'listening' && mediaRecorder && mediaRecorder.state !== 'inactive') {
                mediaRecorder.stop();
                setAiState('thinking');
              } else if (aiState !== 'thinking' && aiState !== 'speaking') {
                try {
                  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                  const recorder = new MediaRecorder(stream);
                  
                  recorder.ondataavailable = (e) => {
                    if (e.data.size > 0) {
                      audioChunksRef.current.push(e.data);
                    }
                  };
            
                  recorder.onstop = () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    audioChunksRef.current = [];
                    
                    const reader = new FileReader();
                    reader.readAsDataURL(audioBlob);
                    reader.onloadend = () => {
                      const base64Data = reader.result.split(',')[1];
                      sendUserResponse(null, base64Data);
                    };
                    
                    stream.getTracks().forEach(track => track.stop());
                  };
            
                  audioChunksRef.current = [];
                  recorder.start();
                  setMediaRecorder(recorder);
                  setAiState('listening');
                } catch(e) {
                  console.error("Mic error:", e);
                  alert("Could not access microphone. Please ensure permissions are granted.");
                  setAiState('idle');
                }
              }
            }}
          >
            🎤
            {aiState === 'listening' && <span className="mic-pulse"></span>}
          </button>
        </div>
        <form 
          className="text-input-form" 
          onSubmit={(e) => {
            e.preventDefault();
            if (textInput.trim() && aiState !== 'thinking' && aiState !== 'speaking') {
              sendUserResponse(textInput.trim());
              setTextInput('');
            }
          }}
        >
          <input 
            type="text" 
            value={textInput} 
            onChange={(e) => setTextInput(e.target.value)} 
            placeholder="Type your response here if mic isn't working..." 
            disabled={aiState === 'thinking' || aiState === 'speaking'}
          />
          <button 
            type="submit" 
            className="btn-primary"
            disabled={!textInput.trim() || aiState === 'thinking' || aiState === 'speaking'}
          >
            Send
          </button>
        </form>
      </div>

      {showEndConfirm && (
        <div className="modal-overlay" onClick={() => setShowEndConfirm(false)}>
          <div className="modal-card glass-card" onClick={(e) => e.stopPropagation()}>
            <h3>End Interview?</h3>
            <p>Are you sure you want to end the interview? You'll receive feedback on your performance.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowEndConfirm(false)}>
                Continue
              </button>
              <button className="btn-primary btn-danger" onClick={endInterview}>
                End Interview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
