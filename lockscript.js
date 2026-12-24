function updateLockScreenClock() {
    const now = new Date();
    const time = document.getElementById('time');
    const statusTime = document.getElementById('status-time');
    const date = document.getElementById('date');

    const clockText = now.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
        hour12: (() => { try { return localStorage.getItem('phone-os-time-format') === '12'; } catch { return false; } })(),
    });

    time.textContent = clockText;
    statusTime.textContent = clockText;
    date.textContent = now.toLocaleDateString([], {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    });
}

updateLockScreenClock();
setInterval(updateLockScreenClock, 30000);

const unlockSlider = document.getElementById('unlock-slider');
const sliderThumb = document.getElementById('slider-thumb');
let pointerStartX = 0;
let thumbOffset = 0;
let maxThumbOffset = 0;

sliderThumb.addEventListener('pointerdown', (event) => {
    pointerStartX = event.clientX;
    maxThumbOffset = unlockSlider.clientWidth - sliderThumb.offsetWidth - 8;
    sliderThumb.classList.remove('resetting');
    sliderThumb.setPointerCapture(event.pointerId);
    event.preventDefault();
});

sliderThumb.addEventListener('pointermove', (event) => {
    if (!sliderThumb.hasPointerCapture(event.pointerId)) return;

    const distance = event.clientX - pointerStartX;
    thumbOffset = Math.max(0, Math.min(maxThumbOffset, distance));
    sliderThumb.style.transform = `translateX(${thumbOffset}px)`;
});

function finishUnlockSlide(event) {
    if (!sliderThumb.hasPointerCapture(event.pointerId)) return;

    sliderThumb.releasePointerCapture(event.pointerId);
    if (thumbOffset >= maxThumbOffset * 0.82) {
        window.location.href = 'password.html';
        return;
    }

    thumbOffset = 0;
    sliderThumb.classList.add('resetting');
    sliderThumb.style.transform = 'translateX(0)';
}

sliderThumb.addEventListener('pointerup', finishUnlockSlide);
sliderThumb.addEventListener('pointercancel', finishUnlockSlide);
sliderThumb.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        window.location.href = 'password.html';
    }
});

