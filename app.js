const defaultState = {
  livingLight: true,
  brightness: 72,
  temperature: 22,
  doorLocked: true,
  movieNight: false,
  activity: [
    { time: "18:10", text: "Living room lights were turned on" },
    { time: "17:42", text: "Front door was locked" },
    { time: "16:25", text: "Climate system set to Auto" },
  ],
};

const state = loadState();
const elements = {
  lightSwitch: document.querySelector('[data-device="livingLight"]'),
  brightness: document.querySelector("#brightness"),
  livingCard: document.querySelector(".light-card"),
  lightStatus: document.querySelector("#living-light-status"),
  temperature: document.querySelector("#temperature-value"),
  doorState: document.querySelector("#door-state"),
  doorButton: document.querySelector("#door-button"),
  lockIcon: document.querySelector("#lock-icon"),
  sceneState: document.querySelector("#scene-state"),
  sceneButton: document.querySelector("#scene-button"),
  activityList: document.querySelector("#activity-list"),
  onlineCount: document.querySelector("#online-count"),
  energyValue: document.querySelector("#energy-value"),
  updated: document.querySelector("#last-updated"),
  toast: document.querySelector("#toast"),
};

function loadState() {
  try {
    return { ...defaultState, ...JSON.parse(localStorage.getItem("gscontrol-dashboard")) };
  } catch {
    return { ...defaultState, activity: [...defaultState.activity] };
  }
}

function saveState() {
  localStorage.setItem("gscontrol-dashboard", JSON.stringify(state));
}

function addActivity(text) {
  state.activity.unshift({
    time: new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date()),
    text,
  });
  state.activity = state.activity.slice(0, 3);
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => elements.toast.classList.remove("show"), 2400);
}

function render() {
  const { livingLight, brightness, temperature, doorLocked, movieNight } = state;
  elements.lightSwitch.setAttribute("aria-pressed", String(livingLight));
  elements.livingCard.classList.toggle("is-off", !livingLight);
  elements.brightness.value = brightness;
  elements.lightStatus.textContent = livingLight ? `On · ${brightness}%` : "Off";
  elements.temperature.textContent = temperature;
  elements.doorState.textContent = doorLocked ? "Locked" : "Unlocked";
  elements.doorState.classList.toggle("unlocked", !doorLocked);
  elements.doorButton.textContent = doorLocked ? "Unlock door" : "Lock door";
  elements.lockIcon.textContent = doorLocked ? "▣" : "□";
  elements.sceneButton.textContent = movieNight ? "Scene is active" : "Activate scene";
  elements.sceneState.textContent = movieNight ? "Lights dimmed · Shades closed" : "Ready when you are";
  elements.onlineCount.textContent = livingLight ? "4 / 4" : "3 / 4";
  elements.energyValue.textContent = movieNight ? "6.8" : "7.2";
  elements.updated.textContent = "Updated just now";
  elements.activityList.innerHTML = state.activity
    .map(({ time, text }) => `<li><time>${time}</time>${text}</li>`)
    .join("");
  saveState();
}

elements.lightSwitch.addEventListener("click", () => {
  state.livingLight = !state.livingLight;
  addActivity(`Living room lights were turned ${state.livingLight ? "on" : "off"}`);
  showToast(`Living room lights turned ${state.livingLight ? "on" : "off"}`);
  render();
});

elements.brightness.addEventListener("input", (event) => {
  state.brightness = Number(event.target.value);
  state.livingLight = true;
  render();
});

document.querySelector("#increase-temp").addEventListener("click", () => {
  state.temperature = Math.min(28, state.temperature + 1);
  addActivity(`Climate target raised to ${state.temperature}°C`);
  showToast(`Temperature set to ${state.temperature}°C`);
  render();
});

document.querySelector("#decrease-temp").addEventListener("click", () => {
  state.temperature = Math.max(16, state.temperature - 1);
  addActivity(`Climate target lowered to ${state.temperature}°C`);
  showToast(`Temperature set to ${state.temperature}°C`);
  render();
});

elements.doorButton.addEventListener("click", () => {
  state.doorLocked = !state.doorLocked;
  addActivity(`Front door was ${state.doorLocked ? "locked" : "unlocked"}`);
  showToast(`Front door ${state.doorLocked ? "locked" : "unlocked"}`);
  render();
});

elements.sceneButton.addEventListener("click", () => {
  state.movieNight = !state.movieNight;
  if (state.movieNight) {
    state.livingLight = true;
    state.brightness = 28;
    state.temperature = 21;
    addActivity("Movie night scene was activated");
    showToast("Movie night is ready");
  } else {
    addActivity("Movie night scene was turned off");
    showToast("Movie night turned off");
  }
  render();
});

document.querySelector("#reset-button").addEventListener("click", () => {
  Object.assign(state, { ...defaultState, activity: [...defaultState.activity] });
  showToast("Demo reset to its default state");
  render();
});

render();
