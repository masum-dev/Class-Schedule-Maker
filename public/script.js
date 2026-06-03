/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
const DAYS = ['SAT','SUN','MON','TUE','WED','THU','FRI'];

const THEMES = [
  { name:'Sky',    swatch:'#2196f3', hdr:'#000000', cell:'#b3dcf5', cellText:'#000000', emptyBg:'#d1eaf9' },
  { name:'Lime',   swatch:'#7cb518', hdr:'#000000', cell:'#d4f090', cellText:'#000000', emptyBg:'#ecfac9' },
  { name:'Rose',   swatch:'#e91e63', hdr:'#000000', cell:'#f9c0d5', cellText:'#000000', emptyBg:'#fbd9e5' },
  { name:'Peach',  swatch:'#ff7043', hdr:'#000000', cell:'#ffd0a8', cellText:'#000000', emptyBg:'#ffe2ca' },
  { name:'Violet', swatch:'#673ab7', hdr:'#000000', cell:'#d5c7f7', cellText:'#000000', emptyBg:'#e5ddfa' },
  { name:'Mint',   swatch:'#26a69a', hdr:'#000000', cell:'#a8ecd4', cellText:'#000000', emptyBg:'#caf3e5' },
  { name:'Gold',   swatch:'#ffc107', hdr:'#000000', cell:'#ffe08a', cellText:'#000000', emptyBg:'#ffecb8' },
  { name:'Coral',  swatch:'#e53935', hdr:'#000000', cell:'#ffc2a8', cellText:'#000000', emptyBg:'#ffdaca' },
];

let classes = [];
let selDays = [];
let curTheme = 0;

/* ══════════════════════════════════════════
   INIT
══════════════════════════════════════════ */
function init() {
  buildThemeSwatches();
  buildDayPills();
  applyThemeToUI();
}

function buildThemeSwatches() {
  const grid = document.getElementById('themeGrid');
  THEMES.forEach((t, i) => {
    const s = document.createElement('div');
    s.className = 'swatch' + (i === 0 ? ' selected' : '');
    s.style.background = t.swatch;
    s.title = t.name;
    s.addEventListener('click', () => {
      curTheme = i;
      document.querySelectorAll('.swatch').forEach((x, j) => x.classList.toggle('selected', j === i));
      applyThemeToUI();
      if (classes.length) generateSchedule();
    });
    grid.appendChild(s);
  });
}

function buildDayPills() {
  const wrap = document.getElementById('daysWrap');
  DAYS.forEach(d => {
    const pill = document.createElement('div');
    pill.className = 'day-pill';
    pill.textContent = d;
    pill.addEventListener('click', () => {
      const idx = selDays.indexOf(d);
      if (idx > -1) {
        selDays.splice(idx, 1);
        pill.classList.remove('on');
        pill.style.background = '';
        pill.style.color = '';
      } else {
        // Keep correct day order
        selDays.push(d);
        selDays.sort((a, b) => DAYS.indexOf(a) - DAYS.indexOf(b));
        
        const t = THEMES[curTheme];
        pill.classList.add('on');
        pill.style.background = t.swatch;
        pill.style.color = '#fff';
      }
      renderMultiRoomInputs();
    });
    wrap.appendChild(pill);
  });
}

function applyThemeToUI() {
  const t = THEMES[curTheme];
  document.getElementById('addClassBtn').style.background = t.swatch;
  document.getElementById('genBtn').style.background = t.swatch;
  const dl = document.getElementById('dlBtn');
  if (dl) dl.style.background = t.swatch;
  document.querySelectorAll('.day-pill.on').forEach(pill => {
    pill.style.background = t.swatch;
  });
  document.querySelectorAll('.chip-badge').forEach(badge => {
    badge.style.background = t.cell;
    badge.style.color = t.cellText;
  });
}

/* ══════════════════════════════════════════
   ROOM LOGIC
══════════════════════════════════════════ */
function toggleRoomMode() {
  const isSame = document.getElementById('sameRoomCheck').checked;
  const single = document.getElementById('singleRoomNo');
  const multi = document.getElementById('multiRoomWrap');
  
  if (isSame) {
    single.style.display = 'block';
    multi.style.display = 'none';
  } else {
    single.style.display = 'none';
    multi.style.display = 'flex';
    renderMultiRoomInputs();
  }
}

