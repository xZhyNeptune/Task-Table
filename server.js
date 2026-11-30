const express = require('express');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { createStorage } = require('./storage');
const { createClassroomSync } = require('./classroom-sync');

const app = express();
const PORT = process.env.PORT || 3077;
const IS_VERCEL = Boolean(process.env.VERCEL);
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000; // 3 วัน (72 ชั่วโมง)
const SESSION_COOKIE_NAME = 'qb_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 10;
const loginFailures = new Map();
let classroomSync = null;

app.disable('x-powered-by');

const WEEKLY_CLASS_SCHEDULE = {
  0: [],
  1: [
    { time: '08:00 - 10:00', room: 'ปฏิบัติ', code: 'COE67-376', name: 'หัวข้อพิเศษด้านวิศวกรรมคอมพิวเตอร์และปัญญาประดิษฐ์', section: '2' },
    { time: '10:00 - 12:00', room: 'E-Testing 1', code: 'COE67-243', name: 'การเรียนรู้ของเครื่อง 2', section: '3' },
    { time: '15:00 - 18:00', room: 'AD1311', code: 'GEN67-161', name: 'นวัตกรรมและผู้ประกอบการ', section: '32' }
  ],
  2: [
    { time: '08:00 - 10:00', room: '03202', code: 'COE67-302', name: 'สัญญาณและระบบเบื้องต้น', section: '1' },
    { time: '13:00 - 14:00', room: 'E-Testing 1', code: 'COE67-243', name: 'การเรียนรู้ของเครื่อง 2', section: '3' },
    { time: '15:00 - 18:00', room: 'E-Testing 1', code: 'COE67-333', name: 'การทดสอบซอฟต์แวร์', section: '1' }
  ],
  3: [
    { time: '08:00 - 10:00', room: '03202', code: 'COE67-303', name: 'กฎหมายและจริยธรรมด้านเทคโนโลยีสารสนเทศ', section: '1' },
    { time: '10:00 - 12:00', room: '041500 (ไทยบุรี)', code: 'COE67-391', name: 'เตรียมสหกิจศึกษา', section: '1' }
  ],
  4: [
    { time: '10:00 - 12:00', room: 'ปฏิบัติ', code: 'COE67-376', name: 'หัวข้อพิเศษด้านวิศวกรรมคอมพิวเตอร์และปัญญาประดิษฐ์', section: '2' }
  ],
  5: [
    { time: '13:00 - 16:00', room: 'ปฏิบัติ', code: 'COE67-332', name: 'การพัฒนาโปรแกรมสำหรับอุปกรณ์ไร้สาย', section: '1' }
  ],
  6: [
    { time: '10:00 - 12:00', room: 'Online', code: 'COE67-342', name: 'การประมวลผลภาษาธรรมชาติ', section: '1' },
    { time: '13:00 - 15:00', room: 'Online', code: 'COE67-342', name: 'การประมวลผลภาษาธรรมชาติ', section: '1' }
  ]
};

function getAccessKey() {
  return String(process.env.BOARD_ACCESS_KEY || '').trim();
}

function getRequestBaseUrl(req) {
  if (process.env.PUBLIC_BASE_URL) {
    return String(process.env.PUBLIC_BASE_URL).replace(/\/+$/, '');
  }
  const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim().toLowerCase();
  const proto = rawProto === 'https' ? 'https' : 'http';
  const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`).split(',')[0].trim();
  const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : `localhost:${PORT}`;
  return `${proto}://${safeHost}`;
}

