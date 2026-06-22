/**
 * AETHER - Modern Digital Watch JS Application
 * Includes Web Audio Synthesis, Alarms, Stopwatch, Timer, and World Clock widgets.
 */

// --- GLOBAL UTILITIES & INITIAL DATA ---
const defaultCities = ["America/New_York", "Europe/London", "Asia/Tokyo"];

// --- SOUND MANAGER (Web Audio Synthesis) ---
class SoundManager {
  constructor() {
    this.audioCtx = null;
    this.soundEnabled = true;
    this.alarmIntervalId = null;
  }

  init() {
    if (this.audioCtx) return;
    try {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.error("Web Audio API is not supported in this browser", e);
    }
  }

  resume() {
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = enabled;
  }

  playTick() {
    if (!this.soundEnabled || !this.audioCtx) return;
    this.resume();
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.frequency.setValueAtTime(2200, this.audioCtx.currentTime); // High freq tick
      gain.gain.setValueAtTime(0.015, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.04);

      osc.start(this.audioCtx.currentTime);
      osc.stop(this.audioCtx.currentTime + 0.045);
    } catch (e) {
      console.warn("Tick sound failed", e);
    }
  }

  playChime() {
    if (!this.soundEnabled || !this.audioCtx) return;
    this.resume();
    try {
      // Warm synth chime
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, this.audioCtx.currentTime); // A5
      gain.gain.setValueAtTime(0.12, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.35);

      osc.start(this.audioCtx.currentTime);
      osc.stop(this.audioCtx.currentTime + 0.4);
    } catch (e) {
      console.warn("Chime sound failed", e);
    }
  }

  playTimerComplete() {
    if (!this.soundEnabled || !this.audioCtx) return;
    this.resume();
    try {
      const playTone = (freq, delay, duration) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime + delay);
        gain.gain.setValueAtTime(0, this.audioCtx.currentTime + delay);
        gain.gain.linearRampToValueAtTime(0.15, this.audioCtx.currentTime + delay + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + delay + duration);

        osc.start(this.audioCtx.currentTime + delay);
        osc.stop(this.audioCtx.currentTime + delay + duration + 0.05);
      };

      // Uplifting arpeggio: C6, E6, G6
      playTone(1046.50, 0, 0.3);
      playTone(1318.51, 0.12, 0.3);
      playTone(1567.98, 0.24, 0.5);
    } catch (e) {
      console.warn("Timer complete sound failed", e);
    }
  }

  startAlarmBuzzer() {
    if (this.alarmIntervalId) return;
    this.resume();
    
    const playBeeps = () => {
      if (!this.soundEnabled || !this.audioCtx) return;
      try {
        const osc1 = this.audioCtx.createOscillator();
        const gain1 = this.audioCtx.createGain();
        osc1.connect(gain1);
        gain1.connect(this.audioCtx.destination);

        osc1.type = "square";
        osc1.frequency.setValueAtTime(987.77, this.audioCtx.currentTime); // B5 alarm beep
        gain1.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.15);

        osc1.start(this.audioCtx.currentTime);
        osc1.stop(this.audioCtx.currentTime + 0.2);

        // Double pulse beep
        const osc2 = this.audioCtx.createOscillator();
        const gain2 = this.audioCtx.createGain();
        osc2.connect(gain2);
        gain2.connect(this.audioCtx.destination);

        osc2.type = "square";
        osc2.frequency.setValueAtTime(987.77, this.audioCtx.currentTime + 0.2);
        gain2.gain.setValueAtTime(0.1, this.audioCtx.currentTime + 0.2);
        gain2.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.35);

        osc2.start(this.audioCtx.currentTime + 0.2);
        osc2.stop(this.audioCtx.currentTime + 0.4);
      } catch (e) {
        console.warn("Alarm beep failed", e);
      }
    };

    playBeeps();
    this.alarmIntervalId = setInterval(playBeeps, 900);
  }

  stopAlarmBuzzer() {
    if (this.alarmIntervalId) {
      clearInterval(this.alarmIntervalId);
      this.alarmIntervalId = null;
    }
  }
}

