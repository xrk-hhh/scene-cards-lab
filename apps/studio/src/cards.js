import './pages.css';
import { readScene } from './storage.js';

const scope = document.getElementById('print-scope');
const initialScope = new URL(location.href).searchParams.get('scope');
if (['all', 'sources', 'C'].includes(initialScope)) scope.value = initialScope;
function updateScope() {
  document.body.dataset.print = scope.value;
  const url = new URL(location.href);
  url.searchParams.set('scope', scope.value);
  history.replaceState(null, '', url);
}
scope.addEventListener('change', updateScope);
updateScope();
document.getElementById('print-cards').onclick = () => window.print();

Promise.all(
  [...document.querySelectorAll('.print-card img')].map((image) =>
    image.decode(),
  ),
)
  .then(() => {
    document.getElementById('print-cards').disabled = false;
  })
  .catch(() => {
    document.getElementById('card-error').textContent =
      '卡片图案读取失败，请刷新或检查本地资源后再打印。';
  });

readScene('published')
  .then((scene) => {
    if (!scene) return;
    document.getElementById('print-title').textContent = scene.title;
    const gift = scene.presentation?.gift;
    if (!gift || !(gift.to || gift.from || gift.message)) return;
    document.getElementById('print-message').hidden = false;
    document.getElementById('print-to').textContent = gift.to
      ? `给 ${gift.to}`
      : '';
    document.getElementById('print-greeting').textContent = gift.message;
    document.getElementById('print-from').textContent = gift.from
      ? `来自 ${gift.from}`
      : '';
  })
  .catch(() => {
    /* Printing the original tracking cards remains available without browser storage. */
  });
