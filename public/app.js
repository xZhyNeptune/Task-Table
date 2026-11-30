const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000; // 3 วัน (72 ชั่วโมง)

// รายชื่อบทเพลงและช่วงเวลาทั้งหมด 44 เพลงจากไฟล์ An Evening in Teyvat OST
const TEYVAT_OST_TRACKS = [
  { id: 1, timeStr: '0:00', seconds: 0, nation: 'Mondstadt', location: 'Mondstadt City', title: 'Twilight Serenity', fullTitle: '[Mondstadt] Mondstadt City | Twilight Serenity' },
  { id: 2, timeStr: '1:42', seconds: 102, nation: 'Liyue', location: 'Liyue Harbor', title: 'Good Night, Liyue', fullTitle: '[Liyue] Liyue Harbor | Good Night, Liyue' },
  { id: 3, timeStr: '3:10', seconds: 190, nation: 'Inazuma', location: 'Amakane Island', title: 'Island of Hanabi', fullTitle: '[Inazuma] Amakane Island | Island of Hanabi' },
  { id: 4, timeStr: '4:15', seconds: 255, nation: 'Sumeru', location: 'House of Daena', title: 'Return to Trueness', fullTitle: '[Sumeru] House of Daena | Return to Trueness' },
  { id: 5, timeStr: '5:31', seconds: 331, nation: 'Fontaine', location: 'Fountain of Lucine', title: 'Clair de lune', fullTitle: '[Fontaine] Fountain of Lucine | Clair de lune' },
  { id: 6, timeStr: '7:21', seconds: 441, nation: 'Natlan', location: 'Easybreeze Market', title: 'A Ramble Through the Market Lanes', fullTitle: '[Natlan] Easybreeze Market | A Ramble Through the Market Lanes' },
  { id: 7, timeStr: '9:06', seconds: 546, nation: 'Nod-Krai', location: 'Silvermoon Hall', title: 'Lullaby of the New Moon (I) Somnias a Luna', fullTitle: '[Nod-Krai] Silvermoon Hall | Lullaby of the New Moon (I) Somnias a Luna' },
  { id: 8, timeStr: '11:15', seconds: 675, nation: 'Mondstadt', location: 'Dragonspine', title: 'Ad Oblivione', fullTitle: '[Mondstadt] Dragonspine | Ad Oblivione' },
  { id: 9, timeStr: '13:27', seconds: 807, nation: 'Liyue', location: 'Wangshu Inn', title: "Soujourner's Sweet Dream", fullTitle: "[Liyue] Wangshu Inn | Soujourner's Sweet Dream" },
  { id: 10, timeStr: '14:51', seconds: 891, nation: 'Inazuma', location: 'Amakumo Peak', title: 'A Fragment of Peace', fullTitle: '[Inazuma] Amakumo Peak | A Fragment of Peace' },
  { id: 11, timeStr: '15:53', seconds: 953, nation: 'Sumeru', location: 'Palace of Alcazarzaray', title: 'Forest in the Light', fullTitle: '[Sumeru] Palace of Alcazarzaray | Forest in the Light' },
  { id: 12, timeStr: '17:58', seconds: 1078, nation: 'Fontaine', location: 'Fleuve Cendre', title: 'Le fleuve secret', fullTitle: '[Fontaine] Fleuve Cendre | Le fleuve secret' },
  { id: 13, timeStr: '19:35', seconds: 1175, nation: 'Mondstadt', location: 'Wolvendom', title: 'Lone Soujourner', fullTitle: '[Mondstadt] Wolvendom | Lone Soujourner' },
  { id: 14, timeStr: '20:25', seconds: 1225, nation: 'Inazuma', location: 'Aisa Bathhouse', title: 'Misty Redolence', fullTitle: '[Inazuma] Aisa Bathhouse | Misty Redolence' },
  { id: 15, timeStr: '21:46', seconds: 1306, nation: 'Fontaine', location: "Remuria's Faded Castle", title: 'Storia Humana', fullTitle: "[Fontaine] Remuria's Faded Castle | Storia Humana" },
  { id: 16, timeStr: '23:12', seconds: 1392, nation: 'Sumeru', location: 'Caravan Ribat', title: 'Unyielding Witness', fullTitle: '[Sumeru] Caravan Ribat | Unyielding Witness' },
  { id: 17, timeStr: '25:16', seconds: 1516, nation: 'Fontaine', location: 'Underwater', title: 'Ebb and Flow', fullTitle: '[Fontaine] Underwater | Ebb and Flow' },
  { id: 18, timeStr: '27:00', seconds: 1620, nation: 'Natlan', location: 'Atocpan', title: 'A Flicker in the Quiet', fullTitle: '[Natlan] Atocpan | A Flicker in the Quiet' },
  { id: 19, timeStr: '29:03', seconds: 1743, nation: 'Nod-Krai', location: 'Hiisi Island', title: 'Hymn to the Moon', fullTitle: '[Nod-Krai] Hiisi Island | Hymn to the Moon' },
  { id: 20, timeStr: '31:34', seconds: 1894, nation: 'Mondstadt', location: 'Favonius Library', title: 'Dusk in Mondstadt', fullTitle: '[Mondstadt] Favonius Library | Dusk in Mondstadt' },
  { id: 21, timeStr: '33:23', seconds: 2003, nation: 'Liyue', location: 'Xinyue Kiosk', title: 'Relaxation in Liyue', fullTitle: '[Liyue] Xinyue Kiosk | Relaxation in Liyue' },
  { id: 22, timeStr: '34:31', seconds: 2071, nation: 'Inazuma', location: 'Kamisato Estate', title: 'Hanachirusato', fullTitle: '[Inazuma] Kamisato Estate | Hanachirusato' },
  { id: 23, timeStr: '36:05', seconds: 2165, nation: 'Sumeru', location: 'Mausoleum of King Deshret', title: 'Emerald in the Desert', fullTitle: '[Sumeru] Mausoleum of King Deshret | Emerald in the Desert' },
  { id: 24, timeStr: '37:49', seconds: 2269, nation: 'Fontaine', location: 'Fortress of Meropide', title: "Le duc sous l'eau", fullTitle: "[Fontaine] Fortress of Meropide | Le duc sous l'eau" },
  { id: 25, timeStr: '39:47', seconds: 2387, nation: 'Natlan', location: "Speaker's Chamber", title: 'Bequeathed to the Beloved', fullTitle: "[Natlan] Speaker's Chamber | Bequeathed to the Beloved" },
  { id: 26, timeStr: '41:45', seconds: 2505, nation: 'Nod-Krai', location: 'Khuuvaki Bureau', title: 'Wandering Through the Starry Night', fullTitle: '[Nod-Krai] Khuuvaki Bureau | Wandering Through the Starry Night' },
  { id: 27, timeStr: '43:08', seconds: 2588, nation: 'Mondstadt', location: "Stormterror's Lair", title: 'Forsaken Child of Ancient Times', fullTitle: "[Mondstadt] Stormterror's Lair | Forsaken Child of Ancient Times" },
  { id: 28, timeStr: '46:03', seconds: 2763, nation: 'Inazuma', location: 'Kujou Encampment', title: 'A Night Watch', fullTitle: '[Inazuma] Kujou Encampment | A Night Watch' },
  { id: 29, timeStr: '47:23', seconds: 2843, nation: 'Sumeru', location: 'Mawtiyima Forest', title: 'A Luminous Path', fullTitle: '[Sumeru] Mawtiyima Forest | A Luminous Path' },
  { id: 30, timeStr: '49:32', seconds: 2972, nation: 'Fontaine', location: 'Merusea Village', title: 'Melody of Merusea', fullTitle: '[Fontaine] Merusea Village | Melody of Merusea' },
  { id: 31, timeStr: '51:31', seconds: 3091, nation: 'Natlan', location: 'Night Kingdom', title: 'Arduous Path', fullTitle: '[Natlan] Night Kingdom | Arduous Path' },
  { id: 32, timeStr: '53:16', seconds: 3196, nation: 'Mondstadt', location: "Angel's Share", title: 'Moonlight in Mondstadt', fullTitle: "[Mondstadt] Angel's Share | Moonlight in Mondstadt" },
  { id: 33, timeStr: '54:06', seconds: 3246, nation: 'Chenyu Vale', location: 'Yilong Wharf', title: 'The Jadeite Reflection', fullTitle: '[Chenyu Vale] Yilong Wharf | The Jadeite Reflection' },
  { id: 34, timeStr: '55:37', seconds: 3337, nation: 'Inazuma', location: 'Grand Narukami Shrine', title: 'Sigh of an Old Friend', fullTitle: '[Inazuma] Grand Narukami Shrine | Sigh of an Old Friend' },
  { id: 35, timeStr: '56:51', seconds: 3411, nation: 'Sumeru', location: "Lambad's Tavern", title: 'Halcyon Times', fullTitle: "[Sumeru] Lambad's Tavern | Halcyon Times" },
  { id: 36, timeStr: '58:51', seconds: 3531, nation: 'Fontaine', location: 'Opera Epiclese', title: 'Le spectacle doit continuer', fullTitle: '[Fontaine] Opera Epiclese | Le spectacle doit continuer' },
  { id: 37, timeStr: '1:01:33', seconds: 3693, nation: 'Natlan', location: 'Masters of the Night-Wind', title: 'A Night of Their Own', fullTitle: '[Natlan] Masters of the Night-Wind | A Night of Their Own' },
  { id: 38, timeStr: '1:03:04', seconds: 3784, nation: 'Nod-Krai', location: "Aino's House", title: 'At Ease Near Nights End', fullTitle: "[Nod-Krai] Aino's House | At Ease Near Nights End" },
  { id: 39, timeStr: '1:05:08', seconds: 3908, nation: 'Mondstadt', location: 'Dawn Winery', title: 'Before Dawn, At The Winery', fullTitle: '[Mondstadt] Dawn Winery | Before Dawn, At The Winery' },
  { id: 40, timeStr: '1:06:18', seconds: 3978, nation: 'Fontaine', location: 'Sea of Bygone Eras', title: 'Here Be Dragons', fullTitle: '[Fontaine] Sea of Bygone Eras | Here Be Dragons' },
  { id: 41, timeStr: '1:08:01', seconds: 4081, nation: 'Inazuma', location: 'Tsurumi Island', title: 'Fading Memories', fullTitle: '[Inazuma] Tsurumi Island | Fading Memories' },
  { id: 42, timeStr: '1:09:31', seconds: 4171, nation: 'Sumeru', location: 'Vanarana', title: 'Melody of Sprouting Flowers', fullTitle: '[Sumeru] Vanarana | Melody of Sprouting Flowers' },
  { id: 43, timeStr: '1:11:41', seconds: 4301, nation: 'Fontaine', location: 'Poisson', title: 'Il Nome della Rosula', fullTitle: '[Fontaine] Poisson | Il Nome della Rosula' },
  { id: 44, timeStr: '1:13:27', seconds: 4407, nation: 'Nod-Krai', location: 'Nasha Town', title: 'Homecoming to Port', fullTitle: '[Nod-Krai] Nasha Town | Homecoming to Port' }
];

const state = {
  tasks: [],
  filterType: 'all', // 'all' | 'solo' | 'group'
  draggedTaskId: null,
  publicUrl: null,
  lanUrl: window.location.origin,
  tunnelStatus: 'starting',
  isVercel: false,
  storageMode: 'local_file'
};

const musicState = {
  isPlaying: false,
  currentTrackIndex: Math.floor(Math.random() * TEYVAT_OST_TRACKS.length),
  nationFilter: 'all',
  userPaused: false,
  withBackground: true // เลือกเล่นเพลงพร้อมภาพพื้นหลังประจำเมืองของเพลงนั้นๆ
};

const bgSlideshowState = {
  activeSlot: 'a',
  currentNation: null,
  currentImageUrl: null,
  isLoading: false,
  timerId: null
};

const themeState = {
  mode: 'auto' // เปิดหน้าเว็บมาเริ่มต้นเป็น 'auto' (กลางวัน Light Mode / กลางคืน Dark Mode)
};

// DOM Elements
const audioEl = document.getElementById('teyvat-audio');
const listTodo = document.getElementById('list-todo');
const listProgress = document.getElementById('list-in_progress');
const listDone = document.getElementById('list-done');

const countTodo = document.getElementById('count-todo');
const countProgress = document.getElementById('count-in_progress');
const countDone = document.getElementById('count-done');

const taskModal = document.getElementById('task-modal');
const taskForm = document.getElementById('task-form');
const modalTitle = document.getElementById('modal-title');
const taskIdInput = document.getElementById('task-id');
const taskCourseInput = document.getElementById('task-course');
const taskCourseCustomInput = document.getElementById('task-course-custom');
const taskTitleInput = document.getElementById('task-title');
const taskDescInput = document.getElementById('task-desc');
const taskDueInput = document.getElementById('task-due');
const taskStatusInput = document.getElementById('task-status');

const CLIENT_CANONICAL_COURSES = [
  { code: 'COE67-243', full: 'COE67-243 การเรียนรู้ของเครื่อง 2', keywords: ['การเรียนรู้ของเครื่อง 2', 'การเรียนรู้ของเครื่อง2', 'machine learning 2'] },
  { code: 'COE67-302', full: 'COE67-302 สัญญาณและระบบเบื้องต้น', keywords: ['สัญญาณและระบบ', 'signals and systems'] },
  { code: 'COE67-303', full: 'COE67-303 กฎหมายและจริยธรรมด้านเทคโนโลยีสารสนเทศ', keywords: ['กฎหมายและจริยธรรม', 'law and ethics'] },
  { code: 'COE67-332', full: 'COE67-332 การพัฒนาโปรแกรมสำหรับอุปกรณ์ไร้สาย', keywords: ['อุปกรณ์ไร้สาย', 'wireless', 'mobile application'] },
  { code: 'COE67-333', full: 'COE67-333 การทดสอบซอฟต์แวร์', keywords: ['การทดสอบซอฟต์แวร์', 'software testing'] },
  { code: 'COE67-342', full: 'COE67-342 การประมวลผลภาษาธรรมชาติ', keywords: ['ประมวลผลภาษาธรรมชาติ', 'natural language', 'nlp'] },
  { code: 'COE67-376', full: 'COE67-376 หัวข้อพิเศษด้านวิศวกรรมคอมพิวเตอร์และปัญญาประดิษฐ์', keywords: ['หัวข้อพิเศษ', 'special topic'] },
  { code: 'COE67-391', full: 'COE67-391 เตรียมสหกิจศึกษา', keywords: ['เตรียมสหกิจ', 'cooperative education'] },
  { code: 'GEN67-161', full: 'GEN67-161 นวัตกรรมและผู้ประกอบการ', keywords: ['นวัตกรรมและผู้ประกอบการ', 'innovation and entrepreneurship'] }
];

function inferCourseFromText(rawText) {
  if (!rawText) return '';
  const text = String(rawText).trim();
  if (!text) return '';
  const upperNorm = text.toUpperCase().replace(/[\u2010-\u2015\s_]+/g, '-');
  const compactUpper = text.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const lower = text.toLowerCase().replace(/\s+/g, ' ');

  for (const entry of CLIENT_CANONICAL_COURSES) {
    const compactCode = entry.code.replace(/[^A-Z0-9]/g, '');
    if (upperNorm.includes(entry.code) || compactUpper.includes(compactCode)) {
      return entry.full;
    }
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return entry.full;
    }
  }

  const codeMatch = text.match(/\b([A-Z]{2,6}\s*\d{2,3})[-\s]?(\d{3})\b/i);
  if (codeMatch) {
    const prefix = codeMatch[1].replace(/\s+/g, '').toUpperCase();
    return `${prefix}-${codeMatch[2]}`;
  }
  return '';
}