const sounds = new SoundManager();

// --- THEME MANAGER ---
class ThemeManager {
  constructor() {
    this.themeSelect = document.getElementById("themeSelect");
    this.body = document.body;
  }

  init() {
    const savedTheme = localStorage.getItem("aether_theme") || "light";
    this.setTheme(savedTheme);
    this.themeSelect.value = savedTheme;

    this.themeSelect.addEventListener("change", (e) => {
      this.setTheme(e.target.value);
      sounds.playChime();
    });
  }

  setTheme(theme) {
    this.body.setAttribute("data-theme", theme);
    localStorage.setItem("aether_theme", theme);
  }
}

// --- CLOCK MANAGER ---
class ClockManager {
  constructor(alarmManager) {
    this.alarmManager = alarmManager;
    this.hoursMinutesEl = document.getElementById("hoursMinutes");
    this.secondsEl = document.getElementById("clockSeconds");
    this.ampmEl = document.getElementById("clockAmPm");
    this.dateEl = document.getElementById("clockDate");
    this.dayEl = document.getElementById("clockDay");
    this.formatToggle = document.getElementById("formatToggle");
    this.secondsProgressRing = document.getElementById("secondsProgressRing");
    
    this.is24Hour = false;
    this.lastTriggeredTimeStr = "";
  }

  init() {
    const savedFormat = localStorage.getItem("aether_is24h");
    this.is24Hour = savedFormat === "true";
    this.formatToggle.checked = this.is24Hour;

    this.formatToggle.addEventListener("change", (e) => {
      this.is24Hour = e.target.checked;
      localStorage.setItem("aether_is24h", this.is24Hour);
      sounds.playTick();
      this.updateClock();
    });

    // Start clock loop
    this.updateClock();
    setInterval(() => this.updateClock(), 100);
  }

  updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const ms = now.getMilliseconds();
    
    // Check alarms exactly at the start of a second
    const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    if (this.lastTriggeredTimeStr !== timeStr) {
      this.lastTriggeredTimeStr = timeStr;
      this.alarmManager.checkAlarms(now, hours, minutes, seconds);
    }

    // Format display elements
    let ampm = "";
    if (!this.is24Hour) {
      ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12; // 0 should be 12
    }

    const hoursStr = hours.toString().padStart(2, "0");
    const minutesStr = minutes.toString().padStart(2, "0");
    const secondsStr = seconds.toString().padStart(2, "0");

    this.hoursMinutesEl.textContent = `${hoursStr}:${minutesStr}`;
    this.secondsEl.textContent = secondsStr;
    this.ampmEl.textContent = ampm;

    // Date: e.g. Mon, June 22
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    this.dateEl.textContent = now.toLocaleDateString('en-US', options);

    // Week indicator: e.g. Week 26
    const weekNum = this.getWeekNumber(now);
    this.dayEl.textContent = `Week ${weekNum}`;

    // Update progress ring: circumference is 816.8 (radius 130)
    // Map second + fraction of millisecond for continuous smooth motion
    const fractionalSeconds = seconds + (ms / 1000);
    const circumference = 816.8;
    const offset = circumference - (circumference * fractionalSeconds / 60);
    this.secondsProgressRing.style.strokeDashoffset = offset;
  }

  getWeekNumber(date) {
    const tempDate = new Date(date.valueOf());
    tempDate.setHours(0, 0, 0, 0);
    // Find Thursday of current week
    tempDate.setDate(tempDate.getDate() + 4 - (tempDate.getDay() || 7));
    const yearStart = new Date(tempDate.getFullYear(), 0, 1);
    const weekNo = Math.ceil((((tempDate - yearStart) / 86400000) + 1) / 7);
    return weekNo;
  }
}