function renderMultiRoomInputs() {
  const wrap = document.getElementById('multiRoomWrap');
  const isSame = document.getElementById('sameRoomCheck').checked;
  
  // Save current values to prevent data loss on day toggle
  const currentValues = {};
  wrap.querySelectorAll('input').forEach(input => {
    currentValues[input.dataset.day] = input.value;
  });

  wrap.innerHTML = '';
  
  if (selDays.length === 0) {
    wrap.innerHTML = '<div style="font-size:12px;color:var(--text3);">Select days to assign rooms.</div>';
    return;
  }

  selDays.forEach(d => {
    const row = document.createElement('div');
    row.className = 'multi-room-row';
    row.innerHTML = `
      <span>${d}</span>
      <input type="text" id="room_${d}" data-day="${d}" value="${currentValues[d] || ''}" placeholder="Room No. for ${d}">
    `;
    wrap.appendChild(row);
  });
}

/* ══════════════════════════════════════════
   FORM
══════════════════════════════════════════ */
function showErr(msg) {
  const el = document.getElementById('errMsg');
  el.textContent = msg;
  if (msg) setTimeout(() => { el.textContent = ''; }, 3000);
}

function addClass() {
  const code = document.getElementById('courseCode').value.trim();
  const st   = document.getElementById('startTime').value;
  const en   = document.getElementById('endTime').value;
  const isSameRoom = document.getElementById('sameRoomCheck').checked;

  if (!code) { showErr('⚠ Please enter a course code.'); return; }
  if (!st || !en) { showErr('⚠ Please set start and end time.'); return; }
  if (en <= st) { showErr('⚠ End time must be after start time.'); return; }
  if (selDays.length === 0) { showErr('⚠ Please select at least one day.'); return; }

  let rooms = {};
  
  if (isSameRoom) {
    const singleRoom = document.getElementById('singleRoomNo').value.trim();
    if (!singleRoom) { showErr('⚠ Please enter a room number.'); return; }
    selDays.forEach(d => rooms[d] = singleRoom);
  } else {
    for (let d of selDays) {
      const roomInput = document.getElementById('room_' + d);
      const rVal = roomInput ? roomInput.value.trim() : '';
      if (!rVal) { showErr(`⚠ Please enter a room number for ${d}.`); return; }
      rooms[d] = rVal;
    }
  }

  classes.push({ code, rooms, start: st, end: en, days: [...selDays] });
  renderClassList();
  resetForm();
  document.getElementById('genBar').style.display = 'block';
}

function resetForm() {
  document.getElementById('courseCode').value = '';
  document.getElementById('singleRoomNo').value = '';
  document.getElementById('startTime').value = '09:35';
  document.getElementById('endTime').value = '10:35';
  
  selDays = [];
  document.querySelectorAll('.day-pill').forEach(pill => {
    pill.classList.remove('on');
    pill.style.background = '';
    pill.style.color = '';
  });
  
  document.getElementById('sameRoomCheck').checked = true;
  toggleRoomMode();
  showErr('');
}

function deleteClass(i) {
  classes.splice(i, 1);
  renderClassList();
  if (!classes.length) {
    document.getElementById('genBar').style.display = 'none';
    document.getElementById('previewSection').style.display = 'none';
  } else {
    generateSchedule();
  }
}

function renderClassList() {
  const list = document.getElementById('classList');
  const hint = document.getElementById('emptyHint');
  const t = THEMES[curTheme];
  list.innerHTML = '';

  if (!classes.length) {
    hint.style.display = '';
    return;
  }
  hint.style.display = 'none';

  classes.forEach((c, i) => {
    const uniqueRooms = [...new Set(Object.values(c.rooms))];
    let roomText = '';
    if (uniqueRooms.length === 1) {
      roomText = uniqueRooms[0];
    } else {
      roomText = c.days.map(d => `${d}: ${c.rooms[d]}`).join(', ');
    }

    const chip = document.createElement('div');
    chip.className = 'class-chip';
    chip.innerHTML = `
      <div class="chip-info">
        <span class="chip-badge" style="background:${t.cell};color:${t.cellText}">${escHtml(c.code)}</span>
        <span class="chip-meta">${escHtml(roomText)}</span>
        <span class="chip-meta">${fmtTime(c.start)} – ${fmtTime(c.end)}</span>
        <span class="chip-meta">${c.days.join(', ')}</span>
      </div>
      <button class="chip-del" title="Remove this class" onclick="deleteClass(${i})">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      </button>`;
    list.appendChild(chip);
  });
}

