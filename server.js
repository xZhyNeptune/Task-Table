const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { createStorage } = require('./storage');
const { createClassroomSync } = require('./classroom-sync');

const app = express();
const PORT = process.env.PORT || 3077;
const IS_VERCEL = Boolean(process.env.VERCEL);
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000; // 3 วัน (72 ชั่วโมง)
let classroomSync = null;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DATA_DIR = path.join(__dirname, 'data');
if (!IS_VERCEL && !fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const storage = createStorage(DATA_DIR);

function getRequestBaseUrl(req) {
  if (process.env.PUBLIC_BASE_URL) {
    return String(process.env.PUBLIC_BASE_URL).replace(/\/+$/, '');
  }
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`).split(',')[0].trim();
  return `${proto}://${host}`;
}

// สร้างข้อมูลตัวอย่างเริ่มต้นหากยังไม่มีไฟล์ข้อมูล
function getInitialSampleTasks() {
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  const toLocalISO = (ms) => {
    const d = new Date(ms);
    const tzOffset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
  };

  return [
    {
      id: 'quest-sample-1',
      title: 'สรุปรายงานโปรเจกต์ประจำสัปดาห์',
      description: 'รวบรวมข้อมูลความคืบหน้าของสมาชิกในทีม พร้อมจัดทำสไลด์นำเสนอ 10 หน้า',
      dueDate: toLocalISO(now + oneDay * 1),
      workType: 'group',
      status: 'todo',
      createdAt: now - oneDay,
      updatedAt: now - oneDay,
      completedAt: null
    },
    {
      id: 'quest-sample-2',
      title: 'การบ้านวิชาอัลกอริทึมและโครงสร้างข้อมูล',
      description: 'ทำแบบฝึกหัดบทที่ 5 เรื่อง Graph Traversal และส่งไฟล์ PDF ในระบบ',
      dueDate: toLocalISO(now + oneDay * 3),
      workType: 'solo',
      status: 'todo',
      createdAt: now - oneDay,
      updatedAt: now - oneDay,
      completedAt: null
    },
    {
      id: 'quest-sample-3',
      title: 'ออกแบบ UI หน้าเว็บและระบบฐานข้อมูล',
      description: 'จัดทำ Mockup ธีม Teyvat และเชื่อมต่อระบบซิงค์ข้อมูลระหว่างคอมกับมือถือ',
      dueDate: toLocalISO(now + oneDay * 2),
      workType: 'group',
      status: 'in_progress',
      createdAt: now - oneDay * 2,
      updatedAt: now - 3600000,
      completedAt: null
    },
    {
      id: 'quest-sample-4',
      title: 'อ่านบทความวิจัยและเขียนสรุป 1 หน้ากระดาษ',
      description: 'สรุปใจความสำคัญและวิเคราะห์ผลลัพธ์จากเปเปอร์ที่อาจารย์มอบหมาย',
      dueDate: toLocalISO(now - oneDay * 0.5),
      workType: 'solo',
      status: 'done',
      createdAt: now - oneDay * 3,
      updatedAt: now - 3600000 * 5,
      completedAt: now - 3600000 * 5 // ทำเสร็จเมื่อ 5 ชั่วโมงที่แล้ว (จะหายไปในอีก ~2 วัน 19 ชม.)
    }
  ];
}

async function loadTasks() {
  try {
    const parsed = await storage.getJson('tasks', null);
    if (!parsed) {
      const sample = getInitialSampleTasks();
      await storage.setJson('tasks', sample);
      return sample;
    }
    return Array.isArray(parsed) ? parsed : [];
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
    threeDaysMs: THREE_DAYS_MS,
    serverTime: Date.now()
  });
});

