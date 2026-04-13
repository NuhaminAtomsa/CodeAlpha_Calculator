const resultEl = document.getElementById('result');
const expressionEl = document.getElementById('expression');

let current = '0';
let previous = '';
let operator = null;
let shouldResetScreen = false;

// ── Helpers ──────────────────────────────────────────────────────────────────

function updateDisplay() {
  resultEl.textContent = current;
  // Shrink font for long numbers
  resultEl.classList.remove('small', 'xsmall');
  if (current.length > 12) resultEl.classList.add('xsmall');
  else if (current.length > 9) resultEl.classList.add('small');
}

function setExpression(text) {
  expressionEl.textContent = text;
}

function clearAll() {
  current = '0';
  previous = '';
  operator = null;
  shouldResetScreen = false;
  setExpression('');
  updateDisplay();
  clearActiveOperator();
}

function clearActiveOperator() {
  document.querySelectorAll('.btn.operator').forEach(b => b.classList.remove('active-op'));
}

function highlightOperator(op) {
  clearActiveOperator();
  const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  document.querySelectorAll('.btn.operator').forEach(b => {
    if (b.dataset.value === op) b.classList.add('active-op');
  });
}

// ── Core logic ────────────────────────────────────────────────────────────────

function inputNumber(value) {
  if (shouldResetScreen) {
    current = value;
    shouldResetScreen = false;
  } else {
    current = current === '0' ? value : current + value;
  }
  updateDisplay();
}

function inputDecimal() {
  if (shouldResetScreen) {
    current = '0.';
    shouldResetScreen = false;
    updateDisplay();
    return;
  }
  if (!current.includes('.')) {
    current += '.';
    updateDisplay();
  }
}

function toggleSign() {
  if (current === '0') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  updateDisplay();
}

function setOperator(op) {
  if (operator && !shouldResetScreen) {
    calculate();
  }
  previous = current;
  operator = op;
  shouldResetScreen = true;
  const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  setExpression(`${previous} ${opSymbols[op]}`);
  highlightOperator(op);
}

function calculate() {
  if (!operator || shouldResetScreen) return;

  const a = parseFloat(previous);
  const b = parseFloat(current);
  const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/':
      if (b === 0) {
        setExpression('');
        current = 'Error';
        operator = null;
        shouldResetScreen = true;
        updateDisplay();
        return;
      }
      result = a / b;
      break;
  }

  setExpression(`${previous} ${opSymbols[operator]} ${current} =`);

  // Avoid floating point noise
  current = parseFloat(result.toPrecision(12)).toString();
  operator = null;
  shouldResetScreen = true;
  clearActiveOperator();
  updateDisplay();
}

// ── Button click handler ──────────────────────────────────────────────────────

document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const { action, value } = btn.dataset;
    handleAction(action, value);
  });
});

function handleAction(action, value) {
  switch (action) {
    case 'number':   inputNumber(value); break;
    case 'decimal':  inputDecimal(); break;
    case 'operator': setOperator(value); break;
    case 'equals':   calculate(); break;
    case 'clear':    clearAll(); break;
    case 'sign':     toggleSign(); break;
  }
}

// ── Keyboard support ──────────────────────────────────────────────────────────

const keyMap = {
  '0': ['number', '0'], '1': ['number', '1'], '2': ['number', '2'],
  '3': ['number', '3'], '4': ['number', '4'], '5': ['number', '5'],
  '6': ['number', '6'], '7': ['number', '7'], '8': ['number', '8'],
  '9': ['number', '9'],
  '.': ['decimal', null], ',': ['decimal', null],
  '+': ['operator', '+'], '-': ['operator', '-'],
  '*': ['operator', '*'], '/': ['operator', '/'],
  'Enter': ['equals', null], '=': ['equals', null],
  'Backspace': ['backspace', null],
  'Escape': ['clear', null], 'Delete': ['clear', null],
};

document.addEventListener('keydown', e => {
  const mapping = keyMap[e.key];
  if (!mapping) return;

  e.preventDefault();
  const [action, value] = mapping;

  if (action === 'backspace') {
    if (shouldResetScreen || current === 'Error') return;
    current = current.length > 1 ? current.slice(0, -1) : '0';
    updateDisplay();
    return;
  }

  handleAction(action, value);

  // Visual press feedback for matching button
  const selector = value
    ? `.btn[data-action="${action}"][data-value="${value}"]`
    : `.btn[data-action="${action}"]`;
  const btn = document.querySelector(selector);
  if (btn) {
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 120);
  }
});
