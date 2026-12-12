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

  // Demonstrações dos projetos: a capa vira o sistema (demos/, num iframe) só quando a pessoa clica
  document.querySelectorAll('[data-demo]').forEach(box => {
    const path = box.closest('.shot-frame').querySelector('[data-demo-path]');
    const hint = box.closest('.case-shots').querySelector('.demo-hint');
    const open = () => {
      if (box.classList.contains('is-live')) return;
      const frame = document.createElement('iframe');
      frame.src = box.dataset.demo;
      frame.title = box.dataset.demoTitle;
      box.replaceChildren(frame);
      box.classList.add('is-live');
      if (hint) hint.textContent = 'Use o menu da demonstração para navegar. Os dados são fictícios.';
      frame.addEventListener('load', () => frame.focus(), { once: true });
      // A demo avisa a página quando troca de tela, para a barra de endereço acompanhar
      window.addEventListener('message', e => {
        if (e.source === frame.contentWindow && e.data && e.data.demo === 'path') path.textContent = e.data.value;
      });
    };
    box.addEventListener('click', open);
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
