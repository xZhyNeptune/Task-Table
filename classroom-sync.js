const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dns = require('dns').promises;

const DAY_MS = 24 * 60 * 60 * 1000;

// รายวิชาหลักในระบบเพื่อให้จับคู่รหัสวิชาจาก Google Classroom ได้ตรงกับตัวกรองและตารางเรียน
const CANONICAL_COURSES = [
  {
    code: 'COE67-243',
    full: 'COE67-243 การเรียนรู้ของเครื่อง 2',
    keywords: ['การเรียนรู้ของเครื่อง 2', 'การเรียนรู้ของเครื่อง2', 'machine learning 2', 'machine learning ii']
  },
  {
    code: 'COE67-302',
    full: 'COE67-302 สัญญาณและระบบเบื้องต้น',
    keywords: ['สัญญาณและระบบ', 'signals and systems', 'signal and system']
  },
  {
    code: 'COE67-303',
    full: 'COE67-303 กฎหมายและจริยธรรมด้านเทคโนโลยีสารสนเทศ',
    keywords: ['กฎหมายและจริยธรรม', 'it law', 'ethics in information technology', 'law and ethics']
  },
  {
    code: 'COE67-332',
    full: 'COE67-332 การพัฒนาโปรแกรมสำหรับอุปกรณ์ไร้สาย',
    keywords: ['การพัฒนาโปรแกรมสำหรับอุปกรณ์ไร้สาย', 'อุปกรณ์ไร้สาย', 'mobile application', 'wireless device', 'wireless programming']
  },
  {
    code: 'COE67-333',
    full: 'COE67-333 การทดสอบซอฟต์แวร์',
    keywords: ['การทดสอบซอฟต์แวร์', 'software testing']
  },
  {
    code: 'COE67-342',
    full: 'COE67-342 การประมวลผลภาษาธรรมชาติ',
    keywords: ['การประมวลผลภาษาธรรมชาติ', 'natural language processing', 'nlp']
  },
  {
    code: 'COE67-376',
    full: 'COE67-376 หัวข้อพิเศษด้านวิศวกรรมคอมพิวเตอร์และปัญญาประดิษฐ์',
    keywords: ['หัวข้อพิเศษด้านวิศวกรรมคอมพิวเตอร์', 'หัวข้อพิเศษ', 'special topics in computer engineering', 'special topic']
  },
  {
    code: 'COE67-391',
    full: 'COE67-391 เตรียมสหกิจศึกษา',
    keywords: ['เตรียมสหกิจศึกษา', 'เตรียมสหกิจ', 'pre-cooperative', 'cooperative education']
  },
  {
    code: 'GEN67-161',
    full: 'GEN67-161 นวัตกรรมและผู้ประกอบการ',
    keywords: ['นวัตกรรมและผู้ประกอบการ', 'innovation and entrepreneurship']
  }
];

const DEFAULT_SETTINGS = {
  upcomingDays: 14, // 3, 7, 14, 30, หรือ 0 (ทั้งหมดที่มีกำหนดส่ง)
  includeOverdueDays: 3, // รวมงานที่เพิ่งเลยกำหนดแล้วยังไม่ส่งย้อนหลัง N วัน
  skipTurnedIn: true, // ข้ามงานที่ส่งแล้ว (TURNED_IN / RETURNED)
  autoSyncMinutes: 15 // 0 (ปิด), 5, 15, 30, 60
};

function sanitizeHttpsUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!/^https:\/\//i.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : '';
  } catch (e) {
    return '';
  }
}

function isBlockedHostnameOrIp(hostname) {
  const host = String(hostname || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '0.0.0.0'
  ) {
    return true;
  }

  // Reject IPv6 loopback, link-local, unique-local, and mapped IPv4
  if (host.includes(':')) {
    if (host === '::' || host === '::1') return true;
    if (/^(fc|fd)[0-9a-f]{0,2}:/i.test(host)) return true;
    if (/^fe80:/i.test(host)) return true;
    if (host.startsWith('::ffff:')) {
      return isBlockedHostnameOrIp(host.slice(7));
    }
    return false;
  }

  // Reject private/loopback/link-local IPv4
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, aStr, bStr, cStr, dStr] = ipv4Match;
    const a = Number(aStr);
    const b = Number(bStr);
    const c = Number(cStr);
    const d = Number(dStr);
    if ([a, b, c, d].some((n) => n < 0 || n > 255)) return true;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }

  return false;
}

function validateSafeExternalHttpsUrl(rawUrl) {
  const cleaned = String(rawUrl || '').trim();
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch (e) {
    throw new Error('รูปแบบลิงก์ URL ไม่ถูกต้อง');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('อนุญาตเฉพาะลิงก์ https:// เพื่อความปลอดภัยเท่านั้น');
  }
  if (parsed.username || parsed.password) {
    throw new Error('ไม่อนุญาตให้มีชื่อผู้ใช้หรือรหัสผ่านฝังใน URL');
  }
  if (isBlockedHostnameOrIp(parsed.hostname)) {
    throw new Error('ไม่อนุญาตให้เชื่อมต่อไปยังโฮสต์ภายในหรือ IP ส่วนตัว');
  }
  return parsed.toString();
}

async function assertExternalHostResolvesPublic(hostname) {
  const cleanHost = String(hostname || '').trim().replace(/^\[|\]$/g, '');
  if (!cleanHost || isBlockedHostnameOrIp(cleanHost)) {
    throw new Error('ไม่อนุญาตให้เชื่อมต่อไปยังโฮสต์ภายในหรือ IP ส่วนตัว');
  }
  let records;
  try {
    records = await dns.lookup(cleanHost, { all: true });
  } catch (e) {
    throw new Error('ไม่สามารถตรวจสอบปลายทางโดเมนของลิงก์ปฏิทินได้');
  }
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('ไม่พบที่อยู่ปลายทางของลิงก์ปฏิทิน');
  }
  for (const rec of records) {
    if (isBlockedHostnameOrIp(rec.address)) {
      throw new Error('ไม่อนุญาตให้เชื่อมต่อไปยัง IP ภายในเครือข่าย');
    }
  }
}

