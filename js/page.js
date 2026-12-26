
// js/page.js
// 탐색, 메뉴, 스크롤과 연락처
(() => {
  const main = document.getElementById('resume-main');
  const visible = node => node.getClientRects().length > 0;

  function trackHeader() {
    const header = main.querySelector('header');
    const update = () => {
      const height = Math.ceil(header.getBoundingClientRect().height);
      if (height) document.documentElement.style.setProperty('--resume-header-height', height + 'px');
    };
    update();
    if (window.ResizeObserver) new ResizeObserver(update).observe(header);
    window.addEventListener('resize', update);
    document.fonts?.ready.then(update);
  }

  function setupMenus() {
    const menus = [];
    const close = target => menus.forEach(({header, setOpen}) => {
      if (!target || !header.contains(target)) setOpen(false);
    });
    document.querySelectorAll('header').forEach((header, i) => {
      const nav = header.querySelector('nav');
      if (!nav) return;
      nav.id ||= 'mobile-nav-' + i;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mobile-menu-toggle';
      button.setAttribute('aria-controls', nav.id);
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
      header.insertBefore(button, nav);

      function setOpen(open) {
        nav.classList.toggle('mobile-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      }
      setOpen(false);
      button.addEventListener('click', () => setOpen(!nav.classList.contains('mobile-open')));
      nav.addEventListener('click', event => {
        if (event.target.closest('a')) setOpen(false);
      });
      menus.push({header, setOpen});
    });
    document.addEventListener('click', event => close(event.target));
    window.addEventListener('hashchange', () => close());
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') close();
    });
  }

  function setupContact() {
    const button = document.getElementById('copy-contact-email');
    const email = button.closest('.contact-line').querySelector('.contact-value');
    const status = document.getElementById('contact-copy-status');
    let timer;

    async function copy(text) {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch { /* 로컬 파일 등에서는 아래 대체 방식을 사용한다. */ }
      const field = document.createElement('textarea');
      field.value = text;
      field.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.append(field);
      field.select();
      try { return document.execCommand('copy'); }
      catch { return false; }
      finally { field.remove(); button.focus(); }
    }

    button.addEventListener('click', async () => {
      const ok = await copy(email.textContent.trim());
      status.textContent = ok ? '복사 완료' : '복사 실패 — 주소를 직접 복사해 주세요.';
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 2200);
    });
  }

  function observeSections() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
    const selector = [
      '#about .story-inner', '#page-emoticon .emoticon-opening-inner', '#resume-main main section:not(#home) > small',
      '#resume-main main section > h2', '#resume-main main section > p',
      '#resume-main article', '#contact .contact-profile',
      '#contact .btn', '.project > .project-number', '.project > h2', '.project > .lead', '.block'
    ].join(', ');
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting, boundingClientRect} of entries) {
        if (!visible(target)) target.classList.remove('is-visible');
        else if (isIntersecting) target.classList.add('is-visible');
        else if (boundingClientRect.top >= innerHeight - 24) target.classList.remove('is-visible');
      }
    }, {rootMargin: '0px 0px -24px 0px'});
    document.querySelectorAll(selector).forEach(node => {
      node.classList.add('scroll-reveal');
      observer.observe(node);
    });
    document.documentElement.classList.add('reveal-ready');
  }

  function trackPage() {
    const pages = [main, ...document.querySelectorAll('.detail-page')].map(page => ({
      page,
      sections: page.querySelectorAll(page === main ? 'main section' : '.project'),
      links: page.querySelectorAll(page === main ? 'nav a' : '.project-index a')
    }));
    function update() {
      const current = pages.find(({page}) => visible(page));
      if (!current) return;
      let id = current.sections[0]?.id;
      current.sections.forEach(section => {
        if (section.getBoundingClientRect().top <= 150) id = section.id;
      });
      if (current.activeId === id) return;
      current.activeId = id;
      current.links.forEach(link => link.classList.toggle('active', link.hash === '#' + id));
    }
    let pending = false;
    function scheduleUpdate() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        update();
      });
    }
    window.addEventListener('scroll', scheduleUpdate, {passive: true});
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', () => requestAnimationFrame(() => {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: 'instant'});
      update();
    }));
    update();
  }

  trackHeader();
  setupMenus();
  setupContact();
  observeSections();
  trackPage();
})();