// --- ALARM MANAGER ---
class AlarmManager {
  constructor() {
    this.alarms = [];
    this.snoozeTime = null;
    this.ringingAlarm = null;
    
    // DOM Elements
    this.alarmListEl = document.getElementById("alarmList");
    this.addAlarmToggleBtn = document.getElementById("addAlarmToggleBtn");
    this.alarmFormEl = document.getElementById("alarmForm");
    this.saveAlarmBtn = document.getElementById("saveAlarmBtn");
    this.cancelAlarmBtn = document.getElementById("cancelAlarmBtn");
    this.alarmTimeInput = document.getElementById("alarmTime");
    this.alarmLabelInput = document.getElementById("alarmLabel");
    this.alarmIndicator = document.getElementById("alarmIndicator");
    
    // Modal Overlay Elements
    this.overlay = document.getElementById("alarmOverlay");
    this.overlayLabel = document.getElementById("alarmOverlayLabel");
    this.overlayTime = document.getElementById("alarmOverlayTime");
    this.dismissBtn = document.getElementById("alarmDismissBtn");
    this.snoozeBtn = document.getElementById("alarmSnoozeBtn");
  }

  init() {
    this.alarms = JSON.parse(localStorage.getItem("aether_alarms")) || [];
    this.renderAlarms();

    // Event Listeners
    this.addAlarmToggleBtn.addEventListener("click", () => {
      sounds.playTick();
      this.alarmFormEl.style.display = this.alarmFormEl.style.display === "none" ? "flex" : "none";
    });

    this.cancelAlarmBtn.addEventListener("click", () => {
      sounds.playTick();
      this.closeForm();
    });

    this.saveAlarmBtn.addEventListener("click", () => {
      sounds.playTick();
      this.saveAlarm();
    });

    this.dismissBtn.addEventListener("click", () => {
      sounds.playChime();
      this.dismissAlarm();
    });

    this.snoozeBtn.addEventListener("click", () => {
      sounds.playChime();
      this.snoozeAlarm();
    });
  }

  closeForm() {
    this.alarmFormEl.style.display = "none";
    this.alarmTimeInput.value = "";
    this.alarmLabelInput.value = "";
    // Clear weekday check bubbles
    document.querySelectorAll(".day-bubble-input").forEach(cb => cb.checked = false);
  }

  saveAlarm() {
    const timeValue = this.alarmTimeInput.value;
    if (!timeValue) return alert("Please select a valid time!");

    const label = this.alarmLabelInput.value.trim() || "Alarm";
    const selectedDays = [];
    document.querySelectorAll(".day-bubble-input:checked").forEach(cb => {
      selectedDays.push(parseInt(cb.value));
    });

    const newAlarm = {
      id: Date.now(),
      time: timeValue,
      label: label,
      days: selectedDays,
      active: true
    };

    this.alarms.push(newAlarm);
    this.alarms.sort((a, b) => a.time.localeCompare(b.time)); // Sort by time chronological
    this.saveToStorage();
    this.renderAlarms();
    this.closeForm();
  }

  saveToStorage() {
    localStorage.setItem("aether_alarms", JSON.stringify(this.alarms));
    
    // Toggle dashboard active alarms indicator
    const hasActive = this.alarms.some(a => a.active);
    if (hasActive) {
      this.alarmIndicator.classList.add("active");
    } else {
      this.alarmIndicator.classList.remove("active");
    }
  }

  deleteAlarm(id) {
    sounds.playTick();
    this.alarms = this.alarms.filter(a => a.id !== id);
    this.saveToStorage();
    this.renderAlarms();
  }

  toggleAlarmActive(id) {
    sounds.playTick();
    this.alarms = this.alarms.map(a => {
      if (a.id === id) {
        return { ...a, active: !a.active };
      }
      return a;
    });
    this.saveToStorage();
    this.renderAlarms();
  }

