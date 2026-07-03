import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createWorker } from 'tesseract.js';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import '../styles/resume.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing...');
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const processImage = async (imageFile) => {
    setLoading(true);
    setProgress(0);
    setError('');
    try {
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          setStatusText(m.status);
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          } else {
            setProgress(Math.round((m.progress || 0) * 100));
          }
        },
      });
      const { data: { text } } = await worker.recognize(imageFile);
      setResumeText(text);
      await worker.terminate();
    } catch (err) {
      setError('Failed to process image. Please try again.');
      console.error('OCR Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const processPDF = async (pdfFile) => {
    setLoading(true);
    setProgress(0);
    setError('');
    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;
      let fullText = '';

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: context, viewport }).promise;

        const imageData = canvas.toDataURL('image/png');
        const worker = await createWorker('eng', 1, {
          logger: (m) => {
            setStatusText(m.status);
            if (m.status === 'recognizing text') {
              const pageProgress = ((i - 1) / totalPages + m.progress / totalPages) * 100;
              setProgress(Math.round(pageProgress));
            } else {
              setProgress(Math.round((m.progress || 0) * 100));
            }
          },
        });

        const { data: { text } } = await worker.recognize(imageData);
        fullText += text + '\n\n';
        await worker.terminate();
      }

      setResumeText(fullText.trim());
    } catch (err) {
      setError('Failed to process PDF. Please try again.');
      console.error('PDF OCR Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFile = (selectedFile) => {
    setError('');

    if (!selectedFile.type.startsWith('image/') && selectedFile.type !== 'application/pdf') {
      setError('Please upload an image (PNG, JPG) or PDF file.');
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB.');
      return;
    }

    setFile(selectedFile);
    setFileName(selectedFile.name);
    setFileSize(formatFileSize(selectedFile.size));

    if (selectedFile.type === 'application/pdf') {
      processPDF(selectedFile);
    } else {
      processImage(selectedFile);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  };

  const handleStartInterview = () => {
    sessionStorage.setItem('resumeText', resumeText);
    navigate('/interview');
  };

  return (
    <div className="resume-page main-content">
      <div className="resume-header animate-fade-in">
        <h1>Upload Your Resume</h1>
        <p>Upload your resume as an image or PDF and our AI will extract the content for your interview.</p>
      </div>

      {!resumeText && !loading && (
        <div
          className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <span className="upload-icon">📄</span>
          <p className="upload-text">
            Drag & drop your resume here, or <span>browse files</span>
          </p>
          <p className="upload-hint">Supports PNG, JPG, PDF • Max 10MB</p>
          <input
            ref={fileInputRef}
            type="file"
            className="upload-input"
            accept="image/*,.pdf"
            onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
          />
        </div>
      )}

      {fileName && (
        <div className="file-info glass-card animate-slide-up">
          <span className="file-icon">{fileName.endsWith('.pdf') ? '📋' : '🖼️'}</span>
          <div className="file-details">
            <span className="file-name">{fileName}</span>
            <span className="file-size">{fileSize}</span>
          </div>
        </div>
      )}

      {loading && (
        <div className="progress-container animate-fade-in">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <p className="progress-text">{statusText} {progress}%</p>
        </div>
      )}

      {error && <div className="ocr-error auth-error">⚠️ {error}</div>}

      {resumeText && (
        <div className="ocr-result animate-slide-up">
          <h3>📝 Extracted Resume Text</h3>
          <textarea
            className="ocr-textarea"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Resume text will appear here..."
          />
          <div className="resume-actions">
            <button
              className="btn-secondary"
              onClick={() => {
                setResumeText('');
                setFile(null);
                setFileName('');
                setFileSize('');
              }}
            >
              Re-upload
            </button>
            <button className="btn-primary" onClick={handleStartInterview}>
              🎙️ Start Interview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