async function fetchSafeExternalText(rawUrl, { maxRedirects = 3, timeoutMs = 10000, maxBytes = 2 * 1024 * 1024 } = {}) {
  let currentUrl = validateSafeExternalHttpsUrl(rawUrl);

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const parsed = new URL(currentUrl);
    await assertExternalHostResolvesPublic(parsed.hostname);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    let res;
    try {
      res = await fetch(currentUrl, {
        headers: { 'User-Agent': 'GenshinQuestBoard/1.0' },
        redirect: 'manual',
        signal: controller.signal
      });
    } catch (err) {
      clearTimeout(timeoutId);
      if (err && err.name === 'AbortError') {
        throw new Error('หมดเวลาเชื่อมต่อขณะโหลดไฟล์ปฏิทิน .ics');
      }
      throw err;
    }

    if (res.status >= 300 && res.status < 400) {
      clearTimeout(timeoutId);
      const location = res.headers.get('location');
      if (!location) {
        throw new Error(`โหลดลิงก์ปฏิทินไม่สำเร็จ (HTTP ${res.status})`);
      }
      if (hop >= maxRedirects) {
        throw new Error('ลิงก์ปฏิทินมีการเปลี่ยนเส้นทางหลายชั้นเกินกำหนด');
      }
      currentUrl = validateSafeExternalHttpsUrl(new URL(location, currentUrl).toString());
      continue;
    }

    try {
      if (!res.ok) {
        throw new Error(`โหลดลิงก์ปฏิทินไม่สำเร็จ (HTTP ${res.status})`);
      }
      const contentLen = Number(res.headers.get('content-length') || 0);
      if (contentLen > maxBytes) {
        throw new Error('ไฟล์ปฏิทินมีขนาดใหญ่เกินกำหนด (เกิน 2 MB)');
      }
      const text = await res.text();
      if (Buffer.byteLength(text, 'utf8') > maxBytes) {
        throw new Error('ไฟล์ปฏิทินมีขนาดใหญ่เกินกำหนด (เกิน 2 MB)');
      }
      return text;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error('ไม่สามารถโหลดลิงก์ปฏิทินได้');
}

function maskIcsUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const tail = segments.length > 0 ? segments[segments.length - 1] : '';
    if (tail && tail.includes('.')) {
      return `${parsed.origin}/•••/${tail}`;
    }
    return `${parsed.origin}/•••`;
  } catch (e) {
    return 'https://•••';
  }
}

function getStorageEncryptionKey() {
  const raw = (process.env.APP_ENCRYPTION_KEY || process.env.BOARD_ACCESS_KEY || '').trim();
  if (!raw) return null;
  return crypto.createHash('sha256').update(raw, 'utf8').digest();
}

function encryptSecret(plainText) {
  const str = plainText ? String(plainText) : '';
  if (!str) return '';
  if (str.startsWith('enc:v1:')) return str;
  const key = getStorageEncryptionKey();
  if (!key) return str;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(str, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `enc:v1:${iv.toString('base64url')}:${tag.toString('base64url')}:${ciphertext.toString('base64url')}`;
}

function decryptSecret(storedText) {
  const str = storedText ? String(storedText) : '';
  if (!str) return '';
  if (!str.startsWith('enc:v1:')) return str;
  const key = getStorageEncryptionKey();
  if (!key) return '';
  try {
    const parts = str.split(':');
    if (parts.length !== 5) return '';
    const iv = Buffer.from(parts[2], 'base64url');
    const tag = Buffer.from(parts[3], 'base64url');
    const ct = Buffer.from(parts[4], 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
  } catch (e) {
    return '';
  }
}

function resolveCourseName(rawName, rawSection, ...extraHints) {
  const primary = [rawName, rawSection]
    .map((s) => (s ? String(s).trim() : ''))
    .filter(Boolean)
    .join(' • ');
  const combinedHints = [rawName, rawSection, ...extraHints]
    .map((s) => (s ? String(s).trim() : ''))
    .filter(Boolean)
    .join(' ');
  if (!combinedHints) return '';

  const normalizedUpper = combinedHints.toUpperCase().replace(/[\u2010-\u2015\s_]+/g, '-');
  const compactUpper = combinedHints.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const lowerHints = combinedHints.toLowerCase().replace(/\s+/g, ' ');

  for (const entry of CANONICAL_COURSES) {
    const compactCode = entry.code.replace(/[^A-Z0-9]/g, '');
    if (normalizedUpper.includes(entry.code) || compactUpper.includes(compactCode)) {
      return entry.full;
    }
    if (Array.isArray(entry.keywords) && entry.keywords.some((kw) => lowerHints.includes(kw))) {
      return entry.full;
    }
  }

  // Fallback: extract any standard Thai university course code like CS101, COE67-123, GEN67 161, 240-301
  const codeMatch = combinedHints.match(/\b([A-Z]{2,6}\s*\d{2,3})[-\s]?(\d{3})\b/i);
  if (codeMatch) {
    const prefix = codeMatch[1].replace(/\s+/g, '').toUpperCase();
    const num = codeMatch[2];
    const normalizedCode = `${prefix}-${num}`;
    if (primary) {
      const cleanedPrimary = primary
        .replace(new RegExp(`\\b${prefix}[-\\s]?${num}\\b`, 'ig'), '')
        .replace(/^[\s•\-:|]+/, '')
        .trim();
      return cleanedPrimary ? `${normalizedCode} ${cleanedPrimary}` : normalizedCode;
    }
    return normalizedCode;
  }

  return primary;
}

function toLocalIsoMinute(dateObj) {
  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return '';
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const hh = String(dateObj.getHours()).padStart(2, '0');
  const min = String(dateObj.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

/**
 * แปลงวัน-เวลาจาก Google Classroom API (ค่า dueDate/dueTime จาก API เป็น UTC เสมอ)
 * หากไม่มี dueTime ให้ถือเป็น 23:59 น. ตามเวลาท้องถิ่นของวันนั้น
 */
function parseClassroomDueDate(dueDate, dueTime) {
  if (!dueDate || !dueDate.year || !dueDate.month || !dueDate.day) {
    return null;
  }
  const year = Number(dueDate.year);
  const month = Number(dueDate.month);
  const day = Number(dueDate.day);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return null;
  }

  if (dueTime && (dueTime.hours !== undefined || dueTime.minutes !== undefined)) {
    const hours = Number(dueTime.hours) || 0;
    const minutes = Number(dueTime.minutes) || 0;
    return new Date(Date.UTC(year, month - 1, day, hours, minutes, 0));
  }

  return new Date(year, month - 1, day, 23, 59, 0);
}

function isWithinUpcomingWindow(dueMs, settings) {
  if (!Number.isFinite(dueMs)) return false;
  const now = Date.now();
  const overdueDays = Math.max(0, Number(settings?.includeOverdueDays) || 0);
  const upcomingDays = Math.max(0, Number(settings?.upcomingDays) || 0);

  const lowerBound = now - overdueDays * DAY_MS;
  const upperBound = upcomingDays > 0 ? now + upcomingDays * DAY_MS : Number.POSITIVE_INFINITY;
  return dueMs >= lowerBound && dueMs <= upperBound;
}

function unescapeIcsText(val) {
  if (!val) return '';
  return String(val)
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

function parseIcsDateValue(rawVal) {
  if (!rawVal) return null;
  const val = String(rawVal).trim();

  // รูปแบบมีเวลา + Z (UTC): 20261205T165900Z
  const utcMatch = val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?Z$/);
  if (utcMatch) {
    const [, y, m, d, hh, mm, ss] = utcMatch;
    return new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss || 0)));
  }

  // รูปแบบมีเวลาแบบ Local/Floating: 20261205T235900
  const localMatch = val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?$/);
  if (localMatch) {
    const [, y, m, d, hh, mm, ss] = localMatch;
    return new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss || 0));
  }

  // รูปแบบวันที่อย่างเดียว (VALUE=DATE): 20261205 -> 23:59 น. เวลาท้องถิ่น
  const dateOnlyMatch = val.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    return new Date(Number(y), Number(m) - 1, Number(d), 23, 59, 0);
  }

  return null;
}

