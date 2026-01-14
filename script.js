document.addEventListener('DOMContentLoaded', function() {
  // [Loading Screen]
  setTimeout(() => document.getElementById('loading-screen').classList.add('hide'), 1000);

  // [Theme Toggle]
  const themeToggle = document.getElementById('theme-toggle');
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    themeToggle.checked = true;
  }
  themeToggle.addEventListener('input', () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  });

  // [Modal Control]
  const taskModal = document.getElementById('task-modal');
  const addTaskBtn = document.getElementById('add-task-btn');
  const taskForm = document.getElementById('task-form');
  const closeBtn = taskForm.querySelector('.close-btn');
  let editTaskId = null;

  addTaskBtn.addEventListener('click', () => showTaskModal());
  closeBtn.addEventListener('click', hideTaskModal);
  taskModal.addEventListener('click', e => { if (e.target === taskModal) hideTaskModal(); });

  // [LocalStorage]
  let tasks = JSON.parse(localStorage.getItem('todoTasks') || '[]');
  function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
    updateTaskCounter();
  }

  function updateTaskCounter() {
    const activeCount = tasks.filter(t => !t.done).length;
    document.getElementById('active-count').textContent = activeCount;
  }

  // [Render Tasks]
  function renderTasks(filter = '') {
    const container = document.getElementById('todo-list');
    container.innerHTML = '';
    let filtered = filter ? tasks.filter(t => t.title.toLowerCase().includes(filter.toLowerCase())) : tasks;

    filtered.forEach((task, idx) => {
      const el = document.createElement('div');
      el.className = `todo-task${task.done ? ' todo-done' : ''}`;
      el.innerHTML = `
        <div class="todo-info">
          <span class="todo-title">${task.title}</span>
          ${task.date ? `<span class="todo-date">Due: ${task.date}</span>` : ''}
          ${task.desc ? `<span class="todo-desc">${task.desc}</span>` : ''}
        </div>
        <div class="todo-actions">
          <button class="action-btn complete">${task.done ? '✔' : '▢'}</button>
          <button class="action-btn edit">✏️</button>
          <button class="action-btn del">🗑️</button>
        </div>
      `;
      // Task actions
      el.querySelector('.complete').onclick = () => {
        task.done = !task.done; saveTasks(); renderTasks(filter);
      };
      el.querySelector('.edit').onclick = () => {
        editTaskId = idx; showTaskModal(task);
      };
      el.querySelector('.del').onclick = () => {
        tasks.splice(idx, 1); saveTasks(); renderTasks(filter);
      };
      container.appendChild(el);
    });
    updateTaskCounter();
  }

  // [Modal Functions]
  function showTaskModal(task = {}) {
    document.getElementById('task-title').value = task.title || '';
    document.getElementById('task-desc').value = task.desc || '';
    document.getElementById('task-date').value = task.date || '';
    taskModal.classList.add('show');
  }

  function hideTaskModal() {
    taskModal.classList.remove('show');
    editTaskId = null;
    taskForm.reset();
  }

  // [Form Submission]
  taskForm.onsubmit = e => {
    e.preventDefault();
    const title = document.getElementById('task-title').value.trim();
    const desc = document.getElementById('task-desc').value.trim();
    const date = document.getElementById('task-date').value;
    if (!title) return;

    if (editTaskId !== null) {
      tasks[editTaskId] = { ...tasks[editTaskId], title, desc, date };
    } else {
      tasks.push({ title, desc, date, done: false });
    }
    saveTasks(); renderTasks(); hideTaskModal();
    document.getElementById('hover-sound').play();
  };

  // [Search Bar]
  const searchBar = document.querySelector('.search-bar');
  searchBar.oninput = function() {
    renderTasks(this.value);
  };

  // [Navbar]
  document.querySelectorAll('.nav-item').forEach(item => {
    item.onclick = function() {
      document.querySelectorAll('.nav-item').forEach(it => it.classList.remove('active'));
      this.classList.add('active');
    };
    item.onmouseenter = () => document.getElementById('hover-sound').play();
  });

  // Initial render
  renderTasks();
});
