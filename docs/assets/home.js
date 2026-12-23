const hero = document.querySelector('#top');
const picker = hero.querySelector('.picker');
const previews = [...hero.querySelectorAll('.preview')];
const buttons = [...picker.children];

buttons.forEach((button, index) => {
  button.addEventListener('click', () => {
    previews.forEach((preview, i) => {
      preview.hidden = i !== index;
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
    hero.style.setProperty('--scene', getComputedStyle(previews[index]).getPropertyValue('--scene'));
  });
});
picker.hidden = false;
