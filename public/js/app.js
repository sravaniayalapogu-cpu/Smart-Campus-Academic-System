const API = '/api';

// Generic modal helpers
function openModal(id) { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

// --- PAGE 1: DASHBOARD ---
async function loadDashboard() {
  if (!document.getElementById('dash-enrollment')) return;
  try {
    const res = await fetch(`${API}/dashboard`);
    const data = await res.json();
    document.getElementById('dash-enrollment').textContent = data.totalEnrollment.toLocaleString();
    document.getElementById('dash-iot').textContent = data.iotDevicesOnline;
    document.getElementById('dash-attendance').textContent = data.attendanceRate;

    if (data.schedules?.length) {
      document.getElementById('dash-schedules').innerHTML = data.schedules.map(s => `
        <div class="list-item">
          <div>
            <div class="list-item-title">${s.course}</div>
            <div class="list-item-sub">${s.timeSlot} • ${s.room} (${s.day})</div>
          </div>
          <span class="badge badge-info">Scheduled</span>
        </div>`).join('');
    }
    if (data.alerts?.length) {
      document.getElementById('dash-alerts').innerHTML = data.alerts.map(a => {
        const cls = a.severity === 'Alert' ? 'badge-danger' : a.severity === 'Warning' ? 'badge-warning' : 'badge-success';
        return `<div class="list-item">
          <div>
            <div class="list-item-title">${a.title}</div>
            <div class="list-item-sub">${a.subtitle}</div>
          </div>
          <span class="badge ${cls}">${a.severity}</span>
        </div>`;
      }).join('');
    }
    if (data.notices?.length) {
      document.getElementById('dash-notices').innerHTML = data.notices.map(n => `
        <div class="list-item">
          <div>
            <div class="list-item-title">${n.title}</div>
            <div class="list-item-sub">${n.description}</div>
          </div>
          <span class="kpi-sub">${n.timeAgo}</span>
        </div>`).join('');
    }
  } catch (e) { console.error('Dashboard load error:', e); }
}

// --- PAGE 2: COURSES ---
async function loadCourses() {
  const grid = document.getElementById('courses-grid');
  if (!grid) return;
  try {
    const res = await fetch(`${API}/courses`);
    const courses = await res.json();
    if (courses.length) {
      grid.innerHTML = courses.map(c => `
        <div class="course-card">
          <div class="course-thumb ${c.theme || ''}">${c.tag || c.code}</div>
          <div class="course-body">
            <h3>${c.title}</h3>
            <p>${c.description}</p>
            <a href="#" class="btn btn-primary btn-sm">Open Details</a>
          </div>
        </div>`).join('');
    }
  } catch (e) { console.error(e); }
}

async function submitCourse(e) {
  e.preventDefault();
  const body = {
    code: document.getElementById('c-code').value,
    title: document.getElementById('c-title').value,
    description: document.getElementById('c-desc').value,
    tag: document.getElementById('c-code').value
  };
  await fetch(`${API}/courses`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  closeModal('courseModal');
  e.target.reset();
  loadCourses();
}

// --- PAGE 3: ATTENDANCE ---
async function loadAttendance() {
  const tbody = document.getElementById('attendance-tbody');
  if (!tbody) return;
  try {
    const res = await fetch(`${API}/attendance`);
    const records = await res.json();
    tbody.innerHTML = records.map(r => {
      const cls = r.status === 'Present' ? 'badge-success' : r.status === 'Late' ? 'badge-warning' : 'badge-danger';
      return `<tr><td>${r.time}</td><td>${r.studentName}</td><td>${r.method}</td><td><span class="badge ${cls}">${r.status}</span></td></tr>`;
    }).join('');
  } catch (e) { console.error(e); }
}

async function submitAttendance(e) {
  e.preventDefault();
  const body = {
    studentName: document.getElementById('a-name').value,
    method: document.getElementById('a-method').value,
    status: document.getElementById('a-status').value,
    session: document.getElementById('a-session').value
  };
  await fetch(`${API}/attendance`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  closeModal('attendanceModal');
  e.target.reset();
  loadAttendance();
}

// --- PAGE 4: GRADES ---
async function loadGrades() {
  const tbody = document.getElementById('grades-tbody');
  if (!tbody) return;
  try {
    const res = await fetch(`${API}/grades`);
    const data = await res.json();
    document.getElementById('sem-gpa').textContent = data.semesterGpa;
    document.getElementById('cum-gpa').textContent = data.cumulativeGpa;
    tbody.innerHTML = data.grades.map(g => {
      const cls = g.gradeLetter.startsWith('A') ? 'badge-success' : 'badge-info';
      return `<tr><td>${g.studentName}</td><td>${g.course}</td><td>${g.midterm}</td><td>${g.finalExam}</td><td>${g.total}%</td><td><span class="badge ${cls}">${g.gradeLetter}</span></td></tr>`;
    }).join('');
  } catch (e) { console.error(e); }
}

async function submitGrade(e) {
  e.preventDefault();
  const body = {
    studentName: document.getElementById('g-name').value,
    course: document.getElementById('g-course').value,
    midterm: document.getElementById('g-midterm').value,
    finalExam: document.getElementById('g-final').value
  };
  await fetch(`${API}/grades`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  closeModal('gradeModal');
  e.target.reset();
  loadGrades();
}

// --- PAGE 5: CALENDAR ---
async function loadSchedules() {
  const grid = document.getElementById('cal-body');
  if (!grid) return;
  try {
    const res = await fetch(`${API}/schedules`);
    const data = await res.json();
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const times = ['09:00', '11:00', '02:00', '04:00'];
    let html = '';
    for (const t of times) {
      html += `<div class="cal-time">${t}</div>`;
      for (const d of days) {
        const items = data.schedules.filter(s => s.day === d && s.timeSlot === t);
        const evHtml = items.map(i => `<div class="cal-event ${i.color || ''}">${i.course}<br>${i.room}</div>`).join('<div style="height:4px;"></div>');
        html += `<div class="cal-cell">${evHtml}</div>`;
      }
    }
    grid.innerHTML = html;
    const conflictBox = document.getElementById('conflict-box');
    if (data.conflicts?.length) {
      conflictBox.innerHTML = `<strong>${data.conflicts.length} Conflict Detected:</strong> ${data.conflicts[0]}`;
    } else {
      conflictBox.innerHTML = `<strong>All Clear:</strong> No room or timetable conflicts detected.`;
    }
  } catch (e) { console.error(e); }
}

async function submitSchedule(e) {
  e.preventDefault();
  const body = {
    course: document.getElementById('s-course').value,
    room: document.getElementById('s-room').value,
    day: document.getElementById('s-day').value,
    timeSlot: document.getElementById('s-time').value,
    color: document.getElementById('s-color').value
  };
  await fetch(`${API}/schedules`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  closeModal('scheduleModal');
  e.target.reset();
  loadSchedules();
}

// --- PAGE 6: RESEARCH ---
async function loadResearch() {
  const list = document.getElementById('grants-list');
  if (!list) return;
  try {
    const res = await fetch(`${API}/research`);
    const data = await res.json();
    list.innerHTML = data.grants.map(g => `
      <div class="list-item"><span>${g.title}</span><strong>$${g.amount.toLocaleString()}</strong></div>
    `).join('') + `<div class="list-item"><span class="list-item-title">Total Active Funding</span><strong style="color:#2563eb;">$${data.totalFunding.toLocaleString()}</strong></div>`;
  } catch (e) { console.error(e); }
}

async function submitGrant(e) {
  e.preventDefault();
  const body = {
    title: document.getElementById('r-title').value,
    amount: document.getElementById('r-amount').value
  };
  await fetch(`${API}/research/grants`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  closeModal('grantModal');
  e.target.reset();
  loadResearch();
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
  loadCourses();
  loadAttendance();
  loadGrades();
  loadSchedules();
  loadResearch();
});
