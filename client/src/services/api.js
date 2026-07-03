const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = {
  async startInterview(resumeText) {
    const response = await fetch(`${API_BASE_URL}/api/interview/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumeText }),
    });
    if (!response.ok) throw new Error('Failed to start interview');
    return response.json();
  },

  async sendResponse(sessionId, message) {
    const response = await fetch(`${API_BASE_URL}/api/interview/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, message }),
    });
    if (!response.ok) throw new Error('Failed to get response');
    return response.json();
  },

  async endInterview(sessionId) {
    const response = await fetch(`${API_BASE_URL}/api/interview/end`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    });
    if (!response.ok) throw new Error('Failed to end interview');
    return response.json();
  },
};

export default api;
