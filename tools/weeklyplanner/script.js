// UI elements
const scheduleGrid = document.getElementById('schedule-grid');
const timeColumn = document.getElementById('time-column');
const exportBtn = document.getElementById('export-btn');
const importInput = document.getElementById('import-input');
const calendarTitle = document.getElementById('calendar-title');
const yearInput = document.getElementById('year-input');
const weekInput = document.getElementById('week-input');
const prevWeekBtn = document.getElementById('prev-week-btn');
const nextWeekBtn = document.getElementById('next-week-btn');
const todayBtn = document.getElementById('today-btn');

// Modal elements
const modalOverlay = document.getElementById('modal-overlay');
const customPrompt = document.getElementById('custom-prompt');
const promptTitle = document.getElementById('prompt-title');
const promptInput = document.getElementById('prompt-input');
const promptOkBtn = document.getElementById('prompt-ok-btn');
const promptCancelBtn = document.getElementById('prompt-cancel-btn');
const customConfirm = document.getElementById('custom-confirm');
const confirmTitle = document.getElementById('confirm-title');
const confirmOkBtn = document.getElementById('confirm-ok-btn');
const confirmCancelBtn = document.getElementById('confirm-cancel-btn');
const customAlert = document.getElementById('custom-alert');
const alertTitle = document.getElementById('alert-title');
const alertOkBtn = document.getElementById('alert-ok-btn');

// --- State and Config ---
const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const PIXELS_PER_HOUR = 50;
const PIXELS_PER_MINUTE = PIXELS_PER_HOUR / 60;
let currentYear, currentWeek;
let events = [];
let isCreating = false;
let creationPlaceholder = null;
let creationData = {};
let isResizing = false;
let resizingEvent = null;

// --- Date Helper Functions ---
function getWeekNumber(d) {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return [d.getUTCFullYear(), weekNo];
}

function getDateOfISOWeek(w, y) {
    const simple = new Date(y, 0, 1 + (w - 1) * 7);
    const dow = simple.getDay();
    const ISOweekStart = simple;
    if (dow <= 4)
        ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
    else
        ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
    return ISOweekStart;
}

// --- Core Application Logic ---
function init() {
    // Generate static parts of the calendar
    for (let i = 0; i < 24; i++) {
        const timeLabel = document.createElement('div');
        timeLabel.className = 'time-label';
        timeLabel.textContent = `${String(i).padStart(2, '0')}:00`;
        timeColumn.appendChild(timeLabel);
    }
    days.forEach(day => {
        const dayColumn = document.createElement('div');
        dayColumn.className = 'day-column';
        dayColumn.dataset.day = day;
        dayColumn.innerHTML = `
            <div class="day-header">
                <span class="day-name">${day}</span>
                <span class="day-date"></span>
            </div>
            <div class="day-body"></div>
        `;
        scheduleGrid.appendChild(dayColumn);
    });
    
    setupEventListeners();
    
    // Set initial date to today
    const [year, week] = getWeekNumber(new Date());
    changeWeek(year, week);
}

function changeWeek(year, week) {
    currentYear = year;
    currentWeek = week;
    
    updateCalendarHeader();
    updateDayHeaders();
    loadFromLocalStorage();
    renderEvents();
}

function updateCalendarHeader() {
    calendarTitle.textContent = `KW ${currentWeek}, ${currentYear}`;
    yearInput.value = currentYear;
    weekInput.value = currentWeek;
}

function updateDayHeaders() {
    const monday = getDateOfISOWeek(currentWeek, currentYear);
    const dayHeaders = document.querySelectorAll('.day-header');
    dayHeaders.forEach((header, index) => {
        const currentDate = new Date(monday);
        currentDate.setDate(monday.getDate() + index);
        const dateEl = header.querySelector('.day-date');
        dateEl.textContent = currentDate.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
    });
}

// --- Events Rendering ---
function renderEvents() {
    document.querySelectorAll('.event').forEach(e => e.remove());
    events.forEach(event => {
        const eventEl = document.createElement('div');
        eventEl.className = 'event';
        eventEl.dataset.id = event.id;
        const top = event.startMinute * PIXELS_PER_MINUTE;
        const height = (event.endMinute - event.startMinute) * PIXELS_PER_MINUTE;
        eventEl.style.top = `${top}px`;
        eventEl.style.height = `${height}px`;

        const titleEl = document.createElement('div');
        titleEl.className = 'event-title';
        titleEl.textContent = event.title;
        const timeEl = document.createElement('div');
        timeEl.className = 'event-time';
        timeEl.textContent = `${formatTime(event.startMinute)} - ${formatTime(event.endMinute)}`;
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'event-delete';
        deleteBtn.innerHTML = '&times;';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteEvent(event.id);
        });
        
        const resizeHandle = document.createElement('div');
        resizeHandle.className = 'event-resize-handle';
        resizeHandle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            handleResizeStart(e, event);
        });

        eventEl.appendChild(titleEl);
        eventEl.appendChild(timeEl);
        eventEl.appendChild(deleteBtn);
        eventEl.appendChild(resizeHandle);
        
        const dayColumnBody = document.querySelector(`.day-column[data-day="${event.day}"] .day-body`);
        if (dayColumnBody) {
            dayColumnBody.appendChild(eventEl);
        }
    });
}

