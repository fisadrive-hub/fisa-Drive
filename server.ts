import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ADMIN_EMAILS = new Set(['fisadrive@gmail.com', 'qaqilsaeed@gmail.com']);

const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
  projectId?: string;
};

if (!firebaseConfig.projectId || firebaseConfig.projectId === 'remixed-project-id') {
  throw new Error('Firebase projectId is missing or unconfigured in firebase-applet-config.json');
}

const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface FirebaseJwtHeader {
  alg?: string;
  kid?: string;
}

interface FirebaseJwtPayload {
  aud?: string;
  iss?: string;
  sub?: string;
  exp?: number;
  iat?: number;
  auth_time?: number;
  email?: string;
  email_verified?: boolean;
}

let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;

async function getFirebasePublicCerts(forceRefresh = false): Promise<Record<string, string>> {
  const now = Date.now();
  if (!forceRefresh && certsExpiresAt > now && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }

  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (${res.status})`);
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  cachedCerts = (await res.json()) as Record<string, string>;
  certsExpiresAt = now + maxAgeSec * 1000;
  return cachedCerts;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const json = Buffer.from(segment, 'base64url').toString('utf8');
  return JSON.parse(json) as T;
}

async function verifyFirebaseIdToken(idToken: string): Promise<FirebaseJwtPayload> {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed JWT.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = decodeBase64UrlJson<FirebaseJwtHeader>(headerB64);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported JWT algorithm or missing key ID.');
  }

  let certs = await getFirebasePublicCerts(false);
  let certPem = certs[header.kid];
  if (!certPem) {
    certs = await getFirebasePublicCerts(true);
    certPem = certs[header.kid];
  }
  if (!certPem) {
    throw new Error('Unknown Firebase signing key.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const isValidSignature = verifier.verify(certPem, Buffer.from(signatureB64, 'base64url'));
  if (!isValidSignature) {
    throw new Error('Invalid Firebase token signature.');
  }

  const payload = decodeBase64UrlJson<FirebaseJwtPayload>(payloadB64);
  const nowSec = Math.floor(Date.now() / 1000);

  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Expired token.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Token issued in the future.');
  }
  if (typeof payload.auth_time !== 'number' || payload.auth_time > nowSec + 300) {
    throw new Error('Invalid auth_time.');
  }
  if (payload.aud !== FIREBASE_PROJECT_ID) {
    throw new Error('Invalid token audience.');
  }
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
    throw new Error('Invalid token issuer.');
  }
  if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) {
    throw new Error('Invalid token subject.');
  }

  return payload;
}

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
    const decoded = await verifyFirebaseIdToken(idToken);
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