function splitCourseCodeAndName(courseStr) {
  if (!courseStr) return { code: '', name: '' };
  const trimmed = String(courseStr).trim();
  const match = trimmed.match(/^([A-Z]{2,6}\d{2,3}[-\s]?\d{3})(?:\s*[•\-:|]?\s*(.*))?$/i);
  if (match) {
    const code = match[1].toUpperCase().replace(/\s+/g, '-');
    const name = (match[2] || '').trim();
    return { code, name };
  }
  const anywhere = trimmed.match(/\b([A-Z]{2,6}\d{2,3}[-\s]?\d{3})\b/i);
  if (anywhere) {
    const code = anywhere[1].toUpperCase().replace(/\s+/g, '-');
    return { code, name: trimmed };
  }
  return { code: '', name: trimmed };
}

// ตารางเรียนประจำสัปดาห์ (0 = อาทิตย์, 1 = จันทร์, ..., 6 = เสาร์) จากตารางเรียนที่แนบมา
const WEEKLY_CLASS_SCHEDULE = {
  0: [], // วันอาทิตย์
  1: [ // วันจันทร์
    { time: '08:00 - 10:00', room: 'ปฏิบัติ', code: 'COE67-376', name: 'หัวข้อพิเศษด้านวิศวกรรมคอมพิวเตอร์และปัญญาประดิษฐ์', section: '2' },
    { time: '10:00 - 12:00', room: 'E-Testing 1', code: 'COE67-243', name: 'การเรียนรู้ของเครื่อง 2', section: '3' },
    { time: '15:00 - 18:00', room: 'AD1311', code: 'GEN67-161', name: 'นวัตกรรมและผู้ประกอบการ', section: '32' }
  ],
  2: [ // วันอังคาร
    { time: '08:00 - 10:00', room: '03202', code: 'COE67-302', name: 'สัญญาณและระบบเบื้องต้น', section: '1' },
    { time: '13:00 - 14:00', room: 'E-Testing 1', code: 'COE67-243', name: 'การเรียนรู้ของเครื่อง 2', section: '3' },
    { time: '15:00 - 18:00', room: 'E-Testing 1', code: 'COE67-333', name: 'การทดสอบซอฟต์แวร์', section: '1' }
  ],
  3: [ // วันพุธ
    { time: '08:00 - 10:00', room: '03202', code: 'COE67-303', name: 'กฎหมายและจริยธรรมด้านเทคโนโลยีสารสนเทศ', section: '1' },
    { time: '10:00 - 12:00', room: '041500 (ไทยบุรี)', code: 'COE67-391', name: 'เตรียมสหกิจศึกษา', section: '1' }
  ],
  4: [ // วันพฤหัสบดี
    { time: '10:00 - 12:00', room: 'ปฏิบัติ', code: 'COE67-376', name: 'หัวข้อพิเศษด้านวิศวกรรมคอมพิวเตอร์และปัญญาประดิษฐ์', section: '2' }
  ],
  5: [ // วันศุกร์
    { time: '13:00 - 16:00', room: 'ปฏิบัติ', code: 'COE67-332', name: 'การพัฒนาโปรแกรมสำหรับอุปกรณ์ไร้สาย', section: '1' }
  ],
  6: [ // วันเสาร์
    { time: '10:00 - 12:00', room: 'Online', code: 'COE67-342', name: 'การประมวลผลภาษาธรรมชาติ', section: '1' },
    { time: '13:00 - 15:00', room: 'Online', code: 'COE67-342', name: 'การประมวลผลภาษาธรรมชาติ', section: '1' }
  ]
};

function getLocalCourseMap() {
  try {
    return JSON.parse(localStorage.getItem('teyvat_task_courses') || '{}');
  } catch (e) {
    return {};
  }
}

function saveTaskCourseLocal(taskId, title, course) {
  try {
    const map = getLocalCourseMap();
    if (taskId) map[taskId] = course || '';
    if (title) map[`title:${title}`] = course || '';
    localStorage.setItem('teyvat_task_courses', JSON.stringify(map));
  } catch (e) {
    // ignore
  }
}

function getTaskCourse(task) {
  if (!task) return '';
  if (task.course) return task.course;
  if (task.sourceCourseName) {
    return inferCourseFromText(task.sourceCourseName) || task.sourceCourseName;
  }
  const map = getLocalCourseMap();
  const mapped = map[task.id] || map[`title:${task.title}`] || '';
  if (mapped) return mapped;
  return inferCourseFromText(`${task.title || ''} ${task.description || ''}`);
}

// Calendar DOM Elements & State
const calMonthYear = document.getElementById('cal-month-year');
const calDaysGrid = document.getElementById('calendar-days-grid');
const calPrevMonthBtn = document.getElementById('cal-prev-month');
const calNextMonthBtn = document.getElementById('cal-next-month');
const selectedDateLabel = document.getElementById('selected-date-label');
const calTimeInput = document.getElementById('cal-time-input');

const THAI_MONTHS_FULL = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];
const THAI_DAYS_FULL = [
  'วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'
];

const calendarState = {
  viewYear: new Date().getFullYear(),
  viewMonth: new Date().getMonth(),
  selectedYear: new Date().getFullYear(),
  selectedMonth: new Date().getMonth(),
  selectedDay: new Date().getDate(),
  selectedTime: '23:59'
};

const linkModal = document.getElementById('link-modal');
const publicUrlInput = document.getElementById('public-url-input');
const lanUrlInput = document.getElementById('lan-url-input');
const qrImage = document.getElementById('qr-image');
const qrLoading = document.getElementById('qr-loading');
const bannerPublicUrlText = document.getElementById('banner-public-url-text');
const btnBannerCopy = document.getElementById('btn-banner-copy');

// สร้างละอองดาวพื้นหลังสไตล์ Genshin
function initStarParticles() {
  const container = document.getElementById('particles-container');
  if (!container) return;
  const count = 28;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star-particle';
    const size = Math.random() * 4 + 2;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDuration = `${Math.random() * 7 + 5}s`;
    star.style.animationDelay = `${Math.random() * 5}s`;
    container.appendChild(star);
  }
}

// แสดง Toast แจ้งเตือนสไตล์แบนเนอร์ในเกม Genshin Impact
function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'genshin-toast';
  toast.innerHTML = `<svg class="gi-icon gi-sm toast-primo-icon"><use href="#gi-primogem"></use></svg><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 250);
  }, 3000);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ==================== ระบบเครื่องเล่นเพลง Teyvat OST ====================
function formatAudioSeconds(sec) {
  if (!isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getTrackIndexByTime(currentTimeSec) {
  let idx = 0;
  for (let i = 0; i < TEYVAT_OST_TRACKS.length; i++) {
    if (currentTimeSec >= TEYVAT_OST_TRACKS[i].seconds) {
      idx = i;
    } else {
      break;
    }
  }
  return idx;
}

// ==================== ระบบสไลด์ภาพพื้นหลังตามเมืองของบทเพลงที่กำลังเล่น ====================
function getNationViewpointList(nation) {
  const map = window.NATION_VIEWPOINTS_MAP || {};
  if (map[nation] && map[nation].length > 0) {
    return map[nation];
  }
  return [];
}

function pickRandomViewpointForNation(nation) {
  const list = getNationViewpointList(nation);
  if (list.length === 0) return null;
  if (list.length === 1) return list[0];

  const candidates = list.filter((url) => url !== bgSlideshowState.currentImageUrl);
  const pool = candidates.length > 0 ? candidates : list;
  const randIdx = Math.floor(Math.random() * pool.length);
  return pool[randIdx];
}

function cycleNationBackgroundImage() {
  if (!musicState.withBackground || bgSlideshowState.isLoading) return;
  const track = TEYVAT_OST_TRACKS[musicState.currentTrackIndex] || TEYVAT_OST_TRACKS[0];
  if (!track) return;

  const nation = track.nation;
  const nextUrl = pickRandomViewpointForNation(nation);
  if (!nextUrl) return;

  bgSlideshowState.currentNation = nation;
  bgSlideshowState.currentImageUrl = nextUrl;
  bgSlideshowState.isLoading = true;

  const imgPreload = new Image();
  imgPreload.onload = () => {
    bgSlideshowState.isLoading = false;
    const nextSlot = bgSlideshowState.activeSlot === 'a' ? 'b' : 'a';
    const prevSlot = bgSlideshowState.activeSlot;
    bgSlideshowState.activeSlot = nextSlot;

    const mainNext = document.getElementById(`nation-bg-slide-${nextSlot}`);
    const mainPrev = document.getElementById(`nation-bg-slide-${prevSlot}`);
    const ssNext = document.getElementById(`ss-nation-bg-slide-${nextSlot}`);
    const ssPrev = document.getElementById(`ss-nation-bg-slide-${prevSlot}`);

    if (mainNext) {
      mainNext.style.backgroundImage = `url("${nextUrl}")`;
      mainNext.classList.add('visible');
    }
    if (mainPrev) {
      mainPrev.classList.remove('visible');
    }

    if (ssNext) {
      ssNext.style.backgroundImage = `url("${nextUrl}")`;
      ssNext.classList.add('visible');
    }
    if (ssPrev) {
      ssPrev.classList.remove('visible');
    }
  };
  imgPreload.onerror = () => {
    bgSlideshowState.isLoading = false;
  };
  imgPreload.src = nextUrl;
}

function startNationBackgroundTimer() {
  if (bgSlideshowState.timerId) {
    clearInterval(bgSlideshowState.timerId);
  }
  // สลับวนรูปของเมืองนั้นๆ แบบสุ่มทุกๆ 11 วินาทีอย่างนุ่มนวล
  bgSlideshowState.timerId = setInterval(() => {
    if (musicState.withBackground && !musicState.userPaused) {
      cycleNationBackgroundImage();
    }
  }, 11000);
}

function syncNationBackgroundState(forceImmediateCycle = false) {
  const mainContainer = document.getElementById('nation-bg-slideshow');
  const ssContainer = document.getElementById('ss-nation-bg-slideshow');
  const showBg = musicState.withBackground && !musicState.userPaused;

  if (mainContainer) mainContainer.classList.toggle('is-active', showBg);
  if (ssContainer) ssContainer.classList.toggle('is-active', showBg);

  const btnMainBg = document.getElementById('btn-music-bg-toggle');
  const textMainBg = document.getElementById('music-bg-toggle-text');
  const btnModalBg = document.getElementById('btn-modal-bg-toggle');
  const textModalBg = document.getElementById('modal-bg-toggle-text');

  if (btnMainBg) btnMainBg.classList.toggle('active', musicState.withBackground);
  if (textMainBg) textMainBg.textContent = musicState.withBackground ? 'เปิด' : 'ปิด';
  if (btnModalBg) btnModalBg.classList.toggle('active', musicState.withBackground);
  if (textModalBg) textModalBg.textContent = musicState.withBackground ? 'พื้นหลังเมือง: เปิด' : 'พื้นหลังเมือง: ปิด';

  const currentTrack = TEYVAT_OST_TRACKS[musicState.currentTrackIndex] || TEYVAT_OST_TRACKS[0];
  const nationChanged = currentTrack && currentTrack.nation !== bgSlideshowState.currentNation;

  if (showBg && (forceImmediateCycle || nationChanged || !bgSlideshowState.currentImageUrl)) {
    cycleNationBackgroundImage();
    startNationBackgroundTimer();
  }
}

function toggleMusicBackgroundMode() {
  musicState.withBackground = !musicState.withBackground;
  syncNationBackgroundState(musicState.withBackground);
  const track = TEYVAT_OST_TRACKS[musicState.currentTrackIndex] || TEYVAT_OST_TRACKS[0];
  if (musicState.withBackground) {
    showToast(`เปิดการเล่นเพลงพร้อมภาพพื้นหลังเมือง [${track.nation}]`);
  } else {
    showToast('ปิดภาพพื้นหลังเมือง (เล่นเฉพาะเสียงเพลง)');
  }
}

function formatTrackTimer(sec) {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getCurrentTrackBounds() {
  const idx = musicState.currentTrackIndex;
  const track = TEYVAT_OST_TRACKS[idx] || TEYVAT_OST_TRACKS[0];
  const nextTrack = TEYVAT_OST_TRACKS[idx + 1];
  const totalAudioDur = (audioEl && isFinite(audioEl.duration) && audioEl.duration > 0) ? audioEl.duration : 4519;
  const startSec = track.seconds;
  const endSec = nextTrack ? nextTrack.seconds : Math.max(startSec + 112, totalAudioDur);
  const durationSec = Math.max(1, endSec - startSec);
  return { startSec, endSec, durationSec };
}

function updateMusicUI() {
  const track = TEYVAT_OST_TRACKS[musicState.currentTrackIndex] || TEYVAT_OST_TRACKS[0];
  const prevIsPlaying = musicState.isPlaying;
  const isPlaying = !audioEl.paused;
  musicState.isPlaying = isPlaying;

  // ปุ่มวงกลมใหญ่ Play / Pause และป้ายสถานะ
  const btnToggle = document.getElementById('btn-music-toggle');
  const inlinePlayer = document.querySelector('.genshin-inline-player');
  const iconPlay = document.getElementById('gp-icon-play');
  const iconPause = document.getElementById('gp-icon-pause');
  const statusBadge = document.getElementById('music-status-badge');

  if (btnToggle) btnToggle.classList.toggle('is-playing', isPlaying);
  if (inlinePlayer) inlinePlayer.classList.toggle('is-playing', isPlaying);
  if (iconPlay) iconPlay.classList.toggle('hidden', isPlaying);
  if (iconPause) iconPause.classList.toggle('hidden', !isPlaying);
  if (statusBadge) {
    statusBadge.textContent = isPlaying ? 'กำลังบรรเลง' : 'หยุดพักเสียงเพลง';
    statusBadge.classList.toggle('playing', isPlaying);
  }

  // ชื่อเพลง (บรรทัดบน) และ เมือง/สถานที่ (บรรทัดล่าง) ตามโครงสร้าง Media Player
  const nationEl = document.getElementById('now-playing-nation');
  const titleEl = document.getElementById('now-playing-title');
  const locationEl = document.getElementById('now-playing-location');
  const elapsedEl = document.getElementById('now-playing-elapsed');
  const remainingEl = document.getElementById('now-playing-remaining');
  const progressFill = document.getElementById('music-progress-fill');

  if (titleEl) titleEl.textContent = track.title;
  if (nationEl) nationEl.textContent = track.nation;
  if (locationEl) locationEl.textContent = `${track.location} • ช่วงเวลา ${track.timeStr}`;

  // คำนวณเวลาที่เล่นไปแล้ว (ซ้ายล่าง เช่น 0:00) และความยาวเพลง (ขวาล่าง เช่น 1:42)
  const curSec = audioEl.currentTime || 0;
  const { startSec, durationSec } = getCurrentTrackBounds();
  const trackElapsed = Math.max(0, Math.min(durationSec, curSec - startSec));

  if (elapsedEl) {
    elapsedEl.textContent = formatTrackTimer(trackElapsed);
  }
  if (remainingEl) {
    remainingEl.textContent = formatTrackTimer(durationSec);
  }
  if (progressFill) {
    const pct = Math.min(100, Math.max(0, (trackElapsed / durationSec) * 100));
    progressFill.style.width = `${pct.toFixed(2)}%`;
  }

  // ปุ่มและชื่อเพลงในหน้าต่างเลือกเพลง (44 บทเพลง)
  const modalTitleEl = document.getElementById('modal-now-playing-title');
  const modalToggleText = document.getElementById('modal-music-toggle-text');
  if (modalTitleEl) modalTitleEl.textContent = `${track.fullTitle} (${track.timeStr})`;
  if (modalToggleText) modalToggleText.textContent = isPlaying ? 'ปิดเสียงเพลง' : 'เปิดเสียงเพลง';

  // ไฮไลต์ปุ่มเพลงที่กำลังเล่นในตาราง 44 เพลง
  document.querySelectorAll('.track-item-btn').forEach((btn) => {
    const idx = Number(btn.dataset.trackIndex);
    btn.classList.toggle('active', idx === musicState.currentTrackIndex);
  });

  if (isPlaying !== prevIsPlaying || (track && track.nation !== bgSlideshowState.currentNation) || !bgSlideshowState.currentImageUrl) {
    syncNationBackgroundState(false);
  }
}

async function toggleMusicPlayback() {
  if (!audioEl) return;
  try {
    if (audioEl.paused) {
      musicState.userPaused = false;
      await audioEl.play();
      const track = TEYVAT_OST_TRACKS[musicState.currentTrackIndex];
      showToast(`กำลังบรรเลง: ${track.fullTitle}`);
    } else {
      musicState.userPaused = true;
      audioEl.pause();
      showToast('หยุดพักเสียงเพลงแล้ว');
    }
    updateMusicUI();
  } catch (err) {
    showToast('ไม่สามารถเล่นไฟล์เสียงได้ กรุณาลองกดอีกครั้ง');
  }
}

async function selectAndPlayTrack(trackIndex, shouldPlay = true, notify = true) {
  if (trackIndex < 0 || trackIndex >= TEYVAT_OST_TRACKS.length) return;
  const track = TEYVAT_OST_TRACKS[trackIndex];
  musicState.currentTrackIndex = trackIndex;

  if (audioEl) {
    const applySeek = () => {
      try {
        audioEl.currentTime = track.seconds;
      } catch (e) {
        // wait for metadata
      }
    };
    if (audioEl.readyState >= 1) {
      applySeek();
    } else {
      audioEl.addEventListener('loadedmetadata', applySeek, { once: true });
    }

    if (shouldPlay) {
      musicState.userPaused = false;
      try {
        await audioEl.play();
      } catch (e) {
        // หากเบราว์เซอร์บล็อก Autoplay ก่อนคลิกครั้งแรก จะเริ่มเล่นทันทีที่ผู้ใช้แตะหน้าจอ
      }
    }
  }
  updateMusicUI();
  syncNationBackgroundState(true);
  if (notify) {
    showToast(`กำลังบรรเลงช่วงเวลา ${track.timeStr} — ${track.fullTitle}`);
  }
}

async function playRandomTrack(notify = true) {
  let randIdx = Math.floor(Math.random() * TEYVAT_OST_TRACKS.length);
  if (TEYVAT_OST_TRACKS.length > 1 && randIdx === musicState.currentTrackIndex) {
    randIdx = (randIdx + 1) % TEYVAT_OST_TRACKS.length;
  }
  await selectAndPlayTrack(randIdx, true, notify);
}

function renderTracksGrid() {
  const container = document.getElementById('tracks-grid-container');
  if (!container) return;
  container.innerHTML = '';

  TEYVAT_OST_TRACKS.forEach((track, idx) => {
    if (musicState.nationFilter !== 'all' && track.nation !== musicState.nationFilter) {
      return;
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'track-item-btn';
    if (idx === musicState.currentTrackIndex) {
      btn.classList.add('active');
    }
    btn.dataset.trackIndex = String(idx);

    const isCurrent = idx === musicState.currentTrackIndex;
    btn.innerHTML = `
      <div class="track-item-left">
        <span class="track-index">
          ${isCurrent ? '<svg class="gi-icon gi-xs spin-slow"><use href="#gi-spincrystal"></use></svg>' : track.id}
        </span>
        <div class="track-text-group">
          <span class="track-song-name">${escapeHtml(track.title)}</span>
          <span class="track-location-sub">[${escapeHtml(track.nation)}] ${escapeHtml(track.location)}</span>
        </div>
      </div>
      <span class="track-time-badge">${escapeHtml(track.timeStr)}</span>
    `;

    btn.addEventListener('click', () => {
      selectAndPlayTrack(idx, true);
    });

    container.appendChild(btn);
  });
}

function populateFormTrackSelect() {
  const select = document.getElementById('form-track-select');
  if (!select) return;
  select.innerHTML = '';
  TEYVAT_OST_TRACKS.forEach((track, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${track.timeStr} — ${track.fullTitle}`;
    select.appendChild(opt);
  });
}