// --- Event Handlers Setup ---
function setupEventListeners() {
    scheduleGrid.addEventListener('mousedown', handleGridMouseDown);
    exportBtn.addEventListener('click', exportToJson);
    importInput.addEventListener('change', importFromJson);
    
    prevWeekBtn.addEventListener('click', () => {
        let newWeek = currentWeek - 1;
        let newYear = currentYear;
        if (newWeek < 1) {
            newYear--;
            newWeek = getWeekNumber(new Date(newYear, 11, 28))[1]; // Get last week of previous year
        }
        changeWeek(newYear, newWeek);
    });

    nextWeekBtn.addEventListener('click', () => {
        let newWeek = currentWeek + 1;
        let newYear = currentYear;
        const lastWeekOfYear = getWeekNumber(new Date(newYear, 11, 28))[1];
        if (newWeek > lastWeekOfYear) {
            newYear++;
            newWeek = 1;
        }
        changeWeek(newYear, newWeek);
    });
    
    todayBtn.addEventListener('click', () => {
        const [year, week] = getWeekNumber(new Date());
        changeWeek(year, week);
    });
    
    yearInput.addEventListener('change', () => changeWeek(Number(yearInput.value), currentWeek));
    weekInput.addEventListener('change', () => changeWeek(currentYear, Number(weekInput.value)));
}

function handleGridMouseDown(e) {
    if (e.target.closest('.event') && !e.target.classList.contains('event-delete') && !e.target.classList.contains('event-resize-handle')) {
        handleDragStart(e);
    } else if (e.target.classList.contains('day-body')) {
        handleCreationStart(e);
    }
}

// --- Event Creation Logic ---
function handleCreationStart(e) {
    e.preventDefault();
    isCreating = true;
    const dayBody = e.target;
    const rect = dayBody.getBoundingClientRect();
    const startY = e.clientY - rect.top;
    const startMinute = snapToMinutes(Math.round(startY / PIXELS_PER_MINUTE), 15);

    creationData = {
        day: dayBody.parentElement.dataset.day,
        startMinute: startMinute,
        dayBody: dayBody
    };

    creationPlaceholder = document.createElement('div');
    creationPlaceholder.className = 'event placeholder';
    creationPlaceholder.style.top = `${startMinute * PIXELS_PER_MINUTE}px`;
    creationPlaceholder.style.height = '0px';
    const timeEl = document.createElement('div');
    timeEl.className = 'event-time';
    creationPlaceholder.appendChild(timeEl);
    dayBody.appendChild(creationPlaceholder);

    document.addEventListener('mousemove', handleCreationMove);
    document.addEventListener('mouseup', handleCreationEnd);
}

function handleCreationMove(e) {
    if (!isCreating) return;
    const rect = creationData.dayBody.getBoundingClientRect();
    const currentY = e.clientY - rect.top;
    const startPixel = creationData.startMinute * PIXELS_PER_MINUTE;
    const height = Math.max(0, currentY - startPixel);
    
    const duration = snapToMinutes(Math.round(height / PIXELS_PER_MINUTE), 15);
    const snappedHeight = duration * PIXELS_PER_MINUTE;

    creationPlaceholder.style.height = `${snappedHeight}px`;

    const endMinute = creationData.startMinute + duration;
    const timeEl = creationPlaceholder.querySelector('.event-time');
    if (timeEl) {
        timeEl.textContent = `${formatTime(creationData.startMinute)} - ${formatTime(endMinute)}`;
    }
}

function handleCreationEnd(e) {
    if (!isCreating) return;
    isCreating = false;
    document.removeEventListener('mousemove', handleCreationMove);
    document.removeEventListener('mouseup', handleCreationEnd);

    const height = parseFloat(creationPlaceholder.style.height);
    const duration = Math.round(height / PIXELS_PER_MINUTE);

    if (duration < 15) {
        creationPlaceholder.remove();
        creationPlaceholder = null;
        return;
    }
    
    showPrompt('Titel für den neuen Termin:', 'Neuer Termin', (title) => {
        creationPlaceholder.remove();
        creationPlaceholder = null;
        if (title) {
            const newEvent = {
                id: Date.now(),
                title,
                day: creationData.day,
                startMinute: creationData.startMinute,
                endMinute: creationData.startMinute + duration
            };
            events.push(newEvent);
            saveAndRender();
        }
    });
}

