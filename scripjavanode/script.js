
document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoInput = document.getElementById('todoInput');
    const addBtn = document.getElementById('addBtn');
    const todoList = document.getElementById('todoList');
    const emptyState = document.getElementById('emptyState');
    const taskCount = document.getElementById('taskCount');
    const clearCompletedBtn = document.getElementById('clearCompleted');
    const dateDisplay = document.getElementById('dateDisplay');

    // State
    let tasks = JSON.parse(localStorage.getItem('premiumTodoTasks')) || [];

    // Initialize
    init();

    function init() {
        renderTasks();
        updateDate();
        updateStats();
    }

    // Event Listeners
    addBtn.addEventListener('click', addTask);

    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    clearCompletedBtn.addEventListener('click', () => {
        tasks = tasks.filter(task => !task.completed);
        saveAndRender();
    });

    // Functions
    function updateDate() {
        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
    }

    function addTask() {
        const text = todoInput.value.trim();
        if (text === '') return;

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };

        tasks.unshift(newTask); // Add to top
        saveAndRender();
        todoInput.value = '';
        todoInput.focus();
    }

    function toggleTask(id) {
        tasks = tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveAndRender();
    }

    function deleteTask(id) {
        // Animation handling could go here before removing from state
        // For simplicity, we just filter it out
        tasks = tasks.filter(task => task.id !== id);
        saveAndRender();
    }

    function saveAndRender() {
        localStorage.setItem('premiumTodoTasks', JSON.stringify(tasks));
        renderTasks();
        updateStats();
    }

    function updateStats() {
        const activeCount = tasks.filter(task => !task.completed).length;
        taskCount.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} remaining`;

        // Show/Hide empty state
        if (tasks.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }
    }

    function renderTasks() {
        todoList.innerHTML = '';

        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'completed' : ''}`;

            li.innerHTML = `
                <div class="checkbox-wrapper">
                    <input type="checkbox" class="custom-checkbox" 
                        ${task.completed ? 'checked' : ''}>
                </div>
                <span class="task-text">${escapeHtml(task.text)}</span>
                <button class="delete-btn" title="Delete task">
                    <i class="ph ph-trash"></i>
                </button>
            `;

            // Event listener for checkbox
            const checkbox = li.querySelector('.custom-checkbox');
            checkbox.addEventListener('change', () => toggleTask(task.id));

            // Event listener for delete button
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent bubbling if we added row click later
                deleteTask(task.id);
            });

            todoList.appendChild(li);
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
