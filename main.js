const DAYS_KR = ['일', '월', '화', '수', '목', '금', '토'];
const MONTHS_KR = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

const STATUS_LABEL = { SOLD_OUT: '매진', AVAILABLE: '예매가능', CANCELLED: '취소', TBA: '미정' };
const TYPE_LABEL = { tour: '투어', festival: '페스티벌', special: '특별공연', 'member-only': '회원한정', online: '온라인' };

const MIN_YEAR = 2018;
const MIN_MONTH = 7; // 0-indexed, August

let currentYear, currentMonth;

function pillClass(event) {
  if (event.status === 'CANCELLED') return 'pill-cancelled';
  if (event.type === 'tour') return 'pill-tour';
  return `pill-${event.type}`;
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  const dow = new Date(dateStr).getDay();
  return `${y}년 ${parseInt(m)}월 ${parseInt(d)}일 (${DAYS_KR[dow]})`;
}

function eventsForDate(dateStr) {
  return EVENTS.filter(e => e.date === dateStr);
}

function buildEventCard(event, index) {
  const cls = pillClass(event);
  const statusCls = `status-${event.status.toLowerCase()}`;
  return `
    <div class="event-card ${cls}" data-idx="${index}">
      <div class="event-card-header">
        <span class="type-badge">${TYPE_LABEL[event.type] || event.type}</span>
      </div>
      <div class="event-name">${event.tourName}</div>
      <div class="event-meta">
        <span class="event-venue">${event.venue}</span>
        <span class="event-location">${event.city}${event.country !== 'Japan' ? `, ${event.country}` : ''}</span>
      </div>
      <a class="event-link" href="${event.detailUrl}" target="_blank" rel="noopener">상세 페이지 ↗</a>
    </div>`;
}

function showDetail(dateStr) {
  const events = eventsForDate(dateStr);
  const panel = document.getElementById('detailPanel');
  const empty = document.getElementById('detailEmpty');
  const content = document.getElementById('detailContent');

  if (events.length === 0) {
    empty.hidden = false;
    content.hidden = true;
    empty.querySelector('p').textContent = `${formatDate(dateStr)} — 공연 없음`;
    return;
  }

  empty.hidden = true;
  content.hidden = false;
  content.innerHTML = `
    <div class="detail-date">${formatDate(dateStr)}</div>
    ${events.map((e, i) => buildEventCard(e, i)).join('')}`;
  panel.classList.add('is-open');
}

function renderCalendar(year, month) {
  currentYear = year;
  currentMonth = month;

  document.getElementById('calLabel').textContent = `${year}년 ${MONTHS_KR[month]}`;

  const grid = document.getElementById('calGrid');
  grid.innerHTML = '';

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  for (let i = 0; i < firstDay; i++) {
    grid.insertAdjacentHTML('beforeend', '<div class="day-cell day-empty"></div>');
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const events = eventsForDate(dateStr);
    const isToday = dateStr === todayStr;
    const dow = (firstDay + d - 1) % 7;
    const isSun = dow === 0;
    const isSat = dow === 6;

    const cell = document.createElement('div');
    cell.className = `day-cell${isToday ? ' day-today' : ''}${isSun ? ' day-sun' : ''}${isSat ? ' day-sat' : ''}${events.length ? ' day-has-events' : ''}`;
    cell.dataset.date = dateStr;

    let html = `<span class="day-num">${d}</span>`;
    if (events.length) {
      html += '<div class="event-dots">';
      const MAX_DOTS = 3;
      events.slice(0, MAX_DOTS).forEach(e => {
        html += `<span class="dot-small ${pillClass(e)}" title="${e.tourName}"></span>`;
      });
      if (events.length > MAX_DOTS) {
        html += `<span class="dot-more">+${events.length - MAX_DOTS}</span>`;
      }
      html += '</div>';
      if (events.length <= 2) {
        events.forEach(e => {
          html += `<div class="event-pill-mini ${pillClass(e)}${e.status === 'CANCELLED' ? ' is-cancelled' : ''}">${e.city}</div>`;
        });
      }
    }
    cell.innerHTML = html;

    cell.addEventListener('click', () => {
      document.querySelectorAll('.day-cell.is-selected').forEach(el => el.classList.remove('is-selected'));
      cell.classList.add('is-selected');
      showDetail(dateStr);
    });

    grid.appendChild(cell);
  }
}

let currentView = 'month';

function pillColor(event) {
  if (event.status === 'CANCELLED') return 'var(--cancelled)';
  if (event.type === 'tour') return 'var(--tour)';
  const map = { festival: 'var(--festival)', special: 'var(--special)', 'member-only': 'var(--member-only)', online: 'var(--online)' };
  return map[event.type] || 'var(--text-dim)';
}

