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

function schedule() {
  clearTimeout(timer);
  if (paused || document.hidden || slides.matches(':focus-within')) return;
  timer = setTimeout(() => show((current + 1) % previews.length), 5000);
}

function show(index) {
  current = index;
  previews.forEach((preview, i) => {
    preview.hidden = i !== index;
    buttons[i].setAttribute('aria-pressed', String(i === index));
  });
  hero.style.setProperty('--scene', getComputedStyle(previews[index]).getPropertyValue('--scene'));
  schedule();
}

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