function getCanonicalOAuthBaseUrl(req) {
  if (process.env.PUBLIC_BASE_URL) {
    return String(process.env.PUBLIC_BASE_URL).trim().replace(/\/+$/, '');
  }
  const isVercelEnv = Boolean(process.env.VERCEL);
  const prodHost = String(process.env.VERCEL_PROJECT_PRODUCTION_URL || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
  if (isVercelEnv && process.env.VERCEL_ENV === 'production' && prodHost) {
    return `https://${prodHost}`;
  }
  let base = getRequestBaseUrl(req);
  if (!isVercelEnv) {
    base = base.replace(/^http:\/\/127\.0\.0\.1(:|$)/i, 'http://localhost$1');
  }
  return base;
}

function isRequestHttps(req) {
  if (IS_VERCEL || req.secure) return true;
  const xfProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return xfProto === 'https';
}

function isAllowedOrigin(origin, req) {
  if (!origin) return true;
  const cleanOrigin = String(origin).trim().replace(/\/+$/, '');
  const currentBase = getRequestBaseUrl(req);
  if (cleanOrigin === currentBase) return true;
  if (cleanOrigin === `http://localhost:${PORT}` || cleanOrigin === `http://127.0.0.1:${PORT}`) return true;
  if (process.env.PUBLIC_BASE_URL && cleanOrigin === String(process.env.PUBLIC_BASE_URL).trim().replace(/\/+$/, '')) {
    return true;
  }
  if (/^https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com$/.test(cleanOrigin)) return true;
  return false;
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  raw.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  });
  return out;
}

