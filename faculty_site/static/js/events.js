const calendarGrid = document.getElementById('calendarGrid');

if (calendarGrid) {
  const elements = {
    sourceStrip: document.getElementById('eventsSourceStrip'),
    metrics: document.getElementById('eventsMetrics'),
    monthLabel: document.getElementById('calendarMonthLabel'),
    prev: document.getElementById('calendarPrev'),
    next: document.getElementById('calendarNext'),
    selectedDateLabel: document.getElementById('selectedDateLabel'),
    selectedDayEvents: document.getElementById('selectedDayEvents'),
    upcomingEventsList: document.getElementById('upcomingEventsList'),
    announcementGrid: document.getElementById('announcementGrid'),
    timeline: document.getElementById('semesterTimeline')
  };

  const state = {
    data: null,
    entries: [],
    calendarEntries: [],
    announcements: [],
    selectedDate: null,
    currentMonth: null,
    minMonth: null,
    maxMonth: null
  };

  const monthFormatter = new Intl.DateTimeFormat('en-NG', {
    month: 'long',
    year: 'numeric'
  });

  const longDateFormatter = new Intl.DateTimeFormat('en-NG', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const shortDateFormatter = new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  function toDate(isoDate) {
    const [year, month, day] = isoDate.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function dateKey(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function startOfMonth(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  function addMonths(date, months) {
    return new Date(date.getFullYear(), date.getMonth() + months, 1);
  }

  function addDays(date, days) {
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return new Date(next.getFullYear(), next.getMonth(), next.getDate());
  }

  function todayDate() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function compareDates(left, right) {
    return left.getTime() - right.getTime();
  }

  function sameDay(left, right) {
    return dateKey(left) === dateKey(right);
  }

  function sameMonth(left, right) {
    return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth();
  }

  function slugify(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function toneClass(value) {
    return `tone-${slugify(value)}`;
  }

  function resolveSource(entry) {
    return state.data?.sources?.[entry.source] || null;
  }

  function startDate(entry) {
    return toDate(entry.startDate);
  }

  function endDate(entry) {
    return toDate(entry.endDate || entry.startDate);
  }

  function occursOn(entry, date) {
    return compareDates(date, startDate(entry)) >= 0 && compareDates(date, endDate(entry)) <= 0;
  }

  function sortEntries(entries) {
    return [...entries].sort((left, right) => {
      const byStart = compareDates(startDate(left), startDate(right));
      if (byStart !== 0) return byStart;

      const byEnd = compareDates(endDate(left), endDate(right));
      if (byEnd !== 0) return byEnd;

      return left.title.localeCompare(right.title);
    });
  }

  function formatDateRange(entry) {
    const start = startDate(entry);
    const end = endDate(entry);

    if (sameDay(start, end)) {
      return shortDateFormatter.format(start);
    }

    if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
      return `${shortDateFormatter.format(start)} - ${end.getDate()} ${end.toLocaleString('en-NG', { month: 'short' })} ${end.getFullYear()}`;
    }

    return `${shortDateFormatter.format(start)} - ${shortDateFormatter.format(end)}`;
  }

  function firstEventLabel(entries) {
    if (!entries.length) return '';
    const label = entries[0].title;
    return label.length > 34 ? `${label.slice(0, 31)}...` : label;
  }

  function renderSourceStrip() {
    const sources = state.data.sources;
    const meta = state.data.meta;

    elements.sourceStrip.innerHTML = '';

    ['calendarPage', 'calendarPdf'].forEach(key => {
      const source = sources[key];
      if (!source) return;

      const link = document.createElement('a');
      link.className = 'events-source-link';
      link.href = source.url;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = source.label;
      elements.sourceStrip.appendChild(link);
    });

    const verified = document.createElement('div');
    verified.className = 'events-source-note';
    verified.textContent = `Last verified: ${meta.lastVerified}`;
    elements.sourceStrip.appendChild(verified);

    const timezone = document.createElement('div');
    timezone.className = 'events-source-note';
    timezone.textContent = `Timezone: ${meta.timezone}`;
    elements.sourceStrip.appendChild(timezone);
  }

  function renderMetrics() {
    const metrics = [
      { value: state.data.meta.session, label: 'Academic session' },
      { value: `${state.calendarEntries.length}`, label: 'Calendar entries' },
      { value: `${state.announcements.length}`, label: 'Official highlights' },
      { value: state.data.meta.lastVerified, label: 'Verified on' }
    ];

    elements.metrics.innerHTML = '';

    metrics.forEach(metric => {
      const card = document.createElement('div');
      card.className = 'events-metric';
      card.innerHTML = `
        <div class="events-metric-value">${metric.value}</div>
        <div class="events-metric-label">${metric.label}</div>
      `;
      elements.metrics.appendChild(card);
    });
  }

  function createEventCard(entry, compact = false) {
    const source = resolveSource(entry);
    const card = document.createElement('article');
    card.className = `event-card ${compact ? 'event-card-compact' : ''}`;

    const metaBits = [formatDateRange(entry)];
    if (entry.location) metaBits.push(entry.location);

    card.innerHTML = `
      <div class="event-card-topline">
        <span class="event-badge ${toneClass(entry.category)}">${entry.category}</span>
        <span class="event-stream ${entry.stream === 'announcement' ? 'tone-partnership' : 'tone-academic'}">
          ${entry.stream === 'announcement' ? 'Announcement' : 'Calendar'}
        </span>
      </div>
      <h4 class="event-card-title">${entry.title}</h4>
      <div class="event-card-meta">${metaBits.join(' | ')}</div>
      <p class="event-card-summary">${entry.summary}</p>
    `;

    if (source) {
      const link = document.createElement('a');
      link.className = 'event-card-link';
      link.href = source.url;
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = `Open ${source.label}`;
      card.appendChild(link);
    }

    return card;
  }

  function renderSelectedDay() {
    elements.selectedDateLabel.textContent = longDateFormatter.format(state.selectedDate);
    const matches = sortEntries(state.entries.filter(entry => occursOn(entry, state.selectedDate)));

    elements.selectedDayEvents.innerHTML = '';

    if (!matches.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'No official event is listed for this date. Use the month controls to explore nearby dates.';
      elements.selectedDayEvents.appendChild(empty);
      return;
    }

    matches.forEach(entry => elements.selectedDayEvents.appendChild(createEventCard(entry)));
  }

  function renderUpcoming() {
    const upcoming = sortEntries(
      state.entries.filter(entry => compareDates(endDate(entry), state.selectedDate) >= 0)
    ).slice(0, 6);

    elements.upcomingEventsList.innerHTML = '';

    if (!upcoming.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'There are no more events after this point in the current dataset.';
      elements.upcomingEventsList.appendChild(empty);
      return;
    }

    upcoming.forEach(entry => elements.upcomingEventsList.appendChild(createEventCard(entry, true)));
  }

  function renderAnnouncements() {
    elements.announcementGrid.innerHTML = '';

    state.announcements.forEach(entry => {
      const card = document.createElement('article');
      card.className = 'event-spotlight-card';
      const source = resolveSource(entry);

      card.innerHTML = `
        <div class="event-card-topline">
          <span class="event-badge ${toneClass(entry.category)}">${entry.category}</span>
          <span class="spotlight-date">${formatDateRange(entry)}</span>
        </div>
        <h3 class="spotlight-title">${entry.title}</h3>
        <div class="spotlight-location">${entry.location || 'Godfrey Okoye University, Enugu'}</div>
        <p class="spotlight-summary">${entry.summary}</p>
      `;

      if (source) {
        const link = document.createElement('a');
        link.className = 'event-card-link';
        link.href = source.url;
        link.target = '_blank';
        link.rel = 'noreferrer';
        link.textContent = `Read ${source.label}`;
        card.appendChild(link);
      }

      elements.announcementGrid.appendChild(card);
    });
  }

  function renderTimeline() {
    const importantCategories = new Set(['Academic', 'Ceremony', 'Examination', 'Holiday']);
    const pivot = toDate(state.data.meta.defaultDate);
    const timelineItems = sortEntries(
      state.calendarEntries.filter(entry =>
        importantCategories.has(entry.category) && compareDates(endDate(entry), pivot) >= 0
      )
    ).slice(0, 12);

    elements.timeline.innerHTML = '';

    timelineItems.forEach(entry => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'timeline-item';
      item.innerHTML = `
        <span class="event-badge ${toneClass(entry.category)}">${entry.category}</span>
        <span class="timeline-date">${formatDateRange(entry)}</span>
        <span class="timeline-title">${entry.title}</span>
      `;

      item.addEventListener('click', () => {
        state.selectedDate = startDate(entry);
        state.currentMonth = startOfMonth(state.selectedDate);
        renderCalendar();
        renderSelectedDay();
        renderUpcoming();
      });

      elements.timeline.appendChild(item);
    });
  }

  function renderCalendar() {
    elements.monthLabel.textContent = monthFormatter.format(state.currentMonth);
    calendarGrid.innerHTML = '';

    const monthStart = startOfMonth(state.currentMonth);
    const gridStart = addDays(monthStart, -monthStart.getDay());

    for (let index = 0; index < 42; index += 1) {
      const day = addDays(gridStart, index);
      const dayEntries = sortEntries(state.entries.filter(entry => occursOn(entry, day)));

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'calendar-day';

      if (!sameMonth(day, state.currentMonth)) button.classList.add('is-outside');
      if (sameDay(day, state.selectedDate)) button.classList.add('is-selected');

      const today = todayDate();
      if (sameDay(day, today)) button.classList.add('is-today');
      if (dayEntries.length) button.classList.add('has-events');

      const topEntry = dayEntries[0];
      const moreCount = Math.max(dayEntries.length - 1, 0);

      button.innerHTML = `
        <div class="calendar-day-num">${day.getDate()}</div>
        <div class="calendar-day-title">${firstEventLabel(dayEntries)}</div>
        <div class="calendar-day-footer">
          ${topEntry ? `<span class="calendar-pill ${toneClass(topEntry.category)}">${topEntry.category}</span>` : '<span class="calendar-pill is-empty">Open</span>'}
          ${moreCount ? `<span class="calendar-more">+${moreCount} more</span>` : ''}
        </div>
      `;

      button.addEventListener('click', () => {
        state.selectedDate = day;
        if (!sameMonth(day, state.currentMonth)) {
          state.currentMonth = startOfMonth(day);
        }
        renderCalendar();
        renderSelectedDay();
        renderUpcoming();
      });

      calendarGrid.appendChild(button);
    }

    elements.prev.disabled = compareDates(state.currentMonth, state.minMonth) <= 0;
    elements.next.disabled = compareDates(state.currentMonth, state.maxMonth) >= 0;
  }

  async function initEventsPage() {
    try {
      const response = await fetch('/api/events');
      if (!response.ok) throw new Error('Failed to load events');

      const data = await response.json();
      const calendarEntries = data.events.map(entry => ({ ...entry, stream: 'calendar' }));
      const announcements = data.announcements.map(entry => ({ ...entry, stream: 'announcement' }));
      const entries = sortEntries([...calendarEntries, ...announcements]);

      state.data = data;
      state.calendarEntries = calendarEntries;
      state.announcements = announcements;
      state.entries = entries;

      const firstMonth = startOfMonth(startDate(entries[0]));
      const lastMonth = startOfMonth(endDate(entries[entries.length - 1]));
      const browserToday = todayDate();
      const earliest = startDate(entries[0]);
      const latest = endDate(entries[entries.length - 1]);
      const defaultDate = compareDates(browserToday, earliest) >= 0 && compareDates(browserToday, latest) <= 0
        ? browserToday
        : toDate(data.meta.defaultDate);

      state.minMonth = firstMonth;
      state.maxMonth = lastMonth;
      state.selectedDate = defaultDate;
      state.currentMonth = startOfMonth(defaultDate);

      if (compareDates(state.currentMonth, state.minMonth) < 0) {
        state.currentMonth = state.minMonth;
        state.selectedDate = startDate(entries[0]);
      }

      if (compareDates(state.currentMonth, state.maxMonth) > 0) {
        state.currentMonth = state.maxMonth;
        state.selectedDate = endDate(entries[entries.length - 1]);
      }

      renderSourceStrip();
      renderMetrics();
      renderAnnouncements();
      renderTimeline();
      renderCalendar();
      renderSelectedDay();
      renderUpcoming();

      elements.prev.addEventListener('click', () => {
        const previousMonth = addMonths(state.currentMonth, -1);
        if (compareDates(previousMonth, state.minMonth) < 0) return;
        state.currentMonth = previousMonth;
        renderCalendar();
      });

      elements.next.addEventListener('click', () => {
        const nextMonth = addMonths(state.currentMonth, 1);
        if (compareDates(nextMonth, state.maxMonth) > 0) return;
        state.currentMonth = nextMonth;
        renderCalendar();
      });
    } catch (error) {
      const errorMessage = 'Unable to load the official events data right now.';

      [
        elements.sourceStrip,
        elements.metrics,
        calendarGrid,
        elements.selectedDayEvents,
        elements.upcomingEventsList,
        elements.announcementGrid,
        elements.timeline
      ].forEach(target => {
        if (!target) return;
        target.innerHTML = `<div class="empty-state">${errorMessage}</div>`;
      });

      elements.monthLabel.textContent = 'Unavailable';
      elements.selectedDateLabel.textContent = 'Unavailable';
    }
  }

  initEventsPage();
}