  renderAlarms() {
    this.alarmListEl.innerHTML = "";
    
    if (this.alarms.length === 0) {
      this.alarmListEl.innerHTML = `<div class="no-alarms">No alarms set.</div>`;
      this.alarmIndicator.classList.remove("active");
      return;
    }

    const hasActive = this.alarms.some(a => a.active);
    if (hasActive) {
      this.alarmIndicator.classList.add("active");
    } else {
      this.alarmIndicator.classList.remove("active");
    }

    this.alarms.forEach(alarm => {
      const [hStr, mStr] = alarm.time.split(":");
      let displayTime = alarm.time;
      let ampm = "";
      
      // Compute 12h representation for UI
      let h = parseInt(hStr);
      ampm = h >= 12 ? "PM" : "AM";
      h = h % 12 || 12;
      displayTime = `${h.toString().padStart(2, '0')}:${mStr}`;

      const daysLabel = alarm.days.length === 0 
        ? "Once" 
        : alarm.days.length === 7 
          ? "Every day" 
          : alarm.days.map(d => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d]).join(", ");

      const item = document.createElement("div");
      item.className = "alarm-item";
      item.innerHTML = `
        <div class="alarm-info">
          <div class="alarm-time">
            ${displayTime} <span class="ampm">${ampm}</span>
          </div>
          <div class="alarm-meta">
            <span>${alarm.label}</span> &bull; 
            <span class="alarm-days">${daysLabel}</span>
          </div>
        </div>
        <div class="alarm-controls">
          <label class="switch-label">
            <input type="checkbox" class="switch-input alarm-toggle" data-id="${alarm.id}" ${alarm.active ? 'checked' : ''}>
            <span class="switch-slider"></span>
          </label>
          <button class="alarm-delete-btn" data-id="${alarm.id}" title="Delete alarm">
            <svg viewBox="0 0 24 24">
              <path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z" />
            </svg>
          </button>
        </div>
      `;

      // Event listeners inside dynamic items
      item.querySelector(".alarm-toggle").addEventListener("change", () => {
        this.toggleAlarmActive(alarm.id);
      });

      item.querySelector(".alarm-delete-btn").addEventListener("click", () => {
        this.deleteAlarm(alarm.id);
      });

      this.alarmListEl.appendChild(item);
    });
  }

  checkAlarms(now, currentHours, currentMinutes, currentSeconds) {
    // 1. Check Snoozed Alarm
    if (this.snoozeTime && Date.now() >= this.snoozeTime) {
      this.snoozeTime = null;
      this.triggerRinger("Snooze Alarm", currentHours, currentMinutes);
      return;
    }

    // Check scheduled alarms only at the beginning of the minute
    if (currentSeconds !== 0) return;

    const currentDay = now.getDay();
    const padH = currentHours.toString().padStart(2, "0");
    const padM = currentMinutes.toString().padStart(2, "0");
    const formattedTime = `${padH}:${padM}`;

    this.alarms.forEach(alarm => {
      if (!alarm.active) return;
      
      // Match time
      if (alarm.time === formattedTime) {
        // Match day repeat. If empty days list, rings only "Once"
        if (alarm.days.length === 0 || alarm.days.includes(currentDay)) {
          this.triggerRinger(alarm.label, currentHours, currentMinutes);
          this.ringingAlarm = alarm;
        }
      }
    });
  }

  triggerRinger(label, h, m) {
    // Display Alarm ringing overlay
    const padH = h.toString().padStart(2, "0");
    const padM = m.toString().padStart(2, "0");
    let ampm = h >= 12 ? "PM" : "AM";
    let formattedHour = h % 12 || 12;

    this.overlayTime.textContent = `${formattedHour.toString().padStart(2, '0')}:${padM} ${ampm}`;
    this.overlayLabel.textContent = label;
    this.overlay.classList.add("active");
    
    // Start synthesizing Audio sound
    sounds.startAlarmBuzzer();
  }

  dismissAlarm() {
    this.overlay.classList.remove("active");
    sounds.stopAlarmBuzzer();
    
    // If it was a single alarm ("Once"), turn off active state so it won't ring tomorrow
    if (this.ringingAlarm && this.ringingAlarm.days.length === 0) {
      this.toggleAlarmActive(this.ringingAlarm.id);
    }
    this.ringingAlarm = null;
    this.snoozeTime = null;
  }

  snoozeAlarm() {
    this.overlay.classList.remove("active");
    sounds.stopAlarmBuzzer();

    // Set snooze time to 5 minutes in the future
    const snoozeDurationMs = 5 * 60 * 1000;
    this.snoozeTime = Date.now() + snoozeDurationMs;
    this.ringingAlarm = null;
  }
}

