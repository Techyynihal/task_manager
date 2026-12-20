"use strict";

const STORAGE_KEY = "task-manager.tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const countLabel = document.getElementById("count");
const clearButton = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");

let tasks = loadTasks();
let currentFilter = "all";
let editingId = null;

/* ---------- Storage ---------- */

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((task) => task && typeof task.id === "string" && typeof task.text === "string")
      .map((task) => ({ id: task.id, text: task.text, completed: Boolean(task.completed) }));
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // Storage is unavailable, so tasks stay in memory for this visit only.
  }
}

/* ---------- Task actions ---------- */

function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function findTask(id) {
  return tasks.find((task) => task.id === id);
}

function commit() {
  saveTasks();
  render();
}

function addTask(text) {
  tasks.push({ id: createId(), text, completed: false });
  commit();
}

function toggleTask(id) {
  const task = findTask(id);
  if (!task) return;
  task.completed = !task.completed;
  commit();
}

function updateTask(id, text) {
  const task = findTask(id);
  if (!task) return;
  task.text = text;
  editingId = null;
  commit();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  if (editingId === id) editingId = null;
  commit();
}

function clearCompleted() {
  tasks = tasks.filter((task) => !task.completed);
  commit();
}

function startEdit(id) {
  editingId = id;
  render();
}

function cancelEdit() {
  editingId = null;
  render();
}

function saveEdit(item) {
  const editInput = item.querySelector(".edit-input");
  const text = editInput.value.trim();
  if (!text) {
    editInput.setAttribute("aria-invalid", "true");
    editInput.focus();
    return;
  }
  updateTask(item.dataset.id, text);
}

/* ---------- Rendering ---------- */

function matchesFilter(task) {
  if (currentFilter === "active") return !task.completed;
  if (currentFilter === "completed") return task.completed;
  return true;
}

function createButton(label, action, className, ariaLabel) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;
  button.className = className;
  if (ariaLabel) button.setAttribute("aria-label", ariaLabel);
  return button;
}

function createTaskItem(task) {
  const item = document.createElement("li");
  item.className = "task";
  item.dataset.id = task.id;

  if (task.id === editingId) {
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = task.text;
    editInput.maxLength = 120;
    editInput.setAttribute("aria-label", "Edit task");

    item.append(
      editInput,
      createButton("Save", "save", "btn btn-small"),
      createButton("Cancel", "cancel", "link-btn")
    );
    return item;
  }

  if (task.completed) item.classList.add("completed");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-check";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", task.text);

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;

  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(
    createButton("Edit", "edit", "link-btn", `Edit "${task.text}"`),
    createButton("Delete", "delete", "link-btn danger", `Delete "${task.text}"`)
  );

  item.append(checkbox, text, actions);
  return item;
}

function emptyMessage() {
  if (tasks.length === 0) return "No tasks yet. Add your first task above.";
  if (currentFilter === "active") return "Nothing left to do. Nice work.";
  if (currentFilter === "completed") return "No completed tasks yet.";
  return "";
}

function countMessage() {
  const remaining = tasks.filter((task) => !task.completed).length;
  if (tasks.length === 0) return "";
  if (remaining === 0) return "All tasks done";
  return remaining + (remaining === 1 ? " task left" : " tasks left");
}

function render() {
  const visible = tasks.filter(matchesFilter);
  list.replaceChildren(...visible.map(createTaskItem));

  emptyState.hidden = visible.length > 0;
  emptyState.textContent = emptyMessage();

  countLabel.textContent = countMessage();
  clearButton.hidden = !tasks.some((task) => task.completed);

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  if (editingId) {
    const editInput = list.querySelector(".edit-input");
    if (editInput) {
      editInput.focus();
      editInput.setSelectionRange(editInput.value.length, editInput.value.length);
    }
  }
}

/* ---------- Events ---------- */

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }
  if (currentFilter === "completed") currentFilter = "all";
  addTask(text);
  input.value = "";
  input.focus();
});

list.addEventListener("change", (event) => {
  if (!event.target.matches(".task-check")) return;
  toggleTask(event.target.closest(".task").dataset.id);
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const item = button.closest(".task");
  switch (button.dataset.action) {
    case "edit":
      startEdit(item.dataset.id);
      break;
    case "delete":
      deleteTask(item.dataset.id);
      break;
    case "save":
      saveEdit(item);
      break;
    case "cancel":
      cancelEdit();
      break;
  }
});

list.addEventListener("keydown", (event) => {
  if (!event.target.matches(".edit-input")) return;
  if (event.key === "Enter") {
    event.preventDefault();
    saveEdit(event.target.closest(".task"));
  } else if (event.key === "Escape") {
    cancelEdit();
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    editingId = null;
    render();
  });
});

clearButton.addEventListener("click", clearCompleted);

render();