function initMusicPlayer() {
  if (!audioEl) return;
  audioEl.volume = 0.7;

  populateFormTrackSelect();
  renderTracksGrid();

  // เริ่มมาสุ่มเพลงและสั่งเล่นทันที
  const initialRandomIdx = musicState.currentTrackIndex;
  selectAndPlayTrack(initialRandomIdx, true, false);

  // หากเบราว์เซอร์รอการคลิกครั้งแรกก่อนปล่อยเสียง ให้เล่นเพลงสุ่มทันทีที่ผู้ใช้แตะหรือคลิกหน้าเว็บครั้งแรก
  const unlockAudioOnFirstGesture = async () => {
    if (!audioEl) return;
    if (audioEl.paused && !musicState.userPaused) {
      try {
        const targetSec = TEYVAT_OST_TRACKS[musicState.currentTrackIndex].seconds;
        if (Math.abs(audioEl.currentTime - targetSec) > 5 && audioEl.currentTime < 3) {
          audioEl.currentTime = targetSec;
        }
        await audioEl.play();
        updateMusicUI();
      } catch (e) {
        // still blocked
        return;
      }
    }
    document.removeEventListener('click', unlockAudioOnFirstGesture);
    document.removeEventListener('touchstart', unlockAudioOnFirstGesture);
    document.removeEventListener('keydown', unlockAudioOnFirstGesture);
  };

  document.addEventListener('click', unlockAudioOnFirstGesture);
  document.addEventListener('touchstart', unlockAudioOnFirstGesture, { passive: true });
  document.addEventListener('keydown', unlockAudioOnFirstGesture);

  audioEl.addEventListener('timeupdate', () => {
    const newIdx = getTrackIndexByTime(audioEl.currentTime);
    if (newIdx !== musicState.currentTrackIndex) {
      musicState.currentTrackIndex = newIdx;
    }
    updateMusicUI();
  });

  audioEl.addEventListener('play', updateMusicUI);
  audioEl.addEventListener('pause', updateMusicUI);
  audioEl.addEventListener('loadedmetadata', () => {
    const targetSec = TEYVAT_OST_TRACKS[musicState.currentTrackIndex].seconds;
    if (audioEl.currentTime < 2 && targetSec > 0) {
      audioEl.currentTime = targetSec;
    }
    updateMusicUI();
  });

  // ปุ่มเปิด/ปิดเสียงเพลง
  const btnToggleMain = document.getElementById('btn-music-toggle');
  const btnToggleModal = document.getElementById('btn-modal-music-toggle');

  if (btnToggleMain) btnToggleMain.addEventListener('click', toggleMusicPlayback);
  if (btnToggleModal) btnToggleModal.addEventListener('click', toggleMusicPlayback);

  // ปุ่มเลือกเปิด/ปิดภาพพื้นหลังตามเมืองของเพลงที่เล่นอยู่
  const btnBgToggleMain = document.getElementById('btn-music-bg-toggle');
  const btnBgToggleModal = document.getElementById('btn-modal-bg-toggle');
  if (btnBgToggleMain) btnBgToggleMain.addEventListener('click', toggleMusicBackgroundMode);
  if (btnBgToggleModal) btnBgToggleModal.addEventListener('click', toggleMusicBackgroundMode);

  // ปุ่มสุ่มเพลงใหม่
  const btnRandomMain = document.getElementById('btn-random-track');
  const btnRandomModal = document.getElementById('btn-modal-random-track');
  if (btnRandomMain) btnRandomMain.addEventListener('click', () => playRandomTrack(true));
  if (btnRandomModal) btnRandomModal.addEventListener('click', () => playRandomTrack(true));

  // ปุ่มเพลงก่อนหน้า / ถัดไป
  const btnPrev = document.getElementById('btn-prev-track');
  const btnNext = document.getElementById('btn-next-track');
  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      const prevIdx = (musicState.currentTrackIndex - 1 + TEYVAT_OST_TRACKS.length) % TEYVAT_OST_TRACKS.length;
      selectAndPlayTrack(prevIdx, true);
    });
  }
  if (btnNext) {
    btnNext.addEventListener('click', () => {
      const nextIdx = (musicState.currentTrackIndex + 1) % TEYVAT_OST_TRACKS.length;
      selectAndPlayTrack(nextIdx, true);
    });
  }

  // คลิกแถบหลอดเวลาเพื่อเลื่อนตำแหน่งภายในเพลงที่กำลังเล่นอยู่
  const progressWrap = document.getElementById('music-progress-wrap');
  if (progressWrap) {
    progressWrap.addEventListener('click', (e) => {
      const rect = progressWrap.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const { startSec, durationSec } = getCurrentTrackBounds();
      audioEl.currentTime = startSec + ratio * durationSec;
      updateMusicUI();
    });
  }

  // ปรับระดับเสียง
  const volSlider = document.getElementById('music-volume-slider');
  if (volSlider) {
    volSlider.addEventListener('input', () => {
      audioEl.volume = Number(volSlider.value);
    });
  }

  // เปิด/ปิด Modal เลือกช่วงเวลาเพลงทั้งหมด 44 เพลง (จากปุ่ม + มุมขวาบน หรือปุ่มนาฬิกามุมขวาล่าง)
  const tracklistModal = document.getElementById('tracklist-modal');
  const btnOpenTracklist = document.getElementById('btn-open-tracklist');
  const btnTopTracklist = document.getElementById('btn-top-tracklist');
  const btnCloseTracklist = document.getElementById('btn-close-tracklist');

  const openTracklistModal = () => {
    if (!tracklistModal) return;
    renderTracksGrid();
    tracklistModal.classList.remove('hidden');
  };

  if (btnOpenTracklist) btnOpenTracklist.addEventListener('click', openTracklistModal);
  if (btnTopTracklist) btnTopTracklist.addEventListener('click', openTracklistModal);
  if (btnCloseTracklist && tracklistModal) {
    btnCloseTracklist.addEventListener('click', () => {
      tracklistModal.classList.add('hidden');
    });
  }
  if (tracklistModal) {
    tracklistModal.addEventListener('click', (e) => {
      if (e.target === tracklistModal) tracklistModal.classList.add('hidden');
    });
  }

  // ปุ่มกรองตามเมืองในหน้าเลือกเพลง
  document.querySelectorAll('.nation-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.nation-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      musicState.nationFilter = pill.dataset.nation || 'all';
      renderTracksGrid();
    });
  });
}

// ==================== ระบบจัดการงานและกระดานภารกิจ ====================

// เรียงลำดับงานจากวันที่ต้องส่งใกล้ที่สุดอยู่ด้านบนเสมอ
function sortTasksByNearestDue(tasks) {
  return [...tasks].sort((a, b) => {
    const tA = a.dueDate ? new Date(a.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
    const tB = b.dueDate ? new Date(b.dueDate).getTime() : Number.MAX_SAFE_INTEGER;
    if (tA !== tB) return tA - tB;
    return (a.createdAt || 0) - (b.createdAt || 0);
  });
}

// ตรวจสอบและกรองงานในช่อง "ทำเสร็จแล้ว" ที่เกิน 3 วันออก
function filterActiveTasks(tasks) {
  const now = Date.now();
  return tasks.filter((t) => {
    if (t.status === 'done' && t.completedAt) {
      return now - Number(t.completedAt) < THREE_DAYS_MS;
    }
    return true;
  });
}

// แปลงวันที่ส่งเป็นข้อความภาษาไทยเข้าใจง่าย + ป้ายความด่วน (ไม่มีอีโมจิ)
function formatDueInfo(dueDateStr, status) {
  if (!dueDateStr) {
    return { formatted: 'ไม่ระบุวันส่ง', urgencyText: '', urgencyClass: 'urgency-normal' };
  }
  const due = new Date(dueDateStr);
  if (isNaN(due.getTime())) {
    return { formatted: dueDateStr, urgencyText: '', urgencyClass: 'urgency-normal' };
  }

  const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const day = due.getDate();
  const month = thaiMonths[due.getMonth()];
  const year = due.getFullYear();
  const hours = String(due.getHours()).padStart(2, '0');
  const mins = String(due.getMinutes()).padStart(2, '0');
  const formatted = `${day} ${month} ${year} • ${hours}:${mins} น.`;

  if (status === 'done') {
    return { formatted, urgencyText: 'สำเร็จแล้ว', urgencyClass: 'urgency-normal' };
  }

  const diffMs = due.getTime() - Date.now();
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    const overHours = Math.abs(Math.floor(diffHours));
    const overText = overHours < 24 ? `เลยกำหนด ${overHours} ชม.` : `เลยกำหนด ${Math.floor(overHours / 24)} วัน`;
    return { formatted, urgencyText: overText, urgencyClass: 'urgency-overdue' };
  } else if (diffHours <= 24) {
    const leftHours = Math.max(1, Math.ceil(diffHours));
    return { formatted, urgencyText: `ส่งในอีก ${leftHours} ชม.`, urgencyClass: 'urgency-soon' };
  } else if (diffDays <= 3) {
    return { formatted, urgencyText: `อีก ${diffDays} วัน`, urgencyClass: 'urgency-soon' };
  } else {
    return { formatted, urgencyText: `อีก ${diffDays} วัน`, urgencyClass: 'urgency-normal' };
  }
}

