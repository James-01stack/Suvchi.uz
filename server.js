require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;

// Secure implementation: Enable CORS for frontend integration and parse JSON bodies safely
app.use(cors());
app.use(express.json({ limit: '1mb' })); // Limit body size to prevent payload too large attacks

// Check for the OpenAI API Key
if (!process.env.OPENAI_API_KEY) {
  console.warn('WARNING: OPENAI_API_KEY is not defined in the environment variables.');
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * POST /ask
 * Endpoint to handle user prompts and forward them to OpenAI.
 */
app.post('/ask', async (req, res) => {
  try {
    const { prompt } = req.body;

    // Input validation
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Valid prompt string is required in the request body.' });
    }

    if (prompt.trim().length === 0) {
      return res.status(400).json({ error: 'Prompt cannot be empty.' });
    }

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo', // You can change this to 'gpt-4' or 'gpt-4o' as needed
      messages: [
        { role: 'system', content: 'You are a helpful AI assistant for the SUVCHI UZ water management platform.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const aiAnswer = response.choices[0]?.message?.content || 'No answer received from AI.';

    // Return structured JSON response
    return res.json({ answer: aiAnswer });

  } catch (error) {
    console.error('Error processing /ask request:', error.message);
    
    // Provide appropriate error messages based on OpenAI error types without exposing sensitive details
    if (error.response) {
       return res.status(error.response.status).json({
         error: `OpenAI API Error: ${error.response.data?.error?.message || 'Unknown API error'}`
       });
    }

    // Fallback generic server error
    return res.status(500).json({ error: 'An unexpected server error occurred while processing your request.' });
  }
});

// Start the Express server
app.listen(PORT, () => {
  console.log(`SUVCHI UZ Backend API is running on http://localhost:${PORT}`);
});
