const starterRoutines = [
  { id: 1, name: "Wake up & hydrate", time: "06:30", period: "morning", plant: "flower", done: true },
  { id: 2, name: "Morning meditation", time: "06:45", period: "morning", plant: "tulip", done: false },
  { id: 3, name: "Move your body", time: "07:15", period: "morning", plant: "tree", done: false },
  { id: 4, name: "Deep work session", time: "09:00", period: "morning", plant: "flower", done: false },
  { id: 5, name: "Nourishing lunch", time: "13:00", period: "afternoon", plant: "mushroom", done: false },
  { id: 6, name: "Evening wind-down", time: "21:30", period: "evening", plant: "tulip", done: false }
];

const saved = JSON.parse(localStorage.getItem("day-garden-routines") || "null");
let routines = saved || starterRoutines;
let activeFilter = "all";
let toastTimer;
let timerSeconds = 1500;
let timerRunning = false;
let timerInterval;
let audioContext;
let ambientNodes = [];

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const routineList = $("#routineList");
const modal = $("#ritualModal");
const form = $("#ritualForm");

function saveRoutines() {
  localStorage.setItem("day-garden-routines", JSON.stringify(routines));
}

function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function formatTime(time) {
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hour, minute);
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function plantMarkup(type, index, grown = true) {
  const petals = type === "tree" ? "♣" : type === "mushroom" ? "●" : type === "tulip" ? "♥" : "✿";
  return `<div class="plant plant-${type} ${grown ? "grown" : "seed"}" style="--delay:${index * 90}ms;--lean:${(index % 3) - 1}">
    <span class="plant-top">${grown ? petals : "•"}</span><i class="stem"></i><i class="leaf left"></i><i class="leaf right"></i>
  </div>`;
}

function renderGarden() {
  const completed = routines.filter(item => item.done);
  const pending = routines.filter(item => !item.done);
  $("#gardenPlants").innerHTML =
    completed.map((item, index) => plantMarkup(item.plant || "flower", index, true)).join("") +
    pending.slice(0, 5).map((item, index) => plantMarkup(item.plant || "flower", completed.length + index, false)).join("");
  $("#gardenGrowth").textContent = `${completed.length} ${completed.length === 1 ? "seed has" : "seeds have"} bloomed`;
  document.body.classList.toggle("has-butterflies", completed.length >= 2);
}

function renderRoutines() {
  const filtered = activeFilter === "all" ? routines : routines.filter(item => item.period === activeFilter);
  routineList.innerHTML = filtered.map((item, index) => `
    <article class="routine-item ${item.done ? "completed" : "waiting"}" draggable="true" data-id="${item.id}" style="animation-delay:${index * 45}ms">
      <button class="seed-check" data-action="toggle" data-id="${item.id}" aria-label="${item.done ? "Return to seed" : "Grow this seed"}">
        <span>${item.done ? "✿" : "•"}</span>
      </button>
      <div class="routine-copy"><strong>${escapeHTML(item.name)}</strong><span>${formatTime(item.time)} · ${item.period}</span></div>
      <span class="growth-label">${item.done ? "bloomed" : "gently waiting"}</span>
      <button class="delete-btn" data-action="delete" data-id="${item.id}" aria-label="Remove ${escapeHTML(item.name)}">×</button>
    </article>`).join("");
  $("#emptyState").hidden = filtered.length > 0;
  updateProgress();
  renderTimeline();
  renderGarden();
}

function updateProgress() {
  const done = routines.filter(item => item.done).length;
  $("#recapCount").textContent = `${done} ${done === 1 ? "ritual" : "rituals"}.`;
  $("#recapMessage").textContent = done
    ? `You tended ${done} small promise${done === 1 ? "" : "s"} today. Nothing rushed, nothing wasted.`
    : "The soil is still here. A quiet beginning counts too.";
}

function renderTimeline() {
  $$(".time-zone").forEach(zone => {
    const period = zone.dataset.period;
    zone.querySelector(".timeline-drop").innerHTML = routines.filter(item => item.period === period).map(item =>
      `<div class="timeline-seed ${item.done ? "done" : ""}" draggable="true" data-id="${item.id}">
        <span>${item.done ? "✿" : "•"}</span><b>${escapeHTML(item.name)}</b><small>${formatTime(item.time)}</small>
      </div>`).join("");
  });
}

function renderWeek() {
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const today = new Date().getDay();
  const mondayIndex = today === 0 ? 6 : today - 1;
  const historical = [3, 5, 2, 6, 4, 1, 0];
  const done = routines.filter(item => item.done).length;
  historical[mondayIndex] = done;
  $("#weekGardens").innerHTML = names.map((name, index) => {
    const count = historical[index];
    return `<article class="mini-garden ${index === mondayIndex ? "today" : ""}">
      <header><strong>${name}</strong><span>${index === mondayIndex ? "today" : `${count} blooms`}</span></header>
      <div class="mini-sky">${Array.from({ length: Math.min(count, 6) }, (_, i) => plantMarkup(i % 4 === 2 ? "tree" : "flower", i)).join("")}<i class="mini-ground"></i></div>
    </article>`;
  }).join("");
}

routineList.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === "toggle") {
    const routine = routines.find(item => item.id === id);
    routine.done = !routine.done;
    if (routine.done) showToast();
  } else {
    routines = routines.filter(item => item.id !== id);
  }
  saveRoutines();
  renderRoutines();
  renderWeek();
});

