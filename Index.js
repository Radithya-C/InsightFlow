// ====================== STATE ======================
let state = JSON.parse(localStorage.getItem('mydash') || 'null') || {
  goals: [],
  lessons: [],
  projects: [],
  events: [],
  homework: [],
  savings: { goal: 0, current: 0, history: [] },
  chart: {}
};

const today = new Date();
let calendarYear = today.getFullYear();
let calendarMonth = today.getMonth();

// ====================== SAVE ======================
function save() { localStorage.setItem('mydash', JSON.stringify(state)); }

// ====================== MODAL ======================
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
});

// ====================== GREETING ======================
function initGreeting() {
  const h = new Date().getHours();
  const g = h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening';
  document.getElementById('greeting-time').textContent = g;
  document.getElementById('live-date').textContent = today.toLocaleDateString('id-ID', { weekday:'short', day:'numeric', month:'short', year:'numeric' });
}

// ====================== GOALS ======================
function addGoal() {
  const name = document.getElementById('goal-name').value.trim();
  if (!name) return;
  const pct = +document.getElementById('goal-progress').value;
  const cat = document.getElementById('goal-category').value.trim() || 'General';
  state.goals.push({ id: Date.now(), name, cat, pct });
  save(); renderGoals(); closeModal('goal-modal');
  document.getElementById('goal-name').value = '';
  document.getElementById('goal-category').value = '';
  document.getElementById('goal-progress').value = 0;
  document.getElementById('goal-pct-label').textContent = '0%';
  updateStats();
}

