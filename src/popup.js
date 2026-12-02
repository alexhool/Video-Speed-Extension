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
  if (!code) return 'None';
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
    recording = button;
    button.classList.add('recording');
    button.textContent = '…';
  });
  // Clicking away cancels
  button.addEventListener('blur', () => {
    if (recording !== button) return;
    showKey(button, button.dataset.code);
    recording = null;
  });
}

for (const checkbox of checkboxes) {
  checkbox.addEventListener('change', () => {
    chrome.storage.local.set({ [checkbox.id]: checkbox.checked });
  });
}

// Empty snaps back, too low becomes the minimum
stepInput.addEventListener('change', async () => {
  if (Number.isNaN(stepInput.valueAsNumber)) {
    const { step } = await chrome.storage.local.get({ step: DEFAULTS.step });
    stepInput.value = step;
    return;
  }
  const step = Math.max(stepInput.valueAsNumber, Number(stepInput.min));
  stepInput.value = step;
  chrome.storage.local.set({ step });
});

// Esc cancels
document.addEventListener('keydown', (event) => {
  if (!recording || MODIFIERS.includes(event.key)) return;
  event.preventDefault();
  const code = event.key === 'Escape' ? recording.dataset.code : event.code;
  const changes = { [recording.id]: code };
  // A key taken from another action leaves that action unbound
  const other = keyButtons.find(
    (button) => button !== recording && button.dataset.code === code
  );
  if (other) {
    changes[other.id] = '';
    showKey(other, '');
  }
  chrome.storage.local.set(changes);
  showKey(recording, code);
  recording.blur();
  recording = null;
});

load();
