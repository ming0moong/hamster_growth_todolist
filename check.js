
    const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
    const TUTORIAL_STEPS = [
      { emoji: '🐹', title: '햄스터를 키워봐!', body: '할 일을 추가하고 체크하면 햄찌가 경험치를 먹고 자라요.\n작은 할 일 하나도 충분해!' },
      { emoji: '🥕', title: '오늘의 먹이 목록', body: '오늘 해야 할 일을 먹이처럼 넣어줘.\n완료 체크하면 햄찌가 냠냠하고 성장해.' },
      { emoji: '🔁', title: '루틴으로 습관 만들기', body: '자주 하는 일은 요일별 루틴으로 저장해.\n날짜에 맞는 루틴만 자동으로 채워줘.' },
      { emoji: '⭐', title: '레벨업 확인하기', body: '완료한 할 일이 많을수록 레벨이 올라가고\n햄찌 모습도 점점 화려해져.' },
      { emoji: '🪞', title: '미완료도 돌아보기', body: '못 한 일은 미완료 돌아보기에서 다시 볼 수 있어.\n반성도 하고, 내일로 보내기도 해보자.' }
    ];

    let currentDate = new Date();
    let displayMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    let todos = [];
    let dragStartIndex = null;
    let tutorialIndex = 0;
    let selectedRoutineDays = [false, false, false, false, false, false, false];

    function formatKey(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    function formatDisplayDate(date) {
      return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2,'0')}.${String(date.getDate()).padStart(2,'0')}`;
    }

    function getTodosForKey(key) {
      try {
        const raw = localStorage.getItem(`todos:${key}`);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    function saveTodosForKey(key, value) {
      localStorage.setItem(`todos:${key}`, JSON.stringify(value));
    }

    function getRoutines() {
      try {
        const raw = localStorage.getItem('hamster:routines');
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    function saveRoutines(list) {
      localStorage.setItem('hamster:routines', JSON.stringify(list));
    }

    function calculateTotalCompleted() {
      let total = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('todos:')) {
          total += getTodosForKey(key.replace('todos:', '')).filter(item => item && item.completed).length;
        }
      }
      return total;
    }

    function calculateLevel(totalCompleted) {
      let level = 1;
      let need = 5;
      let exp = totalCompleted;
      while (exp >= need) {
        exp -= need;
        level += 1;
        need = level * 5;
      }
      return { level, currentExp: exp, nextNeed: need };
    }

    function getEvolution(level) {
      if (level >= 20) return { icon: '🐹🌈', name: '궁극 햄찌', state: '무지개 오라를 두른 전설 햄찌' };
      if (level >= 15) return { icon: '🐹🔥', name: '불꽃 햄찌', state: '열정이 펄펄 타오르는 햄찌' };
      if (level >= 10) return { icon: '🐹🚀', name: '우주 햄찌', state: '할 일을 먹고 우주까지 간 햄찌' };
      if (level >= 7) return { icon: '🐹👑', name: '왕관 햄찌', state: '습관의 왕이 된 햄찌' };
      if (level >= 5) return { icon: '🐹🕶', name: '프로 햄찌', state: '제법 능숙하게 루틴을 먹는 햄찌' };
      if (level >= 3) return { icon: '🐹📚', name: '공부 햄찌', state: '꾸준함을 배우는 성장형 햄찌' };
      return { icon: '🐹', name: '아기 햄찌', state: '오늘도 한 입씩 성장 중' };
    }

    function getHamsterTalk() {
      const lines = [
        '오늘도 작은 성취 하나부터 ✨',
        '작은 체크도 엄청 큰 성장!',
        '오늘은 몇 개나 완료할 수 있을까?',
        '하나씩 해내면 습관이 돼!',
        '못 한 일도 괜찮아, 다시 해보자.'
      ];
      return lines[Math.floor(Math.random() * lines.length)];
    }

    function updateHeader() {
      const total = calculateTotalCompleted();
      const levelInfo = calculateLevel(total);
      const evo = getEvolution(levelInfo.level);
      const percent = Math.max(0, Math.min(100, Math.round((levelInfo.currentExp / levelInfo.nextNeed) * 100)));

      document.getElementById('hamsterIcon').textContent = evo.icon;
      document.getElementById('hamsterName').textContent = evo.name;
      document.getElementById('hamsterState').textContent = evo.state;
      document.getElementById('hamsterTalk').textContent = getHamsterTalk();
      document.getElementById('levelBadge').textContent = `Lv.${levelInfo.level}`;
      document.getElementById('levelDesc').textContent = evo.state;
      document.getElementById('doneCount').textContent = `완료 ${total}개`;
      document.getElementById('xpFill').style.width = `${percent}%`;
      document.getElementById('xpText').textContent = `${levelInfo.currentExp} / ${levelInfo.nextNeed} XP`;
    }

    function triggerHamsterAnim() {
      const hamster = document.getElementById('hamsterIcon');
      hamster.classList.remove('shake');
      void hamster.offsetWidth;
      hamster.classList.add('shake');
    }

    function loadTodos() {
      const key = formatKey(currentDate);
      todos = getTodosForKey(key);
      document.getElementById('selectedDateLabel').textContent = formatDisplayDate(currentDate);
      document.getElementById('todayLabel').textContent = `${WEEKDAYS[currentDate.getDay()]}요일`;
      renderTodos();
    }

    function persistCurrentTodos() {
      saveTodosForKey(formatKey(currentDate), todos);
    }

    function addTodo(textFromQuick = null) {
      const input = document.getElementById('todoInput');
      const text = (textFromQuick || input.value).trim();
      if (!text) return;
      todos.push({ text, completed: false, source: 'manual' });
      persistCurrentTodos();
      if (!textFromQuick) input.value = '';
      renderTodos();
      renderCalendar();
    }

    function quickAdd(text) {
      addTodo(text);
    }

    function toggleTodo(index) {
      const before = !!todos[index].completed;
      todos[index].completed = !todos[index].completed;
      persistCurrentTodos();
      if (!before && todos[index].completed) triggerHamsterAnim();
      updateHeader();
      renderTodos();
      renderCalendar();
    }

    function deleteTodo(index) {
      todos.splice(index, 1);
      persistCurrentTodos();
      updateHeader();
      renderTodos();
      renderCalendar();
    }

    function clearCompleted() {
      todos = todos.filter(t => !t.completed);
      persistCurrentTodos();
      updateHeader();
      renderTodos();
      renderCalendar();
    }

    function copyPendingToTomorrow() {
      const pending = todos.filter(t => !t.completed);
      if (!pending.length) {
        alert('내일로 보낼 미완료 항목이 없어!');
        return;
      }
      const tomorrow = new Date(currentDate);
      tomorrow.setDate(currentDate.getDate() + 1);
      const key = formatKey(tomorrow);
      const tomorrowTodos = getTodosForKey(key);
      const existing = new Set(tomorrowTodos.map(t => t.text));
      pending.forEach(item => {
        if (!existing.has(item.text)) {
          tomorrowTodos.push({ text: item.text, completed: false, source: item.source || 'copied' });
        }
      });
      saveTodosForKey(key, tomorrowTodos);
      renderCalendar();
      alert('미완료 항목을 내일 먹이로 옮겼어 📅');
    }

    function moveTodo(fromIndex, toIndex) {
      if (fromIndex === toIndex) return;
      const item = todos.splice(fromIndex, 1)[0];
      todos.splice(toIndex, 0, item);
      persistCurrentTodos();
      renderTodos();
    }

    function renderTodos() {
      const list = document.getElementById('todoList');
      list.innerHTML = '';
      const done = todos.filter(t => t.completed).length;
      const pending = todos.length - done;
      document.getElementById('todaySummary').textContent = `완료 ${done} / ${todos.length}`;
      document.getElementById('pendingSummary').textContent = `남은 일 ${pending}개`;

      if (!todos.length) {
        list.innerHTML = '<li class="empty">아직 오늘 할 일이 없어 🐹</li>';
        return;
      }

      todos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = 'todo-item' + (todo.completed ? ' completed' : '');
        li.draggable = true;

        li.addEventListener('dragstart', () => {
          dragStartIndex = index;
          li.classList.add('dragging');
        });
        li.addEventListener('dragend', () => li.classList.remove('dragging'));
        li.addEventListener('dragover', (e) => e.preventDefault());
        li.addEventListener('drop', (e) => {
          e.preventDefault();
          if (dragStartIndex !== null) moveTodo(dragStartIndex, index);
          dragStartIndex = null;
        });

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = !!todo.completed;
        checkbox.addEventListener('change', () => toggleTodo(index));

        const main = document.createElement('div');
        main.className = 'todo-main';

        const text = document.createElement('div');
        text.className = 'todo-text';
        text.textContent = todo.text;

        const meta = document.createElement('div');
        meta.className = 'todo-meta';
        const sourceTag = document.createElement('span');
        sourceTag.className = 'tag ' + (todo.source === 'routine' ? 'routine' : (todo.completed ? 'done' : 'pending'));
        sourceTag.textContent = todo.source === 'routine' ? '루틴' : (todo.completed ? '완료' : '직접 추가');
        meta.appendChild(sourceTag);
        if (!todo.completed) {
          const pendingTag = document.createElement('span');
          pendingTag.className = 'tag pending';
          pendingTag.textContent = '미완료';
          meta.appendChild(pendingTag);
        }

        const del = document.createElement('button');
        del.className = 'delete-btn';
        del.textContent = '🗑';
        del.addEventListener('click', () => deleteTodo(index));

        main.appendChild(text);
        main.appendChild(meta);
        li.appendChild(checkbox);
        li.appendChild(main);
        li.appendChild(del);
        list.appendChild(li);
      });
    }

    function applyRoutinesToCurrentDate(showNotice = false) {
      const weekday = currentDate.getDay();
      const routines = getRoutines().filter(r => Array.isArray(r.days) && r.days[weekday]);
      if (!routines.length) {
        if (showNotice) alert('오늘 자동으로 들어올 루틴이 없어!');
        return;
      }
      const existing = new Set(todos.map(t => t.text));
      let added = 0;
      routines.forEach(r => {
        if (!existing.has(r.text)) {
          todos.push({ text: r.text, completed: false, source: 'routine' });
          added += 1;
        }
      });
      if (added > 0) {
        persistCurrentTodos();
        renderTodos();
        renderCalendar();
      }
      if (showNotice) alert(added > 0 ? `루틴 ${added}개를 자동으로 채웠어 🔁` : '이미 오늘 목록에 다 들어가 있어!');
    }

    function ensureRoutineAppliedForDate() {
      loadTodos();
      const before = todos.length;
      applyRoutinesToCurrentDate(false);
      if (todos.length !== before) loadTodos();
    }

    function renderWeekdayButtons() {
      const wrap = document.getElementById('weekdayButtons');
      wrap.innerHTML = '';
      WEEKDAYS.forEach((day, idx) => {
        const btn = document.createElement('button');
        btn.className = 'day-chip' + (selectedRoutineDays[idx] ? ' active' : '');
        btn.textContent = day;
        btn.onclick = () => {
          selectedRoutineDays[idx] = !selectedRoutineDays[idx];
          renderWeekdayButtons();
        };
        wrap.appendChild(btn);
      });
    }

    function setAllDays(value) {
      selectedRoutineDays = selectedRoutineDays.map(() => value);
      renderWeekdayButtons();
    }

    function addRoutine() {
      const input = document.getElementById('routineInput');
      const text = input.value.trim();
      if (!text) return;
      if (!selectedRoutineDays.some(Boolean)) {
        alert('요일을 하나 이상 선택해줘!');
        return;
      }
      const routines = getRoutines();
      routines.push({ id: Date.now(), text, days: [...selectedRoutineDays] });
      saveRoutines(routines);
      input.value = '';
      setAllDays(false);
      renderRoutineList();
      applyRoutinesToCurrentDate(false);
      loadTodos();
    }

    function deleteRoutine(id) {
      const routines = getRoutines().filter(r => r.id !== id);
      saveRoutines(routines);
      renderRoutineList();
    }

    function renderRoutineList() {
      const list = document.getElementById('routineList');
      const routines = getRoutines();
      list.innerHTML = '';
      if (!routines.length) {
        list.innerHTML = '<li class="empty">아직 저장된 루틴이 없어. 반복 습관을 하나 만들어봐!</li>';
        return;
      }
      routines.forEach(r => {
        const li = document.createElement('li');
        const left = document.createElement('div');
        const name = document.createElement('div');
        name.className = 'routine-name';
        name.textContent = r.text;
        const days = document.createElement('div');
        days.className = 'routine-days';
        days.textContent = r.days.every(Boolean) ? '매일' : WEEKDAYS.filter((_, idx) => r.days[idx]).join(' · ');
        left.appendChild(name);
        left.appendChild(days);
        const btn = document.createElement('button');
        btn.className = 'delete-btn';
        btn.textContent = '🗑';
        btn.onclick = () => deleteRoutine(r.id);
        li.appendChild(left);
        li.appendChild(btn);
        list.appendChild(li);
      });
    }

    function renderCalendar() {
      const grid = document.getElementById('calendar');
      grid.innerHTML = '';
      document.getElementById('monthTitle').textContent = `${displayMonth.getFullYear()}년 ${displayMonth.getMonth()+1}월`;
      WEEKDAYS.forEach(d => {
        const wd = document.createElement('div');
        wd.className = 'weekday';
        wd.textContent = d;
        grid.appendChild(wd);
      });
      const first = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), 1);
      const startDay = first.getDay();
      const lastDate = new Date(displayMonth.getFullYear(), displayMonth.getMonth()+1, 0).getDate();
      for (let i = 0; i < startDay; i++) {
        const blank = document.createElement('div');
        blank.className = 'day-cell empty';
        grid.appendChild(blank);
      }
      for (let day = 1; day <= lastDate; day++) {
        const date = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day);
        const cell = document.createElement('button');
        cell.className = 'day-cell';
        cell.textContent = day;
        const key = formatKey(date);
        const dayTodos = getTodosForKey(key);
        const done = dayTodos.filter(t => t.completed).length;
        const ratio = dayTodos.length ? done / dayTodos.length : 0;
        if (ratio >= 0.7) cell.style.background = '#e3f5e7';
        else if (ratio >= 0.3) cell.style.background = '#fff3dd';
        else if (ratio > 0) cell.style.background = '#ffe7ea';
        if (date.toDateString() === new Date().toDateString()) cell.classList.add('today');
        if (date.toDateString() === currentDate.toDateString()) cell.classList.add('selected');
        cell.onclick = () => {
          currentDate = date;
          ensureRoutineAppliedForDate();
          renderCalendar();
          toggleCalendar(false);
        };
        grid.appendChild(cell);
      }
    }

    function toggleCalendar(force) {
      const panel = document.getElementById('calendarPanel');
      const show = typeof force === 'boolean' ? force : !panel.classList.contains('show');
      panel.classList.toggle('show', show);
    }

    function changeMonth(delta) {
      displayMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth() + delta, 1);
      renderCalendar();
    }

    function goToday() {
      currentDate = new Date();
      displayMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      ensureRoutineAppliedForDate();
      renderCalendar();
      toggleCalendar(false);
    }

    function showReflection() {
      const section = document.getElementById('reflectSection');
      const content = document.getElementById('reflectContent');
      const groups = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('todos:')) {
          const dateKey = key.replace('todos:', '');
          const items = getTodosForKey(dateKey).filter(t => !t.completed);
          if (items.length) groups.push({ dateKey, items });
        }
      }
      groups.sort((a,b) => a.dateKey < b.dateKey ? 1 : -1);
      content.innerHTML = '';
      if (!groups.length) {
        content.innerHTML = '<div class="empty">남아 있는 미완료 항목이 없어. 오늘을 꽤 잘 보냈네 ✨</div>';
      } else {
        groups.forEach(group => {
          const wrap = document.createElement('div');
          wrap.className = 'reflect-group';
          const title = document.createElement('div');
          title.className = 'reflect-date';
          title.textContent = group.dateKey;
          wrap.appendChild(title);
          group.items.forEach(item => {
            const div = document.createElement('div');
            div.className = 'reflect-item';
            div.textContent = `▫ ${item.text}`;
            wrap.appendChild(div);
          });
          content.appendChild(wrap);
        });
      }
      section.style.display = 'block';
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function hideReflection() {
      document.getElementById('reflectSection').style.display = 'none';
    }

    function toggleRoutineForm() {
      const wrap = document.getElementById('routineFormWrap');
      const show = !wrap.classList.contains('show');
      wrap.classList.toggle('show', show);
      document.getElementById('routineToggleBtn').textContent = show ? '루틴 닫기' : '루틴 열기';
    }

    function showTutorial(force = false) {
      if (!force && localStorage.getItem('hamster:tutorialSeen') === 'yes') return;
      tutorialIndex = 0;
      renderTutorial();
      document.getElementById('tutorialModal').classList.add('show');
    }

    function renderTutorial() {
      const step = TUTORIAL_STEPS[tutorialIndex];
      document.getElementById('tutorialStep').textContent = `${tutorialIndex + 1} / ${TUTORIAL_STEPS.length}`;
      document.getElementById('tutorialEmoji').textContent = step.emoji;
      document.getElementById('tutorialTitle').textContent = step.title;
      document.getElementById('tutorialBody').textContent = step.body;
      document.getElementById('tutorialNextBtn').textContent = tutorialIndex === TUTORIAL_STEPS.length - 1 ? '시작하기' : '다음';
    }

    function nextTutorial() {
      if (tutorialIndex < TUTORIAL_STEPS.length - 1) {
        tutorialIndex += 1;
        renderTutorial();
      } else {
        localStorage.setItem('hamster:tutorialSeen', 'yes');
        document.getElementById('tutorialModal').classList.remove('show');
      }
    }

    function prevTutorial() {
      if (tutorialIndex > 0) {
        tutorialIndex -= 1;
        renderTutorial();
      }
    }

    async function saveImage() {
      const total = calculateTotalCompleted();
      const levelInfo = calculateLevel(total);
      const evo = getEvolution(levelInfo.level);
      const done = todos.filter(t => t.completed).length;
      const percent = todos.length ? Math.round((done / todos.length) * 100) : 0;
      document.getElementById('storyHamster').textContent = evo.icon;
      document.getElementById('storyDate').textContent = formatDisplayDate(currentDate);
      document.getElementById('storyLevel').textContent = `Lv.${levelInfo.level} · ${evo.name}`;
      document.getElementById('storyPercent').textContent = `${percent}% 완료`;
      document.getElementById('storyFooter').textContent = done === todos.length && todos.length > 0 ? '오늘도 잘 해냈어 ✨' : '작은 체크도 충분히 의미 있어 🐹';
      document.getElementById('storyTodos').textContent = todos.length
        ? todos.map(t => `${t.completed ? '✔' : '▫'} ${t.text}`).join('\n')
        : '오늘 기록한 할 일이 아직 없어 🐹';
      try {
        const canvas = await html2canvas(document.getElementById('storyCapture'), { scale: 2, useCORS: true, backgroundColor: null });
        const link = document.createElement('a');
        link.download = `${formatKey(currentDate)}-hamster-growth.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } catch (e) {
        alert('이미지 저장 중 오류가 났어 😢');
      }
    }

    async function registerServiceWorker() {
      if (!('serviceWorker' in navigator)) return;
      try {
        await navigator.serviceWorker.register('./service-worker.js');
      } catch (e) {
        console.error('sw fail', e);
      }
    }

    function init() {
      updateHeader();
      renderWeekdayButtons();
      renderRoutineList();
      ensureRoutineAppliedForDate();
      renderCalendar();
      document.getElementById('todoInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTodo();
      });
      showTutorial(false);
      registerServiceWorker();
    }

    init();
  