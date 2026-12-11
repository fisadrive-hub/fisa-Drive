import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const ADMIN_EMAILS = new Set(['fisadrive@gmail.com', 'qaqilsaeed@gmail.com']);

const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
  projectId?: string;
};

if (!firebaseConfig.projectId || firebaseConfig.projectId === 'remixed-project-id') {
  throw new Error('Firebase projectId is missing or unconfigured in firebase-applet-config.json');
}

const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');
const STORIES_DIR = path.join(UPLOADS_ROOT, 'stories');
fs.mkdirSync(STORIES_DIR, { recursive: true });

function detectImageExtension(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return 'png';
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

async function verifyAdminRequest(
  req: express.Request,
  res: express.Response
): Promise<boolean> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return false;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Missing authentication token.' });
    return false;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    const email = (decoded.email || '').toLowerCase();
    if (!decoded.email_verified || !ADMIN_EMAILS.has(email)) {
      res.status(403).json({ error: 'Instructor permissions required.' });
      return false;
    }
    return true;
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return false;
  }
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const port = Number(process.env.PORT || 3000);

  app.set('trust proxy', 1);

  // Serve uploaded student pass photos safely
  app.use(
    '/uploads',
    express.static(UPLOADS_ROOT, {
      maxAge: '7d',
      fallthrough: true,
    })
  );

  // Upload compressed student photo (authenticated FisaDrive instructor only)
  app.post(
    '/api/student-photos',
    express.raw({
      type: ['image/jpeg', 'image/png', 'image/webp'],
      limit: '2mb',
    }),
    async (req, res) => {
      const allowed = await verifyAdminRequest(req, res);
      if (!allowed) return;

      const body = req.body;
      if (!Buffer.isBuffer(body) || body.length === 0) {
        res.status(400).json({ error: 'No image file provided.' });
        return;
      }

      const ext = detectImageExtension(body);
      if (!ext) {
        res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
        return;
      }

      const filename = `student_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
      const targetPath = path.join(STORIES_DIR, filename);

      try {
        await fs.promises.writeFile(targetPath, body);
        res.status(201).json({ url: `/uploads/stories/${filename}` });
      } catch (err) {
        console.error('Failed to store student photo:', err);
        res.status(500).json({ error: 'Could not save uploaded photo.' });
      }
    }
  );

  // Delete uploaded student photo (authenticated FisaDrive instructor only)
  app.delete('/api/student-photos/:filename', async (req, res) => {
    const allowed = await verifyAdminRequest(req, res);
    if (!allowed) return;

    const rawName = String(req.params.filename || '');
    if (!/^[a-zA-Z0-9_.-]+$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }

    const safeName = path.basename(rawName);
    const targetPath = path.join(STORIES_DIR, safeName);
    if (!targetPath.startsWith(STORIES_DIR)) {
      res.status(400).json({ error: 'Invalid path.' });
      return;
    }

    try {
      await fs.promises.unlink(targetPath);
    } catch {
      // File may already be absent; return ok
    }
    res.json({ deleted: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`FisaDrive server listening on port ${port}`);
  });
}

void startServer();
