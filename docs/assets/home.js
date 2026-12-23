const hero = document.querySelector('#top');
const picker = hero.querySelector('.picker');
const slides = hero.querySelector('.slides');
const rotation = hero.querySelector('.rotation');
const previews = [...slides.children];
const buttons = [...picker.children];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let paused = reducedMotion.matches;
let timer;
let touchStart;

// Stack the previews for crossfades, keeping only the active link interactive.
previews.forEach((preview, i) => {
  preview.inert = i !== current;
  preview.hidden = false;
});

function schedule() {
  clearTimeout(timer);
  if (paused || touchStart || document.hidden || slides.matches(':focus-within')) return;
  timer = setTimeout(() => show((current + 1) % previews.length), 5000);
}

function show(index, direction = (current + 1) % previews.length === index ? 1 : Math.sign(index - current)) {
  slides.style.setProperty('--offset', direction * 24 + 'px');
  current = index;
  previews.forEach((preview, i) => {
    preview.inert = i !== index;
    buttons[i].setAttribute('aria-pressed', String(i === index));
  });
  hero.style.setProperty('--scene', getComputedStyle(previews[index]).getPropertyValue('--scene'));
  schedule();
}

slides.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
  clearTimeout(timer);
}, { passive: true });

function finishTouch(event) {
  const start = touchStart;
  touchStart = null;
  if (start && event.type === 'touchend') {
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) {
      // A horizontal swipe must not also follow the product link.
      if (event.cancelable) event.preventDefault();
      const direction = dx < 0 ? 1 : -1;
      show((current + direction + previews.length) % previews.length, direction);
      return;
    }
  }
  schedule();
}
slides.addEventListener('touchend', finishTouch, { passive: false });
slides.addEventListener('touchcancel', finishTouch);

function setPaused(value) {
  paused = value;
  rotation.title = paused ? 'Play rotation' : 'Pause rotation';
  rotation.setAttribute('aria-label', rotation.title);
  rotation.classList.toggle('paused', paused);
  slides.setAttribute('aria-live', paused ? 'polite' : 'off');
  schedule();
}

buttons.forEach((button, index) => button.addEventListener('click', () => show(index)));
rotation.addEventListener('click', () => setPaused(!paused));
slides.addEventListener('focusin', () => clearTimeout(timer));
slides.addEventListener('focusout', () => queueMicrotask(schedule));
document.addEventListener('visibilitychange', schedule);
reducedMotion.addEventListener('change', () => setPaused(reducedMotion.matches));
rotation.hidden = picker.hidden = false;
setPaused(paused);
