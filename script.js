document.addEventListener('DOMContentLoaded', () => {
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const taskCount = document.getElementById('task-count');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');

    let tasks = JSON.parse(localStorage.getItem('zenTasks')) || [];
    let currentFilter = 'all';

    // Initialize
    renderTasks();
    updateStats();

    // Event Listeners
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (text) {
            addTask(text);
            taskInput.value = '';
        }
    });

    taskList.addEventListener('click', (e) => {
        const item = e.target.closest('.task-item');
        if (!item) return;

        const id = item.dataset.id;

        if (e.target.classList.contains('checkbox')) {
            toggleTask(id);
        } else if (e.target.closest('.delete-btn')) {
            deleteTask(id, item);
        }
    });

    clearCompletedBtn.addEventListener('click', () => {
        tasks = tasks.filter(task => !task.completed);
        saveAndRender();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // Functions
    function addTask(text) {
        const newTask = {
            id: Date.now().toString(),
            text,
            completed: false
        };
        tasks.unshift(newTask); // Add to beginning
        saveAndRender();
        
        // Ensure "All" or "Active" filter is active to see the new task
        if (currentFilter === 'completed') {
            document.querySelector('[data-filter="all"]').click();
        }
    }

    function toggleTask(id) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
        updateStats();
    }

    function deleteTask(id, element) {
        element.classList.add('removing');
        // Wait for animation to finish before actual removal
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveAndRender();
        }, 300);
    }

    function saveTasks() {
        localStorage.setItem('zenTasks', JSON.stringify(tasks));
    }

    function saveAndRender() {
        saveTasks();
        renderTasks();
        updateStats();
    }

    function getFilteredTasks() {
        if (currentFilter === 'active') {
            return tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            return tasks.filter(task => task.completed);
        }
        return tasks;
    }

    function renderTasks() {
        const filteredTasks = getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            taskList.innerHTML = `
                <li class="task-item" style="justify-content: center; background: transparent; border: 1px dashed rgba(255,255,255,0.2);">
                    <span style="color: var(--text-muted); font-size: 0.9rem;">No tasks found</span>
                </li>
            `;
            return;
        }

        taskList.innerHTML = filteredTasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text">${escapeHTML(task.text)}</span>
                <button class="delete-btn" aria-label="Delete task">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7M10 11V17M14 11V17M15 7V4C15 3.44772 14.5523 3 14 3H10C9.44772 3 9 3.44772 9 4V7M4 7H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </li>
        `).join('');
    }

    function updateStats() {
        const activeCount = tasks.filter(task => !task.completed).length;
        taskCount.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
        
        clearCompletedBtn.style.visibility = tasks.some(task => task.completed) ? 'visible' : 'hidden';
    }

    // Basic HTML escaping to prevent XSS
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});