// คำนวณเวลาที่เหลือก่อนงานในช่อง "ทำเสร็จแล้ว" จะหายไปภายใน 3 วัน
function getThreeDayExpirationInfo(completedAt) {
  const start = Number(completedAt) || Date.now();
  const elapsed = Math.max(0, Date.now() - start);
  const remaining = Math.max(0, THREE_DAYS_MS - elapsed);

  const totalMinutes = Math.ceil(remaining / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;

  let text = '';
  if (days > 0) {
    text = `อีก ${days} วัน ${hours} ชม.`;
  } else if (hours > 0) {
    text = `อีก ${hours} ชม. ${mins} นาที`;
  } else {
    text = `อีก ${mins} นาที`;
  }

  const percentLeft = Math.max(2, Math.min(100, (remaining / THREE_DAYS_MS) * 100));
  return { text, percentLeft };
}

// สร้าง HTML ของการ์ดงานแต่ละใบสไตล์แถบภารกิจในเกม Genshin Impact
function createTaskCardElement(task) {
  const card = document.createElement('article');
  card.className = 'task-card';
  card.draggable = true;
  card.dataset.id = task.id;
  card.dataset.status = task.status;

  const isGroup = task.workType === 'group';
  const workTypeBadge = isGroup
    ? `<span class="work-type-badge type-group"><svg class="gi-icon gi-xxs"><use href="#gi-coop"></use></svg><span>งานกลุ่ม</span></span>`
    : `<span class="work-type-badge type-solo"><svg class="gi-icon gi-xxs"><use href="#gi-solo"></use></svg><span>งานเดี่ยว</span></span>`;

  const dueInfo = formatDueInfo(task.dueDate, task.status);
  const urgencyBadge = dueInfo.urgencyText
    ? `<span class="urgency-badge ${dueInfo.urgencyClass}"><svg class="gi-icon gi-xxs"><use href="#gi-hourglass"></use></svg><span>${escapeHtml(dueInfo.urgencyText)}</span></span>`
    : '';

  let expirationBoxHtml = '';
  if (task.status === 'done') {
    const exp = getThreeDayExpirationInfo(task.completedAt);
    expirationBoxHtml = `
      <div class="expire-countdown-box">
        <div class="expire-row">
          <span class="expire-label-inline"><svg class="gi-icon gi-xxs"><use href="#gi-hourglass"></use></svg><span>จะหายไปอัตโนมัติใน</span></span>
          <strong>${escapeHtml(exp.text)}</strong>
        </div>
        <div class="expire-bar-bg">
          <div class="expire-bar-fill" style="width: ${exp.percentLeft.toFixed(1)}%"></div>
        </div>
      </div>
    `;
  }

  const moveButtons = [];
  if (task.status !== 'todo') {
    moveButtons.push(`<button type="button" class="move-chip" data-move-to="todo"><svg class="gi-icon gi-xxs"><use href="#gi-quest-world"></use></svg><span>ยังไม่ทำ</span></button>`);
  }
  if (task.status !== 'in_progress') {
    moveButtons.push(`<button type="button" class="move-chip" data-move-to="in_progress"><svg class="gi-icon gi-xxs"><use href="#gi-quest-navigate"></use></svg><span>กำลังทำ</span></button>`);
  }
  if (task.status !== 'done') {
    moveButtons.push(`<button type="button" class="move-chip" data-move-to="done"><svg class="gi-icon gi-xxs"><use href="#gi-quest-complete"></use></svg><span>ทำเสร็จแล้ว</span></button>`);
  }

  const courseText = getTaskCourse(task);
  let courseBadgeHtml = '';
  if (courseText) {
    const parsedCourse = splitCourseCodeAndName(courseText);
    courseBadgeHtml = parsedCourse.code && parsedCourse.name !== courseText
      ? `<div class="course-badge"><svg class="gi-icon gi-xs"><use href="#gi-akasha"></use></svg><span class="course-code-pill">${escapeHtml(parsedCourse.code)}</span><span>${escapeHtml(parsedCourse.name)}</span></div>`
      : parsedCourse.code
        ? `<div class="course-badge"><svg class="gi-icon gi-xs"><use href="#gi-akasha"></use></svg><span class="course-code-pill">${escapeHtml(parsedCourse.code)}</span>${parsedCourse.name && parsedCourse.name !== parsedCourse.code ? `<span>${escapeHtml(parsedCourse.name)}</span>` : ''}</div>`
        : `<div class="course-badge"><svg class="gi-icon gi-xs"><use href="#gi-akasha"></use></svg><span>${escapeHtml(courseText)}</span></div>`;
  }

  const isClassroomSource = task.source === 'google_classroom' || task.source === 'classroom_ics';
  const classroomBadgeHtml = isClassroomSource
    ? `<span class="classroom-source-badge" title="ซิงค์อัตโนมัติจาก Google Classroom (${escapeHtml(task.sourceAccountEmail || task.sourceAccountLabel || '')})"><svg class="gi-icon gi-xxs"><use href="#gi-classroom"></use></svg><span>${escapeHtml(task.sourceAccountLabel || 'Classroom')}</span></span>`
    : '';

  const hasSafeClassroomUrl = task.sourceUrl && /^https?:\/\//i.test(task.sourceUrl);
  const classroomOpenLinkHtml = hasSafeClassroomUrl
    ? `<a class="classroom-open-link" href="${escapeHtml(task.sourceUrl)}" target="_blank" rel="noopener noreferrer" title="เปิดหน้าส่งงานใน Google Classroom"><svg class="gi-icon gi-xxs"><use href="#gi-external-link"></use></svg><span>เปิด Classroom</span></a>`
    : '';

  card.innerHTML = `
    <span class="card-corner-accent"></span>
    <div class="card-top-bar">
      <div class="card-badges">
        ${workTypeBadge}
        ${urgencyBadge}
        ${classroomBadgeHtml}
      </div>
      <div class="card-actions">
        <button type="button" class="card-icon-btn edit-btn" title="แก้ไขภารกิจ">
          <svg class="gi-icon gi-xxs"><use href="#gi-quill-edit"></use></svg>
          <span>แก้ไข</span>
        </button>
        <button type="button" class="card-icon-btn delete-btn" title="ลบภารกิจ">
          <svg class="gi-icon gi-xxs"><use href="#gi-trash-burn"></use></svg>
          <span>ลบ</span>
        </button>
      </div>
    </div>

    ${courseBadgeHtml}
    <h3 class="card-title">${escapeHtml(task.title)}</h3>
    ${task.description ? `<p class="card-desc">${escapeHtml(task.description)}</p>` : ''}

    <div class="card-meta">
      <span class="due-date-text">
        <svg class="gi-icon gi-xs"><use href="#gi-paimon-clock"></use></svg>
        <span>กำหนดส่ง: <strong>${escapeHtml(dueInfo.formatted)}</strong></span>
      </span>
      ${classroomOpenLinkHtml}
    </div>

    ${expirationBoxHtml}

    <div class="card-move-bar">
      <span class="move-label">ย้ายสถานะ:</span>
      ${moveButtons.join('')}
    </div>
  `;

  card.addEventListener('dragstart', (e) => {
    state.draggedTaskId = task.id;
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);
  });

  card.addEventListener('dragend', () => {
    state.draggedTaskId = null;
    card.classList.remove('dragging');
    document.querySelectorAll('.board-column').forEach((col) => col.classList.remove('drag-over'));
  });

  card.querySelector('.edit-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    openEditTaskModal(task);
  });

  card.querySelector('.delete-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    deleteTask(task.id, task.title);
  });

  card.querySelectorAll('.move-chip').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetStatus = btn.dataset.moveTo;
      moveTaskToStatus(task.id, targetStatus);
    });
  });

  const classroomLink = card.querySelector('.classroom-open-link');
  if (classroomLink) {
    classroomLink.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  return card;
}

const renderedTaskIds = new Set();
let lastBoardSignature = '';
let hasInitialBoardRendered = false;

function computeBoardSignature(filteredTasks, filterType) {
  return JSON.stringify({
    f: filterType,
    items: filteredTasks.map((t) => [
      t.id,
      t.status,
      t.title,
      getTaskCourse(t),
      t.description || '',
      t.dueDate || '',
      t.workType || 'solo',
      t.completedAt || null,
      t.source || '',
      t.sourceAccountLabel || '',
      t.sourceUrl || ''
    ])
  });
}

// เรนเดอร์กระดานทั้ง 3 ช่อง (ข้าม DOM wipe หากข้อมูลแสดงผลไม่เปลี่ยน เพื่อไม่ให้หน้าเว็บกระพริบ)
function renderBoard({ force = false, animateNew = false } = {}) {
  const validTasks = sortTasksByNearestDue(filterActiveTasks(state.tasks));

  const filtered = validTasks.filter((t) => {
    if (state.filterType === 'all') return true;
    return t.workType === state.filterType;
  });

  const sig = computeBoardSignature(filtered, state.filterType);
  if (!force && sig === lastBoardSignature) {
    return;
  }
  lastBoardSignature = sig;

  const groups = {
    todo: [],
    in_progress: [],
    done: []
  };

  for (const task of filtered) {
    if (groups[task.status]) {
      groups[task.status].push(task);
    } else {
      groups.todo.push(task);
    }
  }

  countTodo.textContent = groups.todo.length;
  countProgress.textContent = groups.in_progress.length;
  countDone.textContent = groups.done.length;

  const ssTodo = document.getElementById('ss-count-todo');
  const ssProg = document.getElementById('ss-count-progress');
  const ssDone = document.getElementById('ss-count-done');
  if (ssTodo) ssTodo.textContent = groups.todo.length;
  if (ssProg) ssProg.textContent = groups.in_progress.length;
  if (ssDone) ssDone.textContent = groups.done.length;

  renderColumnList(listTodo, groups.todo, 'ยังไม่มีภารกิจที่รอดำเนินการ', animateNew);
  renderColumnList(listProgress, groups.in_progress, 'ลากภารกิจมาวางที่นี่เมื่อเริ่มลงมือทำ', animateNew);
  renderColumnList(listDone, groups.done, 'ยังไม่มีภารกิจที่ทำเสร็จแล้ว (งานในช่องนี้จะหายไปใน 3 วัน)', animateNew);

  renderedTaskIds.clear();
  filtered.forEach((t) => renderedTaskIds.add(t.id));
  hasInitialBoardRendered = true;

  const ovModal = document.getElementById('overview-calendar-modal');
  if (ovModal && !ovModal.classList.contains('hidden') && typeof renderOverviewCalendar === 'function') {
    renderOverviewCalendar();
  }
}

function renderColumnList(container, tasks, emptyMessage, animateNew = false) {
  container.innerHTML = '';
  if (tasks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.innerHTML = `
      <div class="empty-state-icon">
        <svg class="gi-empty-emblem"><use href="#gi-commission"></use></svg>
      </div>
      <div class="empty-state-text">${escapeHtml(emptyMessage)}</div>
    `;
    container.appendChild(empty);
    return;
  }

  tasks.forEach((task, idx) => {
    const cardEl = createTaskCardElement(task);
    if (animateNew && !renderedTaskIds.has(task.id)) {
      cardEl.classList.add('card-entering');
      cardEl.style.setProperty('--card-idx', String(Math.min(idx, 12)));
    }
    container.appendChild(cardEl);
  });
}

// อัปเดตเวลาถอยหลังและความด่วนบนการ์ดที่มีอยู่แบบ In-place ไม่รีเฟรช DOM ทั้งกระดาน
function refreshTaskTimeBadgesInPlace() {
  const now = Date.now();
  const hasExpiredDone = state.tasks.some(
    (t) => t.status === 'done' && t.completedAt && now - Number(t.completedAt) >= THREE_DAYS_MS
  );
  if (hasExpiredDone) {
    renderBoard({ force: true, animateNew: false });
    return;
  }

  const taskMap = new Map(state.tasks.map((t) => [t.id, t]));
  document.querySelectorAll('.task-card[data-id]').forEach((cardEl) => {
    const task = taskMap.get(cardEl.dataset.id);
    if (!task) return;

    const urgencyEl = cardEl.querySelector('.urgency-badge');
    if (urgencyEl) {
      const dueInfo = formatDueInfo(task.dueDate, task.status);
      const nextClass = `urgency-badge ${dueInfo.urgencyClass}`;
      if (urgencyEl.className !== nextClass) {
        urgencyEl.className = nextClass;
      }
      const spanEl = urgencyEl.querySelector('span');
      if (spanEl && spanEl.textContent !== dueInfo.urgencyText) {
        spanEl.textContent = dueInfo.urgencyText;
      }
    }

    if (task.status === 'done') {
      const exp = getThreeDayExpirationInfo(task.completedAt);
      const strongEl = cardEl.querySelector('.expire-countdown-box strong');
      const fillEl = cardEl.querySelector('.expire-bar-fill');
      if (strongEl && strongEl.textContent !== exp.text) {
        strongEl.textContent = exp.text;
      }
      const widthPct = `${exp.percentLeft.toFixed(1)}%`;
      if (fillEl && fillEl.style.width !== widthPct) {
        fillEl.style.width = widthPct;
      }
    }
  });
}

// ตั้งค่า Drop Zone สำหรับทั้ง 3 ช่อง
function setupDropZones() {
  const columns = document.querySelectorAll('.board-column');
  columns.forEach((col) => {
    const targetStatus = col.dataset.status;

    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      col.classList.add('drag-over');
    });

    col.addEventListener('dragleave', (e) => {
      if (!col.contains(e.relatedTarget)) {
        col.classList.remove('drag-over');
      }
    });

    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const taskId = state.draggedTaskId || e.dataTransfer.getData('text/plain');
      if (taskId) {
        moveTaskToStatus(taskId, targetStatus);
      }
    });
  });
}

// ย้ายงานไปช่องอื่น
async function moveTaskToStatus(taskId, newStatus) {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task || task.status === newStatus) return;

  const statusNames = {
    todo: 'ยังไม่ทำ',
    in_progress: 'กำลังทำ',
    done: 'ทำเสร็จแล้ว (จะหายไปใน 3 วัน)'
  };

  const prevStatus = task.status;
  const prevCompletedAt = task.completedAt;
  task.status = newStatus;
  task.completedAt = newStatus === 'done' ? Date.now() : null;
  renderBoard();

  try {
    const res = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    if (!res.ok) throw new Error('Update failed');
    const data = await res.json();
    state.tasks = data.tasks;
    renderBoard();
    showToast(`ย้าย "${task.title}" ไปยังช่อง [${statusNames[newStatus]}] แล้ว`);
  } catch (err) {
    task.status = prevStatus;
    task.completedAt = prevCompletedAt;
    renderBoard();
    showToast('เกิดข้อผิดพลาดในการย้ายช่องงาน');
  }
}

// ลบงาน
async function deleteTask(taskId, title) {
  try {
    const res = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Delete failed');
    const data = await res.json();
    state.tasks = data.tasks;
    renderBoard();
    showToast(`ลบภารกิจ "${title}" เรียบร้อยแล้ว`);
  } catch (err) {
    showToast('ไม่สามารถลบภารกิจได้');
  }
}

// ==================== ระบบปฏิทินกดเลือกวันส่ง ====================
function setCalendarSelectedDate(dateObj, timeStr = '23:59') {
  const d = dateObj instanceof Date && !isNaN(dateObj.getTime()) ? dateObj : new Date();
  calendarState.selectedYear = d.getFullYear();
  calendarState.selectedMonth = d.getMonth();
  calendarState.selectedDay = d.getDate();
  calendarState.viewYear = d.getFullYear();
  calendarState.viewMonth = d.getMonth();
  calendarState.selectedTime = timeStr || '23:59';

  if (calTimeInput) {
    calTimeInput.value = calendarState.selectedTime;
  }
  syncTimePresetButtons();
  syncDueInputValue();
  renderCalendarGrid();
}

function syncTimePresetButtons() {
  document.querySelectorAll('.time-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.time === calendarState.selectedTime);
  });
}

function syncDueInputValue() {
  const yyyy = String(calendarState.selectedYear);
  const mm = String(calendarState.selectedMonth + 1).padStart(2, '0');
  const dd = String(calendarState.selectedDay).padStart(2, '0');
  const timePart = calendarState.selectedTime || '23:59';
  taskDueInput.value = `${yyyy}-${mm}-${dd}T${timePart}`;

  const selectedObj = new Date(calendarState.selectedYear, calendarState.selectedMonth, calendarState.selectedDay);
  const dayOfWeek = THAI_DAYS_FULL[selectedObj.getDay()];
  const monthName = THAI_MONTHS_FULL[calendarState.selectedMonth];
  const thaiYear = calendarState.selectedYear + 543;
  if (selectedDateLabel) {
    selectedDateLabel.textContent = `เลือกวันส่ง: ${dayOfWeek}ที่ ${calendarState.selectedDay} ${monthName} ${calendarState.selectedYear} (พ.ศ. ${thaiYear}) • เวลา ${timePart} น.`;
  }
}