app.get('/api/tasks', async (req, res) => {
  try {
    if (IS_VERCEL) {
      classroomSync.maybeAutoSyncOnDemand(getRequestBaseUrl(req)).catch(() => {});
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

    const validStatuses = ['todo', 'in_progress', 'done'];
    const taskStatus = validStatuses.includes(status) ? status : 'todo';
    const validTypes = ['solo', 'group'];
    const taskWorkType = validTypes.includes(workType) ? workType : 'solo';

    const now = Date.now();
    const newTask = {
      id: `quest-${now}-${Math.random().toString(36).slice(2, 7)}`,
      title: String(title).trim(),
      course: course ? String(course).trim() : '',
      description: description ? String(description).trim() : '',
      dueDate: String(dueDate),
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
function renderOAuthCallbackHtml({ success, email, label, addedCount, error }) {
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
  });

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
    <button class="btn" onclick="window.close()">ปิดหน้าต่างนี้ / กลับไปกระดานภารกิจ</button>
  </div>
  <script>
    try {
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage(${payload}, '*');
      }
    } catch (e) {}
    ${success ? 'setTimeout(function() { window.close(); }, 1300);' : ''}
  </script>
</body>
</html>`;
}

app.get('/api/classroom/status', async (req, res) => {
  try {
    const status = await classroomSync.getSafeStatus(getRequestBaseUrl(req));
    res.json(status);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/classroom/oauth/config', async (req, res) => {
  try {
    const { clientId, clientSecret } = req.body || {};
    const status = await classroomSync.setOAuthConfig({ clientId, clientSecret }, getRequestBaseUrl(req));
    res.json({ success: true, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/classroom/oauth/start', async (req, res) => {
  try {
    const label = req.query.label ? String(req.query.label) : '';
    const authUrl = await classroomSync.getOAuthStartUrl(label, getRequestBaseUrl(req));
    res.redirect(authUrl);
  } catch (err) {
    res.status(400).send(renderOAuthCallbackHtml({ success: false, error: err.message }));
  }
});

app.get('/api/classroom/oauth/callback', async (req, res) => {
  try {
    const baseUrl = getRequestBaseUrl(req);
    const account = await classroomSync.handleOAuthCallback({
      code: req.query.code,
      state: req.query.state,
      error: req.query.error
    }, baseUrl);
    const syncResult = await classroomSync.syncSources({ accountId: account.id, baseUrl });
    res.send(renderOAuthCallbackHtml({
      success: true,
      email: account.email,
      label: account.label,
      addedCount: syncResult.addedCount
    }));
  } catch (err) {
    res.status(400).send(renderOAuthCallbackHtml({
      success: false,
      error: err.message || 'เชื่อมต่อ Google Classroom ไม่สำเร็จ'
    }));
  }
});

app.put('/api/classroom/settings', async (req, res) => {
  try {
    const status = await classroomSync.updateSettings(req.body || {}, getRequestBaseUrl(req));
    res.json({ success: true, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/classroom/accounts/:id', async (req, res) => {
  try {
    const status = await classroomSync.updateAccount(req.params.id, req.body || {}, getRequestBaseUrl(req));
    if (!status) {
      return res.status(404).json({ error: 'ไม่พบบัญชี Google Classroom ที่ต้องการแก้ไข' });
    }
    res.json({ success: true, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/classroom/accounts/:id', async (req, res) => {
  try {
    const status = await classroomSync.removeAccount(req.params.id, getRequestBaseUrl(req));
    if (!status) {
      return res.status(404).json({ error: 'ไม่พบบัญชี Google Classroom ที่ต้องการลบ' });
    }
    res.json({ success: true, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/classroom/ics', async (req, res) => {
  try {
    const { label, url } = req.body || {};
    const result = await classroomSync.addIcsFeed({ label, url }, getRequestBaseUrl(req));
    res.status(201).json({ success: true, ...result });
  } catch (err) {
    res.status(400).json({ error: err.message || 'ไม่สามารถเพิ่มลิงก์ปฏิทินได้' });
  }
});

app.delete('/api/classroom/ics/:id', async (req, res) => {
  try {
    const status = await classroomSync.removeIcsFeed(req.params.id, getRequestBaseUrl(req));
    if (!status) {
      return res.status(404).json({ error: 'ไม่พบลิงก์ปฏิทินที่ต้องการลบ' });
    }
    res.json({ success: true, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/classroom/sync', async (req, res) => {
  try {
    const baseUrl = getRequestBaseUrl(req);
    const result = await classroomSync.syncSources({ ...(req.body || {}), baseUrl });
    const { tasks } = await purgeExpiredCompletedTasks(await loadTasks());
    res.json({
      success: true,
      ...result,
      tasks: sortTasksByDueDate(tasks)
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'เกิดข้อผิดพลาดในการซิงค์ Google Classroom' });
  }
});

app.post('/api/classroom/reset-dismissed', async (req, res) => {
  try {
    const status = await classroomSync.resetDismissed(getRequestBaseUrl(req));
    res.json({ success: true, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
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

module.exports = app;
