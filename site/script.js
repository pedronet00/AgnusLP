(() => {
  // Sequência de entrada do hero
  const hero = document.querySelector('.hero');
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-loaded')));

  // As telas do fundo do hero acompanham o ponteiro de leve
  // (no máximo uma atualização por quadro, e sem medir o layout a cada movimento)
  const shots = document.getElementById('heroShots');
  const finePointer = window.matchMedia('(pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let px = 0, py = 0, frame = 0;
  const apply = () => {
    frame = 0;
    shots.style.transform = `translate(${px * -14}px, ${py * -10}px)`;
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(apply); };
  hero.addEventListener('pointermove', e => {
    if (!finePointer.matches || reducedMotion.matches) return;
    px = (e.clientX / window.innerWidth - .5) * 2;
    py = (e.clientY / window.innerHeight - .5) * 2;
    queue();
  });
  hero.addEventListener('pointerleave', () => { px = py = 0; queue(); });

  // Processo: a etapa que cruza a linha de leitura vira a ativa e troca a ilustração do palco.
  // IntersectionObserver em vez de ouvir o scroll, para não pesar na rolagem.
  const process = document.querySelector('.process');
  if (process && 'IntersectionObserver' in window) {
    const steps = [...process.querySelectorAll('.steps li')];
    const arts = [...process.querySelectorAll('.art')];
    const setStep = n => {
      if (process.dataset.step === String(n)) return;
      process.dataset.step = n;
      steps.forEach((li, i) => li.classList.toggle('is-active', i === n - 1));
      arts.forEach((art, i) => art.classList.toggle('is-active', i === n - 1));
    };
    // No celular o palco ocupa o topo, então a linha de leitura fica mais abaixo
    const stacked = window.matchMedia('(max-width: 860px)').matches;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setStep(Number(e.target.dataset.step)); });
    }, { rootMargin: stacked ? '-68% 0px -30% 0px' : '-49% 0px -49% 0px' });
    steps.forEach(li => io.observe(li));
    setStep(1);
  }

  // Carrossel de projetos: rolagem nativa com snap; o JS só cuida das setas, do contador e do cartão em foco
  const track = document.querySelector('.case-track');
  if (track) {
    const slides = [...track.children];
    const prev = document.querySelector('[data-carousel-prev]');
    const next = document.querySelector('[data-carousel-next]');
    const current = document.querySelector('[data-carousel-current]');
    document.querySelector('[data-carousel-total]').textContent = String(slides.length).padStart(2, '0');
    let index = 0;

    const setIndex = i => {
      index = i;
      slides.forEach((s, j) => s.classList.toggle('is-current', j === i));
      current.textContent = String(i + 1).padStart(2, '0');
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
    };
    const go = i => {
      const target = slides[Math.max(0, Math.min(slides.length - 1, i))];
      track.scrollTo({ left: target.offsetLeft - slides[0].offsetLeft, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => go(index - 1));
    next.addEventListener('click', () => go(index + 1));
    track.addEventListener('keydown', e => {
      if (e.target !== track) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    });
    // O cartão mais visível no trilho é o atual
    const ratios = new Map();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => ratios.set(e.target, e.intersectionRatio));
      let best = 0;
      slides.forEach((s, j) => { if ((ratios.get(s) || 0) > (ratios.get(slides[best]) || 0)) best = j; });
      if (best !== index) setIndex(best);
    }, { root: track, threshold: [0, .25, .5, .75, 1] });
    slides.forEach(s => io.observe(s));
    setIndex(0);
  }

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