function signSessionCookie(secret) {
  const payload = Buffer.from(JSON.stringify({
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS
  }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionCookie(token, secret) {
  if (!token || !secret || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Boolean(parsed && parsed.exp && Number(parsed.exp) > Date.now());
  } catch (e) {
    return false;
  }
}

function isBoardAuthenticated(req) {
  const accessKey = getAccessKey();
  if (!accessKey) return true;
  const cookies = parseCookies(req);
  return verifySessionCookie(cookies[SESSION_COOKIE_NAME], accessKey);
}

function getClientIp(req) {
  if (IS_VERCEL && req.headers['x-vercel-forwarded-for']) {
    const vIp = String(req.headers['x-vercel-forwarded-for']).split(',')[0].trim();
    if (vIp) return vIp;
  }
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.ip || req.socket?.remoteAddress || 'unknown';
}

function setSessionCookieHeader(res, req, value, maxAgeSec) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`
  ];
  if (isRequestHttps(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

// Security headers for all routes
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isRequestHttps(req)) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (!req.path.startsWith('/api/classroom/oauth/')) {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https://api.qrserver.com https://*.googleusercontent.com; media-src 'self' https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    );
  }
  next();
});

// Strict origin / CORS & No-Store Cache headers for API endpoints
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const origin = req.headers.origin;
  res.setHeader('Vary', 'Origin');
  if (origin && isAllowedOrigin(origin, req)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') {
    if (origin && !isAllowedOrigin(origin, req)) {
      return res.status(403).json({ error: 'ไม่อนุญาตให้เรียกใช้งาน API ข้ามโดเมน' });
    }
    return res.status(204).end();
  }
  if (origin && !isAllowedOrigin(origin, req) && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    return res.status(403).json({ error: 'ไม่อนุญาตให้แก้ไขข้อมูลข้ามโดเมน' });
  }
  next();
});

app.use(express.json({ limit: '256kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const DATA_DIR = path.join(__dirname, 'data');
if (!IS_VERCEL && !fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const storage = createStorage(DATA_DIR);

const SAMPLE_TASK_ID_REGEX = /^quest-sample-\d+$/;

async function loadTasks() {
  try {
    const parsed = await storage.getJson('tasks', null);
    if (!Array.isArray(parsed)) {
      await storage.setJson('tasks', []);
      return [];
    }
    const cleaned = parsed.filter((t) => !(t && SAMPLE_TASK_ID_REGEX.test(String(t.id || ''))));
    if (cleaned.length !== parsed.length) {
      await storage.setJson('tasks', cleaned);
    }
    return cleaned;
  } catch (err) {
    console.error('Error reading tasks:', err);
    return [];
  }
}

async function saveTasks(tasks) {
  try {
    await storage.setJson('tasks', tasks);
  } catch (err) {
    console.error('Error writing tasks:', err);
  }
}

// ลบงานในช่อง "ทำเสร็จแล้ว" ที่เกิน 3 วันอัตโนมัติ
async function purgeExpiredCompletedTasks(tasks) {
  const now = Date.now();
  let changed = false;
  const expiredIds = [];
  const filtered = tasks.filter((task) => {
    if (task.status === 'done' && task.completedAt) {
      const elapsed = now - Number(task.completedAt);
      if (elapsed >= THREE_DAYS_MS) {
        changed = true;
        if (task.externalId) expiredIds.push(task.externalId);
        return false;
      }
    }
    return true;
  });

  if (classroomSync && expiredIds.length > 0) {
    for (const extId of expiredIds) {
      await classroomSync.markExternalIdDismissed(extId);
    }
  }

  if (changed) {
    await saveTasks(filtered);
  }
  return { tasks: filtered, changed };
}

// เรียงลำดับงานตามวันที่ต้องส่งใกล้ที่สุดอยู่ด้านบน
function sortTasksByDueDate(tasks) {
  return [...tasks].sort((a, b) => {
    const timeA = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
    const timeB = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
    if (timeA !== timeB) return timeA - timeB;
    return (a.createdAt || 0) - (b.createdAt || 0);
  });
}

// ระบบ Server-Sent Events (SSE) สำหรับซิงค์ข้อมูลแบบเรียลไทม์ระหว่างคอมและมือถือ
const sseClients = new Set();

async function broadcastUpdate(type = 'tasks_updated', payload = {}) {
  const { tasks } = await purgeExpiredCompletedTasks(await loadTasks());
  const sorted = sortTasksByDueDate(tasks);
  const message = JSON.stringify({
    type,
    tasks: sorted,
    publicUrl: tunnelState.publicUrl,
    tunnelStatus: tunnelState.status,
    serverTime: Date.now(),
    ...payload
  });

  for (const client of sseClients) {
    try {
      client.write(`data: ${message}\n\n`);
    } catch (e) {
      sseClients.delete(client);
    }
  }
}

classroomSync = createClassroomSync({
  storage,
  port: PORT,
  loadTasks,
  saveTasks,
  purgeExpiredCompletedTasks,
  broadcastUpdate
});

// ตรวจสอบและลบงานที่เสร็จเกิน 3 วันทุกๆ 30 วินาที (เฉพาะโหมดรันบน PC)
if (!IS_VERCEL) {
  setInterval(async () => {
    try {
      const { changed } = await purgeExpiredCompletedTasks(await loadTasks());
      if (changed) {
        await broadcastUpdate('purged_expired');
      }
    } catch (e) {
      console.error('Purge interval error:', e.message);
    }
  }, 30 * 1000);
}

// หา IP ในวง LAN เผื่อใช้งานควบคู่กับ Public Link
function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

// ระบบสร้าง Public Link (Cloudflare Quick Tunnel) เพื่อเปิดจากมือถือที่ไหนก็ได้โดยไม่ต้องใช้เน็ตเดียวกับคอม
const tunnelState = {
  publicUrl: null,
  status: 'starting', // 'starting' | 'connected' | 'error'
  error: null,
  process: null
};

function startPublicTunnel() {
  let cloudflaredBin;
  try {
    cloudflaredBin = require('cloudflared').bin;
  } catch (e) {
    cloudflaredBin = null;
  }

  if (!cloudflaredBin || !fs.existsSync(cloudflaredBin)) {
    tunnelState.status = 'error';
    tunnelState.error = 'ไม่พบไฟล์ cloudflared binary';
    return;
  }

  tunnelState.status = 'starting';
  const child = spawn(cloudflaredBin, ['tunnel', '--url', `http://localhost:${PORT}`], {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true
  });

  tunnelState.process = child;

  const extractUrl = (chunk) => {
    const text = chunk.toString();
    const match = text.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
    if (match && match[0] && tunnelState.publicUrl !== match[0]) {
      tunnelState.publicUrl = match[0];
      tunnelState.status = 'connected';
      console.log(`\n=============================================================`);
      console.log(`✦ [Genshin Quest Board] ลิงก์ออนไลน์สำหรับเปิดบนมือถือ (ทุกเครือข่าย 4G/5G/Wi-Fi):`);
      console.log(`👉 ${tunnelState.publicUrl}`);
      console.log(`=============================================================\n`);
      broadcastUpdate('tunnel_ready');
    }
  };

  child.stdout.on('data', extractUrl);
  child.stderr.on('data', extractUrl);

  child.on('exit', (code) => {
    if (tunnelState.status !== 'connected') {
      tunnelState.status = 'error';
      tunnelState.error = `Tunnel exited with code ${code}`;
    }
  });
}

