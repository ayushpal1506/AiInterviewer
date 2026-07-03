import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/home.css';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home-page">
      {/* ── Hero Section ── */}
      <section className="hero-section">
        <span className="hero-badge">✨ AI-Powered Interview Prep</span>

        <h1 className="hero-title">
          Ace Your <span className="gradient-text">Next Interview</span> with AI
        </h1>

        <p className="hero-subtitle">
          Practice with an intelligent AI interviewer that adapts to your resume,
          asks relevant questions, and provides instant, actionable feedback to
          help you land your dream job.
        </p>

        <div className="hero-cta">
          <Link to={user ? '/upload' : '/register'} className="btn-primary">
            🚀 {user ? 'Upload Resume' : 'Get Started Free'}
          </Link>
          <a href="#features" className="btn-secondary">
            Learn More ↓
          </a>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="features-section" id="features">
        <div className="section-header">
          <h2>
            Why Choose <span className="gradient-text">InterviewAI</span>?
          </h2>
          <p>
            Everything you need to prepare for your next interview, powered by
            cutting-edge artificial intelligence.
          </p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📄</div>
            <h3>Smart Resume Analysis</h3>
            <p>
              Upload your resume and our AI extracts key skills, experience, and
              achievements to create a personalized interview tailored just for
              you.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎙️</div>
            <h3>Voice Interview</h3>
            <p>
              Experience a realistic mock interview with voice interaction.
              Practice speaking naturally while our AI listens, understands, and
              responds in real time.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Instant Feedback</h3>
            <p>
              Receive a comprehensive performance report with scores, strengths,
              areas for improvement, and actionable suggestions after every
              session.
            </p>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="process-section">
        <div className="section-header">
          <h2>
            How It <span className="gradient-text">Works</span>
          </h2>
          <p>Four simple steps to interview confidence.</p>
        </div>

        <div className="process-steps">
          <div className="process-step">
            <div className="step-number">1</div>
            <h3>Create Account</h3>
            <p>Sign up in seconds with your email or Google account.</p>
          </div>

          <div className="process-step">
            <div className="step-number">2</div>
            <h3>Upload Resume</h3>
            <p>Upload your resume and let our AI analyze your background.</p>
          </div>

          <div className="process-step">
            <div className="step-number">3</div>
            <h3>Start Interview</h3>
            <p>Begin a voice-powered mock interview tailored to your profile.</p>
          </div>

          <div className="process-step">
            <div className="step-number">4</div>
            <h3>Get Feedback</h3>
            <p>Review detailed scores, strengths, and tips to improve.</p>
          </div>
        </div>
      </section>

      {/* ── Stats Section ── */}
      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">10K+</div>
            <div className="stat-label">Interviews Completed</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">95%</div>
            <div className="stat-label">User Satisfaction</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">50+</div>
            <div className="stat-label">Industries Covered</div>
          </div>

          <div className="stat-card">
            <div className="stat-value">24/7</div>
            <div className="stat-label">Always Available</div>
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="cta-section">
        <div className="cta-card">
          <h2>Ready to ace your next interview?</h2>
          <p>
            Join thousands of candidates who boosted their confidence and landed
            their dream jobs with InterviewAI.
          </p>
          <Link to={user ? '/upload' : '/register'} className="btn-primary">
            🎯 {user ? 'Start Practicing' : 'Get Started Now'}
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
