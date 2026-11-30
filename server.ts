import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'aarogya-store.json');

// Session signing key from env with secure random fallback in memory
const SESSION_SECRET = process.env.SESSION_SECRET
  ? Buffer.from(process.env.SESSION_SECRET, 'utf8')
  : crypto.randomBytes(32);

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface StoredUser {
  id: string;
  fullName: string;
  mobileNumber: string;
  age: number;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface PublicUser {
  id: string;
  fullName: string;
  mobileNumber: string;
  age: number;
  createdAt: string;
}

interface StoreFile {
  users: Record<string, StoredUser>;
  mobileIndex: Record<string, string>;
  userData: Record<string, Record<string, unknown>>;
}

interface AuthenticatedRequest extends Request {
  userId?: string;
  tokenJti?: string;
}

const revokedTokenIds = new Set<string>();
const authAttempts = new Map<string, { count: number; resetAt: number }>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function readStore(): StoreFile {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    return { users: {}, mobileIndex: {}, userData: {} };
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreFile>;
    return {
      users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
      mobileIndex:
        parsed.mobileIndex && typeof parsed.mobileIndex === 'object'
          ? parsed.mobileIndex
          : {},
      userData:
        parsed.userData && typeof parsed.userData === 'object'
          ? parsed.userData
          : {},
    };
  } catch {
    return { users: {}, mobileIndex: {}, userData: {} };
  }
}

