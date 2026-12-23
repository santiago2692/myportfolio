(() => {
  const tour = document.querySelector('#tour');
  const chapters = tour.querySelector('.chapters');
  const links = [...chapters.children];
  const screens = tour.querySelectorAll('.screen-rail a');
  const captions = tour.querySelectorAll('.captions p');
  const controls = tour.querySelector('.controls');
  const stage = tour.querySelector('.stage');
  let current = 0;

  function show(index) {
    current = (index + links.length) % links.length;
    const focused = tour.contains(document.activeElement) && document.activeElement;
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
      screens[i].hidden = captions[i].hidden = i !== current;
    });
    controls.querySelector('output').textContent = (current + 1) + ' / ' + links.length;
    if (links.includes(focused)) links[current].focus({ preventScroll:true });
    if ([...screens].includes(focused)) screens[current].focus({ preventScroll:true });
    if (chapters.scrollWidth > chapters.clientWidth) {
      const rect = links[current].getBoundingClientRect();
      chapters.scrollLeft += rect.left - chapters.getBoundingClientRect().left + (rect.width - chapters.clientWidth) / 2;
    }
  }

  links.forEach((link, i) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    show(i);
  }));
  const [prev, next] = controls.querySelectorAll('button');
  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  tour.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive:true });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(44, Math.abs(end.clientY - start.clientY))) {
      if (event.cancelable) event.preventDefault();
      show(current + (dx < 0 ? 1 : -1));
    }
    start = null;
  });
  controls.hidden = false;
  show(0);
})();
