function addPinDigit(digit) {
    const input = document.getElementById('passinput');
    const password = document.getElementById('password').textContent.trim();
    const status = document.getElementById('inputstatus');

    if (input.value.length >= password.length) {
        return;
    }

    input.value += digit;
    status.textContent = '';

    if (input.value.length === password.length) {
        checkpass();
    }
}

function typeone() {
    addPinDigit('1');
}

function typetwo() {
    addPinDigit('2');
}

function typethree() {
    addPinDigit('3');
}

function typefour() {
    addPinDigit('4');
}

function typefive() {
    addPinDigit('5');
}

function typesix() {
    addPinDigit('6');
}

function typeseven() {
    addPinDigit('7');
}

function typeeight() {
    addPinDigit('8');
}

function typenine() {
    addPinDigit('9');
}

function typezero() {
    addPinDigit('0');
}

function typeclear() {
    document.getElementById('passinput').value = '';
    document.getElementById('inputstatus').textContent = '';
}

function checkpass() {
    const password = document.getElementById('password').textContent.trim();
    const input = document.getElementById('passinput');
    const status = document.getElementById('inputstatus');

    if (input.value.trim() === password) {
        window.location.href = new URL('homescreen.html', window.location.href).href;
        return;
    }

    status.textContent = 'Wrong PIN. Try again.';
    input.value = '';
}