// --- STOPWATCH MANAGER ---
class StopwatchManager {
  constructor() {
    this.startTime = 0;
    this.elapsedTime = 0;
    this.timerId = null;
    this.isRunning = false;
    this.laps = [];
    this.lastLapTime = 0;

    // DOM elements
    this.displayEl = document.getElementById("stopwatchDisplay");
    this.startBtn = document.getElementById("stopwatchStartBtn");
    this.lapBtn = document.getElementById("stopwatchLapBtn");
    this.resetBtn = document.getElementById("stopwatchResetBtn");
    this.lapsContainer = document.getElementById("lapsContainer");
    this.lapsListEl = document.getElementById("lapsList");
  }

  init() {
    this.startBtn.addEventListener("click", () => this.toggle());
    this.lapBtn.addEventListener("click", () => this.lap());
    this.resetBtn.addEventListener("click", () => this.reset());
  }

  toggle() {
    sounds.playTick();
    if (this.isRunning) {
      // Pause stopwatch
      this.isRunning = false;
      this.elapsedTime += Date.now() - this.startTime;
      cancelAnimationFrame(this.timerId);
      
      this.startBtn.innerHTML = `
        <svg viewBox="0 0 24 24">
          <path d="M8,5.14V19.14L19,12.14L8,5.14Z" />
        </svg> Start`;
      this.lapBtn.disabled = true;
    } else {
      // Start stopwatch
      this.isRunning = true;
      this.startTime = Date.now();
      this.tick();
      
      this.startBtn.innerHTML = `
        <svg viewBox="0 0 24 24">
          <path d="M14,19H18V5H14M6,19H10V5H6V19Z" />
        </svg> Pause`;
      this.lapBtn.disabled = false;
      this.resetBtn.disabled = false;
    }
  }

  tick() {
    const elapsed = this.elapsedTime + (Date.now() - this.startTime);
    this.updateDisplay(elapsed);
    this.timerId = requestAnimationFrame(() => this.tick());
  }

  updateDisplay(timeMs) {
    let milliseconds = Math.floor((timeMs % 1000) / 10);
    let seconds = Math.floor((timeMs / 1000) % 60);
    let minutes = Math.floor((timeMs / (1000 * 60)) % 60);
    let hours = Math.floor((timeMs / (1000 * 60 * 60)) % 24);

    const hStr = hours.toString().padStart(2, "0");
    const mStr = minutes.toString().padStart(2, "0");
    const sStr = seconds.toString().padStart(2, "0");
    const msStr = milliseconds.toString().padStart(2, "0");

    this.displayEl.innerHTML = `${hStr}:${mStr}:${sStr}<span class="ms">.${msStr}</span>`;
  }

  lap() {
    sounds.playTick();
    const currentTotal = this.elapsedTime + (Date.now() - this.startTime);
    const lapSplit = currentTotal - this.lastLapTime;
    this.lastLapTime = currentTotal;

    this.laps.push({
      lapNum: this.laps.length + 1,
      split: currentTotal,
      lapTime: lapSplit
    });

    this.renderLaps();
  }

