document.addEventListener('DOMContentLoaded', () => {
    if (window.twemoji) twemoji.parse(document.body);

    // --- تاریخ و صفحات ---
    const dateEl = document.getElementById('live-date');
    if(dateEl) dateEl.textContent = new Date().toLocaleDateString('fa-IR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const navBtns = document.querySelectorAll('.nav-btn');
    const pages = document.querySelectorAll('.page');
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.target).classList.add('active');
        });
    });

    // --- دکمه هفته جدید ---
    const newWeekBtn = document.getElementById('new-week-btn');
    if(newWeekBtn) {
        newWeekBtn.addEventListener('click', () => {
            if(confirm('آیا مطمئنی می‌خوای هفته جدید رو شروع کنی؟ اطلاعات این هفته آرشیو میشه.')) {
                const weeklyKeys = ['novira_goal', 'novira_priorities', 'novira_timeline', 'novira_dash_tasks', 'novira_water', 'novira_health_water', 'novira_habits_table', 'novira_finances', 'novira_weekly_grid'];
                weeklyKeys.forEach(k => localStorage.removeItem(k));
                location.reload();
            }
        });
    }

    // --- سیستم ذخیره‌سازی عمومی ---
    const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
    const load = (key) => JSON.parse(localStorage.getItem(key)) || [];

    // --- داشبورد (هدف و تسک) ---
    const goalInput = document.querySelector('.goal-input');
    if(goalInput) {
        goalInput.value = localStorage.getItem('novira_goal') || '';
        goalInput.addEventListener('input', () => localStorage.setItem('novira_goal', goalInput.value));
    }

    let tasks = load('novira_dash_tasks');
    const dashTaskList = document.getElementById('dash-task-list');
    const dashProgress = document.getElementById('dash-progress');
    const dashProgressText = document.getElementById('dash-progress-text');

    const renderTasks = () => {
        if(!dashTaskList) return;
        dashTaskList.innerHTML = '';
        tasks.forEach((t, i) => {
            const li = document.createElement('li');
            li.innerHTML = `<input type="checkbox" ${t.done ? 'checked' : ''}> <span style="${t.done?'text-decoration:line-through;opacity:0.6':''}">${t.text}</span> <button class="delete-btn">×</button>`;
            li.querySelector('input').onchange = (e) => { tasks[i].done = e.target.checked; save('novira_dash_tasks', tasks); renderTasks(); };
            li.querySelector('button').onclick = () => { tasks.splice(i, 1); save('novira_dash_tasks', tasks); renderTasks(); };
            dashTaskList.appendChild(li);
        });
        const done = tasks.filter(t => t.done).length;
        const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
        if(dashProgress) dashProgress.style.width = percent + '%';
        if(dashProgressText) dashProgressText.textContent = percent + '% انجام شده';
    };

    if(document.getElementById('dash-add-task-btn')) {
        document.getElementById('dash-add-task-btn').onclick = () => {
            const val = document.getElementById('dash-task-input').value;
            if(val) { tasks.push({ text: val, done: false }); save('novira_dash_tasks', tasks); document.getElementById('dash-task-input').value = ''; renderTasks(); }
        };
        renderTasks();
    }

    // --- آب ---
    let water = parseInt(localStorage.getItem('novira_water')) || 0;
    const waterCups = document.getElementById('water-cups');
    const renderWater = () => {
        if(!waterCups) return;
        waterCups.innerHTML = '';
        for(let i=0; i<8; i++) {
            const s = document.createElement('span');
            s.className = 'cup' + (i < water ? ' active' : '');
            s.textContent = '🥛';
            s.onclick = () => { water = i + 1; localStorage.setItem('novira_water', water); renderWater(); };
            waterCups.appendChild(s);
        }
        document.getElementById('water-count').textContent = water;
    };
    renderWater();

    // --- برنامه هفتگی (تایم‌بلاکینگ) ---
    const timeline = document.getElementById('timeline');
    if(timeline) {
        const tlData = JSON.parse(localStorage.getItem('novira_timeline')) || {};
        for(let i=8; i<=23; i++) {
            const div = document.createElement('div');
            div.className = 'timeline-item';
            div.innerHTML = `<span>${i}:00</span><input type="text" data-hour="${i}" value="${tlData[i]||''}" placeholder="...">`;
            div.querySelector('input').oninput = (e) => { tlData[i] = e.target.value; localStorage.setItem('novira_timeline', JSON.stringify(tlData)); };
            timeline.appendChild(div);
        }
    }

    const priorities = JSON.parse(localStorage.getItem('novira_priorities')) || ['','',''];
    document.querySelectorAll('.priority-input').forEach((inp, i) => {
        inp.value = priorities[i];
        inp.oninput = () => { priorities[i] = inp.value; localStorage.setItem('novira_priorities', JSON.stringify(priorities)); };
    });

    // --- جدول هفتگی (شنبه تا جمعه) ---
    const weeklyGridInputs = document.querySelectorAll('.day-col input');
    if(weeklyGridInputs.length > 0) {
        const wgData = JSON.parse(localStorage.getItem('novira_weekly_grid')) || {};
        weeklyGridInputs.forEach((inp, i) => {
            inp.value = wgData[i] || '';
            inp.oninput = () => { wgData[i] = inp.value; localStorage.setItem('novira_weekly_grid', JSON.stringify(wgData)); };
        });
    }

    // --- عادت‌ها (جدول) ---
    let habits = load('novira_habits_table');
    const habitTbody = document.getElementById('habit-tbody');
    const renderHabits = () => {
        if(!habitTbody) return;
        habitTbody.innerHTML = '';
        habits.forEach((h, i) => {
            let tr = document.createElement('tr');
            tr.innerHTML = `<td>${h.name}</td>`;
            for(let d=0; d<7; d++) {
                tr.innerHTML += `<td><input type="checkbox" class="habit-check-table" data-day="${d}" ${h.days[d]?'checked':''}></td>`;
            }
            tr.innerHTML += `<td><button class="delete-btn">×</button></td>`;
            
            tr.querySelectorAll('input').forEach(inp => {
                inp.onchange = (e) => { habits[i].days[parseInt(e.target.dataset.day)] = e.target.checked; save('novira_habits_table', habits); };
            });
            tr.querySelector('.delete-btn').onclick = () => { habits.splice(i,1); save('novira_habits_table', habits); renderHabits(); };
            habitTbody.appendChild(tr);
        });
    };
    if(document.getElementById('add-habit-btn')) {
        document.getElementById('add-habit-btn').onclick = () => {
            const val = document.getElementById('habit-input').value;
            if(val) { habits.push({ name: val, days: [false,false,false,false,false,false,false] }); save('novira_habits_table', habits); document.getElementById('habit-input').value = ''; renderHabits(); }
        };
        renderHabits();
    }

    // --- اهداف (کوتاه و بلند) ---
    let shortGoals = load('novira_short_goals');
    const shortGoalList = document.getElementById('short-goal-list');
    const renderShortGoals = () => {
        if(!shortGoalList) return;
        shortGoalList.innerHTML = '';
        shortGoals.forEach((g, i) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${g}</span> <button class="delete-btn">×</button>`;
            li.querySelector('.delete-btn').onclick = () => { shortGoals.splice(i,1); save('novira_short_goals', shortGoals); renderShortGoals(); };
            shortGoalList.appendChild(li);
        });
    };
    if(document.getElementById('add-short-goal-btn')) {
        document.getElementById('add-short-goal-btn').onclick = () => {
            const val = document.getElementById('short-goal-input').value;
            if(val) { shortGoals.push(val); save('novira_short_goals', shortGoals); document.getElementById('short-goal-input').value = ''; renderShortGoals(); }
        };
        renderShortGoals();
    }

    let longGoals = load('novira_long_goals');
    const longGoalList = document.getElementById('long-goal-list');
    const renderLongGoals = () => {
        if(!longGoalList) return;
        longGoalList.innerHTML = '';
        longGoals.forEach((g, i) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${g}</span> <button class="delete-btn">×</button>`;
            li.querySelector('.delete-btn').onclick = () => { longGoals.splice(i,1); save('novira_long_goals', longGoals); renderLongGoals(); };
            longGoalList.appendChild(li);
        });
    };
    if(document.getElementById('add-long-goal-btn')) {
        document.getElementById('add-long-goal-btn').onclick = () => {
            const val = document.getElementById('long-goal-input').value;
            if(val) { longGoals.push(val); save('novira_long_goals', longGoals); document.getElementById('long-goal-input').value = ''; renderLongGoals(); }
        };
        renderLongGoals();
    }

    // --- مالی ---
    let budget = parseInt(localStorage.getItem('novira_budget')) || 0;
    if(document.getElementById('budget-input')) document.getElementById('budget-input').value = budget || '';
    if(document.getElementById('set-budget-btn')) {
        document.getElementById('set-budget-btn').onclick = () => {
            budget = parseInt(document.getElementById('budget-input').value) || 0;
            localStorage.setItem('novira_budget', budget);
            updateFinanceSummary();
        };
    }

    let finances = load('novira_finances');
    const financeList = document.getElementById('finance-list');
    const updateFinanceSummary = () => {
        if(!document.getElementById('total-income')) return;
        let inc = 0, exp = 0;
        finances.forEach(f => f.type === 'income' ? inc += Number(f.amount) : exp += Number(f.amount));
        document.getElementById('total-income').textContent = inc.toLocaleString();
        document.getElementById('total-expense').textContent = exp.toLocaleString();
        
        if(budget > 0) {
            const percent = Math.min(100, Math.round((exp / budget) * 100));
            document.getElementById('budget-progress').style.width = percent + '%';
            document.getElementById('budget-text').textContent = `${percent}% از بودجه مصرف شده`;
        }
    };
    const renderFinances = () => {
        if(!financeList) return;
        financeList.innerHTML = '';
        finances.forEach((f, i) => {
            const li = document.createElement('li');
            li.style.color = f.type === 'income' ? '#22543d' : '#822727';
            li.innerHTML = `<span>${f.desc} - ${Number(f.amount).toLocaleString()}</span> <button class="delete-btn">×</button>`;
            li.querySelector('.delete-btn').onclick = () => { finances.splice(i,1); save('novira_finances', finances); renderFinances(); updateFinanceSummary(); };
            financeList.appendChild(li);
        });
        updateFinanceSummary();
    };
    if(document.getElementById('add-finance-btn')) {
        document.getElementById('add-finance-btn').onclick = () => {
            const desc = document.getElementById('finance-desc').value;
            const amount = document.getElementById('finance-amount').value;
            if(desc && amount) {
                finances.push({ desc, amount, type: document.getElementById('finance-type').value });
                save('novira_finances', finances); renderFinances();
                document.getElementById('finance-desc').value = '';
                document.getElementById('finance-amount').value = '';
            }
        };
        renderFinances();
    }

    // --- مطالعه ---
    let studyTime = 0;
    let studyInterval = null;
    const studyDisplay = document.getElementById('study-timer-display');
    if(document.getElementById('study-timer-start')) {
        document.getElementById('study-timer-start').onclick = function() {
            if(studyInterval) {
                clearInterval(studyInterval); studyInterval = null; this.textContent = 'ادامه';
            } else {
                this.textContent = 'توقف';
                studyInterval = setInterval(() => {
                    studyTime++;
                    const m = Math.floor(studyTime/60).toString().padStart(2,'0');
                    const s = (studyTime%60).toString().padStart(2,'0');
                    studyDisplay.textContent = `${m}:${s}`;
                }, 1000);
            }
        };
        document.getElementById('study-timer-reset').onclick = () => {
            clearInterval(studyInterval); studyInterval = null; studyTime = 0; studyDisplay.textContent = '00:00'; document.getElementById('study-timer-start').textContent = 'شروع';
        };
    }

    let books = load('novira_books');
    const bookList = document.getElementById('book-list');
    const renderBooks = () => {
        if(!bookList) return;
        bookList.innerHTML = '';
        books.forEach((b, i) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${b}</span> <button class="delete-btn">×</button>`;
            li.querySelector('.delete-btn').onclick = () => { books.splice(i,1); save('novira_books', books); renderBooks(); };
            bookList.appendChild(li);
        });
    };
    if(document.getElementById('add-book-btn')) {
        document.getElementById('add-book-btn').onclick = () => {
            const val = document.getElementById('book-input').value;
            if(val) { books.push(val); save('novira_books', books); document.getElementById('book-input').value = ''; renderBooks(); }
        };
        renderBooks();
    }

    // --- سلامتی ---
    let healthWater = parseInt(localStorage.getItem('novira_health_water')) || 0;
    const healthWaterCups = document.getElementById('health-water-cups');
    const renderHealthWater = () => {
        if(!healthWaterCups) return;
        healthWaterCups.innerHTML = '';
        for(let i=0; i<8; i++) {
            const s = document.createElement('span');
            s.className = 'cup' + (i < healthWater ? ' active' : '');
            s.textContent = '🥛';
            s.onclick = () => { healthWater = i + 1; localStorage.setItem('novira_health_water', healthWater); renderHealthWater(); };
            healthWaterCups.appendChild(s);
        }
        document.getElementById('health-water-count').textContent = healthWater;
    };
    renderHealthWater();

    let workouts = load('novira_workouts');
    const workoutList = document.getElementById('workout-list');
    const renderWorkouts = () => {
        if(!workoutList) return;
        workoutList.innerHTML = '';
        workouts.forEach((w, i) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${w.type} (${w.duration} دقیقه)</span> <button class="delete-btn">×</button>`;
            li.querySelector('.delete-btn').onclick = () => { workouts.splice(i,1); save('novira_workouts', workouts); renderWorkouts(); };
            workoutList.appendChild(li);
        });
    };
    if(document.getElementById('add-workout-btn')) {
        document.getElementById('add-workout-btn').onclick = function() {
            const type = this.previousElementSibling.previousElementSibling.value;
            const dur = this.previousElementSibling.value;
            if(type && dur) {
                workouts.push({ type, duration: dur }); save('novira_workouts', workouts); renderWorkouts();
                this.previousElementSibling.previousElementSibling.value = '';
                this.previousElementSibling.value = '';
            }
        };
        renderWorkouts();
    }

    // --- ایده‌ها ---
    let ideas = load('novira_ideas');
    const ideaList = document.getElementById('idea-list');
    const renderIdeas = () => {
        if(!ideaList) return;
        ideaList.innerHTML = '';
        ideas.forEach((idea, i) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${idea}</span> <button class="delete-btn">×</button>`;
            li.querySelector('.delete-btn').onclick = () => { ideas.splice(i,1); save('novira_ideas', ideas); renderIdeas(); };
            ideaList.appendChild(li);
        });
    };
    if(document.getElementById('add-idea-btn')) {
        document.getElementById('add-idea-btn').onclick = () => {
            const val = document.getElementById('idea-input').value;
            if(val) { ideas.push(val); save('novira_ideas', ideas); document.getElementById('idea-input').value = ''; renderIdeas(); }
        };
        renderIdeas();
    }

    // --- پروژه‌ها ---
    let projects = load('novira_projects');
    const projectList = document.getElementById('project-list');
    const renderProjects = () => {
        if(!projectList) return;
        projectList.innerHTML = '';
        projects.forEach((p, i) => {
            const div = document.createElement('div');
            div.className = 'project-card';
            div.innerHTML = `<h4>${p}</h4> <button class="delete-btn">حذف</button>`;
            div.querySelector('.delete-btn').onclick = () => { projects.splice(i,1); save('novira_projects', projects); renderProjects(); };
            projectList.appendChild(div);
        });
    };
    if(document.getElementById('add-project-btn')) {
        document.getElementById('add-project-btn').onclick = () => {
            const val = document.getElementById('project-input').value;
            if(val) { projects.push(val); save('novira_projects', projects); document.getElementById('project-input').value = ''; renderProjects(); }
        };
        renderProjects();
    }

    // --- آرزوها ---
    let wishes = load('novira_wishes');
    const wishList = document.getElementById('wish-list');
    const renderWishes = () => {
        if(!wishList) return;
        wishList.innerHTML = '';
        wishes.forEach((w, i) => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${w}</span> <button class="delete-btn">×</button>`;
            li.querySelector('.delete-btn').onclick = () => { wishes.splice(i,1); save('novira_wishes', wishes); renderWishes(); };
            wishList.appendChild(li);
        });
    };
    if(document.getElementById('add-wish-btn')) {
        document.getElementById('add-wish-btn').onclick = () => {
            const val = document.getElementById('wish-input').value;
            if(val) { wishes.push(val); save('novira_wishes', wishes); document.getElementById('wish-input').value = ''; renderWishes(); }
        };
        renderWishes();
    }
});
    // --- گزارش هفتگی (آمار واقعی) ---
    const updateReports = () => {
        // 1. آمار تسک‌ها
        let tasks = JSON.parse(localStorage.getItem('novira_dash_tasks')) || [];
        let doneTasks = tasks.filter(t => t.done).length;
        let totalTasks = tasks.length;
        let taskPercent = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);
        
        let taskBar = document.getElementById('report-task-bar');
        let taskText = document.getElementById('report-task-text');
        if(taskBar) {
            taskBar.style.height = taskPercent + '%';
            taskText.textContent = taskPercent + '%';
        }

        // 2. آمار عادت‌ها
        let habits = JSON.parse(localStorage.getItem('novira_habits_table')) || [];
        let totalHabitChecks = 0;
        let totalHabitPossible = habits.length * 7;
        habits.forEach(h => {
            h.days.forEach(d => { if(d) totalHabitChecks++; });
        });
        let habitPercent = totalHabitPossible === 0 ? 0 : Math.round((totalHabitChecks / totalHabitPossible) * 100);
        let habitText = document.getElementById('report-habit-text');
        if(habitText) habitText.textContent = habitPercent + '%';

        // 3. آمار مالی
        let finances = JSON.parse(localStorage.getItem('novira_finances')) || [];
        let inc = 0, exp = 0;
        finances.forEach(f => f.type === 'income' ? inc += Number(f.amount) : exp += Number(f.amount));
        
        let incomeEl = document.getElementById('report-income');
        let expenseEl = document.getElementById('report-expense');
        if(incomeEl) incomeEl.textContent = inc.toLocaleString();
        if(expenseEl) expenseEl.textContent = exp.toLocaleString();
    };

    // اتصال به دکمه گزارش هفتگی (هر بار که کلیک شد، آمار آپدیت شه)
    const reportBtn = document.querySelector('.nav-btn[data-target="reports"]');
    if(reportBtn) {
        reportBtn.addEventListener('click', updateReports);
    }
    // برای اینکه وقتی صفحه باز شد، آمار اولیه هم لود شه
    updateReports();