function buildMiniCal(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const wrap = document.createElement('div');
  wrap.className = 'mini-cal';

  let html = `<div class="mini-cal-header">${MONTHS_KR[month]}</div>`;
  html += `<div class="mini-cal-dow"><span>일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span></div>`;
  html += `<div class="mini-cal-grid">`;

  for (let i = 0; i < firstDay; i++) {
    html += `<span class="mini-day mini-empty"></span>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const events = eventsForDate(dateStr);
    const dow = (firstDay + d - 1) % 7;
    let cls = 'mini-day';
    if (dateStr === todayStr) cls += ' mini-today';
    if (dow === 0) cls += ' mini-sun';
    if (dow === 6) cls += ' mini-sat';

    let cellStyle = '';
    if (events.length) {
      const color = pillColor(events[0]);
      cellStyle = `style="background:${color}22; box-shadow:inset 0 -3px 0 ${color};"`;
    }

    html += `<span class="${cls}" data-date="${dateStr}" ${cellStyle}>
      <span class="mini-day-num">${d}</span>
    </span>`;
  }

  html += `</div>`;
  wrap.innerHTML = html;

  wrap.querySelectorAll('.mini-day[data-date]').forEach(el => {
    el.addEventListener('click', () => {
      const dateStr = el.dataset.date;
      const [y, m] = dateStr.split('-').map(Number);
      currentYear = y;
      currentMonth = m - 1;
      setView('month');
      renderCalendar(currentYear, currentMonth);
      setTimeout(() => {
        const cell = document.querySelector(`.day-cell[data-date="${dateStr}"]`);
        if (cell) {
          document.querySelectorAll('.day-cell.is-selected').forEach(c => c.classList.remove('is-selected'));
          cell.classList.add('is-selected');
        }
        showDetail(dateStr);
      }, 0);
    });
  });

  return wrap;
}

function renderYearView(year) {
  document.getElementById('yearLabel').textContent = `${year}년`;
  const grid = document.getElementById('yearGrid');
  grid.innerHTML = '';
  for (let m = 0; m < 12; m++) {
    grid.appendChild(buildMiniCal(year, m));
  }
}

function updateNavButtons() {
  const atMin = currentYear === MIN_YEAR && currentMonth <= MIN_MONTH;
  const atMinYear = currentYear <= MIN_YEAR;
  document.getElementById('prevBtn').disabled = atMin;
  document.getElementById('prevYearBtn').disabled = atMinYear;
  document.getElementById('prevYearBtn2').disabled = atMinYear;
}

function setView(view) {
  currentView = view;
  const calEl = document.getElementById('mainCalendar');
  const yearEl = document.getElementById('mainYear');
  const monthBtn = document.getElementById('viewMonthBtn');
  const yearBtn = document.getElementById('viewYearBtn');

  if (view === 'month') {
    calEl.style.display = '';
    yearEl.style.display = 'none';
    monthBtn.classList.add('active');
    yearBtn.classList.remove('active');
  } else {
    calEl.style.display = 'none';
    yearEl.style.display = '';
    monthBtn.classList.remove('active');
    yearBtn.classList.add('active');
    renderYearView(currentYear);
  }
}

function init() {
  const today = new Date();

  const futureEvent = EVENTS.find(e => e.date >= today.toISOString().slice(0, 10) && e.status !== 'CANCELLED');
  if (futureEvent) {
    const [y, m] = futureEvent.date.split('-').map(Number);
    currentYear = y;
    currentMonth = m - 1;
  } else {
    currentYear = today.getFullYear();
    currentMonth = today.getMonth();
  }

  renderCalendar(currentYear, currentMonth);
  updateNavButtons();

  document.getElementById('prevBtn').addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    if (currentYear === MIN_YEAR && currentMonth < MIN_MONTH) { currentMonth = MIN_MONTH; currentYear = MIN_YEAR; }
    renderCalendar(currentYear, currentMonth);
    updateNavButtons();
  });

  document.getElementById('nextBtn').addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    renderCalendar(currentYear, currentMonth);
    updateNavButtons();
  });

  document.getElementById('prevYearBtn').addEventListener('click', () => {
    currentYear--;
    if (currentYear === MIN_YEAR && currentMonth < MIN_MONTH) currentMonth = MIN_MONTH;
    renderCalendar(currentYear, currentMonth);
    updateNavButtons();
  });

  document.getElementById('nextYearBtn').addEventListener('click', () => {
    currentYear++;
    renderCalendar(currentYear, currentMonth);
    updateNavButtons();
  });

  document.getElementById('prevYearBtn2').addEventListener('click', () => {
    if (currentYear <= MIN_YEAR) return;
    currentYear--;
    renderYearView(currentYear);
    updateNavButtons();
  });

  document.getElementById('nextYearBtn2').addEventListener('click', () => {
    currentYear++;
    renderYearView(currentYear);
    updateNavButtons();
  });

  document.getElementById('viewMonthBtn').addEventListener('click', () => setView('month'));
  document.getElementById('viewYearBtn').addEventListener('click', () => setView('year'));
}

document.addEventListener('DOMContentLoaded', init);
