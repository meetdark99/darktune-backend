import express from 'express';
import helmet from 'helmet';
import { resolveAuthorizedSource } from './resolver.js';

const app = express();
app.use(helmet());
app.use(express.json({ limit: '32kb' }));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'darktune-backend' }));

// Development gate. In production, replace this shared key with user authentication
// and short-lived tokens; never ship a permanent secret inside the Android APK.
function requireApiKey(req, res, next) {
  const expected = process.env.DARKTUNE_API_KEY;
  if (!expected) return res.status(503).json({ error: 'Server is not configured.' });
  if (req.get('x-api-key') !== expected) return res.status(401).json({ error: 'Unauthorized.' });
  next();
}

app.post('/api/resolve', requireApiKey, async (req, res) => {
  const rawUrl = req.body?.url;
  if (typeof rawUrl !== 'string' || rawUrl.length > 4096) {
    return res.status(400).json({ error: 'Provide a valid URL.' });
  }

  let parsed;
  try { parsed = new URL(rawUrl); } catch {
    return res.status(400).json({ error: 'The URL is not valid.' });
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return res.status(400).json({ error: 'Only HTTP and HTTPS URLs are supported.' });
  }

  try {
    const result = await resolveAuthorizedSource(parsed);
    if (!result) {
      return res.status(501).json({
        error: 'This source is not connected yet.',
        message: 'This platform needs an official or otherwise authorized resolver before DarkTune can download from it.'
      });
    }
    return res.json(result);
  } catch (error) {
    console.error('Resolve error:', error);
    return res.status(502).json({ error: 'The source could not be resolved.' });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log(`DarkTune backend listening on ${port}`));