// ==================== Optional Board Passcode Auth & Endpoints ====================
app.get('/api/auth/status', (req, res) => {
  const key = getAccessKey();
  res.json({
    protected: Boolean(key),
    authenticated: !key || isBoardAuthenticated(req)
  });
});

app.post('/api/auth/login', (req, res) => {
  const accessKey = getAccessKey();
  if (!accessKey) {
    return res.json({ success: true, authenticated: true });
  }

  const ip = getClientIp(req);
  const now = Date.now();
  const entry = loginFailures.get(ip);
  if (entry && now - entry.windowStart < LOGIN_WINDOW_MS && entry.count >= LOGIN_MAX_FAILS) {
    return res.status(429).json({ error: 'ลองผิดเกินกำหนด กรุณารอสักครู่แล้วลองใหม่' });
  }

  const passcode = String(req.body?.passcode || '').trim();
  const inputHash = crypto.createHash('sha256').update(passcode, 'utf8').digest();
  const keyHash = crypto.createHash('sha256').update(accessKey, 'utf8').digest();

  if (!crypto.timingSafeEqual(inputHash, keyHash)) {
    const prev = entry && now - entry.windowStart < LOGIN_WINDOW_MS
      ? entry
      : { count: 0, windowStart: now };
    prev.count += 1;
    loginFailures.set(ip, prev);
    return res.status(401).json({ error: 'รหัสผ่านไม่ถูกต้อง' });
  }

  loginFailures.delete(ip);
  const cookieToken = signSessionCookie(accessKey);
  setSessionCookieHeader(res, req, cookieToken, Math.floor(SESSION_TTL_MS / 1000));
  res.json({ success: true, authenticated: true });
});

app.post('/api/auth/logout', (req, res) => {
  setSessionCookieHeader(res, req, '', 0);
  res.json({ success: true });
});

app.use('/api', (req, res, next) => {
  if (
    req.path === '/auth/status' ||
    req.path === '/auth/login' ||
    req.path === '/auth/logout' ||
    req.path === '/classroom/oauth/callback'
  ) {
    return next();
  }
  if (!isBoardAuthenticated(req)) {
    return res.status(401).json({
      error: 'กรุณาใส่รหัสผ่านเพื่อเข้าใช้งานกระดานภารกิจ',
      authRequired: true
    });
  }
  next();
});

