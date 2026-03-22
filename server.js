import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { config } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '.env') });

import express from 'express';
import Anthropic from '@anthropic-ai/sdk';

if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your-key-here') {
  console.error('\n❌  ANTHROPIC_API_KEY is not set.');
  console.error('    Copy .env.example to .env and add your API key.\n');
  process.exit(1);
}

const app = express();
const client = new Anthropic();

app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

app.post('/api/explain', async (req, res) => {
  const { object } = req.body;

  if (!object || typeof object !== 'string' || object.trim().length === 0) {
    return res.status(400).json({ error: 'Please provide an object to explain.' });
  }

  const trimmed = object.trim().slice(0, 200);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    const stream = client.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 1024,
      system: `You are a friendly, enthusiastic science communicator who loves explaining how everyday objects are made.

Your explanations are:
- Fun and engaging, written for curious people of all ages
- Clear and concise — 4 to 6 short paragraphs
- Structured: begin with the raw materials, walk through the key manufacturing steps, and close with one surprising or delightful fact
- Rich with vivid analogies and sensory details so the reader can almost feel the process
- Warm and excited in tone — you genuinely love this stuff

Do not use markdown headers or bullet points. Write in flowing, readable paragraphs.`,
      messages: [{ role: 'user', content: `How is a ${trimmed} made?` }],
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
  } catch (err) {
    console.error('Claude API error:', err.message);
    res.write(`data: ${JSON.stringify({ error: 'Something went wrong. Please try again.' })}\n\n`);
  } finally {
    res.end();
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🏭  How Stuff is Made`);
  console.log(`    http://localhost:${PORT}\n`);
});
