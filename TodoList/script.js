document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const itemsLeft = document.getElementById('items-left');
    const filterBtns = document.querySelectorAll('.filter');
    const emptyState = document.getElementById('empty-state');
    const dateDisplay = document.getElementById('date-display');

    let tasks = [];
    let currentFilter = 'all';
    init();
    function init() {
        loadTasks();
        renderDate();
        renderTasks();
        setupEventListeners();
    }
    function loadTasks() {
        const stored = localStorage.getItem('todo-tasks');
        if (stored) {
            tasks = JSON.parse(stored);
        }
    }

    function saveTasks() {
        localStorage.setItem('todo-tasks', JSON.stringify(tasks));
        updateStats();
    }

    function addTask(text) {
        if (!text.trim()) return;

        const newTask = {
            id: Date.now(),
            text: text.trim(),
            completed: false
        };

        tasks.unshift(newTask); 
        saveTasks();
        renderTasks();
        taskInput.value = '';
        taskInput.focus();
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }

    function toggleTask(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }

    function editTask(id, newText) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, text: newText.trim() };
            }
            return task;
        });
        saveTasks();
        renderTasks();
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(t => t.completed);
        }

        if (filteredTasks.length === 0) {
            emptyState.style.display = 'flex';
        } else {
            emptyState.style.display = 'none';
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;
            
            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="checkbox-custom" ${task.completed ? 'checked' : ''}>
                    <span class="task-text">${escapeHtml(task.text)}</span>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit" title="Edit"><i class="fa-solid fa-pen"></i></button>
                    <button class="action-btn delete" title="Delete"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
            const checkbox = li.querySelector('.checkbox-custom');
            checkbox.addEventListener('change', () => toggleTask(task.id));

            const deleteBtn = li.querySelector('.delete');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            const editBtn = li.querySelector('.edit');
            editBtn.addEventListener('click', () => enableEditMode(li, task.id, task.text));

            taskList.appendChild(li);
        });

        updateStats();
    }

    function enableEditMode(liElement, id, currentText) {
        if (liElement.classList.contains('editing')) return;
        
        liElement.classList.add('editing');
        const taskContent = liElement.querySelector('.task-content');
        const textSpan = liElement.querySelector('.task-text');
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'edit-input';
        
        taskContent.insertBefore(input, textSpan);
        input.focus();

        function saveEdit() {
            const newText = input.value;
            if (newText.trim()) {
                editTask(id, newText);
            } else {
                renderTasks(); 
            }
        }
        input.addEventListener('blur', saveEdit);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') saveEdit();
        });
    }

    function updateStats() {
        const activeCount = tasks.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    }

    function renderDate() {
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        const today = new Date();
        dateDisplay.textContent = today.toLocaleDateString('en-US', options);
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function setupEventListeners() {
        addBtn.addEventListener('click', () => addTask(taskInput.value));
        
        taskInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') addTask(taskInput.value);
        });
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentFilter = btn.dataset.filter;
                renderTasks();
            });
        });
    }
});