function renderCalendarGrid() {
  if (!calDaysGrid || !calMonthYear) return;

  const year = calendarState.viewYear;
  const month = calendarState.viewMonth;
  const thaiYear = year + 543;
  calMonthYear.textContent = `${THAI_MONTHS_FULL[month]} ${year} (พ.ศ. ${thaiYear})`;

  calDaysGrid.innerHTML = '';

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const today = new Date();
  const isTodayMatch = (y, m, d) =>
    y === today.getFullYear() && m === today.getMonth() && d === today.getDate();
  const isSelectedMatch = (y, m, d) =>
    y === calendarState.selectedYear && m === calendarState.selectedMonth && d === calendarState.selectedDay;

  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const prevDate = new Date(year, month - 1, dayNum);
    const btn = createCalendarDayButton(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate(), true);
    calDaysGrid.appendChild(btn);
  }

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const btn = createCalendarDayButton(year, month, dayNum, false, isTodayMatch(year, month, dayNum), isSelectedMatch(year, month, dayNum));
    calDaysGrid.appendChild(btn);
  }

  const totalCellsSoFar = firstDayOfWeek + daysInMonth;
  const remainingCells = (7 - (totalCellsSoFar % 7)) % 7;
  for (let dayNum = 1; dayNum <= remainingCells; dayNum++) {
    const nextDate = new Date(year, month + 1, dayNum);
    const btn = createCalendarDayButton(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate(), true);
    calDaysGrid.appendChild(btn);
  }
}

function createCalendarDayButton(year, month, day, isOtherMonth, isToday = false, isSelected = false) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cal-day-btn';
  if (isOtherMonth) btn.classList.add('other-month');
  if (isToday) btn.classList.add('is-today');
  if (isSelected) btn.classList.add('is-selected');
  btn.textContent = day;

  btn.addEventListener('click', () => {
    calendarState.selectedYear = year;
    calendarState.selectedMonth = month;
    calendarState.selectedDay = day;
    calendarState.viewYear = year;
    calendarState.viewMonth = month;
    syncDueInputValue();
    renderCalendarGrid();
  });

  return btn;
}

// เปิด Modal เพิ่มงานใหม่
function openAddTaskModal(defaultStatus = 'todo') {
  modalTitle.textContent = 'เพิ่มภารกิจใหม่';
  document.getElementById('btn-save-label').textContent = 'บันทึกภารกิจ';
  taskIdInput.value = '';
  if (taskCourseInput) taskCourseInput.value = '';
  if (taskCourseCustomInput) {
    taskCourseCustomInput.value = '';
    taskCourseCustomInput.classList.add('hidden');
  }
  taskTitleInput.value = '';
  taskDescInput.value = '';
  taskStatusInput.value = defaultStatus;

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  setCalendarSelectedDate(tomorrow, '23:59');

  const soloRadio = taskForm.querySelector('input[name="workType"][value="solo"]');
  if (soloRadio) soloRadio.checked = true;

  updateMusicUI();
  taskModal.classList.remove('hidden');
  setTimeout(() => taskTitleInput.focus(), 60);
}

// เปิด Modal แก้ไขงาน
function openEditTaskModal(task) {
  modalTitle.textContent = 'แก้ไขรายละเอียดภารกิจ';
  document.getElementById('btn-save-label').textContent = 'อัปเดตภารกิจ';
  taskIdInput.value = task.id;
  const resolvedCourse = getTaskCourse(task);
  if (taskCourseInput) {
    const hasExactOption = Array.from(taskCourseInput.options).some(
      (opt) => opt.value === resolvedCourse && opt.value !== '__custom__'
    );
    if (!resolvedCourse) {
      taskCourseInput.value = '';
      if (taskCourseCustomInput) {
        taskCourseCustomInput.value = '';
        taskCourseCustomInput.classList.add('hidden');
      }
    } else if (hasExactOption) {
      taskCourseInput.value = resolvedCourse;
      if (taskCourseCustomInput) {
        taskCourseCustomInput.value = '';
        taskCourseCustomInput.classList.add('hidden');
      }
    } else {
      taskCourseInput.value = '__custom__';
      if (taskCourseCustomInput) {
        taskCourseCustomInput.value = resolvedCourse;
        taskCourseCustomInput.classList.remove('hidden');
      }
    }
  }
  taskTitleInput.value = task.title;
  taskDescInput.value = task.description || '';
  taskStatusInput.value = task.status || 'todo';

  if (task.dueDate) {
    const parsed = new Date(task.dueDate);
    const timeMatch = String(task.dueDate).match(/T(\d{2}:\d{2})/);
    const timeStr = timeMatch ? timeMatch[1] : '23:59';
    setCalendarSelectedDate(parsed, timeStr);
  } else {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setCalendarSelectedDate(tomorrow, '23:59');
  }

  const radio = taskForm.querySelector(`input[name="workType"][value="${task.workType || 'solo'}"]`);
  if (radio) radio.checked = true;

  updateMusicUI();
  taskModal.classList.remove('hidden');
  setTimeout(() => taskTitleInput.focus(), 60);
}

function closeTaskModal() {
  taskModal.classList.add('hidden');
}

// บันทึกข้อมูลจากฟอร์ม
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = taskIdInput.value.trim();
  const selectedCourse = taskCourseInput ? taskCourseInput.value.trim() : '';
  const course = selectedCourse === '__custom__'
    ? (taskCourseCustomInput ? taskCourseCustomInput.value.trim() : '')
    : selectedCourse;
  const title = taskTitleInput.value.trim();
  const description = taskDescInput.value.trim();
  const dueDate = taskDueInput.value;
  const status = taskStatusInput.value;
  const workTypeEl = taskForm.querySelector('input[name="workType"]:checked');
  const workType = workTypeEl ? workTypeEl.value : 'solo';

  if (!title || !dueDate) {
    showToast('กรุณากรอกหัวข้องานและวันที่ส่งให้ครบถ้วน');
    return;
  }

  try {
    const url = id ? `/api/tasks/${encodeURIComponent(id)}` : '/api/tasks';
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, course, description, dueDate, workType, status })
    });

    if (!res.ok) throw new Error('Save failed');
    const data = await res.json();
    if (data.task && data.task.id) {
      saveTaskCourseLocal(data.task.id, title, course);
    } else {
      saveTaskCourseLocal(id, title, course);
    }
    state.tasks = data.tasks;
    renderBoard();
    closeTaskModal();
    showToast(id ? `อัปเดตภารกิจ "${title}" แล้ว` : `เพิ่มภารกิจ "${title}" เรียบร้อย!`);
  } catch (err) {
    showToast('ไม่สามารถบันทึกภารกิจได้ กรุณาลองอีกครั้ง');
  }
});

