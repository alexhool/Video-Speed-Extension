// Edits the speed keys and options
const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta'];

// Short names for keys without a symbol
const KEY_NAMES = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  NumpadAdd: 'Num +',
  NumpadSubtract: 'Num -',
  NumpadMultiply: 'Num *',
  NumpadDivide: 'Num /',
};

const keyButtons = [...document.querySelectorAll('.key')];
const checkboxes = [...document.querySelectorAll('input[type=checkbox]')];
const stepInput = document.getElementById('step');

let layout = null;
let recording = null;

function keyName(code) {
  if (layout.has(code)) return layout.get(code).toUpperCase();
  return KEY_NAMES[code] ?? code.replace('Numpad', 'Num ');
}

function showKey(button, code) {
  button.dataset.code = code;
  button.classList.remove('recording');
  button.textContent = keyName(code);
  button.title = code;
}

async function load() {
  layout = await navigator.keyboard.getLayoutMap();
  const settings = await chrome.storage.local.get(DEFAULTS);
  for (const button of keyButtons) showKey(button, settings[button.id]);
  for (const checkbox of checkboxes) checkbox.checked = settings[checkbox.id];
  stepInput.value = settings.step;
}

for (const button of keyButtons) {
  button.addEventListener('click', () => {
    if (recording) showKey(recording, recording.dataset.code);
    recording = button;
    button.classList.add('recording');
    button.textContent = '…';
  });
}

for (const checkbox of checkboxes) {
  checkbox.addEventListener('change', () => {
    chrome.storage.local.set({ [checkbox.id]: checkbox.checked });
  });
}

stepInput.addEventListener('change', () => {
  if (stepInput.checkValidity()) {
    chrome.storage.local.set({ step: stepInput.valueAsNumber });
  }
});

// Esc cancels
document.addEventListener('keydown', (event) => {
  if (!recording || MODIFIERS.includes(event.key)) return;
  event.preventDefault();
  const code = event.key === 'Escape' ? recording.dataset.code : event.code;
  chrome.storage.local.set({ [recording.id]: code });
  showKey(recording, code);
  recording.blur();
  recording = null;
});

load();
