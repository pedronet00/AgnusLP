(() => {
  // Sequência de entrada do hero
  const hero = document.querySelector('.hero');
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-loaded')));

    // O símbolo do hero acompanha o ponteiro de leve
  const mark = document.getElementById('heroMark');
  const finePointer = window.matchMedia('(pointer: fine)');
  hero.addEventListener('pointermove', e => {
    if (!finePointer.matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = hero.getBoundingClientRect();
    mark.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 2);
    mark.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 2);
  });
  hero.addEventListener('pointerleave', () => {
    mark.style.setProperty('--mx', 0);
    mark.style.setProperty('--my', 0);
  });

  // Menu mobile
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Telas do OdonTech
  const tabs = [...document.querySelectorAll('.tour-list [role="tab"]')];
  const panel = document.getElementById('panel-tour');
  const img = document.getElementById('tourImg');
  const path = document.getElementById('tourPath');
  const caption = document.getElementById('tourCaption');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Pré-carrega as telas para a troca ser imediata
  tabs.forEach(t => { const i = new Image(); i.src = t.dataset.img; });

  let swapTimer;
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    path.textContent = tab.dataset.path;
    caption.textContent = tab.dataset.desc;
    if (focus) {
      tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce.matches ? 'auto' : 'smooth' });
    }

    clearTimeout(swapTimer);
    const apply = () => {
      img.src = tab.dataset.img;
      img.alt = tab.dataset.alt;
      img.classList.remove('is-swapping');
    };
    if (reduce.matches) return apply();
    img.classList.add('is-swapping');
    swapTimer = setTimeout(apply, 200);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      if (tab.getAttribute('aria-selected') !== 'true') select(tab);
    });
    tab.addEventListener('keydown', e => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      let next;
      if (step) next = tabs[(i + step + tabs.length) % tabs.length];
      if (e.key === 'Home') next = tabs[0];
      if (e.key === 'End') next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
      select(next, true);
    });
  });

  // Diagnóstico: monta a mensagem e abre o WhatsApp
  const form = document.getElementById('brief');
  const preview = document.getElementById('briefPreview');
  const negocio = document.getElementById('f-negocio');
  const negocioErro = document.getElementById('f-negocio-erro');
  const WHATSAPP = '5518991667210';

  const buildMessage = () => {
    const d = new FormData(form);
    const val = k => (d.get(k) || '').toString().trim();
    const linhas = ['Olá, Pedro! Vim pelo site da Agnus.'];
    linhas.push(val('negocio') ? 'Tenho um negócio de ' + val('negocio') + '.' : 'Quero conversar sobre um projeto.');
    if (val('hoje')) linhas.push('Hoje a gente controla tudo ' + val('hoje') + '.');
    if (val('pessoas')) linhas.push('O sistema seria usado por ' + val('pessoas') + '.');
    if (val('trava')) linhas.push('O que mais atrapalha: ' + val('trava'));
    return linhas.join('\n');
  };
  const render = () => { preview.textContent = buildMessage(); };

  const setError = on => {
    negocioErro.hidden = !on;
    if (on) negocio.setAttribute('aria-invalid', 'true');
    else negocio.removeAttribute('aria-invalid');
  };

  form.addEventListener('input', () => {
    render();
    if (negocio.value.trim()) setError(false);
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!negocio.value.trim()) {
      setError(true);
      negocio.focus();
      return;
    }
    const url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(buildMessage());
    window.open(url, '_blank', 'noopener');
  });
  render();

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
