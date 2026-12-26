
// js/background.js
// 섹션의 위치에 따라 지도와 메뉴 강조 표시를 함께 갱신한다.
(() => {
  const root = document.getElementById('resume-main');
  const sections = Array.from(root.querySelectorAll('main > section'));
  const links = root.querySelectorAll('header a[href]');
  const sky = document.createElement('div');
  sky.className = 'astra-scenes';
  sky.setAttribute('aria-hidden', 'true');
  const layers = sections.map(() => sky.appendChild(document.createElement('i')));
  root.appendChild(sky);
  let current = -1;
  let queued = false;

  function refresh() {
    queued = false;
    if (!root.getClientRects().length) return;
    let index = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= innerHeight / 2) index = i;
    });
    if (root.getBoundingClientRect().bottom <= innerHeight + 2) index = sections.length - 1;
    if (index === current) return;
    layers[current]?.classList.remove('visible');
    layers[index].classList.add('visible');
    current = index;
    for (const link of links) {
      if (link.hash === '#' + sections[index].id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(refresh);
  }
  for (const event of ['scroll', 'resize', 'pageshow', 'hashchange', 'load']) {
    window.addEventListener(event, schedule, {passive: true});
  }
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(schedule);
    sections.forEach(section => observer.observe(section));
  }
  refresh();

  // 유성의 시작 시각, x, y, 지속 시간 계수, 밝기
  const events = [
    [0, 175, 142, 3.3, 1],
    [0.12, 715, 345, 3.7, 0.78],
    [0.76, 472, 105, 2.9, 0.65],
    [0.99, 263, 414, 3.5, 0.87],
    [1.36, 858, 168, 3.1, 0.86],
    [3.28, 100, 320, 3.2, 0.6],
    [3.94, 568, 429, 3.8, 1],
    [4.1, 326, 130, 3, 0.67],
    [4.49, 789, 292, 3.6, 0.93],
    [4.78, 384, 375, 3.2, 0.83],
    [6.89, 545, 113, 3.1, 0.87],
    [7.07, 880, 356, 3.5, 0.75],
    [7.81, 162, 215, 3.2, 1],
    [8.1, 660, 402, 3.7, 0.9],
    [8.23, 353, 327, 3, 0.67]
  ];
  const layer = layers[0];
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  layer.appendChild(canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, start = 0, w = 0, h = 0, scale = 1;

  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    scale = Math.min(w / 960, h / 540 * 1.25);
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function draw(now) {
    const time = ((now - start) / 1000 + .4) % 10;
    ctx.clearRect(0, 0, w, h);
    for (const [t, x, y, duration, intensity] of events) {
      const p = ((time - t + 10) % 10) / (duration * .2);
      if (p >= 1) continue;
      const fade = Math.min(1, p * 5, (1 - p) * 4);
      const offset = 360 * (p - .5) * scale;
      ctx.save();
      ctx.translate(x * w / 960 - offset, y * h / 540 + offset);
      ctx.globalAlpha = fade * fade * (3 - 2 * fade) * intensity;
      const length = (130 + 95 * intensity) * Math.min(1, p * 3) * scale;
      const tail = ctx.createLinearGradient(0, 0, length, -length);
      tail.addColorStop(0, 'rgba(255,255,255,.78)');
      tail.addColorStop(.5, 'rgba(255,255,255,.24)');
      tail.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = tail;
      ctx.lineWidth = Math.max(.8, scale * 1.12);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(length, -length);
      ctx.stroke();

      const radius = Math.max(.75, scale) * intensity;
      ctx.scale(radius, radius);
      const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 11);
      halo.addColorStop(0, 'white');
      halo.addColorStop(.24, 'rgba(255,255,255,.23)');
      halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(-11, -11, 22, 22);
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.moveTo(0, -9);
      for (let i = 0; i < 4; i++) {
        ctx.bezierCurveTo(.7, -.7, .7, -.7, 9, 0);
        ctx.rotate(Math.PI / 2);
      }
      ctx.fill();
      ctx.restore();
    }
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (document.hidden || reduced.matches || !layer.classList.contains('visible') || !layer.getClientRects().length) {
      ctx.clearRect(0, 0, w, h);
      return;
    }
    resize();
    start = performance.now();
    frame = requestAnimationFrame(draw);
  }
  new MutationObserver(sync).observe(layer, {attributes: true, attributeFilter: ['class']});
  window.addEventListener('resize', resize);
  window.addEventListener('hashchange', sync);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  sync();
})();