function renderGoals() {
  const list = document.getElementById('goals-list');
  const empty = document.getElementById('goals-empty');
  if (!state.goals.length) { list.innerHTML = ''; empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');
  list.innerHTML = state.goals.map((g,i) => `
    <div class="flex items-center gap-4 p-3 rounded-xl bg-[#13161e] border border-[#252a38] group transition-all hover:border-[rgba(201,168,76,0.2)]">
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 mb-1">
          <span class="text-sm font-medium truncate">${g.name}</span>
          <span class="tag bg-[rgba(201,168,76,0.1)] text-[#c9a84c]">${g.cat}</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${g.pct}%"></div></div>
      </div>
      <span class="font-mono text-sm gold-accent w-12 text-right">${g.pct}%</span>
      <button onclick="deleteGoal(${i})" class="text-[#6b7490] hover:text-[#e06c6c] opacity-0 group-hover:opacity-100 transition-all text-lg leading-none">×</button>
    </div>
  `).join('');
}

function deleteGoal(i) { state.goals.splice(i,1); save(); renderGoals(); updateStats(); }

// ====================== LESSONS ======================
function addLesson() {
  const name = document.getElementById('lesson-name').value.trim();
  if (!name) return;
  const date = document.getElementById('lesson-date').value;
  const notes = document.getElementById('lesson-notes').value.trim();
  const type = document.getElementById('lesson-type').value;
  state.lessons.push({ id: Date.now(), name, date, notes, type });
  save(); renderLessons(); closeModal('lesson-modal');
  document.getElementById('lesson-name').value = '';
  document.getElementById('lesson-notes').value = '';
  updateStats();
}

function renderLessons() {
  const past = document.getElementById('lesson-past');
  const next = document.getElementById('lesson-next');
  const empty = document.getElementById('lesson-empty');
  const pastLessons = state.lessons.filter(l => l.type === 'past');
  const nextLessons = state.lessons.filter(l => l.type === 'next');
  if (!state.lessons.length) { empty.style.display = 'block'; past.innerHTML = ''; next.innerHTML = ''; return; }
  empty.style.display = 'none';
  past.innerHTML = pastLessons.map((l,i) => `
    <div class="flex items-start gap-3 p-3 rounded-xl bg-[#13161e] border border-[#252a38] group">
      <div class="w-8 h-8 rounded-lg bg-[rgba(74,144,217,0.15)] flex items-center justify-center text-[#4a90d9] text-sm shrink-0 mt-0.5">✓</div>
      <div class="flex-1 min-w-0">
        <p class="text-sm font-medium">${l.name}</p>
        ${l.date ? `<p class="text-xs text-[#6b7490] mt-0.5">${formatDate(l.date)}</p>` : ''}
        ${l.notes ? `<p class="text-xs text-[#9aa0b8] mt-0.5">${l.notes}</p>` : ''}
      </div>
      <button onclick="deleteLesson(${state.lessons.indexOf(l)})" class="text-[#6b7490] hover:text-[#e06c6c] opacity-0 group-hover:opacity-100 transition-all">×</button>
    </div>
  `).join('') || '<p class="text-[#6b7490] text-sm text-center py-4">No past lessons.</p>';
  next.innerHTML = nextLessons.map((l,i) => `
    <div class="flex items-start gap-3 p-3 rounded-xl bg-[#13161e] border border-[rgba(201,168,76,0.2)] group">
      <div class="w-8 h-8 rounded-lg gold-bg flex items-center justify-center text-#0d0f14 text-sm shrink-0 mt-0.5 font-bold">→</div>
      <div class="flex-1 min-w-0">
        <p class="text-sm font-medium">${l.name}</p>
        ${l.date ? `<p class="text-xs text-[#c9a84c] mt-0.5">${formatDate(l.date)}</p>` : ''}
        ${l.notes ? `<p class="text-xs text-[#9aa0b8] mt-0.5">${l.notes}</p>` : ''}
      </div>
      <button onclick="deleteLesson(${state.lessons.indexOf(l)})" class="text-[#6b7490] hover:text-[#e06c6c] opacity-0 group-hover:opacity-100 transition-all">×</button>
    </div>
  `).join('') || '<p class="text-[#6b7490] text-sm text-center py-4">No upcoming lessons.</p>';
}

function deleteLesson(i) { state.lessons.splice(i,1); save(); renderLessons(); updateStats(); }

function switchTab(group, tab, btn) {
  if (group === 'lesson') {
    document.getElementById('lesson-past').classList.toggle('hidden', tab !== 'past');
    document.getElementById('lesson-next').classList.toggle('hidden', tab !== 'next');
  }
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ====================== PROJECTS ======================
const statusColors = { active:'#3dba85', planning:'#4a90d9', done:'#c9a84c', paused:'#6b7490' };
const statusLabels = { active:'Active', planning:'Planning', done:'Done', paused:'Paused' };

function addProject() {
  const name = document.getElementById('proj-name').value.trim();
  if (!name) return;
  const desc = document.getElementById('proj-desc').value.trim();
  const status = document.getElementById('proj-status').value;
  const pct = +document.getElementById('proj-progress').value;
  state.projects.push({ id: Date.now(), name, desc, status, pct });
  save(); renderProjects(); closeModal('project-modal');
  document.getElementById('proj-name').value = '';
  document.getElementById('proj-desc').value = '';
  document.getElementById('proj-progress').value = 0;
  document.getElementById('proj-pct-label').textContent = '0%';
}

function renderProjects() {
  const list = document.getElementById('projects-list');
  const empty = document.getElementById('projects-empty');
  if (!state.projects.length) { list.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  list.innerHTML = state.projects.map((p,i) => `
    <div class="p-4 rounded-xl bg-[#13161e] border border-[#252a38] group hover:border-[rgba(201,168,76,0.2)] transition-all">
      <div class="flex items-start justify-between mb-2">
        <span class="text-sm font-semibold">${p.name}</span>
        <div class="flex items-center gap-2">
          <span class="tag" style="background:${statusColors[p.status]}22;color:${statusColors[p.status]}">${statusLabels[p.status]}</span>
          <button onclick="deleteProject(${i})" class="text-[#6b7490] hover:text-[#e06c6c] opacity-0 group-hover:opacity-100 transition-all">×</button>
        </div>
      </div>
      ${p.desc ? `<p class="text-xs text-[#6b7490] mb-3">${p.desc}</p>` : ''}
      <div class="flex items-center gap-2">
        <div class="progress-bar flex-1"><div class="progress-fill" style="width:${p.pct}%"></div></div>
        <span class="font-mono text-xs gold-accent">${p.pct}%</span>
      </div>
    </div>
  `).join('');
}

function deleteProject(i) { state.projects.splice(i,1); save(); renderProjects(); }

// ====================== CHART ======================
function renderChart() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    days.push({ key, label: d.toLocaleDateString('en', { weekday:'short' }) });
  }

  // Count activities per day
  const goalCounts = {};
  const lessonCounts = {};
  days.forEach(d => { goalCounts[d.key] = 0; lessonCounts[d.key] = 0; });
  // Use stored activity log
  (state.activityLog || []).forEach(a => {
    if (goalCounts[a.date] !== undefined && a.type === 'goal') goalCounts[a.date]++;
    if (lessonCounts[a.date] !== undefined && a.type === 'lesson') lessonCounts[a.date]++;
  });

  const maxVal = Math.max(1, ...days.map(d => goalCounts[d.key] + lessonCounts[d.key]));
  const barsEl = document.getElementById('chart-bars');
  const labelsEl = document.getElementById('chart-labels');

  barsEl.innerHTML = days.map(d => {
    const total = goalCounts[d.key] + lessonCounts[d.key];
    const goalH = Math.round((goalCounts[d.key] / maxVal) * 100);
    const lessonH = Math.round((lessonCounts[d.key] / maxVal) * 100);
    const isToday = d.key === new Date().toISOString().split('T')[0];
    return `
      <div class="flex-1 flex flex-col items-center gap-1" style="height:100%">
        <div class="flex flex-col-reverse items-center gap-0.5 w-full" style="height:calc(100% - 20px)">
          <div class="bar w-full bg-[#c9a84c]" style="height:${goalH}%; min-height: ${goalCounts[d.key]>0?'6px':'0'}"></div>
          <div class="bar w-full bg-[#4a90d9]" style="height:${lessonH}%; min-height: ${lessonCounts[d.key]>0?'6px':'0'}"></div>
        </div>
      </div>
    `;
  }).join('');

  labelsEl.innerHTML = days.map(d => {
    const isToday = d.key === new Date().toISOString().split('T')[0];
    return `<span class="flex-1 text-center text-xs ${isToday ? 'text-[#c9a84c] font-semibold' : 'text-[#6b7490]'}">${d.label}</span>`;
  }).join('');
}

// ====================== SAVINGS ======================
function updateSavings() {
  const goal = +document.getElementById('savings-goal-input').value || state.savings.goal;
  const add = +document.getElementById('savings-add-input').value || 0;
  const note = document.getElementById('savings-note').value.trim() || 'Deposit';
  if (goal) state.savings.goal = goal;
  if (add) {
    state.savings.current += add;
    state.savings.history.push({ amount: add, note, date: new Date().toISOString().split('T')[0] });
  }
  save(); renderSavings(); closeModal('savings-modal');
  document.getElementById('savings-goal-input').value = '';
  document.getElementById('savings-add-input').value = '';
  document.getElementById('savings-note').value = '';
  updateStats();
}

function renderSavings() {
  const s = state.savings;
  const pct = s.goal > 0 ? Math.min(100, Math.round((s.current / s.goal) * 100)) : 0;
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (pct / 100) * circumference;
  document.getElementById('savings-ring').style.strokeDashoffset = offset;
  document.getElementById('savings-pct').textContent = pct + '%';
  document.getElementById('savings-pct2').textContent = pct + '%';
  document.getElementById('savings-current').textContent = formatRp(s.current);
  document.getElementById('savings-goal-display').textContent = formatRp(s.goal);
  document.getElementById('savings-bar').style.width = pct + '%';

  const hist = document.getElementById('savings-history');
  if (s.history.length) {
    hist.innerHTML = s.history.slice(-4).reverse().map(h => `
      <div class="flex justify-between items-center text-xs py-1.5 border-t border-[#252a38]">
        <span class="text-[#9aa0b8]">${h.note}</span>
        <span class="text-[#3dba85] font-mono">+${formatRp(h.amount)}</span>
      </div>
    `).join('');
  }
}

function formatRp(n) { return 'Rp ' + (n || 0).toLocaleString('id-ID'); }

// ====================== CALENDAR ======================
function renderCalendar() {
  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const label = new Date(calendarYear, calendarMonth).toLocaleDateString('en', { month:'long', year:'numeric' });
  document.getElementById('cal-month-label').textContent = label;

  const eventDates = {};
  state.events.forEach(e => {
    if (e.date) {
      const d = new Date(e.date);
      if (d.getFullYear() === calendarYear && d.getMonth() === calendarMonth) {
        eventDates[d.getDate()] = e.color || '#c9a84c';
      }
    }
  });

  const grid = document.getElementById('cal-grid');
  let html = '';
  for (let i = 0; i < firstDay; i++) html += '<div></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = d === today.getDate() && calendarMonth === today.getMonth() && calendarYear === today.getFullYear();
    const hasEvent = eventDates[d];
    html += `<div class="cal-day p-1 text-center text-xs aspect-square flex flex-col items-center justify-center
      ${isToday ? 'today' : ''} ${hasEvent ? 'has-event' : ''}"
      onclick="showDayEvents(${d})"
      style="${hasEvent ? `border-color:${hasEvent}44;background:${hasEvent}15` : ''}">
      <span class="${isToday ? 'text-[#4a90d9] font-bold' : hasEvent ? 'text-[#c9a84c] font-medium' : 'text-[#9aa0b8]'}">${d}</span>
      ${hasEvent ? `<div style="width:4px;height:4px;border-radius:50%;background:${hasEvent};margin-top:2px"></div>` : ''}
    </div>`;
  }
  grid.innerHTML = html;
  renderEventsList();
}