routineList.addEventListener("dragstart", event => {
  const item = event.target.closest("[data-id]");
  if (item) event.dataTransfer.setData("text/plain", item.dataset.id);
});

$("#timeline").addEventListener("dragstart", event => {
  const item = event.target.closest("[data-id]");
  if (item) event.dataTransfer.setData("text/plain", item.dataset.id);
});

$$(".time-zone").forEach(zone => {
  zone.addEventListener("dragover", event => { event.preventDefault(); zone.classList.add("drag-over"); });
  zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));
  zone.addEventListener("drop", event => {
    event.preventDefault();
    zone.classList.remove("drag-over");
    const routine = routines.find(item => item.id === Number(event.dataTransfer.getData("text/plain")));
    if (!routine) return;
    routine.period = zone.dataset.period;
    const hour = { morning: "08", afternoon: "14", evening: "20" }[routine.period];
    routine.time = `${hour}:00`;
    saveRoutines();
    renderRoutines();
  });
});

$$(".filter").forEach(button => button.addEventListener("click", () => {
  $(".filter.active").classList.remove("active");
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  renderRoutines();
}));

$("#openModal").addEventListener("click", () => {
  const now = new Date();
  $("#ritualTime").value = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  modal.showModal();
  setTimeout(() => $("#ritualName").focus(), 100);
});

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!$("#ritualName").value.trim()) return;
  routines.push({
    id: Date.now(), name: $("#ritualName").value.trim(), time: $("#ritualTime").value,
    period: $("#ritualPeriod").value, plant: $("#ritualPlant").value, done: false
  });
  saveRoutines();
  form.reset();
  modal.close();
  renderRoutines();
  renderWeek();
});

modal.addEventListener("click", event => { if (event.target === modal) modal.close(); });

function showToast() {
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2600);
}

$$(".mood").forEach(button => button.addEventListener("click", () => {
  $(".mood.active").classList.remove("active");
  button.classList.add("active");
  document.body.dataset.mood = button.dataset.mood;
  localStorage.setItem("day-garden-mood", button.dataset.mood);
}));

function updateClock() {
  const now = new Date();
  const hour = now.getHours();
  const period = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  $("#liveTime").textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  $("#fullDate").textContent = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
  $("#dayPeriod").textContent = period;
  document.body.dataset.light = period;
  $("#gardenStage").className = `garden-stage ${period}`;
  $("#gardenWeather").textContent = period === "morning" ? "Soft morning light" : period === "afternoon" ? "Warm afternoon glow" : "A quiet moon garden";
}

function updateTimer() {
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;
  $("#timerDisplay").textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  $("#timerProgress").style.strokeDashoffset = 333 - (333 * timerSeconds / 1500);
  if (timerSeconds <= 0) {
    clearInterval(timerInterval);
    timerRunning = false;
    $("#timerToggle").textContent = "Begin again";
    $("#timerLabel").textContent = "focus complete";
    showToast();
  }
}

$("#timerToggle").addEventListener("click", () => {
  timerRunning = !timerRunning;
  $("#timerToggle").textContent = timerRunning ? "Pause focus" : "Continue";
  $("#timerLabel").textContent = timerRunning ? "growing quietly" : "taking a breath";
  clearInterval(timerInterval);
  if (timerRunning) timerInterval = setInterval(() => { timerSeconds--; updateTimer(); }, 1000);
});
$("#timerReset").addEventListener("click", () => {
  clearInterval(timerInterval); timerRunning = false; timerSeconds = 1500;
  $("#timerToggle").textContent = "Begin focus"; $("#timerLabel").textContent = "ready to focus"; updateTimer();
});

function toggleAmbient() {
  if (audioContext) {
    ambientNodes.forEach(node => node.stop?.());
    audioContext.close();
    audioContext = null; ambientNodes = [];
    $("#soundToggle b").textContent = "Sounds off";
    $("#soundWaves").classList.remove("playing");
    return;
  }
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const gain = audioContext.createGain();
  gain.gain.value = 0.035;
  gain.connect(audioContext.destination);
  [174, 261.6, 392].forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const nodeGain = audioContext.createGain();
    oscillator.type = "sine"; oscillator.frequency.value = frequency;
    nodeGain.gain.value = index === 0 ? .55 : .18;
    oscillator.connect(nodeGain); nodeGain.connect(gain); oscillator.start();
    ambientNodes.push(oscillator);
  });
  $("#soundToggle b").textContent = "Garden hum";
  $("#soundWaves").classList.add("playing");
}
$("#soundToggle").addEventListener("click", toggleAmbient);

$("#themeToggle").addEventListener("click", () => document.body.classList.toggle("dark"));

function openRecap() {
  const done = routines.filter(item => item.done).length;
  $("#recapFlowers").innerHTML = Array.from({ length: Math.max(done, 1) }, (_, i) => plantMarkup(i % 3 === 2 ? "tree" : "flower", i)).join("");
  $("#recapModal").showModal();
}
$("#openRecap").addEventListener("click", openRecap);
$("#closeRecap").addEventListener("click", () => $("#recapModal").close());
$("#recapDone").addEventListener("click", () => $("#recapModal").close());

const mood = localStorage.getItem("day-garden-mood") || "calm";
document.body.dataset.mood = mood;
$$(".mood").forEach(button => button.classList.toggle("active", button.dataset.mood === mood));

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) entry.target.classList.add("visible");
}), { threshold: .1 });
$$(".reveal").forEach(element => observer.observe(element));

updateClock();
setInterval(updateClock, 30000);
updateTimer();
renderRoutines();
renderWeek();
