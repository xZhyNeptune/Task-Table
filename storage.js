const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * ตัวจัดการจัดเก็บข้อมูลแบบอัตโนมัติตามสภาพแวดล้อม:
 * 1. upstash_redis: ใช้บน Vercel 24 ชม. (UPSTASH_REDIS_REST_URL / KV_REST_API_URL)
 * 2. tmp_ephemeral: กรณีรันบน Vercel แต่ยังไม่ได้ผูก Redis
 * 3. local_file: ใช้ไฟล์ JSON ในโฟลเดอร์ data/ เมื่อเปิดบน PC ตามปกติ
 */
function createStorage(dataDir) {
  const redisUrl = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/+$/, '');
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';

  let mode = 'local_file';
  let baseDir = dataDir;

  if (redisUrl && redisToken) {
    mode = 'upstash_redis';
  } else if (process.env.VERCEL) {
    mode = 'tmp_ephemeral';
    baseDir = path.join(os.tmpdir(), 'genshin-quest-board-data');
  }

  function ensureBaseDir() {
    if (!fs.existsSync(baseDir)) {
      fs.mkdirSync(baseDir, { recursive: true });
    }
  }

  async function redisCommand(commandArgs) {
    const res = await fetch(redisUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(commandArgs)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) {
      throw new Error(data.error || `Upstash Redis HTTP ${res.status}`);
    }
    return data.result;
  }

  async function getJson(key, fallback = null) {
    const cleanKey = String(key).replace(/[^a-zA-Z0-9_-]/g, '_');

    if (mode === 'upstash_redis') {
      try {
        const raw = await redisCommand(['GET', `genshin_qb:${cleanKey}`]);
        if (!raw) return fallback;
        return JSON.parse(raw);
      } catch (err) {
        console.error(`Redis GET error (${cleanKey}):`, err.message);
        return fallback;
      }
    }

    try {
      ensureBaseDir();
      const filePath = path.join(baseDir, `${cleanKey}.json`);
      if (!fs.existsSync(filePath)) {
        return fallback;
      }
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw);
    } catch (err) {
      console.error(`File GET error (${cleanKey}):`, err.message);
      return fallback;
    }
  }

  async function setJson(key, value) {
    const cleanKey = String(key).replace(/[^a-zA-Z0-9_-]/g, '_');

    if (mode === 'upstash_redis') {
      try {
        await redisCommand(['SET', `genshin_qb:${cleanKey}`, JSON.stringify(value)]);
      } catch (err) {
        console.error(`Redis SET error (${cleanKey}):`, err.message);
        throw err;
      }
      return;
    }

    try {
      ensureBaseDir();
      const filePath = path.join(baseDir, `${cleanKey}.json`);
      fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf8');
    } catch (err) {
      console.error(`File SET error (${cleanKey}):`, err.message);
    }
  }

  return {
    mode,
    getJson,
    setJson
  };
}

module.exports = { createStorage };