// อัปเดตข้อมูลลิงก์มือถือและ QR Code
function updateLinkUI() {
  const activeUrl = state.publicUrl || window.location.origin;

  if (state.publicUrl) {
    if (publicUrlInput) publicUrlInput.value = state.publicUrl;
    if (bannerPublicUrlText) {
      bannerPublicUrlText.innerHTML = `ลิงก์เปิดบนมือถือ (ทุกเครือข่าย): <strong>${escapeHtml(state.publicUrl)}</strong>`;
    }
    if (btnBannerCopy) btnBannerCopy.classList.remove('hidden');
  } else if (state.tunnelStatus === 'error') {
    if (publicUrlInput) publicUrlInput.value = state.lanUrl;
    if (bannerPublicUrlText) bannerPublicUrlText.textContent = `ลิงก์ใช้งาน: ${state.lanUrl}`;
  } else {
    if (publicUrlInput) publicUrlInput.value = 'กำลังสร้างลิงก์ออนไลน์ (รอประมาณ 3-5 วินาที)...';
  }

  if (lanUrlInput) lanUrlInput.value = state.lanUrl;

  if (activeUrl && activeUrl.startsWith('http') && qrImage) {
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=6&data=${encodeURIComponent(activeUrl)}`;
    qrImage.src = qrApiUrl;
    qrImage.onload = () => {
      if (qrLoading) qrLoading.classList.add('hidden');
      qrImage.classList.remove('hidden');
    };
  }
}

// โหลดข้อมูลเริ่มต้นจากเซิร์ฟเวอร์
async function fetchInitialData() {
  try {
    const [tasksRes, infoRes] = await Promise.all([
      fetch('/api/tasks'),
      fetch('/api/info')
    ]);

    if (tasksRes.status === 401 || infoRes.status === 401) {
      if (typeof openAuthLockModal === 'function') openAuthLockModal();
      return;
    }

    if (tasksRes.ok) {
      const tasksData = await tasksRes.json();
      state.tasks = tasksData.tasks || [];
      renderBoard({ animateNew: !hasInitialBoardRendered });
    }

    if (infoRes.ok) {
      const infoData = await infoRes.json();
      state.isVercel = Boolean(infoData.isVercel);
      state.storageMode = infoData.storageMode || 'local_file';
      state.publicUrl = infoData.publicUrl;
      state.tunnelStatus = infoData.tunnelStatus;
      if (infoData.lanUrls && infoData.lanUrls.length > 0) {
        state.lanUrl = infoData.lanUrls[0];
      }
      if (infoData.audioUrl && audioEl && audioEl.getAttribute('src') !== infoData.audioUrl) {
        audioEl.src = infoData.audioUrl;
      }
      updateLinkUI();
    }
  } catch (err) {
    console.error('Failed to fetch initial data:', err);
  }
}

let streamConnected = false;

// เชื่อมต่อ Server-Sent Events (SSE บน PC) หรือ Polling ทุก 15 วินาที (บน Vercel Serverless)
function connectRealtimeStream() {
  if (streamConnected) return;
  streamConnected = true;

  const syncDot = document.getElementById('sync-dot');
  if (state.isVercel) {
    if (syncDot) syncDot.style.background = '#65d89c';
    setInterval(async () => {
      try {
        const res = await fetch('/api/tasks');
        if (res.status === 401) {
          if (typeof openAuthLockModal === 'function') openAuthLockModal();
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.tasks)) {
            state.tasks = data.tasks;
            renderBoard({ animateNew: false });
          }
          if (syncDot) syncDot.style.background = '#65d89c';
        }
      } catch (e) {
        if (syncDot) syncDot.style.background = '#f4b942';
      }
    }, 15000);
    return;
  }

  const evtSource = new EventSource('/api/events');

  evtSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (Array.isArray(data.tasks)) {
        state.tasks = data.tasks;
        renderBoard({ animateNew: hasInitialBoardRendered });
      }
      if (data.publicUrl && data.publicUrl !== state.publicUrl) {
        state.publicUrl = data.publicUrl;
        state.tunnelStatus = 'connected';
        updateLinkUI();
      }
      if (data.type === 'classroom_synced' && typeof fetchClassroomStatus === 'function') {
        fetchClassroomStatus();
      }
    } catch (e) {
      console.error('SSE parse error:', e);
    }
  };

  evtSource.onopen = () => {
    if (syncDot) syncDot.style.background = '#65d89c';
  };

  evtSource.onerror = () => {
    if (syncDot) syncDot.style.background = '#f4b942';
  };
}

// คัดลอกข้อความลง Clipboard
async function copyTextToClipboard(text, label = 'คัดลอกลิงก์เรียบร้อยแล้ว!') {
  if (!text || text.includes('กำลัง')) {
    showToast('ลิงก์กำลังสร้างอยู่ กรุณารอสักครู่');
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch (err) {
    const temp = document.createElement('input');
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    temp.remove();
    showToast(label);
  }
}

// ตั้งค่า Event Listeners ทั้งหมด
function initEvents() {
  document.getElementById('btn-add-task').addEventListener('click', () => openAddTaskModal('todo'));
  document.getElementById('btn-close-modal').addEventListener('click', closeTaskModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeTaskModal);

  document.querySelectorAll('.col-quick-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      openAddTaskModal(btn.dataset.addStatus || 'todo');
    });
  });

  document.querySelectorAll('.quick-date-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const days = Number(btn.dataset.offsetDays || 0);
      const target = new Date();
      target.setDate(target.getDate() + days);
      setCalendarSelectedDate(target, calendarState.selectedTime);
    });
  });

  if (calPrevMonthBtn) {
    calPrevMonthBtn.addEventListener('click', () => {
      calendarState.viewMonth -= 1;
      if (calendarState.viewMonth < 0) {
        calendarState.viewMonth = 11;
        calendarState.viewYear -= 1;
      }
      renderCalendarGrid();
    });
  }

  if (calNextMonthBtn) {
    calNextMonthBtn.addEventListener('click', () => {
      calendarState.viewMonth += 1;
      if (calendarState.viewMonth > 11) {
        calendarState.viewMonth = 0;
        calendarState.viewYear += 1;
      }
      renderCalendarGrid();
    });
  }

  document.querySelectorAll('.time-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      calendarState.selectedTime = chip.dataset.time || '23:59';
      if (calTimeInput) calTimeInput.value = calendarState.selectedTime;
      syncTimePresetButtons();
      syncDueInputValue();
    });
  });

  if (calTimeInput) {
    calTimeInput.addEventListener('change', () => {
      if (calTimeInput.value) {
        calendarState.selectedTime = calTimeInput.value.slice(0, 5);
        syncTimePresetButtons();
        syncDueInputValue();
      }
    });
  }

  document.querySelectorAll('.filter-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.filterType = pill.dataset.filter || 'all';
      renderBoard();
    });
  });

  document.getElementById('btn-mobile-link').addEventListener('click', () => {
    updateLinkUI();
    linkModal.classList.remove('hidden');
  });

  document.getElementById('btn-close-link-modal').addEventListener('click', () => {
    linkModal.classList.add('hidden');
  });

  document.getElementById('btn-copy-public-url').addEventListener('click', () => {
    copyTextToClipboard(state.publicUrl || state.lanUrl, 'คัดลอกลิงก์สำหรับเปิดบนมือถือแล้ว!');
  });

  document.getElementById('btn-copy-lan-url').addEventListener('click', () => {
    copyTextToClipboard(state.lanUrl, 'คัดลอกลิงก์ LAN แล้ว!');
  });

  if (btnBannerCopy) {
    btnBannerCopy.addEventListener('click', () => {
      copyTextToClipboard(state.publicUrl, 'คัดลอกลิงก์ออนไลน์แล้ว!');
    });
  }

  taskModal.addEventListener('click', (e) => {
    if (e.target === taskModal) closeTaskModal();
  });
  linkModal.addEventListener('click', (e) => {
    if (e.target === linkModal) linkModal.classList.add('hidden');
  });

  if (taskCourseInput && taskCourseCustomInput) {
    taskCourseInput.addEventListener('change', () => {
      const isCustom = taskCourseInput.value === '__custom__';
      taskCourseCustomInput.classList.toggle('hidden', !isCustom);
      if (isCustom) {
        taskCourseCustomInput.focus();
      }
    });
  }

  setInterval(() => {
    refreshTaskTimeBadgesInPlace();
  }, 30 * 1000);
}

// ==================== ระบบพักหน้าจอนาฬิกา Genshin Impact ====================
const clockState = {
  isSpinning: false,
  hourDeg: 0,
  minDeg: 0,
  secDeg: 0
};

function playGenshinClockSpinSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const tickCount = 14;
    for (let i = 0; i < tickCount; i++) {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520 + i * 55, t);
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.05);
    }

    const chimeNotes = [587.33, 880, 1174.66, 1479.98];
    chimeNotes.forEach((freq, idx) => {
      const t = now + 0.82 + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  } catch (e) {
    // ignore audio block
  }
}

function setClockHandAngles(hDeg, mDeg, sDeg) {
  const hourHand = document.getElementById('clock-hour-hand');
  const minHand = document.getElementById('clock-minute-hand');
  const secHand = document.getElementById('clock-second-hand');

  if (hourHand) hourHand.setAttribute('transform', `rotate(${hDeg} 260 260)`);
  if (minHand) minHand.setAttribute('transform', `rotate(${mDeg} 260 260)`);
  if (secHand) secHand.setAttribute('transform', `rotate(${sDeg} 260 260)`);
}

const clockRenderCache = {
  periodId: '',
  periodText: '',
  digitalText: '',
  dateText: ''
};

function updateLiveGenshinClock() {
  if (clockState.isSpinning) return;
  const overlay = document.getElementById('screensaver-overlay');
  if (overlay && overlay.classList.contains('ss-hidden')) return;

  const now = new Date();
  const hours = now.getHours();
  const mins = now.getMinutes();
  const secs = now.getSeconds();
  const ms = now.getMilliseconds();

  const hDeg = ((hours % 12) + mins / 60) * 30;
  const mDeg = (mins + secs / 60) * 6;
  const sDeg = (secs + ms / 1000) * 6;

  clockState.hourDeg = hDeg;
  clockState.minDeg = mDeg;
  clockState.secDeg = sDeg;

  setClockHandAngles(hDeg, mDeg, sDeg);

  let activeId = 'medallion-night';
  let activeLabel = 'Today • กลางคืน';
  if (hours >= 5 && hours < 11) {
    activeId = 'medallion-dawn';
    activeLabel = 'Today • รุ่งอรุณ';
  } else if (hours >= 11 && hours < 17) {
    activeId = 'medallion-noon';
    activeLabel = 'Today • กลางวัน';
  } else if (hours >= 17 && hours < 20) {
    activeId = 'medallion-dusk';
    activeLabel = 'Today • พลบค่ำ';
  }

  if (clockRenderCache.periodId !== activeId) {
    clockRenderCache.periodId = activeId;
    ['medallion-dawn', 'medallion-noon', 'medallion-dusk', 'medallion-night'].forEach((id) => {
      const m = document.getElementById(id);
      if (m) m.classList.toggle('active-period', id === activeId);
    });
  }

  const periodBadge = document.getElementById('ss-time-period-badge');
  if (periodBadge && clockRenderCache.periodText !== activeLabel) {
    clockRenderCache.periodText = activeLabel;
    periodBadge.textContent = activeLabel;
  }

  const hh = String(hours).padStart(2, '0');
  const mm = String(mins).padStart(2, '0');
  const digitalText = `${hh} : ${mm}`;
  const digitalEl = document.getElementById('ss-digital-time');
  if (digitalEl && clockRenderCache.digitalText !== digitalText) {
    clockRenderCache.digitalText = digitalText;
    digitalEl.textContent = digitalText;
  }

  const dayName = THAI_DAYS_FULL[now.getDay()];
  const monthName = THAI_MONTHS_FULL[now.getMonth()];
  const thaiYear = now.getFullYear() + 543;
  const dateText = `${dayName}ที่ ${now.getDate()} ${monthName} ${now.getFullYear()} (พ.ศ. ${thaiYear})`;
  const dateEl = document.getElementById('ss-thai-date');
  if (dateEl && clockRenderCache.dateText !== dateText) {
    clockRenderCache.dateText = dateText;
    dateEl.textContent = dateText;
  }
}

// สร้างละอองเพชรทองพุ่งกระจายออกจากนาฬิกาตอนกด (ใช้รูปทรง CSS ล้วน ไม่มีอีโมจิ)
function spawnClockPrimogemBurst() {
  const fxLayer = document.getElementById('clock-fx-layer');
  if (!fxLayer) return;
  fxLayer.innerHTML = '';

  const count = 26;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('span');
    star.className = 'burst-star';

    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const dist = 160 + Math.random() * 210;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    const rot = Math.round((Math.random() - 0.5) * 360) + 45;
    const size = (7 + Math.random() * 7).toFixed(1);

    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.setProperty('--tx', `${tx.toFixed(1)}px`);
    star.style.setProperty('--ty', `${ty.toFixed(1)}px`);
    star.style.setProperty('--rot', `${rot}deg`);

    fxLayer.appendChild(star);
  }
}

function triggerClockSpinAndEnterBoard() {
  if (clockState.isSpinning) return;
  const overlay = document.getElementById('screensaver-overlay');
  if (!overlay) return;

  clockState.isSpinning = true;
  overlay.classList.add('is-activating');

  const promptText = document.getElementById('clock-prompt-text');
  if (promptText) {
    promptText.textContent = 'กำลังหมุนเข็มทิศแห่งกาลเวลาเข้าสู่ Teyvat...';
  }

  playGenshinClockSpinSound();
  spawnClockPrimogemBurst();

  const startHour = clockState.hourDeg;
  const startMin = clockState.minDeg;
  const startSec = clockState.secDeg;

  const spinHourDelta = 720;
  const spinMinDelta = 2160;
  const spinSecDelta = 3600;

  const duration = 1280;
  const startTime = performance.now();

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function animateHands(now) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutCubic(progress);

    const curH = startHour + spinHourDelta * eased;
    const curM = startMin + spinMinDelta * eased;
    const curS = startSec + spinSecDelta * eased;

    setClockHandAngles(curH, curM, curS);

    if (progress < 1) {
      requestAnimationFrame(animateHands);
    } else {
      overlay.classList.add('ss-hidden');
      setTimeout(() => {
        overlay.classList.remove('is-activating');
        clockState.isSpinning = false;
        if (promptText) {
          promptText.textContent = 'แตะที่เรือนนาฬิกาเพื่อหมุนเวลาเข้าสู่กระดานภารกิจ';
        }
        updateLiveGenshinClock();
      }, 650);
    }
  }

  requestAnimationFrame(animateHands);
}

function openScreensaver() {
  const overlay = document.getElementById('screensaver-overlay');
  if (!overlay) return;
  clockState.isSpinning = false;
  overlay.classList.remove('is-activating', 'ss-hidden');
  updateLiveGenshinClock();
}

function populateRisingGoldMotes(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  const moteCount = 46;
  for (let i = 0; i < moteCount; i++) {
    const mote = document.createElement('span');
    mote.className = 'ss-gold-mote';

    const size = (Math.random() * 3.8 + 2.2).toFixed(1);
    const leftPos = (Math.random() * 100).toFixed(2);
    const riseDist = -(85 + Math.random() * 115).toFixed(0);
    const swayX = ((Math.random() - 0.5) * 34).toFixed(1);
    const duration = (2.8 + Math.random() * 3.4).toFixed(2);
    const delay = (Math.random() * 5.5).toFixed(2);
    const maxOp = (0.45 + Math.random() * 0.45).toFixed(2);

    mote.style.width = `${size}px`;
    mote.style.height = `${size}px`;
    mote.style.left = `${leftPos}%`;
    mote.style.setProperty('--rise-dist', `${riseDist}px`);
    mote.style.setProperty('--sway-x', `${swayX}px`);
    mote.style.setProperty('--max-op', maxOp);
    mote.style.animationDuration = `${duration}s`;
    mote.style.animationDelay = `-${delay}s`;

    container.appendChild(mote);
  }
}

function initScreensaverBottomParticles() {
  populateRisingGoldMotes('ss-bottom-particles');
  populateRisingGoldMotes('main-bottom-particles');
}

function initScreensaverClock() {
  initScreensaverBottomParticles();
  updateLiveGenshinClock();
  setInterval(updateLiveGenshinClock, 200);

  const clockTrigger = document.getElementById('genshin-clock-trigger');
  if (clockTrigger) {
    clockTrigger.addEventListener('click', triggerClockSpinAndEnterBoard);
    clockTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerClockSpinAndEnterBoard();
      }
    });
  }

  const btnScreensaver = document.getElementById('btn-screensaver');
  if (btnScreensaver) {
    btnScreensaver.addEventListener('click', openScreensaver);
  }
}

// ==================== ระบบโหมดสีหน้าเว็บ: อัตโนมัติตามเวลา / โหมดสว่าง / โหมดมืด ====================
function applyThemeMode(mode, notify = false) {
  themeState.mode = ['auto', 'light', 'dark'].includes(mode) ? mode : 'auto';

  const currentHour = new Date().getHours();
  // กลางวัน = 06:00 ถึง 17:59 (Light Mode), กลางคืน = 18:00 ถึง 05:59 (Dark Mode)
  const isDaytime = currentHour >= 6 && currentHour < 18;

  let resolvedTheme = 'dark';
  if (themeState.mode === 'auto') {
    resolvedTheme = isDaytime ? 'light' : 'dark';
  } else {
    resolvedTheme = themeState.mode;
  }

  document.body.classList.toggle('theme-light', resolvedTheme === 'light');
  document.body.classList.toggle('theme-dark', resolvedTheme === 'dark');

  // อัปเดตปุ่มเลือกโหมดทั้งบนแถบด้านบนและในหน้าต่างเพิ่มงาน
  document.querySelectorAll('.theme-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themeMode === themeState.mode);
  });

  // อัปเดตข้อความสถานะบนแถบข้อมูล
  const statusEl = document.getElementById('theme-status-text');
  if (statusEl) {
    if (themeState.mode === 'auto') {
      const timeLabel = isDaytime ? 'กลางวัน • โหมดสว่าง' : 'กลางคืน • โหมดมืด';
      statusEl.innerHTML = `<strong>โหมดหน้าจอ:</strong> อัตโนมัติตามเวลา (${timeLabel})`;
    } else if (themeState.mode === 'light') {
      statusEl.innerHTML = `<strong>โหมดหน้าจอ:</strong> โหมดสว่าง (Light Mode)`;
    } else {
      statusEl.innerHTML = `<strong>โหมดหน้าจอ:</strong> โหมดมืด (Dark Mode)`;
    }
  }

  if (notify) {
    if (themeState.mode === 'auto') {
      showToast(`ตั้งค่าโหมดสีเป็น อัตโนมัติตามเวลา (${isDaytime ? 'กลางวัน: โหมดสว่าง' : 'กลางคืน: โหมดมืด'})`);
    } else if (themeState.mode === 'light') {
      showToast('เปลี่ยนเป็น โหมดสว่าง (Light Mode)');
    } else {
      showToast('เปลี่ยนเป็น โหมดมืด (Dark Mode)');
    }
  }
}

function initThemeSystem() {
  // เปิดหน้าเว็บมาเริ่มต้นเป็นโหมด "อัตโนมัติ" เสมอตามที่กำหนด
  applyThemeMode('auto', false);

  document.querySelectorAll('.theme-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetMode = btn.dataset.themeMode || 'auto';
      applyThemeMode(targetMode, true);
    });
  });

  // ตรวจสอบเวลาทุกๆ 60 วินาทีเผื่ออยู่ในโหมดอัตโนมัติแล้วเวลาข้ามช่วงกลางวัน/กลางคืน
  setInterval(() => {
    if (themeState.mode === 'auto') {
      applyThemeMode('auto', false);
    }
  }, 60 * 1000);
}

// ==================== ระบบปฏิทินตารางกำหนดส่งงานทั้งหมด (Overview Schedule Calendar) ====================
const overviewCalState = {
  viewYear: new Date().getFullYear(),
  viewMonth: new Date().getMonth()
};

function getDateKey(year, monthIndex, day) {
  const yyyy = String(year);
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getTasksGroupedByDateKey() {
  const activeTasks = sortTasksByNearestDue(filterActiveTasks(state.tasks));
  const map = new Map();

  for (const task of activeTasks) {
    if (!task.dueDate) continue;
    const d = new Date(task.dueDate);
    if (isNaN(d.getTime())) continue;
    const key = getDateKey(d.getFullYear(), d.getMonth(), d.getDate());
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key).push(task);
  }
  return map;
}

function buildDayTasksMarkup(year, monthIndex, day, tasksForDay) {
  const dateObj = new Date(year, monthIndex, day);
  const dayOfWeek = dateObj.getDay();
  const dayName = THAI_DAYS_FULL[dayOfWeek];
  const monthName = THAI_MONTHS_FULL[monthIndex];
  const thaiYear = year + 543;
  const classesForDay = WEEKLY_CLASS_SCHEDULE[dayOfWeek] || [];

  const statusLabels = {
    todo: 'ยังไม่ทำ',
    in_progress: 'กำลังทำ',
    done: 'ทำเสร็จแล้ว'
  };

  let tasksSectionHtml = '';
  if (tasksForDay.length > 0) {
    const itemsHtml = tasksForDay.map((t) => {
      const d = new Date(t.dueDate);
      const timeStr = !isNaN(d.getTime())
        ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} น.`
        : '';
      const typeLabel = t.workType === 'group' ? 'งานกลุ่ม' : 'งานเดี่ยว';
      const statusLabel = statusLabels[t.status] || 'ยังไม่ทำ';
      const courseName = getTaskCourse(t);

      return `
        <div class="tooltip-task-item">
          ${courseName ? `<div class="tooltip-task-meta"><strong>${escapeHtml(courseName)}</strong></div>` : ''}
          <div class="tooltip-task-title">${escapeHtml(t.title)}</div>
          ${t.description ? `<div class="tooltip-task-meta">${escapeHtml(t.description)}</div>` : ''}
          <div class="tooltip-task-meta">
            <span class="tooltip-status-tag">${escapeHtml(statusLabel)}</span>
            <span>ประเภท: <strong>${escapeHtml(typeLabel)}</strong></span>
            ${timeStr ? `<span>เวลาส่ง: <strong>${escapeHtml(timeStr)}</strong></span>` : ''}
          </div>
        </div>
      `;
    }).join('');
    tasksSectionHtml = `<div class="tooltip-task-list">${itemsHtml}</div>`;
  } else {
    tasksSectionHtml = `<div class="tooltip-empty-note">ไม่มีงานที่ต้องส่งในวันนี้</div>`;
  }

  let classesSectionHtml = '';
  if (classesForDay.length > 0) {
    const classItems = classesForDay.map((c) => `
      <div class="tooltip-class-item">
        <div class="tooltip-class-title">${escapeHtml(c.code)} ${escapeHtml(c.name)}</div>
        <div class="tooltip-task-meta">
          <span>เวลา: <strong>${escapeHtml(c.time)} น.</strong></span>
          <span>ห้อง: <strong>${escapeHtml(c.room)}</strong></span>
          <span>กลุ่ม: <strong>${escapeHtml(c.section)}</strong></span>
        </div>
      </div>
    `).join('');
    classesSectionHtml = `<div class="tooltip-task-list">${classItems}</div>`;
  } else {
    classesSectionHtml = `<div class="tooltip-empty-note">ไม่มีตารางเรียนในวันนี้ (วันหยุด)</div>`;
  }

  return `
    <div class="tooltip-date-header">
      <span class="tooltip-head-left"><svg class="gi-icon gi-xs"><use href="#gi-chronicle"></use></svg><span>${escapeHtml(`${dayName}ที่ ${day} ${monthName} ${year} (พ.ศ. ${thaiYear})`)}</span></span>
      <span>ส่ง ${tasksForDay.length} งาน • เรียน ${classesForDay.length} คาบ</span>
    </div>
    <div class="tooltip-section-title"><svg class="gi-icon gi-xs"><use href="#gi-commission"></use></svg><span>งานที่ต้องส่งในวันนี้ (${tasksForDay.length})</span></div>
    ${tasksSectionHtml}
    <div class="tooltip-section-title"><svg class="gi-icon gi-xs"><use href="#gi-akasha"></use></svg><span>วิชาที่เรียนในวันนี้ (${classesForDay.length})</span></div>
    ${classesSectionHtml}
  `;
}