// --- Event Manipulation ---
function deleteEvent(id) {
    showConfirm('Möchtest du diesen Termin wirklich löschen?', (confirmed) => {
        if (confirmed) {
            events = events.filter(event => event.id !== id);
            saveAndRender();
        }
    });
}

// --- Event Resizing Logic ---
function handleResizeStart(e, eventData) {
    e.preventDefault();
    isResizing = true;
    resizingEvent = {
        element: document.querySelector(`.event[data-id='${eventData.id}']`),
        data: eventData
    };
    resizingEvent.element.classList.add('dragging');

    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
}

function handleResizeMove(e) {
    if (!isResizing || !resizingEvent) return;
    
    const dayBody = resizingEvent.element.parentElement;
    const rect = dayBody.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    
    const eventTop = resizingEvent.data.startMinute * PIXELS_PER_MINUTE;
    let newHeight = Math.max(0, mouseY - eventTop);

    let newDuration = snapToMinutes(Math.round(newHeight / PIXELS_PER_MINUTE), 15);
    if (newDuration < 15) newDuration = 15;

    resizingEvent.element.style.height = `${newDuration * PIXELS_PER_MINUTE}px`;

    const timeEl = resizingEvent.element.querySelector('.event-time');
    if (timeEl) {
        timeEl.textContent = `${formatTime(resizingEvent.data.startMinute)} - ${formatTime(resizingEvent.data.startMinute + newDuration)}`;
    }
}

function handleResizeEnd(e) {
    if (!isResizing || !resizingEvent) return;
    
    document.removeEventListener('mousemove', handleResizeMove);
    document.removeEventListener('mouseup', handleResizeEnd);

    const finalHeight = parseFloat(resizingEvent.element.style.height);
    const finalDuration = Math.round(finalHeight / PIXELS_PER_MINUTE);

    resizingEvent.data.endMinute = resizingEvent.data.startMinute + finalDuration;
    
    resizingEvent.element.classList.remove('dragging');
    isResizing = false;
    resizingEvent = null;

    saveAndRender();
}

// --- Drag & Drop Logic ---
let draggedEvent = null;
let startMinuteOffset = 0;

function handleDragStart(e) {
    e.preventDefault();
    draggedEvent = e.target.closest('.event');
    const eventData = events.find(ev => ev.id == draggedEvent.dataset.id);
    if (!eventData) return;
    draggedEvent.classList.add('dragging');
    const rect = draggedEvent.getBoundingClientRect();
    startMinuteOffset = ((e.clientY - rect.top) / PIXELS_PER_MINUTE);
    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);
}

function handleDragMove(e) {
    if (!draggedEvent) return;
    const currentDayColumn = e.target.closest('.day-column');
    if (!currentDayColumn) return;

    const dayBody = currentDayColumn.querySelector('.day-body');
    const rect = dayBody.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const eventData = events.find(ev => ev.id == draggedEvent.dataset.id);
    if(!eventData) return;
    const duration = eventData.endMinute - eventData.startMinute;
    let newStartMinuteRaw = Math.round((y / PIXELS_PER_MINUTE) - startMinuteOffset);

    let newStartMinute = snapToMinutes(newStartMinuteRaw, 15);
    
    newStartMinute = Math.max(0, Math.min(1440 - duration, newStartMinute));
    draggedEvent.style.top = `${newStartMinute * PIXELS_PER_MINUTE}px`;
    const timeEl = draggedEvent.querySelector('.event-time');
    if (timeEl) {
        timeEl.textContent = `${formatTime(newStartMinute)} - ${formatTime(newStartMinute + duration)}`;
    }
    if (draggedEvent.parentElement !== dayBody) {
        dayBody.appendChild(draggedEvent);
    }
}

function handleDragEnd(e) {
    if (!draggedEvent) return;
    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);

    const eventData = events.find(ev => ev.id == draggedEvent.dataset.id);
    if (!eventData) {
        draggedEvent.classList.remove('dragging');
        draggedEvent = null;
        return;
    }

    const newDayColumn = draggedEvent.closest('.day-column');
    if (!newDayColumn) {
         draggedEvent.classList.remove('dragging');
         draggedEvent = null;
         renderEvents();
         return;
    }
    const newDay = newDayColumn.dataset.day;
    const yPos = parseFloat(draggedEvent.style.top) || 0;
    
    let finalStartMinute = snapToMinutes(Math.round(yPos / PIXELS_PER_MINUTE), 15);
    const duration = eventData.endMinute - eventData.startMinute;
    
    eventData.day = newDay;
    eventData.startMinute = finalStartMinute;
    eventData.endMinute = finalStartMinute + duration;
    
    draggedEvent.classList.remove('dragging');
    draggedEvent = null;
    saveAndRender();
}

