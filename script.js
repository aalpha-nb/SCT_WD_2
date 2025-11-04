// Elements
const timeEl = document.getElementById("time");
const startPauseBtn = document.getElementById("startPause");
const resetBtn = document.getElementById("resetBtn");
const lapBtn = document.getElementById("lapBtn");
const lapsList = document.getElementById("lapsList");

// State
let startTimestamp = null;   // when the timer was started (ms)
let elapsedBefore = 0;      // ms elapsed while previously running
let timerInterval = null;
let running = false;
let laps = [];

// Format milliseconds into HH:MM:SS.CS (centiseconds)
function formatTime(ms) {
  const totalCentis = Math.floor(ms / 10); // centiseconds
  const centis = totalCentis % 100;
  const totalSeconds = Math.floor(totalCentis / 100);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  const h = String(hours).padStart(2, "0");
  const m = String(minutes).padStart(2, "0");
  const s = String(seconds).padStart(2, "0");
  const cs = String(centis).padStart(2, "0");

  return `${h}:${m}:${s}.${cs}`;
}

function updateDisplay(ms) {
  timeEl.textContent = formatTime(ms);
}

// Start the stopwatch
function start() {
  if (running) return;
  running = true;
  startTimestamp = performance.now();
  startPauseBtn.textContent = "Pause";
  startPauseBtn.classList.remove("primary");
  startPauseBtn.classList.add("pause");
  resetBtn.disabled = false;
  lapBtn.disabled = false;

  timerInterval = setInterval(() => {
    const now = performance.now();
    const elapsed = elapsedBefore + (now - startTimestamp);
    updateDisplay(Math.floor(elapsed));
  }, 33); // ~30 updates/sec — smoother and lighter than 10ms
}

// Pause the stopwatch
function pause() {
  if (!running) return;
  running = false;
  const now = performance.now();
  elapsedBefore += (now - startTimestamp);
  clearInterval(timerInterval);
  startPauseBtn.textContent = "Start";
  startPauseBtn.classList.add("primary");
  resetBtn.disabled = false;
}

// Reset the stopwatch
function reset() {
  if (running) {
    // if running, stop first
    pause();
  }
  elapsedBefore = 0;
  startTimestamp = null;
  updateDisplay(0);
  laps = [];
  renderLaps();
  resetBtn.disabled = true;
  lapBtn.disabled = true;
  startPauseBtn.textContent = "Start";
  startPauseBtn.classList.add("primary");
}

// Lap — record current elapsed time
function lap() {
  const now = running ? performance.now() : null;
  const elapsed = Math.floor(elapsedBefore + (now ? (now - startTimestamp) : 0));
  const lapTime = elapsed;
  // store lap as an object: time and label
  const lapIndex = laps.length + 1;
  laps.unshift({ index: lapIndex, time: lapTime }); // newest first
  renderLaps();
}

// Render lap list
function renderLaps() {
  lapsList.innerHTML = "";
  if (laps.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No laps recorded";
    li.style.opacity = "0.7";
    li.style.listStyle = "none";
    lapsList.appendChild(li);
    return;
  }

  for (const lapObj of laps) {
    const li = document.createElement("li");
    const left = document.createElement("div");
    left.className = "lap-index";
    left.textContent = `Lap ${lapObj.index}`;

    const right = document.createElement("div");
    right.className = "lap-time";
    right.textContent = formatTime(lapObj.time);

    li.appendChild(left);
    li.appendChild(right);
    lapsList.appendChild(li);
  }
}

// Hook UI
startPauseBtn.addEventListener("click", () => {
  if (!running) start(); else pause();
});

resetBtn.addEventListener("click", reset);
lapBtn.addEventListener("click", lap);

// initialize display
updateDisplay(0);
renderLaps();

// Optional: keyboard shortcuts (Space = start/pause, L = lap, R = reset)
window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    startPauseBtn.click();
  } else if (e.key.toLowerCase() === "l") {
    if (!lapBtn.disabled) lapBtn.click();
  } else if (e.key.toLowerCase() === "r") {
    if (!resetBtn.disabled) resetBtn.click();
  }
});
