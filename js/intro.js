
// js/intro.js
// 대기 → 제목 → 공감 조합과 아래 문장 동시 시작 → 파란빛
// 속도, 이동 거리와 빛 효과는 css/intro.css에서 조정한다.
(() => {
  const hero = document.getElementById('home');
  const chars = hero.querySelectorAll('#hero-typing .typing-char');
  const lastChar = chars[chars.length - 1];
  const pieces = hero.querySelectorAll('.empathy-piece');
  const lastPiece = pieces[pieces.length - 1];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const initialWait = 550;
  const pauseBeforeWord = 420;
  let ready = false;
  let started = false;

  function showFullText() {
    document.documentElement.classList.remove('astra-intro-enabled');
  }

  function afterAnimation(element, name, next) {
    function onEnd(event) {
      if (event.target !== element || event.animationName !== name) return;
      element.removeEventListener('animationend', onEnd);
      next();
    }
    element.addEventListener('animationend', onEnd);
  }

  function assembleWord() {
    if (!hero.getClientRects().length) return showFullText();
    afterAnimation(lastPiece, 'astra-piece-arrival', () => hero.classList.add('intro-complete'));
    hero.classList.add('intro-assemble');
  }

  function typeTitle() {
    if (!hero.getClientRects().length) return showFullText();
    afterAnimation(lastChar, 'astra-character-type', () => setTimeout(assembleWord, pauseBeforeWord));
    hero.classList.add('intro-text');
  }

  function playOnce() {
    if (!ready || started || document.hidden || !hero.getClientRects().length) return;
    started = true;
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(typeTitle, initialWait)));
  }

  async function onLoad() {
    if (document.fonts) await document.fonts.ready;
    ready = true;
    playOnce();
  }

  if (reduced.matches || !lastChar || !lastPiece) return showFullText();
  reduced.addEventListener('change', showFullText, {once: true});
  // 상세 화면에서 돌아왔을 때, 중간에 취소된 애니메이션으로 문장이 가려지지 않게 한다.
  hero.addEventListener('animationcancel', event => {
    if (event.animationName.startsWith('astra-') && !hero.getClientRects().length) showFullText();
  });
  document.addEventListener('visibilitychange', playOnce);
  window.addEventListener('hashchange', () => requestAnimationFrame(playOnce));
  if (document.readyState === 'complete') onLoad();
  else window.addEventListener('load', onLoad, {once: true});
})();

