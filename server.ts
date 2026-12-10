import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const AUTH_STORE_PATH = path.resolve(__dirname, '.sipm-auth.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_FAILED_ATTEMPTS = 8;

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface ClaimedAuthRecord {
  salt: string;
  hash: string;
  updatedAt: string;
}

interface SessionPayload {
  sub: string;
  jti: string;
  iat: number;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  session?: SessionPayload;
}

const revokedJtis = new Set<string>();
const failedAttemptsByIp = new Map<string, { count: number; firstAt: number }>();

function getEnvPasscode(): string {
  return process.env.SIPM_ACCESS_PASSWORD?.trim() || '';
}

let memoryClaimedRecord: ClaimedAuthRecord | null = null;
const TMP_AUTH_STORE_PATH = '/tmp/.sipm-auth.json';

function readRecordFromPath(filePath: string): ClaimedAuthRecord | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ClaimedAuthRecord>;
    if (
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string' &&
      parsed.salt.length > 0 &&
      parsed.hash.length > 0
    ) {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function loadClaimedRecord(): ClaimedAuthRecord | null {
  if (memoryClaimedRecord) return memoryClaimedRecord;
  const fromWorkspace = readRecordFromPath(AUTH_STORE_PATH);
  if (fromWorkspace) {
    memoryClaimedRecord = fromWorkspace;
    return fromWorkspace;
  }
  const fromTmp = readRecordFromPath(TMP_AUTH_STORE_PATH);
  if (fromTmp) {
    memoryClaimedRecord = fromTmp;
    return fromTmp;
  }
  return null;
}

function saveClaimedRecord(record: ClaimedAuthRecord): void {
  memoryClaimedRecord = record;
  try {
    fs.writeFileSync(AUTH_STORE_PATH, JSON.stringify(record, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });
  } catch {
    try {
      fs.writeFileSync(TMP_AUTH_STORE_PATH, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        mode: 0o600,
      });
    } catch {
      // Keep in-memory record if filesystem is read-only
    }
  }
}

function hashPasswordScrypt(password: string): ClaimedAuthRecord {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64);
  return {
    salt,
    hash: derived.toString('hex'),
    updatedAt: new Date().toISOString(),
  };
}

function verifyScryptPassword(password: string, record: ClaimedAuthRecord): boolean {
  const expected = Buffer.from(record.hash, 'hex');
  const derived = crypto.scryptSync(password, record.salt, 64);
  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
}

function verifyEnvPassword(submitted: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(submitted, 'utf8').digest();
  const b = crypto.createHash('sha256').update(envPasscode, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

function verifySubmittedPassword(submitted: string): {
  valid: boolean;
  configured: boolean;
  source: 'env' | 'claimed' | 'unconfigured';
} {
  const envPass = getEnvPasscode();
  if (envPass) {
    return {
      valid: verifyEnvPassword(submitted, envPass),
      configured: true,
      source: 'env',
    };
  }
  const claimed = loadClaimedRecord();
  if (claimed) {
    return {
      valid: verifyScryptPassword(submitted, claimed),
      configured: true,
      source: 'claimed',
    };
  }
  return {
    valid: false,
    configured: false,
    source: 'unconfigured',
  };
}

function signSessionToken(): string {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: 'sipm-admin',
    jti: crypto.randomBytes(16).toString('hex'),
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encodedPayload)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!payload.jti || !payload.exp || Date.now() > payload.exp) {
      return null;
    }
    if (revokedJtis.has(payload.jti)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return '';
  return auth.slice(7).trim();
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const session = token ? verifySessionToken(token) : null;
  if (!session) {
    res.status(401).json({ status: 'error', message: 'Sesi tidak valid atau telah berakhir.' });
    return;
  }
  req.session = session;
  next();
}

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = failedAttemptsByIp.get(ip);
  if (!entry) return { allowed: true, retryAfterSec: 0 };
  if (now - entry.firstAt > RATE_WINDOW_MS) {
    failedAttemptsByIp.delete(ip);
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    const retryAfterSec = Math.ceil((RATE_WINDOW_MS - (now - entry.firstAt)) / 1000);
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = failedAttemptsByIp.get(ip);
  if (!entry || now - entry.firstAt > RATE_WINDOW_MS) {
    failedAttemptsByIp.set(ip, { count: 1, firstAt: now });
  } else {
    entry.count += 1;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/auth/status', (req: Request, res: Response) => {
    const envPass = getEnvPasscode();
    const claimed = loadClaimedRecord();
    const configured = Boolean(envPass || claimed);
    const source = envPass ? 'env' : claimed ? 'claimed' : 'unconfigured';
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;

    res.json({
      status: 'success',
      data: {
        configured,
        source,
        authenticated: Boolean(session),
      },
    });
  });

  app.post('/api/auth/setup', (req: Request, res: Response) => {
    const envPass = getEnvPasscode();
    const existingClaimed = loadClaimedRecord();
    if (envPass || existingClaimed) {
      res.status(409).json({
        status: 'error',
        message: 'Password akses sudah pernah diatur. Silakan masuk dengan password yang ada.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({
        status: 'error',
        message: 'Password harus terdiri dari 6 hingga 128 karakter.',
      });
      return;
    }

    const record = hashPasswordScrypt(password);
    saveClaimedRecord(record);
    const token = signSessionToken();

    res.json({
      status: 'success',
      data: {
        token,
        source: 'claimed',
      },
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const limit = checkRateLimit(ip);
    if (!limit.allowed) {
      res.status(429).json({
        status: 'error',
        message: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${limit.retryAfterSec} detik.`,
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({
        status: 'error',
        message: 'Masukkan password terlebih dahulu.',
      });
      return;
    }

    const check = verifySubmittedPassword(password);
    if (!check.configured) {
      res.status(409).json({
        status: 'error',
        message: 'Password akses belum diatur.',
      });
      return;
    }

    if (!check.valid) {
      recordFailedAttempt(ip);
      res.status(401).json({
        status: 'error',
        message: 'Password yang Anda masukkan salah.',
      });
      return;
    }

    failedAttemptsByIp.delete(ip);
    const token = signSessionToken();
    res.json({
      status: 'success',
      data: {
        token,
        source: check.source,
      },
    });
  });

  app.post('/api/auth/change-password', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (getEnvPasscode()) {
      res.status(400).json({
        status: 'error',
        message:
          'Password sedang dikelola melalui variabel lingkungan SIPM_ACCESS_PASSWORD. Ubah langsung melalui panel Secrets.',
      });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({
        status: 'error',
        message: 'Masukkan password saat ini dan password baru minimal 6 karakter.',
      });
      return;
    }

    const claimed = loadClaimedRecord();
    if (!claimed || !verifyScryptPassword(currentPassword, claimed)) {
      res.status(401).json({
        status: 'error',
        message: 'Password saat ini tidak cocok.',
      });
      return;
    }

    saveClaimedRecord(hashPasswordScrypt(newPassword));
    res.json({ status: 'success', data: { updated: true } });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const session = token ? verifySessionToken(token) : null;
    if (session?.jti) {
      revokedJtis.add(session.jti);
    }
    res.json({ status: 'success' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SIPM-QA Server listening on port ${PORT}`);
  });
}

void startServer();