function positionCalendarTooltip(e) {
  const tooltip = document.getElementById('calendar-hover-tooltip');
  if (!tooltip || tooltip.classList.contains('hidden')) return;

  const clientX = e.touches && e.touches[0] ? e.touches[0].clientX : (e.clientX || window.innerWidth / 2);
  const clientY = e.touches && e.touches[0] ? e.touches[0].clientY : (e.clientY || window.innerHeight / 2);

  const pad = 16;
  const rect = tooltip.getBoundingClientRect();
  let left = clientX + 16;
  let top = clientY + 16;

  if (left + rect.width + pad > window.innerWidth) {
    left = Math.max(pad, clientX - rect.width - 16);
  }
  if (top + rect.height + pad > window.innerHeight) {
    top = Math.max(pad, clientY - rect.height - 16);
  }

  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
}

function showCalendarTooltip(e, year, monthIndex, day, tasksForDay) {
  const tooltip = document.getElementById('calendar-hover-tooltip');
  const detailBox = document.getElementById('ov-cal-selected-detail');
  const html = buildDayTasksMarkup(year, monthIndex, day, tasksForDay);

  if (detailBox) {
    detailBox.innerHTML = html;
  }
  if (tooltip) {
    tooltip.innerHTML = html;
    tooltip.classList.remove('hidden');
    positionCalendarTooltip(e);
  }
}

function hideCalendarTooltip() {
  const tooltip = document.getElementById('calendar-hover-tooltip');
  if (tooltip) {
    tooltip.classList.add('hidden');
  }
}

function renderOverviewCalendar() {
  const grid = document.getElementById('overview-cal-grid');
  const monthLabel = document.getElementById('ov-cal-month-label');
  if (!grid || !monthLabel) return;

  const year = overviewCalState.viewYear;
  const month = overviewCalState.viewMonth;
  const thaiYear = year + 543;
  monthLabel.textContent = `${THAI_MONTHS_FULL[month]} ${year} (พ.ศ. ${thaiYear})`;

  grid.innerHTML = '';

  const tasksByDate = getTasksGroupedByDateKey();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const today = new Date();
  const isTodayMatch = (y, m, d) =>
    y === today.getFullYear() && m === today.getMonth() && d === today.getDate();

  const createOverviewCell = (y, m, d, isOtherMonth) => {
    const cell = document.createElement('div');
    cell.className = 'ov-day-cell';
    if (isOtherMonth) cell.classList.add('other-month');

    const isToday = isTodayMatch(y, m, d);
    if (isToday) cell.classList.add('is-today');

    const dateObj = new Date(y, m, d);
    const dayClasses = WEEKLY_CLASS_SCHEDULE[dateObj.getDay()] || [];
    const dateKey = getDateKey(y, m, d);
    const dayTasks = tasksByDate.get(dateKey) || [];

    if (dayTasks.length > 0) {
      cell.classList.add('has-due-tasks');
    }

    let firstTaskPreview = '';
    if (dayTasks.length > 0) {
      const firstParsedCourse = splitCourseCodeAndName(getTaskCourse(dayTasks[0]));
      const codePrefixHtml = firstParsedCourse.code
        ? `<span class="ov-course-tag">${escapeHtml(firstParsedCourse.code)}</span>`
        : '';
      firstTaskPreview = `<div class="ov-task-preview-line">${codePrefixHtml}${escapeHtml(dayTasks[0].title)}</div>`;
    }

    const taskBadgeHtml = dayTasks.length > 0
      ? `<span class="ov-task-count-badge"><svg class="gi-icon gi-xxs"><use href="#gi-commission"></use></svg><span>ส่ง ${dayTasks.length} งาน</span></span>`
      : '';

    const classBadgeHtml = dayClasses.length > 0
      ? `<span class="ov-class-count-tag"><svg class="gi-icon gi-xxs"><use href="#gi-akasha"></use></svg><span>เรียน ${dayClasses.length} คาบ</span></span>`
      : '';

    cell.innerHTML = `
      <div class="ov-day-top">
        <span class="ov-day-num">${d}</span>
        ${isToday ? '<span class="ov-today-tag">วันนี้</span>' : ''}
      </div>
      <div>
        ${taskBadgeHtml}
        ${firstTaskPreview}
        ${classBadgeHtml}
      </div>
    `;

    // รองรับทั้งการเอาเมาส์ชี้ (Hover) และการกดค้าง/แตะบนมือถือในทุกช่องวัน
    cell.addEventListener('mouseenter', (e) => {
      showCalendarTooltip(e, y, m, d, dayTasks);
    });
    cell.addEventListener('mousemove', (e) => {
      positionCalendarTooltip(e);
    });
    cell.addEventListener('mouseleave', () => {
      hideCalendarTooltip();
    });
    cell.addEventListener('click', (e) => {
      showCalendarTooltip(e, y, m, d, dayTasks);
    });
    cell.addEventListener('touchstart', (e) => {
      showCalendarTooltip(e, y, m, d, dayTasks);
    }, { passive: true });
    cell.addEventListener('touchend', () => {
      setTimeout(hideCalendarTooltip, 1800);
    });

    return cell;
  };

  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const prevDate = new Date(year, month - 1, dayNum);
    grid.appendChild(createOverviewCell(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate(), true));
  }

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    grid.appendChild(createOverviewCell(year, month, dayNum, false));
  }

  const totalCells = firstDayOfWeek + daysInMonth;
  const remaining = (7 - (totalCells % 7)) % 7;
  for (let dayNum = 1; dayNum <= remaining; dayNum++) {
    const nextDate = new Date(year, month + 1, dayNum);
    grid.appendChild(createOverviewCell(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate(), true));
  }
}

function initOverviewCalendar() {
  const modal = document.getElementById('overview-calendar-modal');
  const btnOpen = document.getElementById('btn-overview-calendar');
  const btnClose = document.getElementById('btn-close-overview-cal');
  const btnPrev = document.getElementById('ov-cal-prev');
  const btnNext = document.getElementById('ov-cal-next');
  const btnToday = document.getElementById('ov-cal-today-btn');

  if (btnOpen && modal) {
    btnOpen.addEventListener('click', () => {
      const now = new Date();
      overviewCalState.viewYear = now.getFullYear();
      overviewCalState.viewMonth = now.getMonth();
      renderOverviewCalendar();
      modal.classList.remove('hidden');
    });
  }

  if (btnClose && modal) {
    btnClose.addEventListener('click', () => {
      hideCalendarTooltip();
      modal.classList.add('hidden');
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        hideCalendarTooltip();
        modal.classList.add('hidden');
      }
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      overviewCalState.viewMonth -= 1;
      if (overviewCalState.viewMonth < 0) {
        overviewCalState.viewMonth = 11;
        overviewCalState.viewYear -= 1;
      }
      renderOverviewCalendar();
    });
  }

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      overviewCalState.viewMonth += 1;
      if (overviewCalState.viewMonth > 11) {
        overviewCalState.viewMonth = 0;
        overviewCalState.viewYear += 1;
      }
      renderOverviewCalendar();
    });
  }

  if (btnToday) {
    btnToday.addEventListener('click', () => {
      const now = new Date();
      overviewCalState.viewYear = now.getFullYear();
      overviewCalState.viewMonth = now.getMonth();
      renderOverviewCalendar();
    });
  }
}

// เอฟเฟกต์วงแหวนและประกายดาว 4 แฉกเมื่อคลิกเมาส์/แตะหน้าจอแบบในเกม Genshin Impact
function initGenshinClickSpark() {
  document.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    const fx = document.createElement('div');
    fx.className = 'gi-click-fx';
    fx.style.left = `${e.clientX}px`;
    fx.style.top = `${e.clientY}px`;

    const ring = document.createElement('span');
    ring.className = 'gi-click-ring';
    fx.appendChild(ring);

    [35, 125, 215, 305].forEach((deg) => {
      const star = document.createElement('span');
      star.className = 'gi-click-star';
      star.style.setProperty('--spark-rot', `${deg}deg`);
      fx.appendChild(star);
    });

    document.body.appendChild(fx);
    setTimeout(() => fx.remove(), 500);
  }, { passive: true });
}

// ==================== ระบบซิงค์ Google Classroom หลายบัญชี ====================
const classroomState = {
  status: null,
  syncing: false
};

function formatShortThaiDateTime(ts) {
  if (!ts) return 'ยังไม่เคยซิงค์';
  const d = new Date(Number(ts));
  if (Number.isNaN(d.getTime())) return 'ยังไม่เคยซิงค์';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const day = d.getDate();
  const month = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][d.getMonth()];
  return `${day} ${month} ${hh}:${mm} น.`;
}

function updateClassroomStatusDot() {
  const dot = document.getElementById('classroom-status-dot');
  if (!dot) return;
  dot.classList.remove('online', 'offline', 'syncing');

  if (classroomState.syncing || classroomState.status?.isSyncing) {
    dot.classList.add('syncing');
    dot.title = 'กำลังซิงค์งานจาก Google Classroom...';
    return;
  }

  const accs = classroomState.status?.accounts || [];
  const feeds = classroomState.status?.icsFeeds || [];
  const activeCount = accs.filter((a) => a.enabled).length + feeds.filter((f) => f.enabled).length;

  if (activeCount > 0) {
    dot.classList.add('online');
    dot.title = `เชื่อมต่อ Google Classroom อยู่ ${activeCount} แหล่งข้อมูล`;
  } else {
    dot.classList.add('offline');
    dot.title = 'ยังไม่ได้เชื่อมต่อ Google Classroom';
  }
}

