'use strict';
const one = selector => document.querySelector(selector);
const viewer = one('#viewer');
const video = viewer.querySelector('video');
const replay = one('#replay');
const launch = one('.launch');
const photo = one('a.portrait');
const statusLine = one('#status');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let request = 0;
let loading = false;
let startTimeout;

function motionOptions() {
  launch.querySelector('span').textContent = reduce.matches ? 'Смотреть фото' : 'Оживить фото';
  replay.hidden = reduce.matches;
  photo.setAttribute('aria-label', reduce.matches ? 'Открыть фотографию Василия Пескова' : 'Оживить фотографию Василия Пескова');
}
function reset() {
  request++;
  clearTimeout(startTimeout);
  video.pause();
  video.classList.remove('show');
  loading = false;
  statusLine.textContent = '';
  replay.querySelector('span').textContent = 'Оживить фото';
}
function failed() {
  reset();
  statusLine.textContent = 'Не удалось воспроизвести фрагмент. Фотография доступна для просмотра.';
  replay.querySelector('span').textContent = 'Попробовать снова';
  video.removeAttribute('src');
  video.load();
}
async function playOnce() {
  if (reduce.matches || !viewer.open) return;
  reset();
  const ticket = request;
  loading = true;
  video.muted = true;
  if (!video.hasAttribute('src')) video.src = 'peskov.mp4';
  video.currentTime = 0;
  replay.querySelector('span').textContent = 'Отменить';
  startTimeout = setTimeout(() => {
    if (ticket === request && loading) statusLine.textContent = 'Загружаем фрагмент…';
  }, 420);
  try {
    await video.play();
    if (ticket !== request || !viewer.open || reduce.matches) return;
    clearTimeout(startTimeout);
    loading = false;
    statusLine.textContent = '';
    video.classList.add('show');
    replay.querySelector('span').textContent = 'Вернуть фото';
  } catch (error) {
    if (ticket === request && viewer.open) failed();
  }
}
video.addEventListener('ended', () => {
  if (video.classList.contains('show')) replay.querySelector('span').textContent = 'Ещё раз';
});
video.addEventListener('error', () => {
  if (viewer.open && !reduce.matches && video.hasAttribute('src')) failed();
});
function showPortrait(event) {
  event.preventDefault();
  reset();
  viewer.showModal();
  viewer.scrollTop = 0;
  if (!reduce.matches) playOnce();
}
if (typeof viewer.showModal === 'function') {
  motionOptions();
  launch.hidden = false;
  launch.addEventListener('click',showPortrait);
  photo.addEventListener('click',showPortrait);
}
replay.addEventListener('click', () => {
  if (loading || !video.paused) reset();
  else playOnce();
});
one('.dismiss').addEventListener('click', () => viewer.close());
viewer.addEventListener('close',reset);
reduce.addEventListener('change', () => {
  reset();
  motionOptions();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && viewer.open) reset();
});

const menu = one('#menu');
const header = one('header');
one('#partners').append(one('.marks').cloneNode(true));
function toggleMenu(show) {
  header.classList.toggle('open',show);
  menu.setAttribute('aria-expanded',String(show));
  menu.textContent = show ? 'Закрыть' : 'Меню';
}
menu.addEventListener('click', () => toggleMenu(!header.classList.contains('open')));
one('#sections').addEventListener('click', () => toggleMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const info = one('#info');
const content = one('#info-text');
one('#info .close').addEventListener('click', () => info.close());
for (const modal of [info,viewer]) {
  modal.addEventListener('click', e => {
    const rect = modal.getBoundingClientRect();
    if (e.target === modal && (e.clientX < rect.left || e.clientX > rect.right ||
      e.clientY < rect.top || e.clientY > rect.bottom)) modal.close();
  });
}
const sections = [['Василий Песков','#heading'],['Герои','../#heroes'],['Найти своего героя','../#quiz'],['Предложить героя','../#suggest'],['Подкаст','../#podcast'],['О проекте','../#about']];
function addLink(label,path) {
  const link = document.createElement('a');
  link.href = path;
  link.textContent = label + ' ↗';
  link.addEventListener('click', () => info.close());
  content.append(link);
}
document.querySelectorAll('[data-show]').forEach(button => button.addEventListener('click', () => {
  const name = button.dataset.show;
  one('#info-title').textContent = name;
  content.replaceChildren();
  if (name === 'Поиск') {
    const input = document.createElement('input');
    input.type = 'search';
    input.setAttribute('aria-label','Поиск по разделам');
    input.placeholder = 'Поиск по разделам';
    const render = () => {
      const match = input.value.toLowerCase().trim();
      const items = sections.filter(([label]) => label.toLowerCase().includes(match));
      content.replaceChildren(input);
      for (const [label,path] of items) addLink(label,path);
      if (!items.length) content.append('Раздел не найден');
      input.focus();
    };
    input.addEventListener('input',render);
    info.showModal();
    render();
  } else {
    const p = document.createElement('p');
    const editors = name === 'Редакция';
    p.textContent = editors ? 'Редакция проекта «Герои Заповедного дела» собирает и проверяет истории о людях, которые сохраняют природу России.' : 'Вход в личный кабинет пока недоступен. Тест можно пройти без регистрации.';
    content.append(p);
    if (editors) addLink('Как предложить героя','../#suggest');
    else addLink('Найти своего героя','../#quiz');
    info.showModal();
  }
}));

