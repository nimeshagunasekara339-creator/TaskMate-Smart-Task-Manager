
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskCategory = document.getElementById("task-category");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");

const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const filterButtons = document.querySelectorAll(".filter-btn");

const totalTasks = document.getElementById("total-tasks");
const completedTasks = document.getElementById("completed-tasks");
const pendingTasks = document.getElementById("pending-tasks");
const progressCircle = document.getElementById("progress-circle");
const progressText = document.getElementById("progress-text");

const themeToggle = document.getElementById("theme-toggle");
const clearCompletedButton = document.getElementById("clear-completed");

const celebration = document.getElementById("celebration");
const confettiContainer = document.getElementById("confetti-container");

let tasks = JSON.parse(localStorage.getItem("taskmateTasks")) || [];
let currentFilter = "all";
let celebrationTimer;

// Save Tasks
function saveTasks() {
    localStorage.setItem("taskmateTasks", JSON.stringify(tasks));
}

// Add Task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    const task = {
        id: Date.now() + Math.random(),
        text: text,
        category: taskCategory.value,
        priority: taskPriority.value,
        date: taskDate.value,
        completed: false
    };

    tasks.push(task);

    saveTasks();
    displayTasks();
    updateStats();

    taskForm.reset();
    taskInput.focus();
});

// Display Tasks
function displayTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    let filteredTasks = tasks.filter(function(task) {
        const matchesSearch = task.text.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            task.category === selectedCategory;

        const matchesStatus =
            currentFilter === "all" ||
            (currentFilter === "active" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesCategory && matchesStatus;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-message">
                No tasks found. Add a new task to get started! ✨
            </div>
        `;
        return;
    }

    filteredTasks.forEach(function(task) {
        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        const taskLeft = document.createElement("div");
        taskLeft.className = "task-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", function() {
            task.completed = checkbox.checked;

            saveTasks();
            displayTasks();
            updateStats();

            if (task.completed) {
                showCelebration();
            }
        });

        const taskInfo = document.createElement("div");
        taskInfo.className = "task-info";

        const taskTitle = document.createElement("h3");
        taskTitle.textContent = task.text;

        const taskDetails = document.createElement("p");
        taskDetails.textContent = task.date
            ? "Due: " + task.date
            : "No due date";

        const badges = document.createElement("div");
        badges.className = "task-badges";

        const categoryBadge = document.createElement("span");
        categoryBadge.className = "badge";
        categoryBadge.textContent = task.category;

        const priorityBadge = document.createElement("span");
        priorityBadge.className =
            "badge priority-" + task.priority.toLowerCase();

        priorityBadge.textContent = task.priority + " Priority";

        badges.appendChild(categoryBadge);
        badges.appendChild(priorityBadge);

        taskInfo.appendChild(taskTitle);
        taskInfo.appendChild(taskDetails);
        taskInfo.appendChild(badges);

        taskLeft.appendChild(checkbox);
        taskLeft.appendChild(taskInfo);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            const updatedText = prompt("Edit your task:", task.text);

            if (updatedText !== null && updatedText.trim() !== "") {
                task.text = updatedText.trim();
                saveTasks();
                displayTasks();
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            const confirmDelete = confirm("Are you sure you want to delete this task?");

            if (confirmDelete) {
                tasks = tasks.filter(function(item) {
                    return item.id !== task.id;
                });

                saveTasks();
                displayTasks();
                updateStats();
            }
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        taskItem.appendChild(taskLeft);
        taskItem.appendChild(actions);

        taskList.appendChild(taskItem);
    });
}

// Update Statistics
function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
    progressText.textContent = progress + "%";

    progressCircle.style.background =
        `conic-gradient(#5268ed ${progress}%, #e9eaf2 ${progress}%)`;
}

// Search
searchInput.addEventListener("input", displayTasks);

// Category Filter
categoryFilter.addEventListener("change", displayTasks);

// Status Filters
filterButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        displayTasks();
    });
});

// Clear Completed
clearCompletedButton.addEventListener("click", function() {
    const completedCount = tasks.filter(function(task) {
        return task.completed;
    }).length;

    if (completedCount === 0) {
        alert("There are no completed tasks to clear.");
        return;
    }

    const confirmClear = confirm("Clear all completed tasks?");

    if (confirmClear) {
        tasks = tasks.filter(function(task) {
            return !task.completed;
        });

        saveTasks();
        displayTasks();
        updateStats();
    }
});

// Dark Mode
function applyTheme(theme) {
    document.body.classList.toggle("dark-mode", theme === "dark");
    themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}

let savedTheme = localStorage.getItem("taskmateTheme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", function() {
    savedTheme = document.body.classList.contains("dark-mode")
        ? "light"
        : "dark";

    localStorage.setItem("taskmateTheme", savedTheme);
    applyTheme(savedTheme);
});

// Celebration Animation
function showCelebration() {
    clearTimeout(celebrationTimer);

    celebration.classList.add("show");
    confettiContainer.innerHTML = "";

    const colors = [
        "#315cf5",
        "#ffbd48",
        "#ff6b81",
        "#30c878",
        "#a879ff",
        "#ff914d"
    ];

    for (let i = 0; i < 70; i++) {
        const piece = document.createElement("div");

        piece.className = "confetti-piece";

        piece.style.left = Math.random() * 100 + "%";

        piece.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        piece.style.animationDelay = Math.random() * 0.8 + "s";

        piece.style.animationDuration =
            (2 + Math.random() * 1.5) + "s";

        piece.style.transform =
            `rotate(${Math.random() * 360}deg)`;

        confettiContainer.appendChild(piece);
    }

    celebrationTimer = setTimeout(function() {
        celebration.classList.remove("show");
    }, 3000);
}

// Current Date
const currentDate = document.getElementById("current-date");

currentDate.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});

// Footer Year
document.getElementById("year").textContent = new Date().getFullYear();

// Initial Display
displayTasks();
updateStats();