/**
 * แปลงไฟล์ปฏิทิน iCalendar (.ics) จาก Google Calendar ของ Classroom เป็นรายการกิจกรรม
 */
function parseIcsEvents(icsText) {
  if (!icsText || typeof icsText !== 'string') return [];

  // คลี่บรรทัดที่ถูกตัดขึ้นบรรทัดใหม่ตามมาตรฐาน RFC 5545
  const unfolded = icsText.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);

  const events = [];
  let calendarName = '';
  let current = null;

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      current = { calendarName };
      continue;
    }
    if (line === 'END:VEVENT') {
      if (current && (current.dtstart || current.dtend || current.due)) {
        if (!current.calendarName && calendarName) current.calendarName = calendarName;
        events.push(current);
      }
      current = null;
      continue;
    }

    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const rawKey = line.slice(0, colonIdx);
    const value = line.slice(colonIdx + 1);
    const propName = rawKey.split(';')[0].trim().toUpperCase();

    if (!current) {
      if (propName === 'X-WR-CALNAME') {
        calendarName = unescapeIcsText(value);
      }
      continue;
    }

    if (propName === 'UID') current.uid = unescapeIcsText(value);
    else if (propName === 'SUMMARY') current.summary = unescapeIcsText(value);
    else if (propName === 'DESCRIPTION') current.description = unescapeIcsText(value);
    else if (propName === 'URL') current.url = unescapeIcsText(value);
    else if (propName === 'DTSTART') current.dtstart = parseIcsDateValue(value);
    else if (propName === 'DTEND') current.dtend = parseIcsDateValue(value);
    else if (propName === 'DUE') current.due = parseIcsDateValue(value);
  }

  return events;
}

