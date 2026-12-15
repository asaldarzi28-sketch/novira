document.addEventListener('DOMContentLoaded', () => {
    if (window.twemoji) twemoji.parse(document.body);

    // ورود
    const enterBtn = document.getElementById('enter-btn');
    const welcome = document.getElementById('welcome-screen');
    const app = document.getElementById('app');
    if(localStorage.getItem('novira_entered') === 'yes') { welcome.classList.add('hidden'); app.classList.remove('hidden'); }
    enterBtn.addEventListener('click', () => { localStorage.setItem('novira_entered', 'yes'); welcome.classList.add('hidden'); app.classList.remove('hidden'); });

    const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
    const load = (key) => JSON.parse(localStorage.getItem(key)) || [];

    // --- مدیریت ماه ---
    let currentMonth = parseInt(localStorage.getItem('novira_current_month')) || 1;
    const monthLabel = document.getElementById('current-month-label');
    const updateMonthUI = () => {
        if(monthLabel) monthLabel.textContent = `ماه ${currentMonth}`;
        localStorage.setItem('novira_current_month', currentMonth);
    };
    updateMonthUI();

    document.getElementById('prev-month-btn').addEventListener('click', () => {
        if(currentMonth > 1) { currentMonth--; updateMonthUI(); refreshAll(); }
    });
    document.getElementById('next-month-btn').addEventListener('click', () => {
        currentMonth++; updateMonthUI(); refreshAll();
    });
    document.getElementById('new-month-btn').addEventListener('click', () => {
        currentMonth++; updateMonthUI(); refreshAll();
        alert(`ماه ${currentMonth} شروع شد!`);
    });

    // --- هفته‌ها و تم ---
    let currentWeek = '1';
    const weekBtns = document.querySelectorAll('.week-btn');
    const updateTheme = (week) => app.setAttribute('data-theme', 'week' + week);
    weekBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            weekBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentWeek = btn.dataset.week;
            updateTheme(currentWeek);
            renderDayGrid(currentDay);
            loadDayNote(currentDay);
            renderHabits();
        });
    });

    // --- بخش‌ها ---
    const menuBtns = document.querySelectorAll('.menu-btn');
    const sections = document.querySelectorAll('.section');
    menuBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            menuBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.section).classList.add('active');
        });
    });

    // --- روزها ---
    let currentDay = 0;
    const dayBtns = document.querySelectorAll('.day-btn');
    const dayGrid = document.getElementById('day-grid');
    const dayNote = document.getElementById('day-note');

    const hoursList = [5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,0,1,2,3,4];

    const renderDayGrid = (day) => {
        dayGrid.innerHTML = '';
        const key = `month${currentMonth}_week${currentWeek}_day${day}_hours`;
        const savedHours = JSON.parse(localStorage.getItem(key)) || {};
        hoursList.forEach(hour => {
            const row = document.createElement('div');
            row.className = 'hour-row';
            const time = hour.toString().padStart(2, '0') + ':00';
            row.innerHTML = `<span>${time}</span><input type="text" data-hour="${hour}" value="${savedHours[hour] || ''}" placeholder="برنامه...">`;
            row.querySelector('input').addEventListener('input', (e) => {
                savedHours[hour] = e.target.value;
                localStorage.setItem(key, JSON.stringify(savedHours));
            });
            dayGrid.appendChild(row);
        });
    };
    const loadDayNote = (day) => {
        const key = `month${currentMonth}_week${currentWeek}_day${day}_note`;
        dayNote.value = localStorage.getItem(key) || '';
    };
    dayNote.addEventListener('input', () => {
        const key = `month${currentMonth}_week${currentWeek}_day${currentDay}_note`;
        localStorage.setItem(key, dayNote.value);
    });
    dayBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            dayBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentDay = parseInt(btn.dataset.day);
            renderDayGrid(currentDay);
            loadDayNote(currentDay);
        });
    });

    // --- عادت‌ها ---
    const habitTbody = document.getElementById('habit-tbody');
    const habitStats = document.getElementById('habit-stats');
    const renderHabits = () => {
        const key = `month${currentMonth}_habits_week${currentWeek}`;
        const habits = JSON.parse(localStorage.getItem(key)) || [];
        habitTbody.innerHTML = '';
        let totalChecks = 0;
        habits.forEach((h, i) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${h.name}</td>`;
            h.days.forEach((d, di) => {
                tr.innerHTML += `<td><input type="checkbox" class="habit-check" data-day="${di}" ${d?'checked':''}></td>`;
                if(d) totalChecks++;
            });
            tr.innerHTML += `<td><button class="delete-btn">×</button></td>`;
            tr.querySelectorAll('.habit-check').forEach(cb => {
                cb.addEventListener('change', (e) => { h.days[parseInt(e.target.dataset.day)] = e.target.checked; save(key, habits); renderHabits(); });
            });
            tr.querySelector('.delete-btn').addEventListener('click', () => { habits.splice(i, 1); save(key, habits); renderHabits(); });
            habitTbody.appendChild(tr);
        });
        const totalPossible = habits.length * 7;
        const percent = totalPossible ? Math.round((totalChecks / totalPossible) * 100) : 0;
        habitStats.innerHTML = `<div class="stat-card">تعداد عادت‌ها: ${habits.length}</div><div class="stat-card">پیشرفت هفته: ${percent}%</div>`;
    };
    document.getElementById('add-habit-btn').addEventListener('click', () => {
        const key = `month${currentMonth}_habits_week${currentWeek}`;
        const habits = JSON.parse(localStorage.getItem(key)) || [];
        const val = document.getElementById('habit-input').value.trim();
        if(val) { habits.push({ name: val, days: [false,false,false,false,false,false,false] }); save(key, habits); document.getElementById('habit-input').value = ''; renderHabits(); }
    });

    // --- تایمر ---
    let timerTime = 25 * 60;
    let timerInterval = null;
    const timerDisplay = document.getElementById('timer-display');
    const timerStart = document.getElementById('timer-start');
    const timerReset = document.getElementById('timer-reset');
    const updateTimer = () => {
        const m = Math.floor(timerTime / 60).toString().padStart(2, '0');
        const s = (timerTime % 60).toString().padStart(2, '0');
        timerDisplay.textContent = `${m}:${s}`;
    };
    timerStart.addEventListener('click', () => {
        if(timerInterval) { clearInterval(timerInterval); timerInterval = null; timerStart.textContent = 'ادامه'; }
        else {
            timerStart.textContent = 'توقف';
            timerInterval = setInterval(() => {
                if(timerTime > 0) { timerTime--; updateTimer(); }
                else { clearInterval(timerInterval); timerInterval = null; timerStart.textContent = 'شروع'; alert('زمان تمرکز تمام شد!'); }
            }, 1000);
        }
    });
    timerReset.addEventListener('click', () => {
        clearInterval(timerInterval); timerInterval = null; timerTime = 25 * 60; updateTimer(); timerStart.textContent = 'شروع';
    });

    // --- اهداف ---
    const goalList = document.getElementById('goal-list');
    const goalStats = document.getElementById('goal-stats');
    const renderGoals = () => {
        const key = `month${currentMonth}_goals`;
        const goals = JSON.parse(localStorage.getItem(key)) || [];
        goalList.innerHTML = '';
        goals.forEach((g, i) => {
            const li = document.createElement('li');
            const badgeClass = g.priority === 'high' ? 'priority-high' : g.priority === 'medium' ? 'priority-medium' : 'priority-low';
            const badgeText = g.priority === 'high' ? 'فوری' : g.priority === 'medium' ? 'متوسط' : 'عادی';
            li.innerHTML = `<span>${g.text}</span> <span class="priority-badge ${badgeClass}">${badgeText}</span> <button class="delete-btn">×</button>`;
            li.querySelector('.delete-btn').addEventListener('click', () => { goals.splice(i, 1); save(key, goals); renderGoals(); });
            goalList.appendChild(li);
        });
        goalStats.innerHTML = `<div class="stat-card">تعداد اهداف: ${goals.length}</div>`;
    };
    document.getElementById('add-goal-btn').addEventListener('click', () => {
        const key = `month${currentMonth}_goals`;
        const goals = JSON.parse(localStorage.getItem(key)) || [];
        const val = document.getElementById('goal-input').value.trim();
        const priority = document.getElementById('goal-priority').value;
        if(val) { goals.push({ text: val, priority }); save(key, goals); document.getElementById('goal-input').value = ''; renderGoals(); }
    });

    // --- مالی ---
    const financeList = document.getElementById('finance-list');
    const financeSummary = document.getElementById('finance-summary');
    const renderFinances = () => {
        const key = `month${currentMonth}_finances`;
        const finances = JSON.parse(localStorage.getItem(key)) || [];
        financeList.innerHTML = '';
        let inc = 0, exp = 0;
        finances.forEach((f, i) => {
            if(f.type === 'income') inc += Number(f.amount); else exp += Number(f.amount);
            const li = document.createElement('li');
            li.style.color = f.type === 'income' ? '#3e7a55' : '#c0392b';
            li.innerHTML = `<span>${f.desc} (${f.category}) - ${Number(f.amount).toLocaleString()}</span> <button class="delete-btn">×</button>`;
            li.querySelector('.delete-btn').addEventListener('click', () => { finances.splice(i, 1); save(key, finances); renderFinances(); });
            financeList.appendChild(li);
        });
        financeSummary.innerHTML = `<div class="stat-card" style="color:#3e7a55;">درآمد: ${inc.toLocaleString()}</div><div class="stat-card" style="color:#c0392b;">هزینه: ${exp.toLocaleString()}</div>`;
    };
    document.getElementById('add-finance-btn').addEventListener('click', () => {
        const key = `month${currentMonth}_finances`;
        const finances = JSON.parse(localStorage.getItem(key)) || [];
        const desc = document.getElementById('finance-desc').value.trim();
        const amount = document.getElementById('finance-amount').value.trim();
        const type = document.getElementById('finance-type').value;
        const category = document.getElementById('finance-category').value;
        if(desc && amount) { finances.push({ desc, amount, type, category }); save(key, finances); document.getElementById('finance-desc').value = ''; document.getElementById('finance-amount').value = ''; renderFinances(); }
    });

    // --- یادداشت‌ها ---
    const noteCards = document.getElementById('note-cards');
    const renderNotes = () => {
        const key = `month${currentMonth}_notes_cards`;
        const notes = JSON.parse(localStorage.getItem(key)) || [];
        noteCards.innerHTML = '';
        notes.forEach((note, i) => {
            const card = document.createElement('div');
            card.className = 'note-card';
            card.innerHTML = `<h4>${note.title}</h4><textarea>${note.body}</textarea><div class="note-footer"><span>${note.date}</span><button class="delete-btn">×</button></div>`;
            card.querySelector('textarea').addEventListener('input', (e) => { notes[i].body = e.target.value; save(key, notes); });
            card.querySelector('.delete-btn').addEventListener('click', () => { notes.splice(i, 1); save(key, notes); renderNotes(); });
            noteCards.appendChild(card);
        });
    };
    document.getElementById('add-note-btn').addEventListener('click', () => {
        const key = `month${currentMonth}_notes_cards`;
        const notes = JSON.parse(localStorage.getItem(key)) || [];
        const title = document.getElementById('note-title-input').value.trim();
        if(title) { notes.push({ title, body: '', date: new Date().toLocaleDateString('fa-IR') }); save(key, notes); document.getElementById('note-title-input').value = ''; renderNotes(); }
    });

    // --- رفرش کامل ---
    const refreshAll = () => {
        renderDayGrid(currentDay);
        loadDayNote(currentDay);
        renderHabits();
        renderGoals();
        renderFinances();
        renderNotes();
    };

    // رندر اولیه
    refreshAll();
});