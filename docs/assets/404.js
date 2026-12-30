/* 404 page: background follows the app in focus, CityScout searches for the real address, and its raccoon watches the pointer */
(function () {
  const page = document.querySelector('[data-lost]');
  const rail = document.querySelector('[data-phones]');
  const phones = [...rail.children];

  let path = location.pathname;
  try { path = decodeURIComponent(path); } catch (e) { /* keep the raw address */ }
  if (!/404\.html$/.test(path) && path !== '/') document.querySelector('[data-path]').textContent = path;

  const focus = phone => page.style.setProperty('--scene', getComputedStyle(phone).getPropertyValue('--scene'));
  phones.forEach(phone => {
    phone.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') focus(phone); });
    phone.addEventListener('focus', () => focus(phone));
  });

  /* The buttons on the screens that say they lead home really do */
  const home = document.querySelector('.lost-links a').href;
  rail.addEventListener('click', e => {
    if (!e.target.closest('[data-home]')) return;
    const link = e.target.closest('a'), app = link.href;
    link.href = home;
    setTimeout(() => { link.href = app; });
  });

  /* When the phones scroll sideways, use the one in the middle */
  let frame;
  rail.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const middle = innerWidth / 2;
      const away = phone => { const box = phone.getBoundingClientRect(); return Math.abs(box.left + box.width / 2 - middle); };
      focus(phones.reduce((a, b) => away(b) < away(a) ? b : a));
    });
  }, { passive: true });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const eyes = document.querySelectorAll('.eye');
  addEventListener('pointermove', e => {
    eyes.forEach(eye => {
      const box = eye.getBoundingClientRect();
      const x = e.clientX - box.left - box.width / 2, y = e.clientY - box.top - box.height / 2, far = Math.hypot(x, y) || 1;
      eye.style.setProperty('--x', x / far * 45 + '%');
      eye.style.setProperty('--y', y / far * 45 + '%');
    });
  }, { passive: true });
})();