function renderClassroomModalContent() {
  const st = classroomState.status;
  if (!st) return;

  updateClassroomStatusDot();

  const accs = st.accounts || [];
  const feeds = st.icsFeeds || [];
  const totalConnected = accs.length + feeds.length;

  const summaryEl = document.getElementById('classroom-summary-text');
  if (summaryEl) {
    summaryEl.textContent = totalConnected > 0
      ? `เชื่อมต่อแล้ว ${accs.length} บัญชี Google • ${feeds.length} ลิงก์ปฏิทิน | ซิงค์ล่าสุด: ${formatShortThaiDateTime(st.lastGlobalSyncAt)}`
      : 'ยังไม่ได้เชื่อมต่อบัญชี Google Classroom (กดเชื่อมต่อด้านล่างได้เลย)';
  }

  const upcomingSel = document.getElementById('classroom-upcoming-days');
  const autoSel = document.getElementById('classroom-auto-minutes');
  const skipTurnedInChk = document.getElementById('classroom-skip-turned-in');
  const includeOverdueChk = document.getElementById('classroom-include-overdue');

  if (upcomingSel) upcomingSel.value = String(st.settings?.upcomingDays ?? 14);
  if (autoSel) autoSel.value = String(st.settings?.autoSyncMinutes ?? 15);
  if (skipTurnedInChk) skipTurnedInChk.checked = Boolean(st.settings?.skipTurnedIn ?? true);
  if (includeOverdueChk) includeOverdueChk.checked = (Number(st.settings?.includeOverdueDays) || 0) > 0;

  const redirectInput = document.getElementById('classroom-redirect-uri');
  const clientIdInput = document.getElementById('classroom-client-id');
  const oauthBadge = document.getElementById('classroom-oauth-config-badge');
  const setupDetails = document.getElementById('classroom-oauth-setup');

  if (redirectInput && st.redirectUri) redirectInput.value = st.redirectUri;
  if (clientIdInput && document.activeElement !== clientIdInput) {
    clientIdInput.value = st.clientId || '';
  }
  if (oauthBadge) {
    oauthBadge.textContent = st.hasOAuthConfig ? 'ตั้งค่าพร้อมใช้งานแล้ว' : 'ยังไม่ตั้งค่า';
    oauthBadge.className = `cr-status-pill ${st.hasOAuthConfig ? 'ok' : ''}`;
  }
  if (setupDetails && !st.hasOAuthConfig && accs.length === 0) {
    setupDetails.open = true;
  }

  const dismissedInfo = document.getElementById('classroom-dismissed-info');
  if (dismissedInfo) {
    dismissedInfo.textContent = `งานที่ลบหรือครบกำหนดหายไปแล้ว: ${st.dismissedCount || 0} รายการ (ระบบจะไม่ดึงซ้ำ)`;
  }

  // เรนเดอร์รายการบัญชี Google ที่เชื่อมต่อ
  const accListEl = document.getElementById('classroom-accounts-list');
  if (accListEl) {
    accListEl.innerHTML = '';
    if (accs.length === 0) {
      accListEl.innerHTML = `
        <div class="cr-empty-box">
          ยังไม่มีบัญชี Google Classroom ที่เชื่อมต่อ • กด "เชื่อมต่อบัญชี Google เพิ่ม" เพื่อล็อกอินบัญชีแรก (เพิ่มได้หลายบัญชี)
        </div>
      `;
    } else {
      accs.forEach((acc) => {
        const card = document.createElement('div');
        card.className = `cr-account-card ${acc.enabled ? '' : 'is-disabled'}`;
        const initial = (acc.label || acc.email || 'G').trim().charAt(0).toUpperCase();
        const statusText = acc.lastSyncStatus === 'ok'
          ? `ซิงค์ล่าสุด ${formatShortThaiDateTime(acc.lastSyncAt)} • ${acc.courseCount} วิชา • ${acc.importedCount} งาน`
          : acc.lastSyncStatus === 'error'
            ? `ข้อผิดพลาด: ${acc.lastError || 'ซิงค์ไม่สำเร็จ'}`
            : 'รอการซิงค์ครั้งแรก';

        card.innerHTML = `
          <div class="cr-account-left">
            ${acc.picture
              ? `<img src="${escapeHtml(acc.picture)}" alt="" class="cr-avatar-img" referrerpolicy="no-referrer" />`
              : `<span class="cr-avatar-fallback">${escapeHtml(initial)}</span>`}
            <div class="cr-account-meta">
              <div class="cr-account-title-row">
                <strong class="cr-account-label">${escapeHtml(acc.label || acc.name)}</strong>
                <span class="cr-status-pill ${acc.lastSyncStatus === 'error' ? 'error' : 'ok'}">${acc.enabled ? 'เปิดใช้งาน' : 'พักไว้'}</span>
              </div>
              <div class="cr-account-email">${escapeHtml(acc.email)}</div>
              <div class="cr-account-sub">${escapeHtml(statusText)}</div>
            </div>
          </div>
          <div class="cr-account-actions">
            <button type="button" class="card-icon-btn cr-toggle-acc-btn">${acc.enabled ? 'พักซิงค์' : 'เปิดซิงค์'}</button>
            <button type="button" class="card-icon-btn cr-sync-acc-btn">ซิงค์บัญชีนี้</button>
            <button type="button" class="card-icon-btn delete-btn cr-del-acc-btn">ยกเลิกเชื่อมต่อ</button>
          </div>
        `;

        card.querySelector('.cr-toggle-acc-btn').addEventListener('click', async () => {
          try {
            const res = await fetch(`/api/classroom/accounts/${encodeURIComponent(acc.id)}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ enabled: !acc.enabled })
            });
            const data = await res.json();
            if (data.status) {
              classroomState.status = data.status;
              renderClassroomModalContent();
            }
          } catch (e) {
            showToast('ไม่สามารถเปลี่ยนสถานะบัญชีได้');
          }
        });

        card.querySelector('.cr-sync-acc-btn').addEventListener('click', () => {
          triggerClassroomSync({ accountId: acc.id });
        });

        card.querySelector('.cr-del-acc-btn').addEventListener('click', async () => {
          try {
            const res = await fetch(`/api/classroom/accounts/${encodeURIComponent(acc.id)}`, {
              method: 'DELETE'
            });
            const data = await res.json();
            if (data.status) {
              classroomState.status = data.status;
              renderClassroomModalContent();
              showToast(`ยกเลิกการเชื่อมต่อบัญชี ${acc.email} แล้ว`);
            }
          } catch (e) {
            showToast('ไม่สามารถยกเลิกการเชื่อมต่อบัญชีได้');
          }
        });

        accListEl.appendChild(card);
      });
    }
  }

  // เรนเดอร์รายการลิงก์ .ics
  const icsListEl = document.getElementById('classroom-ics-list');
  if (icsListEl) {
    icsListEl.innerHTML = '';
    if (feeds.length === 0) {
      icsListEl.innerHTML = `
        <div class="cr-empty-box">ยังไม่มีลิงก์ปฏิทิน .ics ที่เชื่อมต่อไว้</div>
      `;
    } else {
      feeds.forEach((feed) => {
        const card = document.createElement('div');
        card.className = 'cr-account-card';
        const statusText = feed.lastSyncStatus === 'ok'
          ? `ซิงค์ล่าสุด ${formatShortThaiDateTime(feed.lastSyncAt)} • ${feed.importedCount} งาน`
          : feed.lastSyncStatus === 'error'
            ? `ข้อผิดพลาด: ${feed.lastError || 'โหลดไม่สำเร็จ'}`
            : 'รอการซิงค์';

        card.innerHTML = `
          <div class="cr-account-left">
            <span class="cr-avatar-fallback"><svg class="gi-icon gi-sm"><use href="#gi-chronicle"></use></svg></span>
            <div class="cr-account-meta">
              <div class="cr-account-title-row">
                <strong class="cr-account-label">${escapeHtml(feed.label)}</strong>
                <span class="cr-status-pill ${feed.lastSyncStatus === 'error' ? 'error' : 'ok'}">${feed.lastSyncStatus === 'error' ? 'พบปัญหา' : 'พร้อมซิงค์'}</span>
              </div>
              <div class="cr-account-email">${escapeHtml(feed.url)}</div>
              <div class="cr-account-sub">${escapeHtml(statusText)}</div>
            </div>
          </div>
          <div class="cr-account-actions">
            <button type="button" class="card-icon-btn cr-sync-ics-btn">ซิงค์ลิงก์นี้</button>
            <button type="button" class="card-icon-btn delete-btn cr-del-ics-btn">ลบ</button>
          </div>
        `;

        card.querySelector('.cr-sync-ics-btn').addEventListener('click', () => {
          triggerClassroomSync({ feedId: feed.id });
        });

        card.querySelector('.cr-del-ics-btn').addEventListener('click', async () => {
          try {
            const res = await fetch(`/api/classroom/ics/${encodeURIComponent(feed.id)}`, {
              method: 'DELETE'
            });
            const data = await res.json();
            if (data.status) {
              classroomState.status = data.status;
              renderClassroomModalContent();
              showToast(`ลบลิงก์ "${feed.label}" เรียบร้อยแล้ว`);
            }
          } catch (e) {
            showToast('ไม่สามารถลบลิงก์ปฏิทินได้');
          }
        });

        icsListEl.appendChild(card);
      });
    }
  }
}

async function fetchClassroomStatus() {
  try {
    const res = await fetch('/api/classroom/status');
    if (!res.ok) return;
    classroomState.status = await res.json();
    renderClassroomModalContent();
  } catch (err) {
    // ignore background fetch error
  }
}

async function triggerClassroomSync(options = {}) {
  if (classroomState.syncing) return;
  classroomState.syncing = true;
  updateClassroomStatusDot();
  const syncBtnText = document.getElementById('classroom-sync-btn-text');
  if (syncBtnText) syncBtnText.textContent = 'กำลังซิงค์...';

  try {
    const res = await fetch('/api/classroom/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(options)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'ซิงค์ไม่สำเร็จ');
    }
    if (Array.isArray(data.tasks)) {
      state.tasks = data.tasks;
      renderBoard();
    }
    if (data.status) {
      classroomState.status = data.status;
      renderClassroomModalContent();
    }
    const added = Number(data.addedCount) || 0;
    showToast(
      added > 0
        ? `ซิงค์ Google Classroom สำเร็จ • เพิ่มงานใหม่ ${added} รายการเข้าช่องยังไม่ทำ`
        : 'ซิงค์ Google Classroom สำเร็จ • ข้อมูลล่าสุดครบถ้วนแล้ว'
    );
  } catch (err) {
    showToast(err.message || 'ไม่สามารถซิงค์ Google Classroom ได้');
  } finally {
    classroomState.syncing = false;
    if (syncBtnText) syncBtnText.textContent = 'ซิงค์งานเดี๋ยวนี้';
    updateClassroomStatusDot();
  }
}

async function saveClassroomSettingsFromUI() {
  const upcomingSel = document.getElementById('classroom-upcoming-days');
  const autoSel = document.getElementById('classroom-auto-minutes');
  const skipTurnedInChk = document.getElementById('classroom-skip-turned-in');
  const includeOverdueChk = document.getElementById('classroom-include-overdue');

  try {
    const res = await fetch('/api/classroom/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        upcomingDays: Number(upcomingSel?.value ?? 14),
        autoSyncMinutes: Number(autoSel?.value ?? 15),
        skipTurnedIn: Boolean(skipTurnedInChk?.checked ?? true),
        includeOverdueDays: includeOverdueChk?.checked ? 3 : 0
      })
    });
    const data = await res.json();
    if (data.status) {
      classroomState.status = data.status;
      renderClassroomModalContent();
      showToast('บันทึกการตั้งค่าซิงค์ Classroom แล้ว');
    }
  } catch (e) {
    showToast('ไม่สามารถบันทึกการตั้งค่าได้');
  }
}

function initClassroomSync() {
  const modal = document.getElementById('classroom-modal');
  const btnOpen = document.getElementById('btn-classroom-sync');
  const btnClose = document.getElementById('btn-close-classroom-modal');
  const btnSyncNow = document.getElementById('btn-classroom-sync-now');
  const btnAddAccount = document.getElementById('btn-classroom-add-account');
  const btnSaveOAuth = document.getElementById('btn-save-oauth-config');
  const btnCopyRedirect = document.getElementById('btn-copy-redirect-uri');
  const btnAddIcs = document.getElementById('btn-add-ics-feed');
  const btnResetDismissed = document.getElementById('btn-classroom-reset-dismissed');

  if (btnOpen && modal) {
    btnOpen.addEventListener('click', () => {
      fetchClassroomStatus();
      modal.classList.remove('hidden');
    });
  }

  if (btnClose && modal) {
    btnClose.addEventListener('click', () => modal.classList.add('hidden'));
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  }

  // สลับแท็บ OAuth / .ics
  document.querySelectorAll('.cr-tab-btn').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const targetTab = tabBtn.dataset.crTab || 'oauth';
      document.querySelectorAll('.cr-tab-btn').forEach((b) => b.classList.remove('active'));
      tabBtn.classList.add('active');
      const oauthPanel = document.getElementById('cr-tab-oauth');
      const icsPanel = document.getElementById('cr-tab-ics');
      if (oauthPanel) oauthPanel.classList.toggle('hidden', targetTab !== 'oauth');
      if (icsPanel) icsPanel.classList.toggle('hidden', targetTab !== 'ics');
    });
  });

  if (btnSyncNow) {
    btnSyncNow.addEventListener('click', () => triggerClassroomSync());
  }

  ['classroom-upcoming-days', 'classroom-auto-minutes', 'classroom-skip-turned-in', 'classroom-include-overdue']
    .forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', saveClassroomSettingsFromUI);
    });

  if (btnCopyRedirect) {
    btnCopyRedirect.addEventListener('click', () => {
      const uri = document.getElementById('classroom-redirect-uri')?.value || '';
      copyTextToClipboard(uri, 'คัดลอก Redirect URI แล้ว');
    });
  }

  if (btnSaveOAuth) {
    btnSaveOAuth.addEventListener('click', async () => {
      const clientId = document.getElementById('classroom-client-id')?.value.trim() || '';
      const clientSecret = document.getElementById('classroom-client-secret')?.value.trim() || '';
      if (!clientId) {
        showToast('กรุณากรอก Google Client ID');
        return;
      }
      try {
        const res = await fetch('/api/classroom/oauth/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId, clientSecret })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'บันทึกไม่สำเร็จ');
        classroomState.status = data.status;
        const secInput = document.getElementById('classroom-client-secret');
        if (secInput) secInput.value = '';
        renderClassroomModalContent();
        showToast('บันทึก Google OAuth Client สำเร็จ • กดเชื่อมต่อบัญชี Google ได้เลย');
      } catch (err) {
        showToast(err.message || 'ไม่สามารถบันทึก OAuth Config ได้');
      }
    });
  }

  if (btnAddAccount) {
    btnAddAccount.addEventListener('click', () => {
      if (!classroomState.status?.hasOAuthConfig) {
        const setupDetails = document.getElementById('classroom-oauth-setup');
        if (setupDetails) setupDetails.open = true;
        showToast('กรุณาใส่และบันทึก Google Client ID / Client Secret ด้านล่างก่อน');
        return;
      }

      const host = window.location.hostname;
      const isLocalOrigin = host === 'localhost' || host === '127.0.0.1';
      const isCloudflareQuickTunnel = host.endsWith('.trycloudflare.com');
      const isHttpsCustomOrVercel = window.location.protocol === 'https:' && !isCloudflareQuickTunnel;
      if (!isLocalOrigin && !isHttpsCustomOrVercel) {
        showToast('กรุณาเพิ่มบัญชี Google ผ่านหน้าหลัก (localhost หรือโดเมน Vercel HTTPS ถาวร)');
        return;
      }

      const labelInput = document.getElementById('classroom-account-label');
      const label = labelInput ? labelInput.value.trim() : '';
      const startUrl = `/api/classroom/oauth/start?label=${encodeURIComponent(label)}`;
      window.open(startUrl, 'genshin_classroom_oauth', 'width=540,height=680,scrollbars=yes');
    });
  }

  if (btnAddIcs) {
    btnAddIcs.addEventListener('click', async () => {
      const labelInput = document.getElementById('ics-feed-label');
      const urlInput = document.getElementById('ics-feed-url');
      const label = labelInput ? labelInput.value.trim() : '';
      const url = urlInput ? urlInput.value.trim() : '';
      if (!url) {
        showToast('กรุณาวางลิงก์ปฏิทิน .ics จาก Google Calendar');
        return;
      }

      try {
        const res = await fetch('/api/classroom/ics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ label, url })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'เพิ่มลิงก์ไม่สำเร็จ');
        if (labelInput) labelInput.value = '';
        if (urlInput) urlInput.value = '';
        if (data.syncResult?.tasks) {
          state.tasks = data.syncResult.tasks;
          renderBoard();
        }
        if (data.status) {
          classroomState.status = data.status;
          renderClassroomModalContent();
        }
        const added = Number(data.syncResult?.addedCount) || 0;
        showToast(`เพิ่มลิงก์ปฏิทินแล้ว • ดึงงานใหม่ ${added} รายการเข้าช่องยังไม่ทำ`);
      } catch (err) {
        showToast(err.message || 'ไม่สามารถเพิ่มลิงก์ปฏิทินได้');
      }
    });
  }

  if (btnResetDismissed) {
    btnResetDismissed.addEventListener('click', async () => {
      try {
        const res = await fetch('/api/classroom/reset-dismissed', { method: 'POST' });
        const data = await res.json();
        if (data.status) {
          classroomState.status = data.status;
          renderClassroomModalContent();
          showToast('ล้างประวัติงานที่เคยลบแล้ว สามารถกดซิงค์เพื่อดึงกลับมาได้');
        }
      } catch (e) {
        showToast('ไม่สามารถล้างประวัติได้');
      }
    });
  }

  // รับผลลัพธ์หลังล็อกอิน Google OAuth จากหน้าต่าง Popup (ตรวจ Origin ให้ตรงกันเท่านั้น)
  window.addEventListener('message', (e) => {
    if (e.origin !== window.location.origin) return;
    if (!e.data || e.data.type !== 'classroom_oauth_done') return;
    fetchClassroomStatus();
    fetchInitialData();
    const labelInput = document.getElementById('classroom-account-label');
    if (e.data.success) {
      if (labelInput) labelInput.value = '';
      showToast(`เชื่อมต่อ ${e.data.email} สำเร็จ • ดึงงานใหม่ ${e.data.addedCount || 0} รายการ`);
    } else if (e.data.error) {
      showToast(`เชื่อมต่อไม่สำเร็จ: ${e.data.error}`);
    }
  });
}

// ==================== ระบบล็อกรหัสผ่านกระดานภารกิจ (BOARD_ACCESS_KEY) ====================
let appDataStarted = false;

function startAuthenticatedAppData() {
  if (appDataStarted) return;
  appDataStarted = true;
  fetchClassroomStatus();
  fetchInitialData().finally(() => {
    connectRealtimeStream();
  });
}

function openAuthLockModal(errorMsg = '') {
  const modal = document.getElementById('auth-lock-modal');
  const errEl = document.getElementById('auth-lock-error');
  const inputEl = document.getElementById('auth-passcode-input');
  if (errEl) {
    errEl.textContent = errorMsg || '';
    errEl.classList.toggle('hidden', !errorMsg);
  }
  if (modal) modal.classList.remove('hidden');
  if (inputEl) setTimeout(() => inputEl.focus(), 60);
}

function closeAuthLockModal() {
  const modal = document.getElementById('auth-lock-modal');
  const errEl = document.getElementById('auth-lock-error');
  if (errEl) {
    errEl.textContent = '';
    errEl.classList.add('hidden');
  }
  if (modal) modal.classList.add('hidden');
}

async function checkBoardAuth() {
  const lockBtn = document.getElementById('btn-board-lock');
  try {
    const res = await fetch('/api/auth/status');
    if (!res.ok) {
      startAuthenticatedAppData();
      return;
    }
    const authData = await res.json();
    if (lockBtn) {
      lockBtn.classList.toggle('hidden', !authData.protected);
    }
    if (authData.protected && !authData.authenticated) {
      openAuthLockModal();
      return;
    }
    startAuthenticatedAppData();
  } catch (e) {
    startAuthenticatedAppData();
  }
}

function initAuthGate() {
  const form = document.getElementById('auth-lock-form');
  const input = document.getElementById('auth-passcode-input');
  const errEl = document.getElementById('auth-lock-error');
  const lockBtn = document.getElementById('btn-board-lock');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const passcode = input ? input.value.trim() : '';
      if (!passcode) return;
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (errEl) {
            errEl.textContent = data.error || 'รหัสผ่านไม่ถูกต้อง';
            errEl.classList.remove('hidden');
          }
          return;
        }
        if (input) input.value = '';
        closeAuthLockModal();
        showToast('ปลดล็อกกระดานภารกิจเรียบร้อย');
        if (!appDataStarted) {
          startAuthenticatedAppData();
        } else {
          fetchClassroomStatus();
          fetchInitialData();
        }
      } catch (err) {
        if (errEl) {
          errEl.textContent = 'ไม่สามารถติดต่อเซิร์ฟเวอร์เพื่อตรวจสอบรหัสผ่านได้';
          errEl.classList.remove('hidden');
        }
      }
    });
  }

  if (lockBtn) {
    lockBtn.addEventListener('click', async () => {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch (e) {
        // ignore
      }
      openAuthLockModal();
      showToast('ล็อกกระดานภารกิจแล้ว');
    });
  }
}

// เริ่มต้นแอป
document.addEventListener('DOMContentLoaded', () => {
  initThemeSystem();
  initStarParticles();
  initGenshinClickSpark();
  initScreensaverClock();
  initMusicPlayer();
  initOverviewCalendar();
  initClassroomSync();
  initAuthGate();
  setupDropZones();
  initEvents();
  checkBoardAuth();
});
