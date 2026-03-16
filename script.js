// ===========================
// iOS Calculator - script.js
// ===========================

let currentValue = '0';       // Chno kaytban f l-chasha
let previousValue = '';       // L-valor li kan qbel
let operator = null;          // L-3amaliya (+, -, x, /)
let shouldResetScreen = false; // Wash khasso yreset l-chasha

const display = document.querySelector('.result span');
const buttons = document.querySelectorAll('.item');
const operatorButtons = document.querySelectorAll('.item3:not(.equal)');

// ---- Update l-affichage ----
function updateDisplay(value) {
    display.textContent = formatNumber(value);
    adjustFontSize(value);
}

// ---- Format l-arqam (1,000,000) ----
function formatNumber(value) {
    if (value === 'Error') return 'Error';

    // Ila kayn point (virgule), ma-nformatich ba3d l-point
    const parts = value.split('.');
    const intPart = parseFloat(parts[0]).toLocaleString('en-US');
    
    if (parts.length > 1) {
        return intPart + '.' + parts[1];
    }
    return intPart;
}

// ---- Adjust font size ila t-wl l-9im ----
function adjustFontSize(value) {
    const len = value.toString().replace(/,/g, '').length;
    display.classList.remove('small', 'xsmall');
    if (len > 12) {
        display.classList.add('xsmall');
    } else if (len > 8) {
        display.classList.add('small');
    }
}

// ---- Input chiffre ----
function inputDigit(digit) {
    if (shouldResetScreen) {
        currentValue = digit;
        shouldResetScreen = false;
    } else {
        if (currentValue === '0') {
            currentValue = digit;
        } else {
            if (currentValue.replace('.', '').replace('-', '').length >= 9) return;
            currentValue += digit;
        }
    }
    updateDisplay(currentValue);
}

// ---- Virgule / Point ----
function inputDecimal() {
    if (shouldResetScreen) {
        currentValue = '0.';
        shouldResetScreen = false;
        updateDisplay(currentValue);
        return;
    }
    if (!currentValue.includes('.')) {
        currentValue += '.';
        updateDisplay(currentValue);
    }
}

// ---- AC - Clear koll chi ----
function clearAll() {
    currentValue = '0';
    previousValue = '';
    operator = null;
    shouldResetScreen = false;
    updateDisplay('0');
    clearActiveOperator();
    // Rja3 l-button l-AC
    document.querySelector('.clear').textContent = 'AC';
}

// ---- +/- Negative ----
function toggleNegative() {
    currentValue = (parseFloat(currentValue) * -1).toString();
    updateDisplay(currentValue);
}

// ---- % Pourcentage ----
function percentage() {
    currentValue = (parseFloat(currentValue) / 100).toString();
    updateDisplay(currentValue);
}

// ---- Choos l-3amaliya ----
function setOperator(op) {
    if (operator && !shouldResetScreen) {
        calculate();
    }
    previousValue = currentValue;
    operator = op;
    shouldResetScreen = true;

    // Highlight l-operator active
    clearActiveOperator();
    const activeBtn = [...operatorButtons].find(btn => btn.textContent === op);
    if (activeBtn) activeBtn.classList.add('active');
}

// ---- Clear highlight ----
function clearActiveOperator() {
    operatorButtons.forEach(btn => btn.classList.remove('active'));
}

// ---- Hisab l-3amaliya ----
function calculate() {
    if (!operator || !previousValue) return;

    const prev = parseFloat(previousValue);
    const curr = parseFloat(currentValue);
    let result;

    switch (operator) {
        case '+': result = prev + curr; break;
        case '-': result = prev - curr; break;
        case 'x': result = prev * curr; break;
        case '÷':
            if (curr === 0) {
                currentValue = 'Error';
                updateDisplay('Error');
                operator = null;
                previousValue = '';
                shouldResetScreen = true;
                clearActiveOperator();
                return;
            }
            result = prev / curr;
            break;
        default: return;
    }

    // Round bach ma-y-jibch +-floating point
    result = parseFloat(result.toPrecision(10));

    // Save f historique 9bel ma-nresetiw
    const histExpr = formatNumber(previousValue) + ' ' + operator + ' ' + formatNumber(currentValue);
    const histResult = formatNumber(result.toString());

    currentValue = result.toString();
    operator = null;
    previousValue = '';
    shouldResetScreen = true;

    updateDisplay(currentValue);
    clearActiveOperator();

    // Update AC button
    document.querySelector('.clear').textContent = 'C';

    // Add to history
    if (typeof addToHistory === 'function') {
        addToHistory(histExpr, histResult);
    }
}

// ===========================
// Event Listeners
// ===========================
buttons.forEach(button => {
    button.addEventListener('click', () => {
        const text = button.textContent.trim();

        // Numbers
        if (button.classList.contains('numbers')) {
            inputDigit(text);
            document.querySelector('.clear').textContent = 'C';
        }
        // Comma / Point
        else if (button.classList.contains('comma')) {
            inputDecimal();
            document.querySelector('.clear').textContent = 'C';
        }
        // Clear
        else if (button.classList.contains('clear')) {
            clearAll();
        }
        // Negative
        else if (button.classList.contains('negative')) {
            toggleNegative();
        }
        // Percent
        else if (button.classList.contains('persent')) {
            percentage();
        }
        // Equal
        else if (button.classList.contains('equal')) {
            calculate();
        }
        // Operators (+, -, x, /)
        else if (button.classList.contains('sign') && !button.classList.contains('persent')) {
            setOperator(text);
        }
    });
});

// ===========================
// Keyboard Support
// ===========================
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
    else if (e.key === '.') inputDecimal();
    else if (e.key === '+') setOperator('+');
    else if (e.key === '-') setOperator('-');
    else if (e.key === '*') setOperator('x');
    else if (e.key === '/') { e.preventDefault(); setOperator('÷'); }
    else if (e.key === 'Enter' || e.key === '=') calculate();
    else if (e.key === 'Escape') clearAll();
    else if (e.key === 'Backspace') {
        if (currentValue.length > 1) {
            currentValue = currentValue.slice(0, -1);
        } else {
            currentValue = '0';
        }
        updateDisplay(currentValue);
    }
    else if (e.key === '%') percentage();
});

// Init
updateDisplay('0');