  renderLaps() {
    this.lapsContainer.style.display = "block";
    this.lapsListEl.innerHTML = "";

    // Show newest laps at the top
    const displayLaps = [...this.laps].reverse();
    displayLaps.forEach(lap => {
      const formattedTotal = this.formatTimeMs(lap.split);
      const formattedLap = this.formatTimeMs(lap.lapTime);

      const li = document.createElement("li");
      li.className = "lap-item";
      li.innerHTML = `
        <span class="lap-number">Lap ${lap.lapNum}</span>
        <span class="lap-time">${formattedTotal}</span>
        <span class="lap-diff">+${formattedLap}</span>
      `;
      this.lapsListEl.appendChild(li);
    });
  }

  formatTimeMs(timeMs) {
    let milliseconds = Math.floor((timeMs % 1000) / 10);
    let seconds = Math.floor((timeMs / 1000) % 60);
    let minutes = Math.floor((timeMs / (1000 * 60)) % 60);
    let hours = Math.floor(timeMs / (1000 * 60 * 60));

    const mStr = minutes.toString().padStart(2, "0");
    const sStr = seconds.toString().padStart(2, "0");
    const msStr = milliseconds.toString().padStart(2, "0");

    if (hours > 0) {
      return `${hours.toString().padStart(2, "0")}:${mStr}:${sStr}.${msStr}`;
    }
    return `${mStr}:${sStr}.${msStr}`;
  }

  reset() {
    sounds.playTick();
    this.isRunning = false;
    cancelAnimationFrame(this.timerId);
    this.startTime = 0;
    this.elapsedTime = 0;
    this.lastLapTime = 0;
    this.laps = [];
    
    this.updateDisplay(0);
    this.lapsContainer.style.display = "none";
    this.lapsListEl.innerHTML = "";
    
    this.startBtn.innerHTML = `
      <svg viewBox="0 0 24 24">
        <path d="M8,5.14V19.14L19,12.14L8,5.14Z" />
      </svg> Start`;
    this.lapBtn.disabled = true;
    this.resetBtn.disabled = true;
  }
}

// --- COUNTDOWN TIMER MANAGER ---
class TimerManager {
  constructor() {
    this.totalTimeSec = 300; // Default 5 mins
    this.remainingTimeSec = 300;
    this.timerId = null;
    this.isRunning = false;

    // DOM elements
    this.timerRing = document.getElementById("timerProgressRing");
    this.inputSetup = document.getElementById("timerInputSetup");
    this.timeText = document.getElementById("timerTimeText");
    this.minInput = document.getElementById("timerMin");
    this.secInput = document.getElementById("timerSec");
    this.startBtn = document.getElementById("timerStartBtn");
    this.resetBtn = document.getElementById("timerResetBtn");
    this.timerIndicator = document.getElementById("timerIndicator");
  }