function writeStore(store: StoreFile): void {
  ensureDataDir();
  const tmpPath = path.resolve(DATA_DIR, `aarogya-store.${process.pid}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  fs.renameSync(tmpPath, STORE_PATH);
}

function normalizeMobile(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[^\d]/g, '');
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    mobileNumber: user.mobileNumber,
    age: user.age,
    createdAt: user.createdAt,
  };
}

function signToken(userId: string): string {
  const payload = {
    sub: userId,
    jti: crypto.randomUUID(),
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyToken(
  token: string
): { sub: string; jti: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as { sub?: string; jti?: string; exp?: number };
    if (
      typeof parsed.sub !== 'string' ||
      typeof parsed.jti !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    if (revokedTokenIds.has(parsed.jti)) return null;
    return { sub: parsed.sub, jti: parsed.jti, exp: parsed.exp };
  } catch {
    return null;
  }
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 25;
  const entry = authAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    authAttempts.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxAttempts) {
    return false;
  }
  entry.count += 1;
  return true;
}

function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const verified = verifyToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }

  const store = readStore();
  if (!store.users[verified.sub]) {
    res.status(401).json({ error: 'Account not found.' });
    return;
  }

  req.userId = verified.sub;
  req.tokenJti = verified.jti;
  next();
}

function getAgeGroup(age: number): 'child' | 'adult' | 'elderly' {
  if (age < 18) return 'child';
  if (age >= 60) return 'elderly';
  return 'adult';
}

function buildInitialUserData(user: StoredUser, language: string): Record<string, unknown> {
  const today = new Date().toISOString().slice(0, 10);
  const nowIso = new Date().toISOString();
  const ageGroup = getAgeGroup(user.age);
  const lang = language === 'te' ? 'te' : language === 'hi' ? 'hi' : 'en';

  return {
    language: lang,
    activeProfileId: `prof_${user.id}`,
    parentalControls: {
      enabled: ageGroup === 'child',
      pin: '1234',
      lockChildRecords: true,
      hideSensitiveDetailsForChild: true,
      requirePinToModify: true,
    },
    acknowledgedAlertIds: [],
    profiles: [
      {
        id: `prof_${user.id}`,
        name: user.fullName,
        age: user.age,
        ageGroup,
        relation: lang === 'te' ? 'నేను' : lang === 'hi' ? 'स्वयं' : 'Self',
        isChildProtected: ageGroup === 'child',
        createdAt: nowIso,
      },
    ],
    records: [
      {
        id: `rec_welcome_${Date.now().toString(36)}`,
        profileId: `prof_${user.id}`,
        date: today,
        time: '08:30',
        feeling: 'good',
        waterGlasses: 4,
        sleepHours: 7.5,
        notes:
          lang === 'te'
            ? 'ఆరోగ్య మిత్ర ఖాతా ప్రారంభించబడింది.'
            : lang === 'hi'
            ? 'आरोग्य मित्र खाता बनाया गया।'
            : 'Aarogya Mitra account created. Ready to log daily wellness.',
        createdAt: nowIso,
      },
    ],
    reminders: [],
    consultations: [],
    localServices: [
      {
        id: 'srv_default_1',
        name: 'Emergency Medical Ambulance (108)',
        type: 'ambulance',
        phone: '108',
        address: 'Statewide 24/7 Rapid Dispatch',
        hours: 'Open 24 Hours',
        supportsGroup: 'all',
      },
      {
        id: 'srv_default_2',
        name: 'Primary Health & Family Clinic (PHC)',
        type: 'clinic',
        phone: '104',
        address: 'Main Road Community Health Center',
        hours: '8:00 AM – 8:00 PM',
        supportsGroup: 'all',
      },
      {
        id: 'srv_default_3',
        name: 'Jan Aushadhi 24/7 Pharmacy',
        type: 'pharmacy',
        phone: '1800 180 8080',
        address: 'District Hospital Road',
        hours: 'Open 24 Hours',
        supportsGroup: 'all',
      },
    ],
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));
  app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'https://shabeena1999.github.io');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.post('/api/auth/register', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`reg:${clientIp}`)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const fullName =
      typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const mobileNumber = normalizeMobile(body.mobileNumber);
    const age = Number(body.age);
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword =
      typeof body.confirmPassword === 'string' ? body.confirmPassword : '';
    const language = typeof body.language === 'string' ? body.language : 'en';

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Please enter a valid full name (2–80 characters).' });
      return;
    }

    if (mobileNumber.length < 10 || mobileNumber.length > 15) {
      res.status(400).json({ error: 'Please enter a valid 10 to 15 digit mobile number.' });
      return;
    }

    if (!Number.isInteger(age) || age < 1 || age > 120) {
      res.status(400).json({ error: 'Please enter a valid age between 1 and 120.' });
      return;
    }

    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Password and Confirm Password do not match.' });
      return;
    }

    const store = readStore();
    if (store.mobileIndex[mobileNumber]) {
      res.status(409).json({
        error: 'An account with this mobile number already exists. Please log in.',
      });
      return;
    }

    const userId = crypto.randomUUID();
    const passwordSalt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, passwordSalt);

    const newUser: StoredUser = {
      id: userId,
      fullName,
      mobileNumber,
      age,
      passwordSalt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    const initialData = buildInitialUserData(newUser, language);

    store.users[userId] = newUser;
    store.mobileIndex[mobileNumber] = userId;
    store.userData[userId] = initialData;
    writeStore(store);

    const token = signToken(userId);
    res.status(201).json({
      token,
      user: toPublicUser(newUser),
      data: initialData,
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`login:${clientIp}`)) {
      res.status(429).json({ error: 'Too many login attempts. Please try again later.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const mobileNumber = normalizeMobile(body.mobileNumber);
    const password = typeof body.password === 'string' ? body.password : '';

    if (mobileNumber.length < 10 || !password) {
      res.status(400).json({ error: 'Mobile number and password are required.' });
      return;
    }

    const store = readStore();
    const userId = store.mobileIndex[mobileNumber];
    const user = userId ? store.users[userId] : undefined;

    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid mobile number or password.' });
      return;
    }

    const token = signToken(user.id);
    const data = store.userData[user.id] || buildInitialUserData(user, 'en');
    res.json({
      token,
      user: toPublicUser(user),
      data,
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (req.tokenJti) {
      revokedTokenIds.add(req.tokenJti);
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const user = req.userId ? store.users[req.userId] : undefined;
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  app.get('/api/user/data', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const user = req.userId ? store.users[req.userId] : undefined;
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const data = store.userData[user.id] || buildInitialUserData(user, 'en');
    res.json({ data });
  });

  app.put('/api/user/data', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    if (!body || typeof body.data !== 'object' || body.data === null || Array.isArray(body.data)) {
      res.status(400).json({ error: 'Invalid health data payload.' });
      return;
    }

    const store = readStore();
    if (!req.userId || !store.users[req.userId]) {
      res.status(401).json({ error: 'Unauthorized.' });
      return;
    }

    const rawData = body.data as Record<string, unknown>;
    const allowedKeys = new Set([
      'language',
      'activeProfileId',
      'profiles',
      'records',
      'reminders',
      'consultations',
      'localServices',
      'parentalControls',
      'acknowledgedAlertIds',
    ]);
    const safeData: Record<string, unknown> = {};
    for (const key of Object.keys(rawData)) {
      if (allowedKeys.has(key)) {
        safeData[key] = rawData[key];
      }
    }

    store.userData[req.userId] = safeData;
    writeStore(store);
    res.json({ ok: true });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*path', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aarogya Mitra server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