// --- Helper & Utility Functions ---
const snapToMinutes = (minutes, interval) => {
    return Math.round(minutes / interval) * interval;
};

function formatTime(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function saveAndRender() {
    saveToLocalStorage();
    renderEvents();
}

// --- Data Persistence ---
function saveToLocalStorage() {
    const key = `schedule_${currentYear}_${currentWeek}`;
    localStorage.setItem(key, JSON.stringify(events));
}

function loadFromLocalStorage() {
    const key = `schedule_${currentYear}_${currentWeek}`;
    const storedEvents = localStorage.getItem(key);
    if (storedEvents) {
        events = JSON.parse(storedEvents);
        events.forEach(ev => ev.id = Number(ev.id));
    } else {
        events = [];
    }
}

function exportToJson() {
    const yearSchedule = {
        year: currentYear,
        schedule: {}
    };
    const maxWeek = getWeekNumber(new Date(currentYear, 11, 28))[1];
    for (let week = 1; week <= maxWeek; week++) {
        const key = `schedule_${currentYear}_${week}`;
        const storedEvents = localStorage.getItem(key);
        if (storedEvents) {
            const weeklyEvents = JSON.parse(storedEvents);
            if (weeklyEvents.length > 0) {
                yearSchedule.schedule[week] = weeklyEvents;
            }
        }
    }

    if (Object.keys(yearSchedule.schedule).length === 0) {
        showAlert(`Für das Jahr ${currentYear} wurden keine Termine zum Exportieren gefunden.`);
        return;
    }

    const dataStr = JSON.stringify(yearSchedule, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Plan_${currentYear}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importFromJson(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const importedData = JSON.parse(event.target.result);
            if (importedData.year && importedData.schedule) {
                 showConfirm(`Möchtest du wirklich alle Termine für das Jahr ${importedData.year} importieren? Bestehende Termine in diesem Jahr werden überschrieben.`, (confirmed) => {
                    if (confirmed) {
                        for (const week in importedData.schedule) {
                            if (Object.hasOwnProperty.call(importedData.schedule, week)) {
                                const weeklyEvents = importedData.schedule[week];
                                const key = `schedule_${importedData.year}_${week}`;
                                // Ensure IDs are numbers
                                weeklyEvents.forEach(ev => ev.id = Number(ev.id));
                                localStorage.setItem(key, JSON.stringify(weeklyEvents));
                            }
                        }
                        // Refresh the view to the imported year and the current week number
                        changeWeek(importedData.year, currentWeek);
                        showAlert(`Zeitplan für ${importedData.year} erfolgreich importiert!`);
                    }
                });
            } else {
                throw new Error('Invalid format');
            }
        } catch (err) {
            showAlert('Fehler: Die Datei hat ein ungültiges Format.');
        }
    };
    reader.readAsText(file);
    e.target.value = null;
}

// --- Modal Functions ---
function showPrompt(title, defaultValue, callback) {
    modalOverlay.classList.remove('hidden');
    customPrompt.classList.remove('hidden');
    promptTitle.textContent = title;
    promptInput.value = defaultValue;
    promptInput.focus();
    promptInput.select();

    const close = (value) => {
        modalOverlay.classList.add('hidden');
        customPrompt.classList.add('hidden');
        promptOkBtn.onclick = null;
        promptCancelBtn.onclick = null;
        promptInput.onkeydown = null;
        callback(value);
    };

    promptOkBtn.onclick = () => close(promptInput.value);
    promptCancelBtn.onclick = () => close(null);
    promptInput.onkeydown = (e) => {
        if (e.key === 'Enter') close(promptInput.value);
        if (e.key === 'Escape') close(null);
    };
}

function showConfirm(title, callback) {
    modalOverlay.classList.remove('hidden');
    customConfirm.classList.remove('hidden');
    confirmTitle.textContent = title;

    const close = (value) => {
        modalOverlay.classList.add('hidden');
        customConfirm.classList.add('hidden');
        confirmOkBtn.onclick = null;
        confirmCancelBtn.onclick = null;
        callback(value);
    };

    confirmOkBtn.onclick = () => close(true);
    confirmCancelBtn.onclick = () => close(false);
}

function showAlert(title) {
    modalOverlay.classList.remove('hidden');
    customAlert.classList.remove('hidden');
    alertTitle.textContent = title;
    
    const close = () => {
        modalOverlay.classList.add('hidden');
        customAlert.classList.add('hidden');
        alertOkBtn.onclick = null;
    };
    alertOkBtn.onclick = () => close();
}

init();