// API Endpoints
app.get('/api/events', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  sseClients.add(res);

  const { tasks } = await purgeExpiredCompletedTasks(await loadTasks());
  const initPayload = JSON.stringify({
    type: 'init',
    tasks: sortTasksByDueDate(tasks),
    publicUrl: tunnelState.publicUrl,
    tunnelStatus: tunnelState.status,
    serverTime: Date.now()
  });
  res.write(`data: ${initPayload}\n\n`);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

app.get('/api/info', (req, res) => {
  const localIps = getLocalIPs();
  const baseUrl = getRequestBaseUrl(req);
  res.json({
    port: PORT,
    isVercel: IS_VERCEL,
    storageMode: storage.mode,
    audioUrl: process.env.AUDIO_OST_URL || '/media/teyvat-ost.mp3',
    localUrl: IS_VERCEL ? baseUrl : `http://localhost:${PORT}`,
    lanUrls: IS_VERCEL ? [baseUrl] : localIps.map((ip) => `http://${ip}:${PORT}`),
    publicUrl: IS_VERCEL ? baseUrl : tunnelState.publicUrl,
    tunnelStatus: IS_VERCEL ? 'connected' : tunnelState.status,
    weeklySchedule: WEEKLY_CLASS_SCHEDULE,
    threeDaysMs: THREE_DAYS_MS,
    serverTime: Date.now()
  });
});

app.get('/api/tasks', async (req, res) => {
  try {
    if (IS_VERCEL) {
      classroomSync.maybeAutoSyncOnDemand(getCanonicalOAuthBaseUrl(req)).catch(() => {});
    }
    const { tasks } = await purgeExpiredCompletedTasks(await loadTasks());
    res.json({
      tasks: sortTasksByDueDate(tasks),
      serverTime: Date.now()
    });
  } catch (err) {
    res.status(500).json({ error: 'ไม่สามารถโหลดรายการภารกิจได้' });
  }
});

app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description, dueDate, workType, status, course } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'กรุณาระบุหัวข้องาน' });
    }
    if (!dueDate) {
      return res.status(400).json({ error: 'กรุณาระบุวันที่ส่ง' });
    }

    const cleanTitle = String(title).trim();
    const cleanCourse = course ? String(course).trim() : '';
    const cleanDesc = description ? String(description).trim() : '';
    const cleanDue = String(dueDate).trim();
    if (cleanTitle.length > 200 || cleanCourse.length > 160 || cleanDesc.length > 2000 || cleanDue.length > 40) {
      return res.status(400).json({ error: 'ความยาวข้อความเกินกำหนด' });
    }
    if (Number.isNaN(new Date(cleanDue).getTime())) {
      return res.status(400).json({ error: 'รูปแบบวันเวลาที่กำหนดส่งไม่ถูกต้อง' });
    }

    const validStatuses = ['todo', 'in_progress', 'done'];
    const taskStatus = validStatuses.includes(status) ? status : 'todo';
    const validTypes = ['solo', 'group'];
    const taskWorkType = validTypes.includes(workType) ? workType : 'solo';

    const now = Date.now();
    const newTask = {
      id: `quest-${now}-${Math.random().toString(36).slice(2, 7)}`,
      title: cleanTitle,
      course: cleanCourse,
      description: cleanDesc,
      dueDate: cleanDue,
      workType: taskWorkType,
      status: taskStatus,
      createdAt: now,
      updatedAt: now,
      completedAt: taskStatus === 'done' ? now : null
    };

    const { tasks } = await purgeExpiredCompletedTasks(await loadTasks());
    tasks.push(newTask);
    await saveTasks(tasks);
    await broadcastUpdate('task_added', { taskId: newTask.id });

    res.status(201).json({
      task: newTask,
      tasks: sortTasksByDueDate(tasks)
    });
  } catch (err) {
    res.status(500).json({ error: 'ไม่สามารถบันทึกภารกิจได้' });
  }
});

app.put('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, dueDate, workType, status, course } = req.body;

    if (title !== undefined && String(title).trim().length > 200) {
      return res.status(400).json({ error: 'หัวข้องานยาวเกิน 200 ตัวอักษร' });
    }
    if (course !== undefined && String(course).trim().length > 160) {
      return res.status(400).json({ error: 'ชื่อวิชายาวเกิน 160 ตัวอักษร' });
    }
    if (description !== undefined && String(description).trim().length > 2000) {
      return res.status(400).json({ error: 'รายละเอียดยาวเกิน 2000 ตัวอักษร' });
    }
    if (dueDate !== undefined) {
      const cleanDue = String(dueDate).trim();
      if (!cleanDue || cleanDue.length > 40 || Number.isNaN(new Date(cleanDue).getTime())) {
        return res.status(400).json({ error: 'รูปแบบวันเวลาที่กำหนดส่งไม่ถูกต้อง' });
      }
    }

    const { tasks } = await purgeExpiredCompletedTasks(await loadTasks());
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'ไม่พบภารกิจที่ต้องการแก้ไข' });
    }

    const existing = tasks[idx];
    const now = Date.now();

    const nextStatus = ['todo', 'in_progress', 'done'].includes(status) ? status : existing.status;
    let nextCompletedAt = existing.completedAt;

    // หากย้ายเข้าช่อง "ทำเสร็จแล้ว" ให้เริ่มนับเวลาถอยหลัง 3 วัน
    if (nextStatus === 'done' && existing.status !== 'done') {
      nextCompletedAt = now;
    } else if (nextStatus !== 'done') {
      nextCompletedAt = null;
    }

    const updated = {
      ...existing,
      title: title !== undefined ? String(title).trim() : existing.title,
      course: course !== undefined ? String(course).trim() : (existing.course || ''),
      description: description !== undefined ? String(description).trim() : existing.description,
      dueDate: dueDate !== undefined ? String(dueDate) : existing.dueDate,
      workType: ['solo', 'group'].includes(workType) ? workType : existing.workType,
      status: nextStatus,
      updatedAt: now,
      completedAt: nextCompletedAt
    };

    tasks[idx] = updated;
    await saveTasks(tasks);
    await broadcastUpdate('task_updated', { taskId: updated.id });

    res.json({
      task: updated,
      tasks: sortTasksByDueDate(tasks)
    });
  } catch (err) {
    res.status(500).json({ error: 'ไม่สามารถแก้ไขภารกิจได้' });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { tasks } = await purgeExpiredCompletedTasks(await loadTasks());
    const target = tasks.find((t) => t.id === id);
    const nextTasks = tasks.filter((t) => t.id !== id);

    if (nextTasks.length === tasks.length) {
      return res.status(404).json({ error: 'ไม่พบภารกิจที่ต้องการลบ' });
    }

    if (target && target.externalId) {
      await classroomSync.markExternalIdDismissed(target.externalId);
    }

    await saveTasks(nextTasks);
    await broadcastUpdate('task_deleted', { taskId: id });

    res.json({
      success: true,
      tasks: sortTasksByDueDate(nextTasks)
    });
  } catch (err) {
    res.status(500).json({ error: 'ไม่สามารถลบภารกิจได้' });
  }
});