/* ══════════════════════════════════════════
   SCHEDULE GENERATION
══════════════════════════════════════════ */
function generateSchedule() {
  if (!classes.length) return;
  const t = THEMES[curTheme];

  const activeDays = DAYS.filter(d => classes.some(c => c.days.includes(d)));

  const slotMap = {};
  classes.forEach(c => {
    const key = c.start + '-' + c.end;
    if (!slotMap[key]) slotMap[key] = { key, start: c.start, end: c.end };
  });
  const slots = Object.values(slotMap).sort((a, b) => a.start.localeCompare(b.start));

  let html = `<thead><tr>
    <th style="background:${t.hdr};min-width:90px">TIME</th>`;
  activeDays.forEach(d => {
    html += `<th style="background:${t.hdr};min-width:110px">${d}</th>`;
  });
  html += '</tr></thead><tbody>';

  slots.forEach(slot => {
    html += `<tr>
      <td style="background:${t.cell};border:3px solid #fff;">
        <div class="cell-time" style="color:${t.cellText}">${fmtTime(slot.start)}<br>${fmtTime(slot.end)}</div>
      </td>`;
    activeDays.forEach(d => {
      const match = classes.find(c => c.start === slot.start && c.end === slot.end && c.days.includes(d));
      if (match) {
        const roomForDay = match.rooms[d];
        html += `<td style="background:${t.cell};border:3px solid #fff;">
          <div class="cell-body" style="color:${t.cellText}">${escHtml(match.code)}<br>${escHtml(roomForDay)}</div>
        </td>`;
      } else {
        html += `<td class="cell-empty" style="border:3px solid #fff;background:${t.emptyBg}"></td>`;
      }
    });
    html += '</tr>';
  });
  html += '</tbody>';

  document.getElementById('scheduleTable').innerHTML = html;
  const ps = document.getElementById('previewSection');
  ps.style.display = 'block';
  document.getElementById('dlBtn').style.background = t.swatch;
  ps.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ══════════════════════════════════════════
   DOWNLOAD
══════════════════════════════════════════ */
async function downloadSchedule() {
  const overlay = document.getElementById('loadingOverlay');
  overlay.classList.add('show');

  try {
    const captureEl = document.getElementById('captureArea');
    const tableEl = document.getElementById('scheduleTable');

    const origOverflow = captureEl.style.overflow;
    const origRadius   = captureEl.style.borderRadius;
    captureEl.style.overflow    = 'visible';
    captureEl.style.borderRadius = '0';

    await new Promise(r => setTimeout(r, 80));

    const canvas = await html2canvas(captureEl, {
      scale: 3,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      allowTaint: false,
      onclone: (clonedDoc) => {
        const clonedCapture = clonedDoc.getElementById('captureArea');
        if (clonedCapture) {
          clonedCapture.style.overflow = 'visible';
          clonedCapture.style.width = 'max-content';
        }
        const scrollWrap = clonedCapture && clonedCapture.querySelector('.table-scroll');
        if (scrollWrap) {
          scrollWrap.style.overflow = 'visible';
        }
      }
    });

    captureEl.style.overflow    = origOverflow;
    captureEl.style.borderRadius = origRadius;

    const link = document.createElement('a');
    link.download = 'class-routine.png';
    link.href = canvas.toDataURL('image/png', 1.0);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    alert('Download failed: ' + err.message);
    console.error(err);
  } finally {
    overlay.classList.remove('show');
  }
}

/* ══════════════════════════════════════════
   HELPERS
══════════════════════════════════════════ */
function fmtTime(t) {
  const [h, m] = t.split(':').map(Number);
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2,'0')}:${String(m).padStart(2,'0')} ${ampm}`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

/* ══════════════════════════════════════════
   START
══════════════════════════════════════════ */
init();