// FinSight AI — Minimal Backend Proxy (Updated for Groq / Llama)
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001; 

// Track the GROQ key instead of OpenAI
const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Updated diagnostic line to watch for your new Groq key
console.log('DIAGNOSTIC -> Loaded API Key starts with:', GROQ_API_KEY ? GROQ_API_KEY.substring(0, 12) : 'NOTHING (UNDEFINED)');

if (!GROQ_API_KEY) {
  console.error('ERROR: GROQ_API_KEY is not set inside your .env file.');
  process.exit(1);
}

app.use(cors());
app.use(express.json({ limit: '15mb' }));

app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/api/chat', async (req, res) => {
  try {
    const { system, messages, max_tokens } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: { message: 'messages array is required' } });
    }

    const formattedMessages = [];
    if (system) {
      formattedMessages.push({ role: 'system', content: system });
    }
    
    messages.forEach(msg => {
      formattedMessages.push({
        role: msg.role,
        content: msg.content
      });
    });

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant', // Swapped to Groq's highly stable, fast-tier production model
        max_tokens: max_tokens || 1000,
        messages: formattedMessages
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    const compatibleResponse = {
      content: [
        {
          type: 'text',
          text: data.choices[0].message.content
        }
      ]
    };

    res.json(compatibleResponse);
  } catch (err) {
    console.error('Proxy error:', err);
    res.status(500).json({ error: { message: 'Internal proxy error' } });
  }
});

app.listen(PORT, () => {
  console.log(`FinSight AI backend proxy running on http://localhost:${PORT}`);
});