// Changes the active video's speed with the bound keys and shows it in a panel
const MAX_SPEED = 16;
const FLASH_TIME = 1000; // [ms]
const PANEL_STYLE = `
  :host {
    position: fixed;
    z-index: 2147483647;
    translate: -100% 0;
    pointer-events: none;
  }
  div {
    padding: 4px 8px;
    color: #fff;
    font: 14px sans-serif;
    text-shadow: 0 0 3px #000;
  }
`;

const settings = { ...DEFAULTS };
let video = null;
let host = null;
let panel = null;
let hideTimer = 0;
let frame = 0;

function area(element) {
  const rect = element.getBoundingClientRect();
  return rect.width * rect.height;
}

// Playing first, then largest
function findVideo() {
  const videos = [...document.querySelectorAll('video')].filter(
    (candidate) => area(candidate) > 0
  );
  videos.sort(
    (first, second) =>
      first.paused - second.paused || area(second) - area(first)
  );
  return videos[0] ?? null;
}

function isTyping(event) {
  const target = event.composedPath()[0];
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  );
}

function createPanel() {
  host = document.createElement('video-speed-control');
  const shadow = host.attachShadow({ mode: 'closed' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(PANEL_STYLE);
  shadow.adoptedStyleSheets = [sheet];
  panel = document.createElement('div');
  shadow.append(panel);
}

// Follows the video, including into fullscreen
function place() {
  if (!video.isConnected) {
    hide();
    return;
  }
  const container = document.fullscreenElement ?? document.documentElement;
  if (host.parentNode !== container) container.append(host);
  const rect = video.getBoundingClientRect();
  host.hidden = rect.width === 0;
  host.style.top = `${rect.top}px`;
  host.style.left = `${rect.right}px`;
  frame = requestAnimationFrame(place);
}

function show() {
  if (!host) createPanel();
  panel.textContent = video.playbackRate.toFixed(2);
  clearTimeout(hideTimer);
  if (!settings.alwaysShow) hideTimer = setTimeout(hide, FLASH_TIME);
  if (!frame) frame = requestAnimationFrame(place);
}

function hide() {
  host.hidden = true;
  cancelAnimationFrame(frame);
  frame = 0;
}

function nextSpeed(code, speed) {
  if (code === settings.fasterKey) return speed + settings.step;
  if (code === settings.slowerKey) return speed - settings.step;
  return 1;
}

function setSpeed(target, speed) {
  const rounded = Math.round(speed * 100) / 100;
  target.playbackRate = Math.min(Math.max(rounded, settings.step), MAX_SPEED);
  chrome.storage.local.set({ speed: target.playbackRate });
  video = target;
  show();
}

chrome.storage.local.get(DEFAULTS).then((stored) => {
  Object.assign(settings, stored);
});

chrome.storage.onChanged.addListener((changes) => {
  for (const [key, change] of Object.entries(changes)) {
    settings[key] = change.newValue;
  }
  if (changes.alwaysShow && video) show();
});

window.addEventListener(
  'keydown',
  (event) => {
    const keys = [settings.fasterKey, settings.slowerKey, settings.resetKey];
    const hasModifier = event.ctrlKey || event.altKey || event.metaKey;
    if (!keys.includes(event.code) || hasModifier || isTyping(event)) return;
    const target = findVideo();
    if (!target) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    setSpeed(target, nextSpeed(event.code, target.playbackRate));
  },
  true
);

document.addEventListener(
  'play',
  (event) => {
    if (!(event.target instanceof HTMLVideoElement)) return;
    if (settings.rememberSpeed) event.target.playbackRate = settings.speed;
    video = event.target;
    if (settings.alwaysShow) show();
  },
  true
);

// Speed changes from the site's own controls
document.addEventListener(
  'ratechange',
  (event) => {
    if (event.target === video) show();
  },
  true
);