function renderEventsList() {
  const el = document.getElementById('events-list');
  const empty = document.getElementById('events-empty');
  const monthEvents = state.events.filter(e => {
    if (!e.date) return false;
    const d = new Date(e.date);
    return d.getFullYear() === calendarYear && d.getMonth() === calendarMonth;
  }).sort((a,b) => new Date(a.date) - new Date(b.date));
  if (!monthEvents.length) { el.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  el.innerHTML = monthEvents.map((e,i) => `
    <div class="flex items-center gap-2 p-2 rounded-lg bg-[#13161e] group">
      <div style="width:10px;height:10px;border-radius:50%;background:${e.color};flex-shrink:0"></div>
      <div class="flex-1 min-w-0">
        <p class="text-xs font-medium truncate">${e.name}</p>
        <p class="text-[10px] text-[#6b7490]">${formatDate(e.date)}</p>
      </div>
      <button onclick="deleteEvent(${state.events.indexOf(e)})" class="text-[#6b7490] hover:text-[#e06c6c] opacity-0 group-hover:opacity-100 transition-all text-sm">×</button>
    </div>
  `).join('');
}

function showDayEvents(day) {}

function addEvent() {
  const name = document.getElementById('event-name').value.trim();
  if (!name) return;
  const date = document.getElementById('event-date').value;
  const color = document.getElementById('event-color').value;
  state.events.push({ id: Date.now(), name, date, color });
  save(); renderCalendar(); closeModal('event-modal');
  document.getElementById('event-name').value = '';
  updateStats();
}

function deleteEvent(i) { state.events.splice(i,1); save(); renderCalendar(); updateStats(); }
function changeMonth(dir) {
  calendarMonth += dir;
  if (calendarMonth < 0) { calendarMonth = 11; calendarYear--; }
  if (calendarMonth > 11) { calendarMonth = 0; calendarYear++; }
  renderCalendar();
}

// ====================== HOMEWORK ======================
const hwColors = { high: '#e06c6c', medium: '#c9a84c', low: '#3dba85' };

function addHW() {
  const name = document.getElementById('hw-name').value.trim();
  if (!name) return;
  const due = document.getElementById('hw-due').value;
  const priority = document.getElementById('hw-priority').value;
  state.homework.push({ id: Date.now(), name, due, priority, done: false });
  save(); renderHW(); closeModal('hw-modal');
  document.getElementById('hw-name').value = '';
  document.getElementById('hw-due').value = '';
}

function renderHW() {
  const list = document.getElementById('hw-list');
  const empty = document.getElementById('hw-empty');
  if (!state.homework.length) { list.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  // Sort: not done first, then by priority
  const sorted = [...state.homework].sort((a,b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const p = { high:0, medium:1, low:2 };
    return p[a.priority] - p[b.priority];
  });
  list.innerHTML = sorted.map(hw => {
    const i = state.homework.indexOf(hw);
    return `
    <div class="flex items-center gap-3 p-3 rounded-xl bg-[#13161e] border border-[#252a38] group ${hw.done ? 'opacity-50' : ''} transition-all">
      <input type="checkbox" class="hw-check" ${hw.done ? 'checked' : ''} onchange="toggleHW(${i})" />
      <div class="flex-1 min-w-0">
        <p class="text-sm ${hw.done ? 'line-through text-[#6b7490]' : ''}">${hw.name}</p>
        ${hw.due ? `<p class="text-xs text-[#6b7490] mt-0.5">Due: ${formatDate(hw.due)}</p>` : ''}
      </div>
      <span class="tag" style="background:${hwColors[hw.priority]}22;color:${hwColors[hw.priority]}">${hw.priority}</span>
      <button onclick="deleteHW(${i})" class="text-[#6b7490] hover:text-[#e06c6c] opacity-0 group-hover:opacity-100 transition-all">×</button>
    </div>
  `}).join('');
}

function toggleHW(i) { state.homework[i].done = !state.homework[i].done; save(); renderHW(); }
function deleteHW(i) { state.homework.splice(i,1); save(); renderHW(); }

// ====================== STATS ======================
function updateStats() {
  const donePct = state.goals.filter(g => g.pct >= 100).length;
  document.getElementById('stat-goals').textContent = donePct;
  document.getElementById('stat-goals-total').textContent = state.goals.length;
  document.getElementById('stat-lessons').textContent = state.lessons.filter(l => l.type === 'past').length;
  const monthEvents = state.events.filter(e => {
    if (!e.date) return false;
    const d = new Date(e.date);
    return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  });
  document.getElementById('stat-events').textContent = monthEvents.length;
  document.getElementById('stat-savings').textContent = formatRp(state.savings.current);
}

// ====================== UTILS ======================
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' });
}

// ====================== SCROLL ANIMATION ======================
function initScrollObserver() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('section-visible'); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.section-hidden').forEach(el => observer.observe(el));
}

// ====================== INIT ======================
function init() {
  initGreeting();
  renderGoals();
  renderLessons();
  renderProjects();
  renderChart();
  renderSavings();
  renderCalendar();
  renderHW();
  updateStats();
  setTimeout(initScrollObserver, 50);
}

init();