  init() {
    this.startBtn.addEventListener("click", () => this.toggle());
    this.resetBtn.addEventListener("click", () => this.reset());

    // Preset buttons
    document.querySelectorAll(".preset-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        sounds.playTick();
        const mins = parseInt(btn.dataset.min);
        this.minInput.value = mins.toString().padStart(2, "0");
        this.secInput.value = "00";
        this.reset();
      });
    });

    // Inputs sanitizer validation
    [this.minInput, this.secInput].forEach(input => {
      input.addEventListener("change", () => {
        let val = parseInt(input.value) || 0;
        if (val < 0) val = 0;
        if (input.id === "timerSec" && val > 59) val = 59;
        if (input.id === "timerMin" && val > 99) val = 99;
        input.value = val.toString().padStart(2, "0");
      });
    });
  }

  toggle() {
    sounds.playTick();
    if (this.isRunning) {
      // Pause
      this.isRunning = false;
      clearInterval(this.timerId);
      this.startBtn.innerHTML = `
        <svg viewBox="0 0 24 24">
          <path d="M8,5.14V19.14L19,12.14L8,5.14Z" />
        </svg> Start`;
      this.timerIndicator.classList.remove("active");
    } else {
      // Start Countdown
      this.isRunning = true;
      
      // Compute total timer seconds if we were in setup mode
      if (this.inputSetup.style.display !== "none") {
        const mins = parseInt(this.minInput.value) || 0;
        const secs = parseInt(this.secInput.value) || 0;
        this.totalTimeSec = (mins * 60) + secs;
        this.remainingTimeSec = this.totalTimeSec;
      }

      if (this.remainingTimeSec <= 0) {
        this.isRunning = false;
        return alert("Please set a countdown duration!");
      }

      this.inputSetup.style.display = "none";
      this.timeText.style.display = "block";
      this.timerIndicator.classList.add("active");

      this.updateDisplay();
      
      this.timerId = setInterval(() => this.tick(), 1000);
      this.startBtn.innerHTML = `
        <svg viewBox="0 0 24 24">
          <path d="M14,19H18V5H14M6,19H10V5H6V19Z" />
        </svg> Pause`;
      this.resetBtn.disabled = false;
    }
  }

  tick() {
    if (this.remainingTimeSec <= 0) {
      // Countdown finished
      this.isRunning = false;
      clearInterval(this.timerId);
      sounds.playTimerComplete();
      this.reset();
      return;
    }
    
    this.remainingTimeSec--;
    this.updateDisplay();
  }

  updateDisplay() {
    const mins = Math.floor(this.remainingTimeSec / 60);
    const secs = this.remainingTimeSec % 60;
    this.timeText.textContent = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

    // Update Progress Ring: circumference is 439.8 (radius 70)
    const circumference = 439.8;
    const offset = circumference - (circumference * this.remainingTimeSec / this.totalTimeSec);
    this.timerRing.style.strokeDashoffset = offset;
  }

  reset() {
    if (this.timerId) {
      clearInterval(this.timerId);
    }
    this.isRunning = false;
    this.inputSetup.style.display = "flex";
    this.timeText.style.display = "none";
    this.timerIndicator.classList.remove("active");
    this.timerRing.style.strokeDashoffset = 439.8; // Set back to empty

    this.startBtn.innerHTML = `
      <svg viewBox="0 0 24 24">
        <path d="M8,5.14V19.14L19,12.14L8,5.14Z" />
      </svg> Start`;
    this.resetBtn.disabled = true;
  }
}

// --- WORLD CLOCK MANAGER ---
class WorldClockManager {
  constructor() {
    this.cities = [];
    this.listEl = document.getElementById("worldClocksList");
    this.formEl = document.getElementById("worldClockForm");
    this.selectEl = document.getElementById("timezoneSelect");
  }