function signOAuthState(payloadObj, secret) {
  const cleanSecret = secret ? String(secret).trim() : '';
  if (!cleanSecret) {
    throw new Error('OAuth state signing secret is required');
  }
  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', cleanSecret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyOAuthState(stateStr, secret) {
  const cleanSecret = secret ? String(secret).trim() : '';
  if (!cleanSecret) return null;
  if (!stateStr || typeof stateStr !== 'string' || !stateStr.includes('.')) return null;
  const parts = stateStr.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', cleanSecret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || !parsed.exp || Number(parsed.exp) < Date.now()) {
      return null;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

function createClassroomSync({
  storage,
  port,
  loadTasks,
  saveTasks,
  purgeExpiredCompletedTasks,
  broadcastUpdate
}) {
  let autoSyncTimer = null;
  let isSyncing = false;
  const usedOAuthNonces = new Map();

  function markAndCheckOAuthNonce(nonce, expMs) {
    const now = Date.now();
    for (const [k, exp] of usedOAuthNonces.entries()) {
      if (exp < now) usedOAuthNonces.delete(k);
    }
    if (!nonce || usedOAuthNonces.has(nonce)) {
      return false;
    }
    usedOAuthNonces.set(nonce, Number(expMs) || now + 10 * 60 * 1000);
    return true;
  }

  async function loadConfig() {
    const envClientId = process.env.GOOGLE_CLIENT_ID ? String(process.env.GOOGLE_CLIENT_ID).trim() : '';
    const envClientSecret = process.env.GOOGLE_CLIENT_SECRET ? String(process.env.GOOGLE_CLIENT_SECRET).trim() : '';
    const fallback = {
      oauth: { clientId: envClientId, clientSecret: envClientSecret },
      settings: { ...DEFAULT_SETTINGS },
      accounts: [],
      icsFeeds: [],
      dismissedExternalIds: [],
      lastGlobalSyncAt: null
    };

    try {
      const parsed = await storage.getJson('classroom-config', null);
      if (!parsed) {
        await storage.setJson('classroom-config', fallback);
        return fallback;
      }
      const rawStoredSecret = parsed?.oauth?.clientSecret ? String(parsed.oauth.clientSecret) : '';
      const storedSecret = rawStoredSecret ? decryptSecret(rawStoredSecret) : '';
      const rawAccounts = Array.isArray(parsed?.accounts) ? parsed.accounts : [];
      const rawFeeds = Array.isArray(parsed?.icsFeeds) ? parsed.icsFeeds : [];

      const hasKey = Boolean(getStorageEncryptionKey());
      const hasPlaintextSecrets = hasKey && (
        (rawStoredSecret && !rawStoredSecret.startsWith('enc:v1:')) ||
        rawAccounts.some((acc) => (
          (acc?.accessToken && !String(acc.accessToken).startsWith('enc:v1:')) ||
          (acc?.refreshToken && !String(acc.refreshToken).startsWith('enc:v1:'))
        )) ||
        rawFeeds.some((feed) => (feed?.url && !String(feed.url).startsWith('enc:v1:')))
      );

      const decryptedCfg = {
        oauth: {
          clientId: parsed?.oauth?.clientId ? String(parsed.oauth.clientId) : envClientId,
          clientSecret: storedSecret || envClientSecret
        },
        settings: {
          upcomingDays: parsed?.settings?.upcomingDays !== undefined ? Number(parsed.settings.upcomingDays) : DEFAULT_SETTINGS.upcomingDays,
          includeOverdueDays: parsed?.settings?.includeOverdueDays !== undefined ? Number(parsed.settings.includeOverdueDays) : DEFAULT_SETTINGS.includeOverdueDays,
          skipTurnedIn: parsed?.settings?.skipTurnedIn !== undefined ? Boolean(parsed.settings.skipTurnedIn) : DEFAULT_SETTINGS.skipTurnedIn,
          autoSyncMinutes: parsed?.settings?.autoSyncMinutes !== undefined ? Number(parsed.settings.autoSyncMinutes) : DEFAULT_SETTINGS.autoSyncMinutes
        },
        accounts: rawAccounts.map((acc) => ({
          ...acc,
          accessToken: acc?.accessToken ? decryptSecret(acc.accessToken) : '',
          refreshToken: acc?.refreshToken ? decryptSecret(acc.refreshToken) : ''
        })),
        icsFeeds: rawFeeds.map((feed) => ({
          ...feed,
          url: feed?.url ? decryptSecret(feed.url) : ''
        })),
        dismissedExternalIds: Array.isArray(parsed?.dismissedExternalIds) ? parsed.dismissedExternalIds : [],
        lastGlobalSyncAt: parsed?.lastGlobalSyncAt || null
      };

      if (hasPlaintextSecrets) {
        await saveConfig(decryptedCfg);
      }

      return decryptedCfg;
    } catch (err) {
      console.error('Error reading classroom-config:', err);
      return fallback;
    }
  }

  async function saveConfig(cfg) {
    const encryptedCfg = {
      ...cfg,
      oauth: {
        clientId: cfg?.oauth?.clientId || '',
        clientSecret: cfg?.oauth?.clientSecret ? encryptSecret(cfg.oauth.clientSecret) : ''
      },
      accounts: Array.isArray(cfg?.accounts)
        ? cfg.accounts.map((acc) => ({
          ...acc,
          accessToken: acc?.accessToken ? encryptSecret(acc.accessToken) : '',
          refreshToken: acc?.refreshToken ? encryptSecret(acc.refreshToken) : ''
        }))
        : [],
      icsFeeds: Array.isArray(cfg?.icsFeeds)
        ? cfg.icsFeeds.map((feed) => ({
          ...feed,
          url: feed?.url ? encryptSecret(feed.url) : ''
        }))
        : []
    };
    await storage.setJson('classroom-config', encryptedCfg);
  }

  function getRedirectUri(baseUrl = '') {
    const cleanBase = baseUrl ? String(baseUrl).replace(/\/+$/, '') : '';
    if (cleanBase) {
      return `${cleanBase}/api/classroom/oauth/callback`;
    }
    return `http://localhost:${port}/api/classroom/oauth/callback`;
  }

  function formatSafeStatus(cfg, baseUrl = '') {
    return {
      redirectUri: getRedirectUri(baseUrl),
      hasOAuthConfig: Boolean(cfg.oauth.clientId && cfg.oauth.clientSecret),
      clientId: cfg.oauth.clientId || '',
      hasClientSecret: Boolean(cfg.oauth.clientSecret),
      isSyncing,
      settings: cfg.settings,
      lastGlobalSyncAt: cfg.lastGlobalSyncAt,
      accounts: cfg.accounts.map((acc) => ({
        id: acc.id,
        email: acc.email,
        name: acc.name || acc.email,
        picture: sanitizeHttpsUrl(acc.picture),
        label: acc.label || acc.name || acc.email,
        enabled: acc.enabled !== false,
        lastSyncAt: acc.lastSyncAt || null,
        lastSyncStatus: acc.lastSyncStatus || 'idle',
        lastError: acc.lastError || '',
        courseCount: Number(acc.courseCount) || 0,
        importedCount: Number(acc.importedCount) || 0
      })),
      icsFeeds: cfg.icsFeeds.map((feed) => ({
        id: feed.id,
        label: feed.label || 'ลิงก์ปฏิทิน Classroom',
        url: maskIcsUrl(feed.url),
        enabled: feed.enabled !== false,
        lastSyncAt: feed.lastSyncAt || null,
        lastSyncStatus: feed.lastSyncStatus || 'idle',
        lastError: feed.lastError || '',
        importedCount: Number(feed.importedCount) || 0
      })),
      dismissedCount: cfg.dismissedExternalIds.length
    };
  }

  async function getSafeStatus(baseUrl = '') {
    const cfg = await loadConfig();
    return formatSafeStatus(cfg, baseUrl);
  }

  async function setOAuthConfig({ clientId, clientSecret }, baseUrl = '') {
    const cfg = await loadConfig();
    if (clientId !== undefined) {
      cfg.oauth.clientId = String(clientId).trim();
    }
    if (clientSecret !== undefined && String(clientSecret).trim() !== '') {
      cfg.oauth.clientSecret = String(clientSecret).trim();
    }
    await saveConfig(cfg);
    return formatSafeStatus(cfg, baseUrl);
  }

  async function updateSettings(nextSettings = {}, baseUrl = '') {
    const cfg = await loadConfig();
    if (nextSettings.upcomingDays !== undefined) {
      const val = Number(nextSettings.upcomingDays);
      if (Number.isFinite(val) && val >= 0) cfg.settings.upcomingDays = val;
    }
    if (nextSettings.includeOverdueDays !== undefined) {
      const val = Number(nextSettings.includeOverdueDays);
      if (Number.isFinite(val) && val >= 0) cfg.settings.includeOverdueDays = val;
    }
    if (nextSettings.skipTurnedIn !== undefined) {
      cfg.settings.skipTurnedIn = Boolean(nextSettings.skipTurnedIn);
    }
    if (nextSettings.autoSyncMinutes !== undefined) {
      const val = Number(nextSettings.autoSyncMinutes);
      if (Number.isFinite(val) && val >= 0) cfg.settings.autoSyncMinutes = val;
    }
    await saveConfig(cfg);
    await rescheduleAutoSync();
    return formatSafeStatus(cfg, baseUrl);
  }

  async function getOAuthStartUrl(label = '', baseUrl = '') {
    const cfg = await loadConfig();
    if (!cfg.oauth.clientId || !cfg.oauth.clientSecret) {
      throw new Error('กรุณาตั้งค่า Google Cloud Client ID และ Client Secret ก่อนเชื่อมต่อบัญชี');
    }

    const redirectUri = getRedirectUri(baseUrl);
    const stateToken = signOAuthState(
      {
        label: String(label || '').trim(),
        redirectUri,
        nonce: crypto.randomBytes(16).toString('hex'),
        exp: Date.now() + 10 * 60 * 1000
      },
      cfg.oauth.clientSecret
    );

    const params = new URLSearchParams({
      client_id: cfg.oauth.clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      access_type: 'offline',
      prompt: 'select_account consent',
      state: stateToken,
      scope: [
        'openid',
        'email',
        'profile',
        'https://www.googleapis.com/auth/classroom.courses.readonly',
        'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
        'https://www.googleapis.com/auth/classroom.student-submissions.me.readonly'
      ].join(' ')
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async function handleOAuthCallback({ code, state, error }, baseUrl = '') {
    if (error) {
      throw new Error(error === 'access_denied' ? 'ผู้ใช้ยกเลิกการอนุญาต หรือองค์กรจำกัดสิทธิ์การเข้าถึง (access_denied)' : `Google OAuth Error: ${error}`);
    }
    if (!code || !state) {
      throw new Error('ข้อมูลตอบกลับจาก Google OAuth ไม่ครบถ้วน');
    }

    const cfg = await loadConfig();
    if (!cfg.oauth.clientId || !cfg.oauth.clientSecret) {
      throw new Error('ไม่พบข้อมูล OAuth Client ID / Secret ในเซิร์ฟเวอร์');
    }

    const stateEntry = verifyOAuthState(state, cfg.oauth.clientSecret);
    if (!stateEntry || !markAndCheckOAuthNonce(stateEntry.nonce, stateEntry.exp)) {
      throw new Error('รหัสยืนยัน OAuth หมดอายุหรือไม่ถูกต้อง กรุณาลองเชื่อมต่อใหม่อีกครั้ง');
    }

    const redirectUri = stateEntry.redirectUri || getRedirectUri(baseUrl);

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: cfg.oauth.clientId,
        client_secret: cfg.oauth.clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      }).toString()
    });

    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      throw new Error(tokenData.error_description || tokenData.error || 'แลก Token กับ Google ไม่สำเร็จ');
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const profile = await profileRes.json().catch(() => ({}));
    if (!profileRes.ok || !profile.email) {
      throw new Error('ไม่สามารถดึงข้อมูลอีเมลของบัญชี Google นี้ได้');
    }

    const emailLower = String(profile.email).toLowerCase();
    const existingIdx = cfg.accounts.findIndex((a) => String(a.email).toLowerCase() === emailLower);
    const expiresInSec = Number(tokenData.expires_in) || 3600;
    const expiresAt = Date.now() + expiresInSec * 1000;

    let savedAccount;
    if (existingIdx !== -1) {
      const existing = cfg.accounts[existingIdx];
      savedAccount = {
        ...existing,
        email: profile.email,
        name: profile.name || existing.name || profile.email,
        picture: profile.picture || existing.picture || '',
        label: stateEntry.label || existing.label || profile.name || profile.email.split('@')[0],
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || existing.refreshToken || '',
        expiresAt,
        enabled: true,
        lastError: ''
      };
      cfg.accounts[existingIdx] = savedAccount;
    } else {
      savedAccount = {
        id: `gacc-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        email: profile.email,
        name: profile.name || profile.email,
        picture: profile.picture || '',
        label: stateEntry.label || profile.name || profile.email.split('@')[0],
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token || '',
        expiresAt,
        enabled: true,
        lastSyncAt: null,
        lastSyncStatus: 'idle',
        lastError: '',
        courseCount: 0,
        importedCount: 0
      };
      cfg.accounts.push(savedAccount);
    }

    await saveConfig(cfg);
    return savedAccount;
  }

  async function refreshAccessToken(account, oauth) {
    if (!account.refreshToken) {
      throw new Error('ไม่มี Refresh Token กรุณากดเชื่อมต่อบัญชีนี้อีกครั้ง');
    }
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: oauth.clientId,
        client_secret: oauth.clientSecret,
        refresh_token: account.refreshToken,
        grant_type: 'refresh_token'
      }).toString()
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
      throw new Error(data.error_description || data.error || 'ต่ออายุ Token บัญชี Google ไม่สำเร็จ');
    }
    account.accessToken = data.access_token;
    account.expiresAt = Date.now() + (Number(data.expires_in) || 3600) * 1000;
    return account.accessToken;
  }

  async function googleApiGet(url, account, oauth, forceRefresh = false) {
    if (forceRefresh || !account.accessToken || Date.now() >= (Number(account.expiresAt) || 0) - 60000) {
      if (account.refreshToken && oauth.clientId && oauth.clientSecret) {
        await refreshAccessToken(account, oauth);
      }
    }

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${account.accessToken}` }
    });

    if (res.status === 401 && !forceRefresh && account.refreshToken) {
      await refreshAccessToken(account, oauth);
      return googleApiGet(url, account, oauth, true);
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `Google API HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function fetchPaginatedList(baseUrl, listKey, account, oauth) {
    const items = [];
    let pageToken = '';
    do {
      const sep = baseUrl.includes('?') ? '&' : '?';
      const url = pageToken ? `${baseUrl}${sep}pageToken=${encodeURIComponent(pageToken)}` : baseUrl;
      const data = await googleApiGet(url, account, oauth);
      if (Array.isArray(data[listKey])) {
        items.push(...data[listKey]);
      }
      pageToken = data.nextPageToken || '';
    } while (pageToken);
    return items;
  }

  async function fetchAssignmentsForOAuthAccount(account, cfg) {
    const courses = await fetchPaginatedList(
      'https://classroom.googleapis.com/v1/courses?courseStates=ACTIVE&pageSize=100',
      'courses',
      account,
      cfg.oauth
    );

    const assignments = [];
    for (const course of courses) {
      let courseWork = [];
      try {
        courseWork = await fetchPaginatedList(
          `https://classroom.googleapis.com/v1/courses/${encodeURIComponent(course.id)}/courseWork?courseWorkStates=PUBLISHED&pageSize=100`,
          'courseWork',
          account,
          cfg.oauth
        );
      } catch (err) {
        if (err.status === 401) throw err;
        continue;
      }

      if (courseWork.length === 0) continue;

      const submissionStates = new Map();
      try {
        const submissions = await fetchPaginatedList(
          `https://classroom.googleapis.com/v1/courses/${encodeURIComponent(course.id)}/courseWork/-/studentSubmissions?userId=me&pageSize=100`,
          'studentSubmissions',
          account,
          cfg.oauth
        );
        for (const sub of submissions) {
          if (sub.courseWorkId && sub.state) {
            submissionStates.set(sub.courseWorkId, sub.state);
          }
        }
      } catch (err) {
        if (err.status === 401) throw err;
        // กรณีผู้ใช้งานเป็นผู้สอนในวิชานั้นหรือไม่มี submission ส่วนตัว ให้ดำเนินการต่อได้
      }

      for (const work of courseWork) {
        const dueDateObj = parseClassroomDueDate(work.dueDate, work.dueTime);
        if (!dueDateObj) continue;
        if (!isWithinUpcomingWindow(dueDateObj.getTime(), cfg.settings)) continue;

        const subState = submissionStates.get(work.id);
        if (cfg.settings.skipTurnedIn && (subState === 'TURNED_IN' || subState === 'RETURNED')) {
          continue;
        }

        assignments.push({
          externalId: `gclassroom:${account.id}:${course.id}:${work.id}`,
          title: String(work.title || 'งานจาก Google Classroom').trim(),
          course: resolveCourseName(course.name, course.section, course.descriptionHeading),
          description: work.description ? String(work.description).trim().slice(0, 600) : '',
          dueDate: toLocalIsoMinute(dueDateObj),
          source: 'google_classroom',
          sourceAccountEmail: account.email,
          sourceAccountLabel: account.label || account.name || account.email,
          sourceCourseName: [course.name, course.section].filter(Boolean).join(' • '),
          sourceUrl: sanitizeHttpsUrl(work.alternateLink)
        });
      }
    }

    return {
      courseCount: courses.length,
      assignments
    };
  }

  async function fetchAssignmentsForIcsFeed(feed, cfg) {
    const icsText = await fetchSafeExternalText(feed.url, {
      maxRedirects: 3,
      timeoutMs: 10000,
      maxBytes: 2 * 1024 * 1024
    });

    if (!icsText.includes('BEGIN:VCALENDAR')) {
      throw new Error('ไฟล์ที่โหลดไม่ใช่รูปแบบปฏิทิน iCalendar (.ics) ที่ถูกต้อง');
    }

    const events = parseIcsEvents(icsText);
    const assignments = [];

    for (const ev of events) {
      const dueDateObj = ev.due || ev.dtstart || ev.dtend;
      if (!dueDateObj) continue;
      if (!isWithinUpcomingWindow(dueDateObj.getTime(), cfg.settings)) continue;

      const uid = ev.uid || `${ev.summary || 'ev'}-${dueDateObj.getTime()}`;
      const rawSummary = String(ev.summary || 'งานจาก Classroom').trim();
      let cleanTitle = rawSummary;
      let extractedCourse = '';

      // ตัดชื่อวิชาหน้าชื่อหัวข้อหากอยู่ในรูป "[COE67-...] ชื่องาน" หรือ "Assignment: ..."
      const bracketMatch = rawSummary.match(/^\[([^\]]+)\]\s*(.+)$/);
      if (bracketMatch) {
        extractedCourse = bracketMatch[1].trim();
        cleanTitle = bracketMatch[2].trim();
      } else {
        cleanTitle = rawSummary.replace(/^Assignment:\s*/i, '').trim() || rawSummary;
      }

      const resolvedCourse = resolveCourseName(
        extractedCourse,
        '',
        rawSummary,
        ev.calendarName,
        ev.description,
        feed.label
      );

      let sourceUrl = ev.url || '';
      if (!sourceUrl && ev.description) {
        const urlMatch = ev.description.match(/https:\/\/classroom\.google\.com\/[^\s]+/);
        if (urlMatch) sourceUrl = urlMatch[0];
      }

      assignments.push({
        externalId: `gcal-ics:${feed.id}:${uid}`,
        title: cleanTitle,
        course: resolvedCourse,
        description: ev.description ? String(ev.description).trim().slice(0, 600) : '',
        dueDate: toLocalIsoMinute(dueDateObj),
        source: 'classroom_ics',
        sourceAccountEmail: '',
        sourceAccountLabel: feed.label || 'Classroom (.ics)',
        sourceCourseName: extractedCourse || ev.calendarName || feed.label || '',
        sourceUrl: sanitizeHttpsUrl(sourceUrl)
      });
    }

    return { assignments };
  }

  async function syncSources({ accountId, feedId, baseUrl = '' } = {}) {
    if (isSyncing) {
      return {
        alreadyRunning: true,
        addedCount: 0,
        updatedCount: 0,
        status: await getSafeStatus(baseUrl)
      };
    }

    isSyncing = true;
    const cfg = await loadConfig();
    const accountResults = [];
    const feedResults = [];
    const fetchedItems = [];

    try {
      const targetAccounts = cfg.accounts.filter((acc) => {
        if (accountId) return acc.id === accountId;
        return acc.enabled !== false;
      });

      for (const acc of targetAccounts) {
        try {
          const result = await fetchAssignmentsForOAuthAccount(acc, cfg);
          acc.lastSyncAt = Date.now();
          acc.lastSyncStatus = 'ok';
          acc.lastError = '';
          acc.courseCount = result.courseCount;
          fetchedItems.push(...result.assignments);
          accountResults.push({ id: acc.id, email: acc.email, ok: true, found: result.assignments.length });
        } catch (err) {
          acc.lastSyncAt = Date.now();
          acc.lastSyncStatus = 'error';
          acc.lastError = err.message || 'ซิงค์ไม่สำเร็จ';
          accountResults.push({ id: acc.id, email: acc.email, ok: false, error: acc.lastError });
        }
      }

      const targetFeeds = cfg.icsFeeds.filter((feed) => {
        if (feedId) return feed.id === feedId;
        return feed.enabled !== false;
      });

      for (const feed of targetFeeds) {
        try {
          const result = await fetchAssignmentsForIcsFeed(feed, cfg);
          feed.lastSyncAt = Date.now();
          feed.lastSyncStatus = 'ok';
          feed.lastError = '';
          fetchedItems.push(...result.assignments);
          feedResults.push({ id: feed.id, label: feed.label, ok: true, found: result.assignments.length });
        } catch (err) {
          feed.lastSyncAt = Date.now();
          feed.lastSyncStatus = 'error';
          feed.lastError = err.message || 'โหลดลิงก์ .ics ไม่สำเร็จ';
          feedResults.push({ id: feed.id, label: feed.label, ok: false, error: feed.lastError });
        }
      }

      // นำงานที่ดึงได้เพิ่มลงในช่อง "ยังไม่ทำ" (todo) โดยไม่ซ้ำซ้อนและไม่ทับงานที่ผู้ใช้ย้าย/ลบแล้ว
      const { tasks } = await purgeExpiredCompletedTasks(await loadTasks());
      const existingByExtId = new Map();
      for (const t of tasks) {
        if (t.externalId) existingByExtId.set(t.externalId, t);
      }
      const dismissedSet = new Set(cfg.dismissedExternalIds || []);

      let addedCount = 0;
      let updatedCount = 0;
      const now = Date.now();

      for (const item of fetchedItems) {
        if (dismissedSet.has(item.externalId)) {
          continue;
        }

        const existing = existingByExtId.get(item.externalId);
        if (existing) {
          // อัปเดตวันส่ง, รหัสวิชา (หากยังขาดหรืออยู่ในช่องยังไม่ทำ), หรือลิงก์ Classroom
          let touched = false;
          if (existing.status === 'todo' && existing.dueDate !== item.dueDate) {
            existing.dueDate = item.dueDate;
            touched = true;
          }
          if ((!existing.course || existing.status === 'todo') && item.course && existing.course !== item.course) {
            existing.course = item.course;
            touched = true;
          }
          if (!existing.sourceCourseName && item.sourceCourseName) {
            existing.sourceCourseName = item.sourceCourseName;
            touched = true;
          }
          if (!existing.sourceUrl && item.sourceUrl) {
            existing.sourceUrl = item.sourceUrl;
            touched = true;
          }
          if (touched) {
            existing.updatedAt = now;
            updatedCount += 1;
          }
          continue;
        }

        const newTask = {
          id: `quest-${now}-${crypto.randomBytes(3).toString('hex')}`,
          externalId: item.externalId,
          title: item.title,
          course: item.course,
          description: item.description,
          dueDate: item.dueDate,
          workType: 'solo',
          status: 'todo',
          source: item.source,
          sourceAccountEmail: item.sourceAccountEmail,
          sourceAccountLabel: item.sourceAccountLabel,
          sourceCourseName: item.sourceCourseName,
          sourceUrl: item.sourceUrl,
          createdAt: now,
          updatedAt: now,
          completedAt: null
        };
        tasks.push(newTask);
        existingByExtId.set(item.externalId, newTask);
        addedCount += 1;
      }

      // นับจำนวนงานที่กำลังติดตามอยู่ในกระดานแยกตามแต่ละบัญชีและแต่ละฟีด
      for (const acc of cfg.accounts) {
        const prefix = `gclassroom:${acc.id}:`;
        acc.importedCount = tasks.filter((t) => t.externalId && t.externalId.startsWith(prefix)).length;
      }
      for (const feed of cfg.icsFeeds) {
        const prefix = `gcal-ics:${feed.id}:`;
        feed.importedCount = tasks.filter((t) => t.externalId && t.externalId.startsWith(prefix)).length;
      }

      if (addedCount > 0 || updatedCount > 0) {
        await saveTasks(tasks);
        await broadcastUpdate('classroom_synced', { importedCount: addedCount, updatedCount });
      }

      cfg.lastGlobalSyncAt = Date.now();
      await saveConfig(cfg);

      return {
        addedCount,
        updatedCount,
        accountResults,
        feedResults,
        tasks,
        status: formatSafeStatus(cfg, baseUrl)
      };
    } finally {
      isSyncing = false;
    }
  }

  async function updateAccount(accountId, updates = {}, baseUrl = '') {
    const cfg = await loadConfig();
    const acc = cfg.accounts.find((a) => a.id === accountId);
    if (!acc) return null;
    if (updates.label !== undefined) acc.label = String(updates.label).trim() || acc.name || acc.email;
    if (updates.enabled !== undefined) acc.enabled = Boolean(updates.enabled);
    await saveConfig(cfg);
    return formatSafeStatus(cfg, baseUrl);
  }

  async function removeAccount(accountId, baseUrl = '') {
    const cfg = await loadConfig();
    const prevLen = cfg.accounts.length;
    cfg.accounts = cfg.accounts.filter((a) => a.id !== accountId);
    if (cfg.accounts.length === prevLen) return null;
    await saveConfig(cfg);
    return formatSafeStatus(cfg, baseUrl);
  }

  async function addIcsFeed({ label, url }, baseUrl = '') {
    const cleanUrl = validateSafeExternalHttpsUrl(url);
    const cfg = await loadConfig();
    const feed = {
      id: `ics-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      label: String(label || '').trim() || `Classroom Feed ${cfg.icsFeeds.length + 1}`,
      url: cleanUrl,
      enabled: true,
      lastSyncAt: null,
      lastSyncStatus: 'idle',
      lastError: '',
      importedCount: 0
    };
    cfg.icsFeeds.push(feed);
    await saveConfig(cfg);
    const syncResult = await syncSources({ feedId: feed.id, baseUrl });
    return { feedId: feed.id, syncResult, status: await getSafeStatus(baseUrl) };
  }

  async function removeIcsFeed(feedId, baseUrl = '') {
    const cfg = await loadConfig();
    const prevLen = cfg.icsFeeds.length;
    cfg.icsFeeds = cfg.icsFeeds.filter((f) => f.id !== feedId);
    if (cfg.icsFeeds.length === prevLen) return null;
    await saveConfig(cfg);
    return formatSafeStatus(cfg, baseUrl);
  }

  async function markExternalIdDismissed(externalId) {
    if (!externalId) return;
    const cfg = await loadConfig();
    if (!cfg.dismissedExternalIds.includes(externalId)) {
      cfg.dismissedExternalIds.push(externalId);
      await saveConfig(cfg);
    }
  }

  async function resetDismissed(baseUrl = '') {
    const cfg = await loadConfig();
    cfg.dismissedExternalIds = [];
    await saveConfig(cfg);
    return formatSafeStatus(cfg, baseUrl);
  }

  async function hasActiveSources() {
    const cfg = await loadConfig();
    const hasAcc = cfg.accounts.some((a) => a.enabled !== false);
    const hasIcs = cfg.icsFeeds.some((f) => f.enabled !== false);
    return hasAcc || hasIcs;
  }

  async function maybeAutoSyncOnDemand(baseUrl = '') {
    if (isSyncing) return null;
    const cfg = await loadConfig();
    const mins = Number(cfg.settings.autoSyncMinutes) || 0;
    if (mins <= 0) return null;
    const hasAcc = cfg.accounts.some((a) => a.enabled !== false);
    const hasIcs = cfg.icsFeeds.some((f) => f.enabled !== false);
    if (!hasAcc && !hasIcs) return null;
    const lastSync = Number(cfg.lastGlobalSyncAt) || 0;
    if (Date.now() - lastSync < mins * 60 * 1000) return null;
    return syncSources({ baseUrl });
  }

  async function rescheduleAutoSync() {
    if (autoSyncTimer) {
      clearInterval(autoSyncTimer);
      autoSyncTimer = null;
    }
    if (process.env.VERCEL) {
      return;
    }
    const cfg = await loadConfig();
    const mins = Number(cfg.settings.autoSyncMinutes) || 0;
    if (mins > 0) {
      autoSyncTimer = setInterval(async () => {
        if (await hasActiveSources()) {
          syncSources().catch((err) => {
            console.error('Auto-sync Classroom error:', err.message);
          });
        }
      }, mins * 60 * 1000);
    }
  }

  return {
    getSafeStatus,
    setOAuthConfig,
    updateSettings,
    getOAuthStartUrl,
    handleOAuthCallback,
    syncSources,
    updateAccount,
    removeAccount,
    addIcsFeed,
    removeIcsFeed,
    markExternalIdDismissed,
    resetDismissed,
    hasActiveSources,
    maybeAutoSyncOnDemand,
    rescheduleAutoSync
  };
}

module.exports = {
  createClassroomSync,
  resolveCourseName,
  parseClassroomDueDate,
  isWithinUpcomingWindow,
  parseIcsEvents,
  toLocalIsoMinute,
  signOAuthState,
  verifyOAuthState,
  validateSafeExternalHttpsUrl,
  assertExternalHostResolvesPublic,
  maskIcsUrl,
  encryptSecret,
  decryptSecret,
  sanitizeHttpsUrl
};