// ==================== Google Classroom Multi-Account Sync Endpoints ====================
function renderOAuthCallbackHtml({ success, email, label, addedCount, error, nonce }) {
  const safeMsg = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const payload = JSON.stringify({
    type: 'classroom_oauth_done',
    success: Boolean(success),
    email: email || '',
    label: label || '',
    addedCount: Number(addedCount) || 0,
    error: error || ''
  }).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

  const isPolicyError = String(error || '').toLowerCase().includes('admin_policy') ||
    String(error || '').toLowerCase().includes('access_denied') ||
    String(error || '').toLowerCase().includes('blocked');

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>${success ? 'เชื่อมต่อ Google Classroom สำเร็จ' : 'ไม่สามารถเชื่อมต่อ Google Classroom ได้'}</title>
  <style>
    body {
      margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: radial-gradient(circle at 50% 30%, #243158 0%, #0e1326 100%);
      color: #f4efe6; font-family: 'Prompt', 'Kanit', sans-serif; padding: 24px;
    }
    .card {
      max-width: 460px; width: 100%; padding: 28px 26px; border-radius: 16px; text-align: center;
      background: rgba(24, 31, 56, 0.94); border: 1.5px solid rgba(227, 196, 133, 0.65);
      box-shadow: 0 20px 54px rgba(0, 0, 0, 0.65);
    }
    h2 { margin: 0 0 10px; color: ${success ? '#fff3d1' : '#ff9c9c'}; font-size: 1.25rem; }
    p { margin: 0 0 14px; font-size: 0.92rem; line-height: 1.6; color: #dfd9cc; }
    .hint {
      text-align: left; font-size: 0.82rem; padding: 11px 14px; border-radius: 10px;
      background: rgba(227, 196, 133, 0.12); border: 1px solid rgba(227, 196, 133, 0.35);
      color: #fff3d1; margin-bottom: 16px;
    }
    .btn {
      display: inline-block; padding: 9px 22px; border-radius: 999px; text-decoration: none;
      background: #ece5d8; color: #3b4255; font-weight: 700; font-size: 0.88rem; cursor: pointer; border: none;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2>${success ? 'เชื่อมต่อ Akasha Terminal สำเร็จ' : 'การเชื่อมต่อถูกปฏิเสธ'}</h2>
    ${
      success
        ? `<p>เชื่อมต่อบัญชี <strong>${safeMsg(email)}</strong> (${safeMsg(label)}) และดึงงานเข้ากระดานใหม่ <strong>${Number(addedCount) || 0}</strong> รายการเรียบร้อยแล้ว หน้าต่างนี้จะปิดอัตโนมัติ...</p>`
        : `<p>${safeMsg(error)}</p>`
    }
    ${
      !success && isPolicyError
        ? `<div class="hint"><strong>คำแนะนำเพิ่มเติม:</strong> หากอีเมลของสถาบันไม่อนุญาตให้เชื่อมต่อ OAuth ภายนอก คุณสามารถใช้แท็บ <strong>"เชื่อมต่อด่วนผ่านลิงก์ปฏิทิน (.ics)"</strong> ในหน้าตั้งค่า Classroom แทนได้ทันที</div>`
        : ''
    }
    <button type="button" id="oauth-close-btn" class="btn">ปิดหน้าต่างนี้ / กลับไปกระดานภารกิจ</button>
  </div>
  <script nonce="${safeMsg(nonce)}">
    try {
      var closeBtn = document.getElementById('oauth-close-btn');
      if (closeBtn) closeBtn.addEventListener('click', function() { window.close(); });
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage(${payload}, window.location.origin);
      }
    } catch (e) {}
    ${success ? 'setTimeout(function() { window.close(); }, 1300);' : ''}
  </script>
</body>
</html>`;
}

function sendOAuthCallbackPage(res, statusCode, opts) {
  const nonce = crypto.randomBytes(16).toString('base64');
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'self'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; base-uri 'self'; frame-ancestors 'none'`
  );
  return res.status(statusCode).send(renderOAuthCallbackHtml({ ...opts, nonce }));
}

app.get('/api/classroom/status', async (req, res) => {
  try {
    const status = await classroomSync.getSafeStatus(getCanonicalOAuthBaseUrl(req));
    res.json(status);
  } catch (err) {
    console.error('Classroom status error:', err);
    res.status(500).json({ error: 'ไม่สามารถโหลดสถานะ Google Classroom ได้' });
  }
});

app.post('/api/classroom/oauth/config', async (req, res) => {
  try {
    const { clientId, clientSecret } = req.body || {};
    const cleanId = clientId !== undefined ? String(clientId).trim() : undefined;
    const cleanSecret = clientSecret !== undefined ? String(clientSecret).trim() : undefined;
    if ((cleanId && (cleanId.length > 200 || /[\r\n\0]/.test(cleanId))) ||
        (cleanSecret && (cleanSecret.length > 200 || /[\r\n\0]/.test(cleanSecret)))) {
      return res.status(400).json({ error: 'รูปแบบ Client ID หรือ Client Secret ไม่ถูกต้อง' });
    }
    const status = await classroomSync.setOAuthConfig({ clientId: cleanId, clientSecret: cleanSecret }, getCanonicalOAuthBaseUrl(req));
    res.json({ success: true, status });
  } catch (err) {
    console.error('Classroom OAuth config error:', err);
    res.status(500).json({ error: 'ไม่สามารถบันทึกการตั้งค่า OAuth ได้' });
  }
});

app.get('/api/classroom/oauth/start', async (req, res) => {
  try {
    if (String(req.headers['sec-fetch-site'] || '').toLowerCase() === 'cross-site') {
      return sendOAuthCallbackPage(res, 403, { success: false, error: 'ไม่อนุญาตให้เริ่มการเชื่อมต่อจากเว็บไซต์ภายนอก' });
    }
    const label = req.query.label ? String(req.query.label).slice(0, 60) : '';
    const authUrl = await classroomSync.getOAuthStartUrl(label, getCanonicalOAuthBaseUrl(req));
    res.redirect(authUrl);
  } catch (err) {
    return sendOAuthCallbackPage(res, 400, { success: false, error: err.message });
  }
});

app.get('/api/classroom/oauth/callback', async (req, res) => {
  try {
    const baseUrl = getCanonicalOAuthBaseUrl(req);
    const account = await classroomSync.handleOAuthCallback({
      code: req.query.code,
      state: req.query.state,
      error: req.query.error
    }, baseUrl);
    const syncResult = await classroomSync.syncSources({ accountId: account.id, baseUrl });
    return sendOAuthCallbackPage(res, 200, {
      success: true,
      email: account.email,
      label: account.label,
      addedCount: syncResult.addedCount
    });
  } catch (err) {
    return sendOAuthCallbackPage(res, 400, {
      success: false,
      error: err.message || 'เชื่อมต่อ Google Classroom ไม่สำเร็จ'
    });
  }
});

app.put('/api/classroom/settings', async (req, res) => {
  try {
    const status = await classroomSync.updateSettings(req.body || {}, getCanonicalOAuthBaseUrl(req));
    res.json({ success: true, status });
  } catch (err) {
    console.error('Classroom settings error:', err);
    res.status(500).json({ error: 'ไม่สามารถบันทึกการตั้งค่า Classroom ได้' });
  }
});

app.patch('/api/classroom/accounts/:id', async (req, res) => {
  try {
    const status = await classroomSync.updateAccount(req.params.id, req.body || {}, getCanonicalOAuthBaseUrl(req));
    if (!status) {
      return res.status(404).json({ error: 'ไม่พบบัญชี Google Classroom ที่ต้องการแก้ไข' });
    }
    res.json({ success: true, status });
  } catch (err) {
    console.error('Classroom update account error:', err);
    res.status(500).json({ error: 'ไม่สามารถแก้ไขบัญชี Google Classroom ได้' });
  }
});

app.delete('/api/classroom/accounts/:id', async (req, res) => {
  try {
    const status = await classroomSync.removeAccount(req.params.id, getCanonicalOAuthBaseUrl(req));
    if (!status) {
      return res.status(404).json({ error: 'ไม่พบบัญชี Google Classroom ที่ต้องการลบ' });
    }
    res.json({ success: true, status });
  } catch (err) {
    console.error('Classroom delete account error:', err);
    res.status(500).json({ error: 'ไม่สามารถลบบัญชี Google Classroom ได้' });
  }
});

app.post('/api/classroom/ics', async (req, res) => {
  try {
    const { label, url } = req.body || {};
    const result = await classroomSync.addIcsFeed({ label, url }, getCanonicalOAuthBaseUrl(req));
    res.status(201).json({ success: true, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message || 'ไม่สามารถเพิ่มลิงก์ปฏิทินได้' });
  }
});

app.delete('/api/classroom/ics/:id', async (req, res) => {
  try {
    const status = await classroomSync.removeIcsFeed(req.params.id, getCanonicalOAuthBaseUrl(req));
    if (!status) {
      return res.status(404).json({ error: 'ไม่พบลิงก์ปฏิทินที่ต้องการลบ' });
    }
    res.json({ success: true, status });
  } catch (err) {
    console.error('Classroom delete ics error:', err);
    res.status(500).json({ error: 'ไม่สามารถลบลิงก์ปฏิทินได้' });
  }
});

app.post('/api/classroom/sync', async (req, res) => {
  try {
    const baseUrl = getCanonicalOAuthBaseUrl(req);
    const result = await classroomSync.syncSources({ ...(req.body || {}), baseUrl });
    const { tasks } = await purgeExpiredCompletedTasks(await loadTasks());
    res.json({
      success: true,
      ...result,
      tasks: sortTasksByDueDate(tasks)
    });
  } catch (err) {
    console.error('Classroom sync error:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการซิงค์ Google Classroom' });
  }
});

app.post('/api/classroom/reset-dismissed', async (req, res) => {
  try {
    const status = await classroomSync.resetDismissed(getCanonicalOAuthBaseUrl(req));
    res.json({ success: true, status });
  } catch (err) {
    console.error('Classroom reset dismissed error:', err);
    res.status(500).json({ error: 'ไม่สามารถล้างประวัติงานที่เคยลบได้' });
  }
});

if (!IS_VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✦ Genshin Impact Quest Board Server running at http://localhost:${PORT}`);
    startPublicTunnel();
    classroomSync.rescheduleAutoSync().catch(() => {});
    setTimeout(async () => {
      try {
        if (await classroomSync.hasActiveSources()) {
          await classroomSync.syncSources();
        }
      } catch (err) {
        console.error('Initial Classroom sync error:', err.message);
      }
    }, 8000);
  });
}

app.getCanonicalOAuthBaseUrl = getCanonicalOAuthBaseUrl;
module.exports = app;