  init() {
    this.cities = JSON.parse(localStorage.getItem("aether_world_clocks")) || defaultCities;
    this.renderCities();

    this.formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const newTz = this.selectEl.value;
      if (!newTz || this.cities.includes(newTz)) return;

      sounds.playTick();
      this.cities.push(newTz);
      localStorage.setItem("aether_world_clocks", JSON.stringify(this.cities));
      this.renderCities();
      this.selectEl.value = ""; // Reset dropdown option
    });

    // Clock updates every second
    setInterval(() => this.updateClocks(), 1000);
  }

  deleteCity(timezone) {
    sounds.playTick();
    this.cities = this.cities.filter(c => c !== timezone);
    localStorage.setItem("aether_world_clocks", JSON.stringify(this.cities));
    this.renderCities();
  }

  renderCities() {
    this.listEl.innerHTML = "";
    
    if (this.cities.length === 0) {
      this.listEl.innerHTML = `<div class="no-alarms" style="padding: 1rem;">No world clocks added.</div>`;
      return;
    }

    this.cities.forEach(tz => {
      // Split timezone string to get city name
      const parts = tz.split("/");
      const cityName = parts[parts.length - 1].replace("_", " ");

      const item = document.createElement("div");
      item.className = "world-clock-item";
      item.setAttribute("data-tz", tz);
      item.innerHTML = `
        <div class="world-clock-info">
          <span class="world-clock-city">${cityName}</span>
          <span class="world-clock-offset">Calculating offset...</span>
        </div>
        <div class="world-clock-time">
          <span class="time-str">00:00 AM</span>
          <button class="world-clock-delete" title="Remove City">
            <svg viewBox="0 0 24 24">
              <path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z" />
            </svg>
          </button>
        </div>
      `;

      item.querySelector(".world-clock-delete").addEventListener("click", () => {
        this.deleteCity(tz);
      });

      this.listEl.appendChild(item);
    });

    this.updateClocks();
  }

  updateClocks() {
    const now = new Date();
    const items = this.listEl.querySelectorAll(".world-clock-item");
    
    items.forEach(item => {
      const tz = item.getAttribute("data-tz");
      
      // Calculate offset difference relative to local time
      const offsetHours = this.getTimezoneOffset(tz);
      const absOffset = Math.abs(offsetHours);
      const sign = offsetHours >= 0 ? "+" : "-";
      let offsetStr = offsetHours === 0 
        ? "Same time as local" 
        : `${sign}${absOffset}h relative to local`;

      item.querySelector(".world-clock-offset").textContent = offsetStr;

      // Format time for this specific timezone
      try {
        const timeStr = now.toLocaleTimeString("en-US", {
          timeZone: tz,
          hour: "2-digit",
          minute: "2-digit",
          hour12: true
        });
        item.querySelector(".time-str").textContent = timeStr;
      } catch (e) {
        console.error("Failed formatting timezone", tz, e);
      }
    });
  }

  getTimezoneOffset(timeZone) {
    const now = new Date();
    try {
      const tzDateString = now.toLocaleString("en-US", { timeZone });
      const localDateString = now.toLocaleString("en-US");
      const tzTime = new Date(tzDateString).getTime();
      const localTime = new Date(localDateString).getTime();
      const diffMs = tzTime - localTime;
      // Round to nearest 0.5 to handle half-hour timezones cleanly
      return Math.round(diffMs / (1000 * 60 * 60) * 2) / 2;
    } catch(e) {
      return 0;
    }
  }
}

// --- TAB MANAGER ---
class TabManager {
  constructor() {
    this.tabButtons = document.querySelectorAll('.tab-btn');
    this.tabPanes = document.querySelectorAll('.tab-pane');
  }

  init() {
    this.tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-tab-target');
        
        // Remove active class from all buttons and panes
        this.tabButtons.forEach(b => b.classList.remove('active'));
        this.tabPanes.forEach(p => p.classList.remove('active'));
        
        // Add active class to clicked button and target pane
        btn.classList.add('active');
        document.getElementById(targetId).classList.add('active');
        
        // Play sound if available
        if (typeof sounds !== 'undefined' && sounds.playTick) {
          sounds.playTick();
        }
      });
    });
  }
}

// --- INITIALIZE APPLICATION ---
document.addEventListener("DOMContentLoaded", () => {
  // Setup audio permissions activation
  const initAudioFeedback = () => {
    sounds.init();
    sounds.playTick();
    document.removeEventListener("click", initAudioFeedback);
  };
  document.addEventListener("click", initAudioFeedback);

  // Global sound toggle action button
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  let soundActive = true;
  soundToggleBtn.addEventListener("click", () => {
    soundActive = !soundActive;
    sounds.setSoundEnabled(soundActive);
    if (soundActive) {
      soundToggleBtn.classList.add("active");
      sounds.playChime();
    } else {
      soundToggleBtn.classList.remove("active");
    }
  });

  // Construct widgets
  const themeMgr = new ThemeManager();
  const alarmsMgr = new AlarmManager();
  const clockMgr = new ClockManager(alarmsMgr);
  const stopwatchMgr = new StopwatchManager();
  const timerMgr = new TimerManager();
  const worldClockMgr = new WorldClockManager();
  const tabMgr = new TabManager();

  // Load instances
  themeMgr.init();
  alarmsMgr.init();
  clockMgr.init();
  stopwatchMgr.init();
  timerMgr.init();
  worldClockMgr.init();
  tabMgr.init();
});
