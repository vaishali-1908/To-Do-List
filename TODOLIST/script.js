

document.addEventListener("DOMContentLoaded", init);
const timers = {}; 

function init() {
  document.getElementById("addBtn").addEventListener("click", addTask);
  loadTasks();
}


function getTasks() {
  return JSON.parse(localStorage.getItem("tasks") || "[]");
}
function setTasks(tasks) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
function saveTaskObj(taskObj) {
  const tasks = getTasks();
  tasks.push(taskObj);
  setTasks(tasks);
}
function updateTask(id, updates) {
  const tasks = getTasks().map(t => (t.id === id ? { ...t, ...updates } : t));
  setTasks(tasks);
}
function deleteTaskFromStorage(id) {
  const tasks = getTasks().filter(t => t.id !== id);
  setTasks(tasks);
}


function addTask() {
  const textEl = document.getElementById("task");
  const catEl = document.getElementById("category");
  const deadlineEl = document.getElementById("deadline");

  const text = textEl.value.trim();
  const category = catEl.value;
  const deadline = deadlineEl.value; 

  if (!text) { alert("Please enter a task."); return; }
  if (!deadline) { alert("Please choose a deadline (date & time)."); return; }
  if (isNaN(new Date(deadline).getTime())) { alert("Invalid deadline."); return; }

  const id = Date.now().toString(); 
  const taskObj = { id, text, category, deadline, completed: false, notified: false };

  saveTaskObj(taskObj);
  displayTask(taskObj);

  textEl.value = "";
  deadlineEl.value = "";
}


function displayTask(task) {
  const list = document.getElementById("taskList");

  const li = document.createElement("li");
  li.className = `task ${task.category.toLowerCase()}`;
  li.dataset.id = task.id;

  
  const textSpan = document.createElement("span");
  textSpan.className = "task-text";
  textSpan.textContent = `[${task.category}] ${task.text}`;
  if (task.completed) textSpan.classList.add("completed");

  
  const deadlineSpan = document.createElement("span");
  deadlineSpan.className = "deadline";

  
  const doneBtn = document.createElement("button");
  doneBtn.className = "done";
  doneBtn.textContent = task.completed ? "Undo" : "Done";
  doneBtn.addEventListener("click", () => {
    const newCompleted = !task.completed;
    task.completed = newCompleted;
    updateTask(task.id, { completed: newCompleted });
    textSpan.classList.toggle("completed");
    doneBtn.textContent = newCompleted ? "Undo" : "Done";
    
    if (newCompleted) updateTask(task.id, { notified: true });
  });

  
  const delBtn = document.createElement("button");
  delBtn.className = "delete";
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", () => {
    
    li.remove();
    deleteTaskFromStorage(task.id);
    if (timers[task.id]) {
      clearInterval(timers[task.id]);
      delete timers[task.id];
    }
  });

  li.appendChild(textSpan);
  li.appendChild(deadlineSpan);
  li.appendChild(doneBtn);
  li.appendChild(delBtn);
  list.appendChild(li);

  
  updateCountdown(deadlineSpan, task, li);
  timers[task.id] = setInterval(() => updateCountdown(deadlineSpan, task, li), 1000);
}


function updateCountdown(deadlineSpan, task, li) {
  const now = Date.now();
  const target = new Date(task.deadline).getTime();
  const diff = target - now;

  if (diff <= 0) {
    deadlineSpan.textContent = " ⏰ Time's up!";
    deadlineSpan.classList.add("overdue");
    li.classList.add("overdue-li");

    
    if (!task.notified && !task.completed) {
      alert(`Deadline reached for: ${task.text}`);
      updateTask(task.id, { notified: true });
      task.notified = true; 
    }

    if (timers[task.id]) {
      clearInterval(timers[task.id]);
      delete timers[task.id];
    }
    return;
  }

  
  let secs = Math.floor(diff / 1000);
  const days = Math.floor(secs / 86400);
  secs -= days * 86400;
  const hours = Math.floor(secs / 3600);
  secs -= hours * 3600;
  const minutes = Math.floor(secs / 60);
  const seconds = secs % 60;

  let parts = [];
  if (days > 0) parts.push(`${days}d`);
  parts.push(`${hours}h`);
  parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);

  deadlineSpan.textContent = ` ⏳ ${parts.join(" ")} left`;
  deadlineSpan.classList.remove("overdue");
  li.classList.remove("overdue-li");
}


function loadTasks() {
  const tasks = getTasks();
  tasks.forEach(displayTask);
}
