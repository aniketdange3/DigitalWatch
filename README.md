# ⌚ AETHER - Modern Digital Dashboard Watch

![AETHER Watch Preview](https://img.shields.io/badge/AETHER-Modern_Digital_Watch-blueviolet?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)
![CSS3](https://img.shields.io/badge/css3-%231572B6.svg?style=for-the-badge&logo=css3&logoColor=white)
![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white)

A feature-rich, highly customizable digital watch built from the ground up to serve as a comprehensive timing dashboard. AETHER features multiple alarms, a precise stopwatch with lap tracking, preset timers, global world clocks, and custom synthesized audio using the Web Audio API.

## 🚀 Features

- **Dynamic Theme Management:** Seamless toggle between vibrant Light and sleek Dark modes.
- **Glassmorphism UI:** Stunning, modern visual aesthetics relying on pure CSS blur effects, fluid gradients, and scalable SVGs.
- **Synthesized Web Audio:** No external `.mp3` or `.wav` files needed! Sound generation (ticks, chimes, alarms) is built programmatically using oscillators and the Web Audio API.
- **Comprehensive Timing Suite:**
  - **Main Clock:** Configurable 12h/24h formats with smooth SVG ring progression.
  - **Alarms Widget:** Custom labels, repeat scheduling by day of the week, snooze functionality.
  - **Stopwatch:** Millisecond precision achieved via `requestAnimationFrame` with lap tracking.
  - **Countdown Timer:** Input custom times or use quick presets (e.g., 25-min Pomodoro).
  - **World Clock:** Track time across various global timezones simultaneously.

## 🧠 Showcase: Modern Problem Solving

This project was built to demonstrate advanced problem-solving skills and core software engineering principles using pure Vanilla JavaScript, CSS, and HTML.

1. **Decoupled Architecture:** 
   Instead of writing "spaghetti" code, the app relies on independent class-based managers (`ClockManager`, `AlarmManager`, `TimerManager`, `StopwatchManager`, `SoundManager`). This achieves high cohesion, low coupling, and easy maintainability.

2. **Performance Optimization:** 
   - **Stopwatch Precision:** Uses `requestAnimationFrame` instead of `setInterval` to ensure perfectly smooth millisecond tracking without drift or lag.
   - **DOM Management:** Updates are batched and localized. Progress rings are updated smoothly using CSS `stroke-dashoffset` instead of redrawing the DOM elements, effectively avoiding layout thrashing.
   
3. **Web Audio Synthesis API:** 
   Rather than fetching potentially heavy external audio assets, sound feedback relies purely on code. Utilizing JavaScript `Oscillators`, custom frequency envelopes, and gain ramps guarantees instant, offline-capable, and precise audio synthesis.

4. **Robust Date Math:** 
   Handling timezones, repeating alarms matching exactly to the start of a second, leap days, and week number calculation without utilizing external libraries like `moment.js` or `date-fns`.

## 🛠 Setup & Installation

Since this project requires no external dependencies, bundlers, or build steps, it's ready to go instantly:

1. Clone the repository:
   ```bash
   git clone https://github.com/AniketDange23/DigitalWatch.git
   ```
2. Navigate to the project directory:
   ```bash
   cd DigitalWatch
   ```
3. Open `index.html` in your favorite modern browser, or spin up a local server.

## 💡 Usage

- Use the top navigation bar to switch between the Clock, Alarms, Stopwatch, Timer, and World Clock tabs.
- Toggle between 12-hour and 24-hour formats and Light/Dark themes via the header controls.
- Enable/disable the synthesized audio feedback using the speaker button.

---
*Designed & Developed to showcase the power of native web technologies.*
