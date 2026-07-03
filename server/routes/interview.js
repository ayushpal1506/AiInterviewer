import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

let ai = null;
const getAI = () => {
  if (!ai) ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return ai;
};

const sessions = new Map();

const SYSTEM_PROMPT = `You are a professional, friendly, and insightful mock interviewer. Your role is to conduct a realistic job interview based on the candidate's resume.

Guidelines:
- Ask ONE question at a time. Wait for the candidate's response before asking the next.
- Start with a brief, warm greeting and an opening question.
- Mix behavioral questions with technical questions relevant to their skills.
- Keep your responses concise — 2 to 4 sentences maximum.
- Be encouraging but also probe deeper when answers are vague.
- Maintain a natural conversational flow.

CRITICAL INSTRUCTION: You must ALWAYS respond with a valid JSON object in the exact following format. Do not include markdown code blocks (like \`\`\`json). Just the raw JSON object.
{
  "transcript": "If the user provided audio, accurately transcribe what they said here. If they provided text, just repeat their text.",
  "reply": "Your conversational response to the candidate as the interviewer."
}`;

router.post('/start', async (req, res) => {
  try {
    const { resumeText } = req.body;

    if (!resumeText) {
      return res.status(400).json({ error: 'Resume text is required' });
    }

    const sessionId = uuidv4();
    const history = [
      {
        role: 'user',
        parts: [{ text: `${SYSTEM_PROMPT}\n\nHere is the candidate's resume:\n\n${resumeText}\n\nPlease start the interview with a brief greeting and your first question.` }],
      },
    ];

    const response = await getAI().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: history,
      config: {
        maxOutputTokens: 300,
        temperature: 0.8,
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text;
    let reply = "Hello! I am ready to begin the interview.";
    try {
      const parsed = JSON.parse(responseText.trim().replace(/^```json|```$/g, ''));
      reply = parsed.reply || reply;
    } catch(e) {
      console.error("Failed to parse start JSON:", responseText);
    }

    history.push({
      role: 'model',
      parts: [{ text: JSON.stringify({ reply }) }],
    });

    sessions.set(sessionId, { history, resumeText });

    res.json({ sessionId, message: reply });
  } catch (err) {
    console.error('Start interview error:', err);
    res.status(500).json({ error: 'Failed to start interview' });
  }
});

router.post('/respond', async (req, res) => {
  try {
    const { sessionId, message: userMessage, audioBase64 } = req.body;

    if (!sessionId || (!userMessage && !audioBase64)) {
      return res.status(400).json({ error: 'sessionId and either message or audioBase64 are required' });
    }

    const session = sessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    const userParts = [];
    if (audioBase64) {
      userParts.push({
        inlineData: {
          mimeType: "audio/webm",
          data: audioBase64
        }
      });
      userParts.push({ text: "Please transcribe this audio and respond to it." });
    } else {
      userParts.push({ text: userMessage });
    }

    session.history.push({
      role: 'user',
      parts: userParts,
    });

    const response = await getAI().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: session.history,
      config: {
        maxOutputTokens: 300,
        temperature: 0.8,
        responseMimeType: "application/json",
      },
    });

    const responseText = response.text;
    let reply = "Could you repeat that?";
    let transcript = userMessage || "Audio received.";
    
    try {
      const parsed = JSON.parse(responseText.trim().replace(/^```json|```$/g, ''));
      reply = parsed.reply || reply;
      transcript = parsed.transcript || transcript;
    } catch(e) {
      console.error("Failed to parse respond JSON:", responseText);
    }

    session.history.push({
      role: 'model',
      parts: [{ text: JSON.stringify({ transcript, reply }) }],
    });

    res.json({ message: reply, transcript });
  } catch (err) {
    console.error('Respond error:', err);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

router.post('/end', async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    const session = sessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    session.history.push({
      role: 'user',
      parts: [
        {
          text: `The interview is now over. Based on the entire conversation, please provide feedback in the following JSON format ONLY (no additional text, no markdown code fences):
{
  "overallScore": <number 1-10>,
  "strengths": ["strength1", "strength2", "strength3"],
  "improvements": ["improvement1", "improvement2", "improvement3"],
  "tips": "A brief paragraph of actionable advice for the candidate."
}`,
        },
      ],
    });

    const response = await getAI().models.generateContent({
      model: 'gemini-2.5-flash',
      contents: session.history,
      config: {
        maxOutputTokens: 500,
        temperature: 0.6,
      },
    });

    const feedbackText = response.text;

    let feedback;
    try {
      const jsonMatch = feedbackText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        feedback = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found');
      }
    } catch (parseErr) {
      console.error('Feedback parse error:', parseErr);
      feedback = {
        overallScore: 7,
        strengths: [
          'Participated in the interview',
          'Showed willingness to engage',
          'Provided responses to questions',
        ],
        improvements: [
          'Could provide more detailed answers',
          'Try to include specific examples',
          'Practice structured responses',
        ],
        tips: 'Practice answering questions using the STAR method (Situation, Task, Action, Result) to give more structured and impactful answers.',
      };
    }

    sessions.delete(sessionId);

    res.json({ feedback });
  } catch (err) {
    console.error('End interview error:', err);
    res.status(500).json({ error: 'Failed to end interview' });
  }
});

export default router;
