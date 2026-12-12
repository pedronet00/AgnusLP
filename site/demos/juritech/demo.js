// Demonstração do JuriTech: telas e regras reconstruídas a partir do JuriTech_Front, com dados fictícios.
// A calculadora segue as regras de CalculadoraPrazo.cs (as mesmas da landing page do JuriTech).
// A rolagem é da página da Agnus, que manda a tela por postMessage.
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const viewport = $('#viewport');
  const main = $('#main');
  const veu = $('#veu');
  const toast = $('#toast');
  const APP_W = 1000;
  const tell = (type, value) => parent !== window && parent.postMessage({ demo: type, value }, '*');

  // Escala a tela do sistema para caber na largura disponível
  const fit = () => viewport.style.setProperty('--s', viewport.clientWidth / APP_W);
  new ResizeObserver(fit).observe(viewport);
  fit();

  /* ---------- Utilitários ---------- */

  const DIA_MS = 86400000;
  const criar = (a, m, d) => new Date(Date.UTC(a, m - 1, d));
  const somar = (d, n) => new Date(d.getTime() + n * DIA_MS);
  const chave = d => d.toISOString().slice(0, 10);
  const doChave = k => { const [a, m, d] = k.split('-').map(Number); return criar(a, m, d); };
  const pad = n => String(n).padStart(2, '0');
  const SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const data = d => `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
  const diaMes = d => `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}`;
  const curto = d => `${SEMANA[d.getUTCDay()].slice(0, 3)}, ${diaMes(d)}`;
  const extensoCurto = d => `${SEMANA[d.getUTCDay()]}, ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
  const extenso = d => `${extensoCurto(d)} de ${d.getUTCFullYear()}`;
  const mesAno = d => `${MESES[d.getUTCMonth()][0].toUpperCase()}${MESES[d.getUTCMonth()].slice(1)} de ${d.getUTCFullYear()}`;
  const hm = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const money = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const ic = (id, cls = 'sm') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const badge = ([texto, tom]) => `<span class="badge t-${tom}">${texto}</span>`;
  const first = n => n.split(' ')[0];
  const cap = t => t[0].toUpperCase() + t.slice(1);

  const TODAY = criar(2026, 12, 9);
  const HOJE = chave(TODAY);
  const NOW = 8 * 60 + 50;
  let agora = NOW;
  const relogio = () => hm(Math.min(agora += 3, 23 * 60));

  /* ---------- Dados fictícios ---------- */

  const ADV = { paula: 'Paula Andrade', rafael: 'Rafael Lima' };
  const CLIENTES = [
    { id: 'lucia', nome: 'Lúcia Ferreira', sub: 'Aposentada, Pessoa física', doc: 'CPF •••.482.117-••', tel: '(11) 98472-3316', email: 'lucia.ferreira@email.com', desde: 'mar/2025' },
    { id: 'carlos', nome: 'Carlos Menezes', sub: 'Motorista, Pessoa física', doc: 'CPF •••.903.564-••', tel: '(11) 99185-0427', email: 'carlos.menezes@email.com', desde: 'ago/2025' },
    { id: 'alvorada', nome: 'Construtora Alvorada Ltda.', sub: 'Alvorada Engenharia', doc: 'CNPJ 12.345.678/0001-90', tel: '(11) 3256-7710', email: 'juridico@alvorada.com.br', desde: 'jan/2025' },
    { id: 'joao', nome: 'João Pedro Lima', sub: 'Analista de sistemas, Pessoa física', doc: 'CPF •••.667.031-••', tel: '(11) 98821-7743', email: 'joaopedro.lima@email.com', desde: 'jun/2026' },
    { id: 'helena', nome: 'Helena Prado', sub: 'Professora, Pessoa física', doc: 'CPF •••.215.890-••', tel: '(11) 97730-6152', email: 'helena.prado@email.com', desde: 'out/2026' },
    { id: 'beatriz', nome: 'Beatriz Nunes', sub: 'Enfermeira, Pessoa física', doc: 'CPF •••.378.452-••', tel: '(11) 96604-2298', email: 'beatriz.nunes@email.com', desde: 'set/2026' },
    { id: 'horizonte', nome: 'Imobiliária Horizonte Ltda.', sub: 'Horizonte Imóveis', doc: 'CNPJ 45.902.118/0001-07', tel: '(11) 3891-4420', email: 'contato@horizonteimoveis.com.br', desde: 'fev/2026' },
    { id: 'fernanda', nome: 'Fernanda Costa', sub: 'Designer, Pessoa física', doc: 'CPF •••.158.209-••', tel: '(11) 99412-8830', email: 'fernanda.costa@email.com', desde: 'nov/2026' }
  ];
  const cli = id => CLIENTES.find(c => c.id === id);
  const slug = id => norm(cli(id).nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const AG = {
    Agendado: ['Agendado', 'in'], Confirmado: ['Confirmado', 'ok'], EmAtendimento: ['Em atendimento', 'at'],
    Concluido: ['Concluído', 'ne'], Cancelado: ['Cancelado', 'ne'], NaoCompareceu: ['Não compareceu', 'cr']
  };
  const AT = { EmAndamento: ['Em andamento', 'at'], Finalizado: ['Finalizado', 'ne'] };

  let seq = 100;
  const appts = [
    [7, 600, 60, 'fernanda', 'Divórcio consensual', 'rafael', 'Concluido'],
    [7, 900, 60, 'beatriz', 'Consulta inicial', 'paula', 'NaoCompareceu'],
    [8, 570, 60, 'alvorada', 'Contrato de empreitada', 'paula', 'Concluido'],
    [8, 840, 60, 'helena', 'Usucapião: documentos', 'rafael', 'Concluido'],
    [9, 540, 60, 'lucia', 'Inventário', 'paula', 'Confirmado'],
    [9, 660, 60, 'carlos', 'Rescisão trabalhista', 'paula', 'Agendado'],
    [9, 870, 60, 'alvorada', 'Revisão de contrato', 'rafael', 'Agendado'],
    [9, 960, 60, 'joao', 'Pensão alimentícia', 'paula', 'Agendado'],
    [10, 600, 60, 'helena', 'Usucapião: retorno', 'rafael', 'Agendado'],
    [10, 930, 60, 'beatriz', 'Revisão de pensão', 'paula', 'Agendado'],
    [11, 540, 90, 'carlos', 'Preparação para audiência', 'paula', 'Agendado'],
    [11, 810, 60, 'horizonte', 'Contrato de locação', 'rafael', 'Agendado']
  ].map(([d, ini, dur, c, assunto, adv, status]) => ({ id: ++seq, dia: chave(criar(2026, 12, d)), ini, dur, cli: c, assunto, adv, status }));
  const appt = id => appts.find(a => a.id === id);

  const atendimentos = [
    { appt: 101, resumo: 'Acordo sobre guarda e partilha fechado. Minuta da petição de divórcio em elaboração.' },
    { appt: 103, resumo: 'Cliente aprovou as alterações nas cláusulas de multa e reajuste do contrato de empreitada.' },
    { appt: 104, resumo: 'Recebidas as certidões do imóvel. Falta a planta assinada pelo engenheiro.' }
  ].map(({ appt: id, resumo }) => {
    const a = appt(id);
    return { id: ++seq, appt: id, cli: a.cli, adv: a.adv, dia: a.dia, ini: a.ini, fim: a.ini + a.dur, status: 'Finalizado', resumo, notas: [], cobrancas: [] };
  });

  const prazos = [
    { id: ++seq, desc: 'Réplica à contestação', proc: '1009876-33.2026.8.26.0100', cli: 'alvorada', adv: 'rafael', final: criar(2026, 12, 9), status: 'Aberto' },
    { id: ++seq, desc: 'Manifestação sobre laudo pericial', proc: '1001234-12.2026.5.02.0045', cli: 'carlos', adv: 'paula', final: criar(2026, 12, 11), status: 'Aberto' },
    { id: ++seq, desc: 'Alegações finais', proc: '1004567-89.2026.8.26.0002', cli: 'joao', adv: 'paula', final: criar(2026, 12, 16), status: 'Aberto' },
    { id: ++seq, desc: 'Contestação', proc: '1012345-67.2026.8.26.0405', cli: 'helena', adv: 'rafael', final: criar(2026, 11, 27), status: 'Cumprido' }
  ];
  const SIT = { NoPrazo: ['No prazo', 'ok'], VenceEmBreve: ['Vence em breve', 'at'], VenceHoje: ['Vence hoje', 'at'], Vencido: ['Vencido', 'cr'], Cumprido: ['Cumprido', 'ok'], Cancelado: ['Cancelado', 'ne'] };
  const situacao = p => {
    if (p.status !== 'Aberto') return p.status;
    const d = Math.round((p.final - TODAY) / DIA_MS);
    return d < 0 ? 'Vencido' : d === 0 ? 'VenceHoje' : d <= 3 ? 'VenceEmBreve' : 'NoPrazo';
  };

  const cobrancas = [
    { id: ++seq, cli: 'joao', desc: 'Honorários, parcela 2 de 4', venc: criar(2026, 11, 27), valor: 1250, pago: 0 },
    { id: ++seq, cli: 'alvorada', desc: 'Revisão do contrato de empreitada', venc: criar(2026, 12, 10), valor: 4500, pago: 0 },
    { id: ++seq, cli: 'lucia', desc: 'Honorários do inventário, parcela 2 de 3', venc: criar(2026, 12, 15), valor: 2000, pago: 0 },
    { id: ++seq, cli: 'horizonte', desc: 'Contratos de locação, pacote mensal', venc: criar(2026, 12, 18), valor: 1800, pago: 0 },
    { id: ++seq, cli: 'helena', desc: 'Usucapião, entrada', venc: criar(2026, 12, 22), valor: 2100, pago: 0 },
    { id: ++seq, cli: 'carlos', desc: 'Honorários iniciais', venc: criar(2026, 12, 5), valor: 1500, pago: 1500 }
  ];
  let recebidoMes = 18400;
  const saldo = c => c.valor - c.pago;
  const vencida = c => saldo(c) > 0 && c.venc < TODAY;
  const statusCob = c => c.pago >= c.valor ? ['Paga', 'ok'] : c.pago > 0 ? ['Parcialmente paga', 'at'] : ['Em aberto', 'ne'];
  const inadimplente = id => cobrancas.some(c => c.cli === id && vencida(c));
  const situacaoCli = id => inadimplente(id) ? ['Inadimplente', 'cr'] : ['Em dia', 'ok'];

  const PROC = '0001234-56.2026.8.26.0100';
  const intimacoes = [
    {
      id: 1, classe: 'APELAÇÃO CÍVEL', tribunal: 'TJSP', orgao: '3ª Câmara de Direito Privado', num: PROC, disp: criar(2026, 12, 8),
      cli: 'lucia', desc: 'Contrarrazões de apelação', dias: 15,
      texto: 'Fica a parte apelada, LÚCIA FERREIRA, intimada para apresentar <mark>contrarrazões ao recurso de apelação no prazo de 15 (quinze) dias</mark>, nos termos do art. 1.010, § 1º, do CPC.'
    },
    {
      id: 2, classe: 'AÇÃO TRABALHISTA - RITO ORDINÁRIO', tribunal: 'TRT2', orgao: '45ª Vara do Trabalho de São Paulo', num: '1001234-12.2026.5.02.0045', disp: criar(2026, 11, 30),
      cli: 'carlos', desc: 'Manifestação sobre laudo pericial', dias: 8,
      texto: 'Ficam as partes intimadas para, querendo, manifestarem-se sobre o <mark>laudo pericial</mark> juntado aos autos, no prazo comum de 8 (oito) dias.'
    }
  ];

  const INSTANCIAS = {
    '2º grau': { classe: 'Apelação Cível', orgao: '3ª Câmara de Direito Privado', ajuizado: '21/11/2026' },
    '1º grau': { classe: 'Inventário', orgao: '2ª Vara da Família e Sucessões do Foro Central', ajuizado: '14/03/2025' }
  };
  const MOVIMENTOS = [
    { grau: '2º grau', d: '08/12/2026', t: 'Intimação disponibilizada', f: 'djen', p: 'Contrarrazões ao recurso de apelação em 15 dias.', prazo: 1 },
    { grau: '2º grau', d: '04/12/2026', t: 'Recebido o recurso de apelação', f: 'datajud', p: 'Distribuído à 3ª Câmara de Direito Privado.' },
    { grau: '2º grau', d: '21/11/2026', t: 'Remessa ao Tribunal de Justiça', f: 'datajud', p: 'Autos remetidos para julgamento do recurso.' },
    { grau: '1º grau', d: '18/11/2026', t: 'Apelação interposta', f: 'datajud', p: 'Petição do herdeiro Marcos Antônio Ferreira.' },
    { grau: '1º grau', d: '10/11/2026', t: 'Sentença', f: 'datajud', p: 'Homologada a partilha apresentada pela inventariante.' },
    { grau: '1º grau', d: '02/09/2026', t: 'Juntada das primeiras declarações', f: 'datajud', p: 'Bens: imóvel da Rua Itapeva e saldo em conta.' },
    { grau: '1º grau', d: '14/03/2025', t: 'Distribuição', f: 'datajud', p: 'Livre, 2ª Vara da Família e Sucessões.' }
  ];

  // Linha do tempo de cada cliente, do mais recente para o mais antigo
  const EV = {
    cad: ['Cliente cadastrado', 'userplus'], agendado: ['Atendimento agendado', 'calcheck', 'Ver na agenda', 'agenda'],
    confirmado: ['Agendamento confirmado', 'calcheck', 'Ver na agenda', 'agenda'], iniciado: ['Atendimento iniciado', 'msgs', 'Abrir atendimento', 'atendimento'],
    finalizado: ['Atendimento finalizado', 'msgs', 'Abrir atendimento', 'atendimento'], doc: ['Documento enviado', 'file', 'Ver documentos', 'docs'],
    intimacao: ['Nova intimação no processo', 'scale', 'Abrir processo', 'processo'], cobranca: ['Cobrança lançada', 'receipt', 'Ver financeiro', 'fin'],
    pagamento: ['Pagamento registrado', 'wallet', 'Ver financeiro', 'fin'], prazo: ['Prazo cadastrado', 'hourglass', 'Ver prazos', 'prazos']
  };
  const timeline = {
    lucia: [
      { tipo: 'intimacao', d: criar(2026, 12, 8), h: '07:12', p: `TJSP ${PROC}: contrarrazões ao recurso de apelação.` },
      { tipo: 'confirmado', d: criar(2026, 12, 2), h: '16:40', p: 'Inventário, 09/12 às 09:00 com Paula Andrade.' },
      { tipo: 'doc', d: criar(2026, 11, 28), h: '11:05', p: 'Matrícula do imóvel da Rua Itapeva.pdf' },
      { tipo: 'pagamento', d: criar(2026, 11, 14), h: '10:30', p: 'R$ 2.000,00 via Pix. Honorários do inventário, parcela 1 de 3.' },
      { tipo: 'intimacao', d: criar(2026, 11, 10), h: '08:02', p: 'Sentença: homologada a partilha apresentada pela inventariante.' },
      { tipo: 'cad', d: criar(2025, 3, 14), h: '15:20', p: 'Cadastro feito por Paula Andrade.' }
    ]
  };
  const eventos = id => timeline[id] || (timeline[id] = [
    ...appts.filter(a => a.cli === id).sort((a, b) => b.dia.localeCompare(a.dia)).slice(0, 2)
      .map(a => ({ tipo: 'agendado', d: somar(doChave(a.dia), -6), h: '10:15', p: `${a.assunto}, ${diaMes(doChave(a.dia))} às ${hm(a.ini)} com ${ADV[a.adv]}.` })),
    { tipo: 'doc', d: criar(2026, 10, 20), h: '14:48', p: 'Procuração assinada.pdf' },
    { tipo: 'cad', d: criar(2026, 10, 20), h: '14:30', p: `Cadastro feito por ${ADV.paula}.` }
  ]);
  const registrar = (id, tipo, p) => { eventos(id).unshift({ tipo, d: TODAY, h: hm(agora), p, nova: true }); };

  /* ---------- Navegação ---------- */

  const screens = [...main.querySelectorAll('.scr')];
  const navBtns = [...app.querySelectorAll('.nav [data-go]')];
  const NAV = { atendimento: 'atendimentos', dossie: 'clientes', processo: 'processos' };
  const st = {
    current: null,
    week: 0,
    advFiltro: '',
    drawer: null,
    atendimento: null,
    clienteBusca: '',
    clienteSit: '',
    dossie: 'lucia',
    aba: 'resumo',
    grau: '2º grau',
    prazoModo: 'lista',
    prazoFiltro: 'Aberto',
    calc: null,
    flash: 0,
    finAba: 'resumo'
  };

  const paths = {
    painel: () => '',
    agenda: () => 'agenda',
    atendimentos: () => 'atendimentos',
    atendimento: () => `atendimentos/${slug(at().cli)}`,
    clientes: () => 'clientes',
    dossie: () => `clientes/${slug(st.dossie)}${st.aba === 'resumo' ? '' : '?aba=' + st.aba}`,
    processos: () => 'processos',
    processo: () => `processos/${PROC.replace(/\D/g, '')}`,
    prazos: () => st.prazoModo === 'calc' ? 'prazos?novo=1' : 'prazos',
    financeiro: () => `financeiro${st.finAba === 'resumo' ? '' : '?aba=' + st.finAba}`
  };

  function show(name) {
    closeDialog();
    const changed = name !== st.current;
    st.current = name;
    render();
    if (changed) {
      screens.forEach(s => {
        const on = s.dataset.screen === name;
        s.classList.toggle('is-on', on);
        s.inert = !on;
      });
      navBtns.forEach(b => b.classList.toggle('on', b.dataset.go === (NAV[name] || name)));
    }
  }
  const render = () => {
    RENDER[st.current]($('#s-' + st.current));
    tell('path', paths[st.current]());
  };

  let toastTimer;
  function say(msg) {
    toast.innerHTML = `${ic('checkc')}<span>${msg}</span>`;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast.hidden = true), 3400);
  }

  function openDialog(html) {
    veu.innerHTML = `<div class="dialog" role="dialog" aria-modal="true">${html}</div>`;
    veu.hidden = false;
    const f = veu.querySelector('textarea, input');
    if (f) f.focus({ preventScroll: true });
  }
  function closeDialog() { veu.hidden = true; veu.innerHTML = ''; }

  const flashOff = () => setTimeout(() => { st.flash = 0; }, 1700);

  /* ---------- Painel ---------- */

  function rPainel(el) {
    const hoje = appts.filter(a => a.dia === HOJE).sort((a, b) => a.ini - b.ini);
    const sete = appts.filter(a => a.dia >= HOJE && a.dia <= chave(somar(TODAY, 7)) && a.status !== 'Cancelado').length;
    const semana = prazos.filter(p => p.status === 'Aberto' && p.final >= TODAY && p.final <= somar(TODAY, 7)).sort((a, b) => a.final - b.final);
    const venc = cobrancas.filter(vencida);
    const atraso = venc.reduce((s, c) => s + saldo(c), 0);
    el.innerHTML = `
      <h1 class="h1" style="margin-bottom:18px">Hoje, ${extensoCurto(TODAY)}</h1>
      <div class="kpis">
        <button type="button" data-go="agenda"><p>Próximos 7 dias</p><div><strong>${sete}</strong><span>agendamentos</span></div></button>
        <button type="button" data-go="prazos"><p>Prazos</p><div><strong>${semana.length}</strong><span>nesta semana</span></div></button>
        <button type="button" data-go="financeiro"><p>Recebido no mês</p><div><strong>${money(recebidoMes).replace(',00', '')}</strong><span>${atraso ? money(atraso) + ' em atraso' : ''}</span></div></button>
        <button type="button" data-go="clientes"><p>Clientes ativos</p><div><strong>86</strong><span>4 novos no mês</span></div></button>
      </div>
      <div class="dash">
        <div>
          <h2 class="h3" style="margin-bottom:10px">Agenda de hoje</h2>
          <ol class="panel hoje">${hoje.map(a => {
            const done = ['Cancelado', 'NaoCompareceu', 'Concluido'].includes(a.status);
            const pode = a.status === 'Agendado' || a.status === 'Confirmado';
            const acao = pode
              ? `${badge(AG[a.status])}<button type="button" class="btn pri sm" data-act="iniciar" data-id="${a.id}">${ic('play', 'xs')}Iniciar</button>`
              : a.status === 'EmAtendimento'
                ? `<button type="button" class="btn sm" data-act="iniciar" data-id="${a.id}">Continuar atendimento</button>`
                : badge(AG[a.status]);
            return `<li class="${done ? 'done' : ''}"><time>${hm(a.ini)}</time>
              <div class="who"><button type="button" data-act="dossie" data-id="${a.cli}">${cli(a.cli).nome}</button><p>${a.assunto}</p></div>
              <div class="acts">${acao}</div></li>`;
          }).join('')}</ol>
        </div>
        <div>
          <section class="curta">
            <div class="curta-head"><h2 class="h3">Prazos desta semana</h2><button type="button" data-go="prazos">Ver prazos</button></div>
            ${semana.length ? `<ul>${semana.map(p => {
              const s = situacao(p);
              return `<li><span>${p.desc}<small>${cli(p.cli).nome}</small></span>
                <span class="lado"><span>vence ${diaMes(p.final)}</span>${s !== 'NoPrazo' ? badge(SIT[s]) : ''}</span></li>`;
            }).join('')}</ul>` : '<p class="muted small">Nenhum prazo vence nos próximos dias.</p>'}
          </section>
          <section class="curta">
            <div class="curta-head"><h2 class="h3">Cobranças vencidas</h2><button type="button" data-act="fin-aba" data-id="cobrancas">Ver cobranças</button></div>
            ${venc.length ? `<ul>${venc.map(c => `<li><span>${cli(c.cli).nome}<small>${c.desc}, ${Math.round((TODAY - c.venc) / DIA_MS)} dias de atraso</small></span>
              <span class="money-cr">${money(saldo(c))}</span></li>`).join('')}</ul>` : '<p class="muted small">Nenhuma cobrança vencida.</p>'}
          </section>
        </div>
      </div>`;
  }

  /* ---------- Agenda ---------- */

  const DAY_START = 8 * 60, DAY_END = 18 * 60, HOUR_PX = 50;
  const segunda = d => somar(d, -((d.getUTCDay() + 6) % 7));
  const diasDaSemana = () => [...Array(5)].map((_, i) => somar(segunda(TODAY), st.week * 7 + i));
  const ocupados = (adv, dia, menos) => appts
    .filter(a => a.adv === adv && a.dia === dia && a.id !== menos && !['Cancelado', 'NaoCompareceu'].includes(a.status))
    .sort((a, b) => a.ini - b.ini);

  function rAgenda(el) {
    const dias = diasDaSemana();
    const a0 = dias[0], a4 = dias[4];
    const titulo = a0.getUTCMonth() === a4.getUTCMonth()
      ? `${a0.getUTCDate()} a ${a4.getUTCDate()} de ${MESES[a4.getUTCMonth()]}`
      : `${a0.getUTCDate()} de ${MESES[a0.getUTCMonth()].slice(0, 3)} a ${a4.getUTCDate()} de ${MESES[a4.getUTCMonth()].slice(0, 3)}`;
    let total = 0;
    const cols = dias.map(d => {
      const k = chave(d);
      const evs = appts.filter(a => a.dia === k && (!st.advFiltro || a.adv === st.advFiltro));
      total += evs.length;
      const blocos = evs.map(a => {
        const tom = AG[a.status][1];
        const cls = ['ag-ev', `t-${tom}`, a.status === 'Concluido' && 'st-done', a.status === 'Cancelado' && 'st-cancel',
          st.drawer && st.drawer.id === a.id && 'on', st.flash === a.id && 'flash'].filter(Boolean).join(' ');
        return `<button type="button" class="${cls}" data-act="ag-abrir" data-id="${a.id}"
          style="top:${(a.ini - DAY_START) / 60 * HOUR_PX + 1}px;height:${a.dur / 60 * HOUR_PX - 3}px">
          <b>${hm(a.ini)} ${cli(a.cli).nome}</b><span>${a.assunto}</span></button>`;
      }).join('');
      const now = k === HOJE ? `<i class="ag-now" style="top:${(NOW - DAY_START) / 60 * HOUR_PX}px"></i>` : '';
      return `<div class="ag-col${k === HOJE ? ' today' : ''}" data-slot="${k}">${blocos}${now}</div>`;
    }).join('');
    let linhas = '', horas = '';
    for (let m = DAY_START; m < DAY_END; m += 30) {
      const y = (m - DAY_START) / 60 * HOUR_PX;
      linhas += `<i class="ag-line${m % 60 ? ' half' : ''}" style="top:${y}px"></i>`;
      if (!(m % 60) && m > DAY_START) horas += `<span style="top:${y}px">${hm(m)}</span>`;
    }
    el.innerHTML = `
      <div class="ag-head">
        <h1 class="h1">Agenda</h1>
        <div class="ag-nav">
          <button type="button" class="ib bd" data-act="ag-sem" data-id="-1" aria-label="Semana anterior">${ic('chev-l')}</button>
          <button type="button" class="btn sm" data-act="ag-sem" data-id="0">Hoje</button>
          <button type="button" class="ib bd" data-act="ag-sem" data-id="1" aria-label="Próxima semana">${ic('chev-r')}</button>
        </div>
        <span class="ag-title">${titulo}</span>
        <select class="input" id="agAdv" style="width:165px" aria-label="Advogado">
          <option value="">Todos os advogados</option>
          ${Object.entries(ADV).map(([v, n]) => `<option value="${v}" ${st.advFiltro === v ? 'selected' : ''}>${n}</option>`).join('')}
        </select>
        <button type="button" class="btn pri" data-act="ag-novo">${ic('calplus')}Novo agendamento</button>
      </div>
      <div class="ag-wrap">
        <div class="panel ag-cal">
          <div class="ag-days"><span></span>${dias.map(d => `<span class="${chave(d) === HOJE ? 'today' : ''}">${SEMANA[d.getUTCDay()].slice(0, 3)} <b>${pad(d.getUTCDate())}</b></span>`).join('')}</div>
          <div class="ag-grid" style="height:${(DAY_END - DAY_START) / 60 * HOUR_PX}px">
            <div class="ag-hours">${horas}</div>
            ${cols}
            <div style="position:absolute;left:46px;right:0;top:0;bottom:0;pointer-events:none">${linhas}</div>
          </div>
        </div>
        ${total ? '' : '<p class="ag-vazio">Nenhum agendamento nesta semana.</p>'}
        <aside class="drawer${st.drawer ? ' open' : ''}" id="agDrawer">${st.drawer ? (st.drawer.mode === 'novo' ? formHtml() : detalheHtml()) : ''}</aside>
      </div>`;
    if (st.drawer && st.drawer.mode === 'novo') syncForm();
  }

  function detalheHtml() {
    const a = appt(st.drawer.id), d = doChave(a.dia);
    const pode = a.status === 'Agendado' || a.status === 'Confirmado';
    const fechado = ['Cancelado', 'NaoCompareceu', 'Concluido'].includes(a.status);
    return `
      <div class="dr-head"><div>${badge(AG[a.status])}<h4>${cli(a.cli).nome}</h4></div>
        <button type="button" class="ib" data-act="ag-fechar" aria-label="Fechar">${ic('x')}</button></div>
      <div class="dr-body">
        <ul class="facts">
          <li>${ic('cal')}<span>${cap(extensoCurto(d))}</span></li>
          <li>${ic('clock')}${hm(a.ini)} às ${hm(a.ini + a.dur)}</li>
          <li>${ic('user')}${ADV[a.adv]}</li>
          <li>${ic('file')}${a.assunto}</li>
        </ul>
        ${a.status === 'NaoCompareceu' ? `<p class="alert info">${ic('info')}<span>${first(cli(a.cli).nome)} não compareceu. Ela já remarcou para quinta às 15:30.</span></p>` : ''}
      </div>
      <div class="dr-foot">
        ${pode ? `<button type="button" class="btn pri" data-act="iniciar" data-id="${a.id}">${ic('play', 'xs')}Iniciar atendimento</button>` : ''}
        ${a.status === 'EmAtendimento' ? `<button type="button" class="btn pri" data-act="iniciar" data-id="${a.id}">Continuar atendimento</button>` : ''}
        ${a.status === 'Agendado' ? `<button type="button" class="btn" data-act="ag-confirmar" data-id="${a.id}">${ic('check')}Confirmar presença</button>` : ''}
        <button type="button" class="btn" data-act="dossie" data-id="${a.cli}">${ic('folder')}Abrir dossiê</button>
        ${fechado || a.status === 'EmAtendimento' ? '' : `<button type="button" class="dr-link" data-act="ag-cancelar" data-id="${a.id}">Cancelar agendamento</button>`}
      </div>`;
  }

  function formHtml() {
    const f = st.drawer;
    const datas = [...Array(10)].map((_, i) => somar(segunda(TODAY), i + Math.floor(i / 5) * 2)).filter(d => d >= TODAY);
    let horas = '';
    for (let m = DAY_START; m <= DAY_END - 30; m += 30) horas += `<option value="${m}" ${m === f.ini ? 'selected' : ''}>${hm(m)}</option>`;
    return `
      <div class="dr-head"><div><span class="kicker" id="fDiaTxt"></span><h4>Novo agendamento</h4></div>
        <button type="button" class="ib" data-act="ag-fechar" aria-label="Fechar">${ic('x')}</button></div>
      <div class="dr-body">
        <label class="field"><span class="lb">Cliente <em>*</em></span>
          <select class="input" id="fCli"><option value="">Selecione o cliente</option>
          ${CLIENTES.map(c => `<option value="${c.id}" ${f.cli === c.id ? 'selected' : ''}>${c.nome}</option>`).join('')}</select></label>
        <label class="field"><span class="lb">Advogado <em>*</em></span>
          <select class="input" id="fAdv">${Object.entries(ADV).map(([v, n]) => `<option value="${v}" ${f.adv === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <div class="row2">
          <label class="field"><span class="lb">Data</span>
            <select class="input" id="fDia">${datas.map(d => `<option value="${chave(d)}" ${chave(d) === f.dia ? 'selected' : ''}>${curto(d)}${chave(d) === HOJE ? ' (hoje)' : ''}</option>`).join('')}</select></label>
          <label class="field"><span class="lb">Início</span><select class="input" id="fIni">${horas}</select></label>
        </div>
        <div class="field"><span class="lb">Duração</span>
          <div class="seg" role="group" aria-label="Duração">${[[30, '30 min'], [60, '1h'], [90, '1h30'], [120, '2h']].map(([m, t]) => `<button type="button" data-dur="${m}" aria-pressed="${m === f.dur}">${t}</button>`).join('')}</div></div>
        <div class="ocupados" id="fOcup"></div>
        <label class="field"><span class="lb">Assunto</span><input class="input" id="fAssunto" value="${esc(f.assunto)}" placeholder="Ex.: consulta inicial, revisão de contrato"></label>
        <p class="error" id="fErr" role="alert"></p>
      </div>
      <div class="dr-foot row">
        <button type="button" class="btn ghost" data-act="ag-fechar">Descartar</button>
        <button type="button" class="btn pri" data-act="ag-salvar" id="fSalvar">Agendar</button>
      </div>`;
  }

  function syncForm() {
    const f = st.drawer, dr = $('#agDrawer');
    if (!dr || f.mode !== 'novo') return;
    dr.querySelector('#fDiaTxt').textContent = cap(extensoCurto(doChave(f.dia)));
    const oc = ocupados(f.adv, f.dia);
    dr.querySelector('#fOcup').innerHTML = `<p>Horários ocupados de ${ADV[f.adv]} nesse dia</p>` +
      (oc.length ? `<ul>${oc.map(a => `<li><span>${hm(a.ini)}–${hm(a.ini + a.dur)}</span><span>${cli(a.cli).nome}</span></li>`).join('')}</ul>` : '<ul><li>Agenda livre.</li></ul>');
    dr.querySelector('#fSalvar').disabled = !f.cli;
    dr.querySelector('#fErr').textContent = '';
    dr.querySelectorAll('[data-dur]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.dur === f.dur));
  }

  function salvarAgendamento() {
    const f = st.drawer, err = $('#fErr');
    if (f.dia === HOJE && f.ini < NOW) { err.textContent = 'Esse horário já passou. Escolha um horário a partir de agora.'; return; }
    if (f.ini + f.dur > DAY_END) { err.textContent = 'O atendimento passaria das 18:00. Escolha um horário mais cedo.'; return; }
    const c = ocupados(f.adv, f.dia).find(a => a.ini < f.ini + f.dur && f.ini < a.ini + a.dur);
    if (c) {
      err.textContent = `${ADV[f.adv]} já atende ${cli(c.cli).nome} das ${hm(c.ini)} às ${hm(c.ini + c.dur)} nesse dia. Escolha outro horário ou outro advogado.`;
      return;
    }
    const a = { id: ++seq, dia: f.dia, ini: f.ini, dur: f.dur, cli: f.cli, assunto: f.assunto.trim() || 'Consulta', adv: f.adv, status: 'Agendado' };
    appts.push(a);
    registrar(a.cli, 'agendado', `${a.assunto}, ${diaMes(doChave(a.dia))} às ${hm(a.ini)} com ${ADV[a.adv]}.`);
    if (st.advFiltro && st.advFiltro !== a.adv) st.advFiltro = '';
    st.week = Math.round((segunda(doChave(a.dia)) - segunda(TODAY)) / (7 * DIA_MS));
    st.drawer = null;
    st.flash = a.id;
    say(`Agendamento marcado: ${first(cli(a.cli).nome)}, ${curto(doChave(a.dia))} às ${hm(a.ini)}.`);
    render();
    flashOff();
  }

  function novoAgendamento(opts) {
    st.drawer = Object.assign({ mode: 'novo', cli: '', adv: st.advFiltro || 'paula', dia: HOJE, ini: 600, dur: 60, assunto: '' }, opts);
    if (st.current !== 'agenda') show('agenda'); else render();
  }

  /* ---------- Atendimentos ---------- */

  const at = () => atendimentos.find(x => x.id === st.atendimento);

  function iniciar(apptId) {
    const a = appt(apptId);
    let x = atendimentos.find(t => t.appt === apptId);
    if (!x) {
      a.status = 'EmAtendimento';
      x = { id: ++seq, appt: apptId, cli: a.cli, adv: a.adv, dia: a.dia, ini: agora, fim: 0, status: 'EmAndamento', resumo: '', notas: [], cobrancas: [] };
      if (a.cli === 'lucia') {
        x.ini = a.ini;
        x.notas = [
          { h: '09:04', autor: ADV.paula, t: 'Trouxe a certidão de óbito e a matrícula do imóvel da Rua Itapeva. Faltam as certidões negativas de débito.' },
          { h: '09:12', autor: ADV.paula, t: 'O irmão, Marcos, apelou da partilha. Expliquei o recurso e combinamos as contrarrazões até o fim do prazo.' }
        ];
        agora = Math.max(agora, 9 * 60 + 14);
      }
      atendimentos.unshift(x);
      registrar(a.cli, 'iniciado', `${a.assunto}, com ${ADV[a.adv]}.`);
    }
    st.atendimento = x.id;
    st.drawer = null;
    show('atendimento');
  }

  function rAtendimentos(el) {
    const lista = [...atendimentos].sort((a, b) => (b.dia + hm(b.ini)).localeCompare(a.dia + hm(a.ini)));
    el.innerHTML = `
      <div class="page-head"><div><h1 class="h1">Atendimentos</h1><p class="desc">Os atendimentos do escritório, do mais recente ao mais antigo.</p></div></div>
      <div class="panel"><table class="tbl">
        <thead><tr><th>Cliente</th><th>Início</th><th>Advogado</th><th>Status</th></tr></thead>
        <tbody>${lista.map(x => `<tr class="go" data-act="abrir-at" data-id="${x.id}">
          <td><strong style="font-weight:500">${cli(x.cli).nome}</strong><small>${appt(x.appt).assunto}</small></td>
          <td>${curto(doChave(x.dia))} às ${hm(x.ini)}</td><td>${ADV[x.adv]}</td><td>${badge(AT[x.status])}</td></tr>`).join('')}</tbody>
      </table></div>
      <p class="hint" style="margin-top:12px">Para começar um atendimento, use o botão Iniciar na agenda de hoje ou no agendamento.</p>`;
  }

  function rAtendimento(el) {
    const x = at(), a = appt(x.appt), anda = x.status === 'EmAndamento';
    el.innerHTML = `<div class="at">
      <button type="button" class="back" data-go="atendimentos">${ic('back')}Atendimentos</button>
      <div class="page-head" style="margin-bottom:14px">
        <div><h1 class="h1">${cli(x.cli).nome}</h1>
          <div class="at-meta"><span>${cap(extenso(doChave(x.dia)))}</span>
            <span>${hm(x.ini)}${x.fim ? ' às ' + hm(x.fim) : ''}</span><span>${ADV[x.adv]}</span>${badge(AT[x.status])}</div></div>
        <div class="tools">
          <button type="button" class="btn" data-act="dossie" data-id="${x.cli}">${ic('folder')}Abrir dossiê</button>
          ${anda ? `<button type="button" class="btn pri" data-act="at-finalizar">${ic('checkc')}Finalizar atendimento</button>` : ''}
        </div>
      </div>
      ${x.resumo ? `<section class="panel at-box"><h2 class="h3 muted">Resumo do atendimento</h2><p>${esc(x.resumo)}</p></section>` : ''}
      <section class="panel at-box"><div class="row">
        <div><h2 class="h3">Cobranças do atendimento</h2>
          <p class="small muted">${x.cobrancas.length ? x.cobrancas.map(c => `${c.desc}: ${money(c.valor)}, vence ${data(c.venc)}`).join('<br>') : `Nenhuma cobrança lançada. ${anda ? 'Ao finalizar, você pode lançar os honorários.' : ''}`}</p></div>
        ${x.cobrancas.length ? badge(['Em aberto', 'ne']) : ''}
      </div></section>
      <h2 class="h3" style="margin-bottom:4px">Anotações</h2>
      <div class="notas" id="notas">${x.notas.length ? x.notas.map(n => `<div class="nota${n.nova ? ' nova' : ''}"><small>${n.h} · ${n.autor}</small><p>${esc(n.t)}</p></div>`).join('') : '<p class="muted small" style="padding:10px 0">Nenhuma anotação ainda.</p>'}</div>
      ${anda ? `<div class="composer">
        <textarea class="input" id="notaTxt" rows="2" placeholder="Escreva o que foi conversado. Enter adiciona a anotação."></textarea>
        <button type="button" class="btn pri" data-act="at-nota">Adicionar</button></div>` : ''}
    </div>`;
    x.notas.forEach(n => delete n.nova);
    const box = el.querySelector('#notas');
    box.scrollTop = box.scrollHeight;
    if (a) a.status = anda ? 'EmAtendimento' : a.status;
  }

  function addNota() {
    const t = $('#notaTxt'), txt = t.value.trim();
    if (!txt) { t.focus(); return; }
    at().notas.push({ h: relogio(), autor: ADV[at().adv], t: txt, nova: true });
    render();
    $('#notaTxt').focus({ preventScroll: true });
  }

  function dialogFinalizar() {
    const x = at();
    openDialog(`
      <h4>Finalizar atendimento</h4>
      <p class="small muted">O atendimento de ${first(cli(x.cli).nome)} fica no histórico do cliente, com as anotações.</p>
      <label class="field"><span class="lb">Resumo do atendimento</span>
        <textarea class="input" id="dResumo" rows="3">${x.cli === 'lucia' ? 'Documentos do inventário conferidos. Contrarrazões à apelação do Marcos a cargo do escritório.' : ''}</textarea></label>
      <label class="check"><input type="checkbox" id="dCob" checked>Lançar cobrança de honorários</label>
      <div class="row2">
        <label class="field"><span class="lb">Valor</span><input class="input" id="dValor" value="2.000,00" inputmode="decimal"></label>
        <label class="field"><span class="lb">Vencimento</span><input class="input" value="${data(somar(TODAY, 30))}" disabled></label>
      </div>
      <div class="foot"><button type="button" class="btn ghost" data-act="d-fechar">Voltar</button>
        <button type="button" class="btn pri" data-act="d-finalizar">Finalizar atendimento</button></div>`);
  }

  function finalizar() {
    const x = at(), a = appt(x.appt);
    const resumo = $('#dResumo').value.trim();
    const comCob = $('#dCob').checked;
    const valor = parseFloat($('#dValor').value.replace(/\./g, '').replace(',', '.')) || 0;
    x.status = 'Finalizado';
    x.resumo = resumo;
    x.fim = Math.max(agora, x.ini + 30);
    a.status = 'Concluido';
    registrar(x.cli, 'finalizado', resumo || a.assunto);
    let msg = 'Atendimento finalizado.';
    if (comCob && valor > 0) {
      const c = { id: ++seq, cli: x.cli, desc: `Honorários: ${a.assunto}`, venc: somar(TODAY, 30), valor, pago: 0 };
      cobrancas.push(c);
      x.cobrancas.push(c);
      registrar(x.cli, 'cobranca', `${c.desc}, ${money(valor)}, vence ${data(c.venc)}.`);
      msg = `Atendimento finalizado e cobrança de ${money(valor)} lançada.`;
    }
    closeDialog();
    say(msg);
    render();
  }

  /* ---------- Clientes e dossiê ---------- */

  function linhasClientes() {
    const q = norm(st.clienteBusca.trim());
    const lista = CLIENTES.filter(c => (!q || norm(c.nome).includes(q) || c.doc.replace(/\D/g, '').includes(q.replace(/\D/g, '') || '§')) &&
      (!st.clienteSit || situacaoCli(c.id)[0] === st.clienteSit));
    if (!lista.length) return '<tr><td colspan="4" class="empty">Nenhum cliente encontrado. Confira o nome ou o documento.</td></tr>';
    return lista.map(c => `<tr class="go" data-act="dossie" data-id="${c.id}">
      <td><strong style="font-weight:500">${c.nome}</strong><small>${c.sub.includes('Pessoa física') ? 'Pessoa física' : 'Pessoa jurídica'}</small></td>
      <td>${c.doc}</td><td>${c.tel}</td><td>${badge(situacaoCli(c.id))}</td></tr>`).join('');
  }

  function rClientes(el) {
    el.innerHTML = `
      <div class="page-head"><div><h1 class="h1">Clientes</h1><p class="desc">Pessoas físicas e jurídicas atendidas pelo escritório.</p></div>
        <button type="button" class="btn pri" data-say="novo-cliente">${ic('userplus')}Novo cliente</button></div>
      <div class="cli-tools">
        <label class="search">${ic('search')}<input class="input" type="search" id="cliBusca" value="${esc(st.clienteBusca)}" placeholder="Buscar por nome, CPF ou CNPJ" aria-label="Buscar cliente"></label>
        <select class="input" id="cliSit" aria-label="Situação"><option value="">Todas as situações</option>
          ${['Em dia', 'Inadimplente'].map(s => `<option ${st.clienteSit === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      </div>
      <div class="panel"><table class="tbl">
        <thead><tr><th>Nome</th><th>Documento</th><th>Telefone</th><th>Situação</th></tr></thead>
        <tbody id="cliRows">${linhasClientes()}</tbody></table>
        <div class="tbl-foot"><span>Mostrando 1 a ${CLIENTES.length} de 86 clientes</span><span>Página 1 de 11</span></div></div>`;
  }

  const ABAS = [['resumo', 'Resumo'], ['documentos', 'Documentos'], ['linha-do-tempo', 'Linha do tempo'], ['atendimentos', 'Atendimentos'], ['financeiro', 'Financeiro']];
  const DOCS = {
    lucia: [['Certidão de óbito.pdf', '28/11/2026', '312 KB'], ['Matrícula do imóvel da Rua Itapeva.pdf', '28/11/2026', '1,2 MB'], ['Procuração assinada.pdf', '14/03/2025', '188 KB']]
  };
  let carimbar = true;

  function rDossie(el) {
    const c = cli(st.dossie), sit = situacaoCli(c.id);
    el.innerHTML = `
      <button type="button" class="back" data-go="clientes">${ic('back')}Clientes</button>
      <header class="panel dossie-capa">
        <div class="top">
          <div><h1 class="nome">${c.nome}</h1><p class="desc">${c.sub}</p></div>
          <div class="lado">
            <div class="tools"><button type="button" class="btn sm" data-act="dossie-agendar">${ic('calplus', 'xs')}Agendar</button>
              <button type="button" class="ib bd" style="width:28px;height:28px" data-say="mais" aria-label="Mais ações">${ic('dots')}</button></div>
            <span class="selo ${sit[1] === 'ok' ? 't-ok' : 't-cr'}${carimbar ? ' stamp' : ''}">${sit[0]}</span>
          </div>
        </div>
        <dl><dd>${c.doc}</dd><dd>${c.tel}</dd><dd>${c.email}</dd><dd><span class="muted">Cliente desde </span>${c.desde}</dd></dl>
        <div class="tabs flat" role="tablist">${ABAS.map(([v, r]) => `<button type="button" role="tab" aria-selected="${st.aba === v}" class="${st.aba === v ? 'on' : ''}" data-act="aba" data-id="${v}">${r}</button>`).join('')}</div>
      </header>
      <div class="dossie-body">${ABA[st.aba](c)}</div>`;
    carimbar = false;
    timeline[c.id] && timeline[c.id].forEach(e => delete e.nova);
  }

  const ABA = {
    'resumo': c => {
      const ats = atendimentos.filter(x => x.cli === c.id).length;
      const pz = prazos.filter(p => p.cli === c.id && p.status === 'Aberto');
      const aberto = cobrancas.filter(x => x.cli === c.id).reduce((s, x) => s + saldo(x), 0);
      const prox = appts.filter(a => a.cli === c.id && a.dia >= HOJE && ['Agendado', 'Confirmado'].includes(a.status)).sort((a, b) => (a.dia + a.ini).localeCompare(b.dia + b.ini))[0];
      return `<div class="resumo">
          <div class="panel"><p>Atendimentos</p><strong>${ats}</strong></div>
          <div class="panel"><p>Processos</p><strong>${c.id === 'lucia' ? 1 : prazos.some(p => p.cli === c.id) ? 1 : 0}</strong></div>
          <div class="panel"><p>Prazos abertos</p><strong>${pz.length}</strong></div>
          <div class="panel"><p>Em aberto</p><strong class="${inadimplente(c.id) ? 'money-cr' : ''}">${money(aberto)}</strong></div>
        </div>
        <div class="panel" style="padding:12px 16px"><h2 class="h3">Próximo compromisso</h2>
          <p class="small muted" style="margin-top:3px">${prox ? `${prox.assunto}, ${curto(doChave(prox.dia))} às ${hm(prox.ini)} com ${ADV[prox.adv]}.` : 'Nenhum agendamento futuro.'}</p>
          ${pz.length ? `<h2 class="h3" style="margin-top:10px">Prazos</h2><p class="small muted" style="margin-top:3px">${pz.map(p => `${p.desc}, vence ${data(p.final)}`).join('<br>')}</p>` : ''}
        </div>`;
    },
    'documentos': c => `<ul class="panel docs">${(DOCS[c.id] || [['Procuração assinada.pdf', '20/10/2026', '176 KB']]).map(([n, d, t]) =>
      `<li>${ic('file')}<strong style="font-weight:500">${n}</strong><span>${d} · ${t}</span></li>`).join('')}</ul>`,
    'linha-do-tempo': c => {
      let mes = '', html = '';
      eventos(c.id).forEach(e => {
        const m = mesAno(e.d);
        if (m !== mes) { html += `${mes ? '</ol>' : ''}<p class="tl-mes">${m}</p><ol class="tl">`; mes = m; }
        const [t, i, rotulo, alvo] = EV[e.tipo];
        html += `<li class="${e.nova ? 'nova' : ''}"><span class="ico">${ic(i, 'xs')}</span>
          <div class="tit">${t}<time>${diaMes(e.d)} às ${e.h}</time></div><p>${esc(e.p)}</p>
          ${rotulo ? `<button type="button" class="link" data-act="tl-link" data-id="${alvo}">${rotulo}</button>` : ''}</li>`;
      });
      return html + '</ol>';
    },
    'atendimentos': c => {
      const l = appts.filter(a => a.cli === c.id).sort((a, b) => (b.dia + b.ini).localeCompare(a.dia + a.ini));
      return `<div class="panel"><table class="tbl"><thead><tr><th>Data</th><th>Assunto</th><th>Advogado</th><th>Situação</th></tr></thead>
        <tbody>${l.length ? l.map(a => `<tr><td>${curto(doChave(a.dia))} às ${hm(a.ini)}</td><td>${a.assunto}</td><td>${ADV[a.adv]}</td><td>${badge(AG[a.status])}</td></tr>`).join('') : '<tr><td colspan="4" class="empty">Nenhum atendimento registrado.</td></tr>'}</tbody></table></div>`;
    },
    'financeiro': c => {
      const l = cobrancas.filter(x => x.cli === c.id);
      return `<div class="panel"><table class="tbl"><thead><tr><th>Descrição</th><th>Vencimento</th><th class="r">Valor</th><th>Situação</th></tr></thead>
        <tbody>${l.length ? l.map(x => `<tr><td>${x.desc}</td><td>${data(x.venc)}</td><td class="r">${money(x.valor)}</td><td>${badge(statusCob(x))} ${vencida(x) ? badge(['Vencida', 'cr']) : ''}</td></tr>`).join('') : '<tr><td colspan="4" class="empty">Nenhuma cobrança lançada.</td></tr>'}</tbody></table></div>`;
    }
  };

  function abrirDossie(id, aba = 'resumo') {
    if (id !== st.dossie || st.current !== 'dossie') carimbar = true;
    st.dossie = id;
    st.aba = aba;
    st.drawer = null;
    show('dossie');
  }

  /* ---------- Processos ---------- */

  function cardIntimacao(c) {
    return `<article class="panel com">
      <header><div>
          <p class="tipo">Intimação<span>, ${c.classe}</span></p>
          <p class="org">${c.tribunal}, ${c.orgao}</p>
          <button type="button" class="num" data-act="processo" data-id="${c.num}">${c.num}</button>
        </div>
        <p class="disp">Disponibilizada em <b>${data(c.disp)}</b></p></header>
      <p class="texto">${c.texto}</p>
      <footer>
        <button type="button" class="btn sm" data-act="criar-prazo" data-id="${c.id}">${ic('hourglass', 'xs')}Criar prazo a partir desta intimação</button>
        <button type="button" class="btn sm ghost" data-say="tribunal">${ic('ext', 'xs')}Abrir no tribunal</button>
      </footer></article>`;
  }

  function rProcessos(el) {
    el.innerHTML = `
      <div class="page-head"><div><h1 class="h1">Processos</h1><p class="desc">Consulte um processo pelo número ou veja as intimações publicadas para a sua OAB.</p></div></div>
      <form class="busca" id="buscaProc" novalidate>
        <label class="field"><span class="lb">Número do processo (CNJ) <em>*</em></span>
          <input class="input" id="cnj" placeholder="0000000-00.0000.0.00.0000" value="${PROC}" inputmode="numeric"></label>
        <button type="submit" class="btn pri">${ic('search')}Consultar processo</button>
      </form>
      <div class="sec-head"><div><h2 class="h2">Minhas intimações</h2><p class="small muted">Publicadas no DJEN para a OAB 123.456/SP</p></div>
        <span class="periodo">${ic('cal', 'xs')}${data(somar(TODAY, -14))} a ${data(TODAY)}</span></div>
      ${intimacoes.map(cardIntimacao).join('')}`;
  }

  function rProcesso(el) {
    const inst = INSTANCIAS[st.grau];
    const movs = MOVIMENTOS.filter(m => m.grau === st.grau);
    el.innerHTML = `
      <button type="button" class="back" data-go="processos">${ic('back')}Processos</button>
      <header class="panel capa">
        <h1 class="numero">${PROC}</h1>
        <div class="linha"><span>${inst.classe}</span><span class="small muted"><b style="color:var(--tinta)">TJSP</b> ${inst.orgao}</span></div>
        <p class="meta"><span>Ajuizado em <b>${inst.ajuizado}</b></span><span>e-SAJ</span><span>Eletrônico</span></p>
        <p class="small" style="margin-top:6px"><span class="muted">Assuntos: </span>Inventário e Partilha</p>
        <div class="inst"><span>Instância</span><div class="seg" role="group" aria-label="Instância">${Object.keys(INSTANCIAS).map(g => `<button type="button" data-act="grau" data-id="${g}" aria-pressed="${g === st.grau}">${g}</button>`).join('')}</div></div>
      </header>
      <p class="alert info" style="margin-top:12px">${ic('info')}<span>Movimentos do DataJud atualizados em 05/12/2026. As intimações vêm do DJEN.</span></p>
      <div class="proc-grid">
        <section class="panel partes"><h3 class="h3">Partes</h3>
          <div class="polo"><p>Polo ativo · Apelante</p><strong>Marcos Antônio Ferreira</strong><small>Adv. Ricardo Souza, OAB 98.765/SP</small></div>
          <div class="polo"><p>Polo passivo · Apelada</p><strong>Lúcia Ferreira</strong><small>Adv. Paula Andrade, OAB 123.456/SP</small></div>
        </section>
        <section class="panel mov"><h3 class="h3">Linha do tempo</h3><ol>${movs.map(m => `<li><time>${m.d}</time><div>
            <strong style="font-weight:500">${m.t}</strong><span class="fonte ${m.f}">${m.f === 'djen' ? 'DJEN' : 'DataJud'}</span><p>${m.p}</p>
            ${m.prazo ? `<button type="button" class="btn sm" data-act="criar-prazo" data-id="${m.prazo}">${ic('hourglass', 'xs')}Criar prazo</button>` : ''}
          </div></li>`).join('')}</ol></section>
      </div>`;
  }

  /* ---------- Prazos: regras do CalculadoraPrazo.cs ---------- */

  const pascoa = ano => {
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return criar(ano, Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1);
  };
  const cacheFeriados = new Map();
  const feriados = ano => {
    if (!cacheFeriados.has(ano)) {
      const p = pascoa(ano);
      cacheFeriados.set(ano, new Map([
        [criar(ano, 1, 1), 'Confraternização Universal'], [somar(p, -48), 'Carnaval'], [somar(p, -47), 'Carnaval'],
        [somar(p, -2), 'Sexta-feira Santa'], [criar(ano, 4, 21), 'Tiradentes'], [criar(ano, 5, 1), 'Dia do Trabalho'],
        [somar(p, 60), 'Corpus Christi'], [criar(ano, 9, 7), 'Independência do Brasil'], [criar(ano, 10, 12), 'Nossa Senhora Aparecida'],
        [criar(ano, 11, 2), 'Finados'], [criar(ano, 11, 15), 'Proclamação da República'], [criar(ano, 11, 20), 'Consciência Negra'],
        [criar(ano, 12, 25), 'Natal']
      ].map(([d, n]) => [chave(d), n])));
    }
    return cacheFeriados.get(ano);
  };
  const emRecesso = d => { const m = d.getUTCMonth() + 1, dia = d.getUTCDate(); return (m === 12 && dia >= 20) || (m === 1 && dia <= 20); };
  // Mesma ordem do backend: fim de semana, recesso, feriado
  const naoUtil = d => {
    const w = d.getUTCDay();
    if (w === 6) return 'Sábado';
    if (w === 0) return 'Domingo';
    if (emRecesso(d)) return 'Recesso forense (CPC, art. 220)';
    const f = feriados(d.getUTCFullYear()).get(chave(d));
    return f ? `Feriado: ${f}` : null;
  };
  function calcular(disp, qtd, dobro) {
    const pulados = [];
    const proximoUtil = d => { let m; while ((m = naoUtil(d))) { pulados.push([d, m]); d = somar(d, 1); } return d; };
    const dias = dobro ? qtd * 2 : qtd;
    const publicacao = proximoUtil(somar(disp, 1));
    const inicio = proximoUtil(somar(publicacao, 1));
    let final = inicio, n = 1;
    while (n < dias) {
      final = somar(final, 1);
      const m = naoUtil(final);
      if (m) pulados.push([final, m]); else n++;
    }
    return { disp, publicacao, inicio, final, dias, pulados };
  }
  // Junta os dias do recesso numa linha só, para o memorial caber na tela
  const agrupar = pulados => {
    const out = [];
    pulados.forEach(([d, m]) => {
      const motivo = emRecesso(d) ? 'Recesso forense (CPC, art. 220)' : m;
      const ult = out[out.length - 1];
      if (ult && ult.m === motivo && motivo.startsWith('Recesso') && Math.round((d - ult.fim) / DIA_MS) === 1) ult.fim = d;
      else out.push({ ini: d, fim: d, m: motivo });
    });
    return out;
  };

  function abrirCalc(intimacaoId) {
    const c = intimacoes.find(i => i.id === intimacaoId);
    st.calc = c
      ? { desc: c.desc, proc: c.num, cli: c.cli, adv: 'paula', disp: chave(c.disp), dias: c.dias, dobro: false, origem: c }
      : { desc: '', proc: '', cli: '', adv: 'paula', disp: HOJE, dias: 15, dobro: false, origem: null };
    st.prazoModo = 'calc';
    show('prazos');
  }

  function memorialHtml() {
    const f = st.calc;
    if (!f.disp || !(f.dias > 0)) return '<div class="panel" style="padding:24px 16px;border-style:dashed" ><p class="small muted">Informe a data e a quantidade de dias para ver o memorial do cálculo.</p></div>';
    const r = calcular(doChave(f.disp), Math.min(f.dias, 365), f.dobro);
    const grupos = agrupar(r.pulados);
    return `<section class="panel memo">
      <header><h2 class="h3">Memorial do cálculo</h2></header>
      <dl>
        <div><dt>Disponibilização no DJEN</dt><dd>${data(r.disp)}</dd></div>
        <div><dt>Publicação</dt><dd>${data(r.publicacao)}</dd></div>
        <div><dt>Início da contagem</dt><dd>${data(r.inicio)}</dd></div>
        <div><dt>Prazo</dt><dd>${f.dobro ? `${f.dias} dias úteis, em dobro: ${r.dias}` : `${f.dias} dias úteis`}</dd></div>
      </dl>
      <div class="pulados"><p>${r.pulados.length ? `${r.pulados.length} ${r.pulados.length === 1 ? 'dia pulado' : 'dias pulados'}` : 'Nenhum dia pulado na contagem.'}</p>
        <ul>${grupos.map(g => `<li><span>${g.ini.getTime() === g.fim.getTime() ? diaMes(g.ini) : `${diaMes(g.ini)} a ${diaMes(g.fim)}`}</span><span>${g.m}</span></li>`).join('')}</ul></div>
      <div class="final"><p>Data final sugerida</p><strong>${data(r.final)}</strong><p class="ext">${extenso(r.final)}</p></div>
    </section>`;
  }

  function rPrazos(el) {
    if (st.prazoModo === 'calc') {
      const f = st.calc;
      el.innerHTML = `
        <div class="page-head" style="margin-bottom:12px"><h1 class="h1">Prazos</h1></div>
        <h2 class="h2" style="margin-bottom:10px">${f.origem ? 'Novo prazo a partir da intimação' : 'Novo prazo'}</h2>
        <div class="calc">
          <form class="panel calc-form" id="calcForm" novalidate>
            ${f.origem ? `<p class="origem"><span class="fonte djen">DJEN</span>${f.origem.tribunal}, ${f.origem.orgao}, disponibilizada em ${data(f.origem.disp)}</p>` : ''}
            <label class="field"><span class="lb">Descrição <em>*</em></span><input class="input" id="cDesc" value="${esc(f.desc)}" placeholder="Ex.: contestação, réplica, recurso"></label>
            <div class="row2" style="grid-template-columns:1.3fr 1fr">
              <label class="field"><span class="lb">Número do processo <em>*</em></span><input class="input" id="cProc" value="${esc(f.proc)}" placeholder="0000000-00.0000.0.00.0000"></label>
              <label class="field"><span class="lb">Cliente</span><select class="input" id="cCli"><option value="">Sem cliente</option>${CLIENTES.map(c => `<option value="${c.id}" ${f.cli === c.id ? 'selected' : ''}>${c.nome}</option>`).join('')}</select></label>
            </div>
            <div class="row2">
              <label class="field"><span class="lb">Advogado responsável <em>*</em></span><select class="input" id="cAdv">${Object.entries(ADV).map(([v, n]) => `<option value="${v}" ${f.adv === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
              <label class="field"><span class="lb">Disponibilização no DJEN <em>*</em></span><input class="input" type="date" id="cDisp" value="${f.disp}"></label>
            </div>
            <div class="row3">
              <label class="field"><span class="lb">Dias <em>*</em></span><input class="input" type="number" min="1" max="365" id="cDias" value="${f.dias}"></label>
              <label class="field"><span class="lb">Contagem</span><select class="input" disabled><option>Dias úteis</option></select></label>
              <label class="check" style="height:32px"><input type="checkbox" id="cDobro" ${f.dobro ? 'checked' : ''}>Prazo em dobro</label>
            </div>
            <p class="hint">Fins de semana, feriados nacionais e o recesso de 20/12 a 20/01 ficam de fora da contagem. Altere a data ou os dias para recalcular.</p>
            <p class="error" id="cErr" role="alert"></p>
            <div class="foot"><button type="button" class="btn ghost" data-act="calc-cancelar">Cancelar</button>
              <button type="submit" class="btn pri">Salvar prazo</button></div>
          </form>
          <div id="memorial">${memorialHtml()}</div>
        </div>`;
      return;
    }
    const lista = prazos.filter(p => !st.prazoFiltro || p.status === st.prazoFiltro).sort((a, b) => a.final - b.final);
    el.innerHTML = `
      <div class="page-head"><h1 class="h1">Prazos</h1><button type="button" class="btn pri" data-act="prazo-novo">${ic('plus')}Novo prazo</button></div>
      <div class="filtros"><select class="input" id="pzFiltro" aria-label="Status" style="width:170px">
        ${[['Aberto', 'Abertos'], ['Cumprido', 'Cumpridos'], ['', 'Todos os status']].map(([v, r]) => `<option value="${v}" ${st.prazoFiltro === v ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
      <div class="panel"><table class="tbl">
        <thead><tr><th>Vence em</th><th>Situação</th><th>Prazo</th><th>Cliente</th><th>Responsável</th><th></th></tr></thead>
        <tbody>${lista.length ? lista.map(p => `<tr class="${st.flash === p.id ? 'flash' : ''}">
          <td><strong style="font-weight:500">${data(p.final)}</strong></td><td>${badge(SIT[situacao(p)])}</td>
          <td><strong style="font-weight:500">${p.desc}</strong><small>${p.proc}</small></td>
          <td>${p.cli ? cli(p.cli).nome : '<span class="muted">Sem cliente</span>'}</td><td class="nw">${ADV[p.adv]}</td>
          <td class="r">${p.status === 'Aberto' ? `<button type="button" class="btn sm ghost" data-act="cumprir" data-id="${p.id}">${ic('checkc', 'xs')}Cumprido</button>` : ''}</td></tr>`).join('')
          : '<tr><td colspan="6" class="empty">Nenhum prazo encontrado.</td></tr>'}</tbody>
      </table></div>`;
  }

  function salvarPrazo() {
    const f = st.calc, err = $('#cErr');
    if (!f.desc.trim()) { err.textContent = 'Informe a descrição do prazo.'; $('#cDesc').focus(); return; }
    if (f.proc.replace(/\D/g, '').length !== 20) { err.textContent = 'O número do processo precisa ter os 20 dígitos do CNJ.'; $('#cProc').focus(); return; }
    if (!f.disp || !(f.dias > 0)) { err.textContent = 'Informe a data de disponibilização e a quantidade de dias.'; return; }
    const r = calcular(doChave(f.disp), f.dias, f.dobro);
    const p = { id: ++seq, desc: f.desc.trim(), proc: f.proc, cli: f.cli, adv: f.adv, final: r.final, status: 'Aberto' };
    prazos.push(p);
    if (f.cli) registrar(f.cli, 'prazo', `${p.desc}, vence ${data(p.final)}.`);
    st.prazoModo = 'lista';
    st.prazoFiltro = 'Aberto';
    st.flash = p.id;
    say(`Prazo salvo: ${p.desc}, vence ${data(p.final)}.`);
    render();
    flashOff();
  }

  /* ---------- Financeiro ---------- */

  function rFinanceiro(el) {
    const aReceber = cobrancas.reduce((s, c) => s + saldo(c), 0);
    const previsao = cobrancas.filter(c => !vencida(c) && c.venc <= somar(TODAY, 30)).reduce((s, c) => s + saldo(c), 0);
    const atraso = cobrancas.filter(vencida).reduce((s, c) => s + saldo(c), 0);
    const inad = [...new Set(cobrancas.filter(vencida).map(c => c.cli))];
    const serie = [['jul', 14200], ['ago', 16800], ['set', 15100], ['out', 19600], ['nov', 17300], ['dez', recebidoMes]];
    const max = 22000;
    const corpo = {
      resumo: () => `
        <dl class="panel fin-kpis">
          <div><dt>Recebido no mês</dt><dd>${money(recebidoMes)}</dd></div>
          <div><dt>A receber</dt><dd>${money(aReceber)}</dd></div>
          <div><dt>Previsão 30 dias</dt><dd>${money(previsao)}</dd></div>
          <div><dt>Em atraso</dt><dd class="${atraso ? 'money-cr' : ''}">${money(atraso)}</dd></div>
          <div><dt>Inadimplentes</dt><dd>${inad.length}</dd></div>
        </dl>
        <section class="panel chart">
          <div class="chart-head"><h2 class="h3">Recebido por mês</h2>
            <span class="chart-legend"><span><i style="background:var(--grafico-destaque)"></i>Mês atual</span><span><i style="background:var(--grafico-contexto)"></i>Meses anteriores</span></span></div>
          <div class="bars">${serie.map(([m, v], i) => `<div class="bar${i === 5 ? ' atual' : ''}"><b>${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil</b><i data-h="${v / max * 100}"></i></div>`).join('')}</div>
          <div class="bar-labels">${serie.map(([m]) => `<span>${m}</span>`).join('')}</div>
        </section>`,
      cobrancas: () => `
        <div class="panel" style="margin-top:14px"><table class="tbl compact">
          <thead><tr><th>Cliente</th><th>Vencimento</th><th class="r">Saldo</th><th>Situação</th><th></th></tr></thead>
          <tbody>${[...cobrancas].sort((a, b) => a.venc - b.venc).map(c => `<tr class="${st.flash === c.id ? 'flash' : ''}">
            <td><strong style="font-weight:500">${cli(c.cli).nome}</strong><small>${c.desc}</small></td><td>${data(c.venc)}</td>
            <td class="r nw ${vencida(c) ? 'money-cr' : ''}">${money(saldo(c))}</td>
            <td>${badge(statusCob(c))} ${vencida(c) ? badge(['Vencida', 'cr']) : ''}</td>
            <td class="r">${saldo(c) > 0 ? `<button type="button" class="btn sm ghost" data-act="pagar" data-id="${c.id}">${ic('wallet', 'xs')}Registrar pagamento</button>` : ''}</td></tr>`).join('')}</tbody>
        </table></div>`,
      inadimplentes: () => `
        <ul class="panel inad" style="margin-top:14px">${inad.length ? inad.map(id => {
          const cs = cobrancas.filter(c => c.cli === id && vencida(c));
          const dias = Math.max(...cs.map(c => Math.round((TODAY - c.venc) / DIA_MS)));
          return `<li><div><strong>${cli(id).nome}</strong><small>${cs.length} ${cs.length === 1 ? 'cobrança vencida' : 'cobranças vencidas'}, a mais antiga há ${dias} dias</small></div>
            <span class="money-cr">${money(cs.reduce((s, c) => s + saldo(c), 0))}</span>
            <span class="tools"><button type="button" class="btn sm" data-say="whatsapp">${ic('msg', 'xs')}Cobrar no WhatsApp</button>
              <button type="button" class="btn sm" data-act="dossie" data-id="${id}">${ic('folder', 'xs')}Dossiê</button></span></li>`;
        }).join('') : '<li class="empty" style="display:block">Ninguém em atraso. Todas as cobranças vencidas foram pagas.</li>'}</ul>`
    };
    el.innerHTML = `
      <div class="page-head" style="margin-bottom:8px"><h1 class="h1">Financeiro</h1>
        <button type="button" class="btn pri" data-say="nova-cobranca">${ic('plus')}Nova cobrança</button></div>
      <div class="tabs" role="tablist">${[['resumo', 'Resumo'], ['cobrancas', 'Cobranças'], ['inadimplentes', 'Inadimplentes']].map(([v, r]) =>
        `<button type="button" role="tab" aria-selected="${st.finAba === v}" class="${st.finAba === v ? 'on' : ''}" data-act="fin-aba" data-id="${v}">${r}</button>`).join('')}</div>
      ${corpo[st.finAba]()}`;
    // As barras crescem depois de desenhadas
    requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll('.bar i').forEach(i => { i.style.height = i.dataset.h + '%'; })));
  }

  function pagar(id) {
    const c = cobrancas.find(x => x.id === id);
    const v = saldo(c);
    c.pago = c.valor;
    recebidoMes += v;
    registrar(c.cli, 'pagamento', `${money(v)} via Pix. ${c.desc}.`);
    st.flash = id;
    const quitou = !inadimplente(c.cli) && c.venc < TODAY;
    say(`Pagamento de ${money(v)} registrado${quitou ? `. ${first(cli(c.cli).nome)} voltou a ficar em dia` : ''}.`);
    render();
    flashOff();
  }

  const RENDER = {
    painel: rPainel, agenda: rAgenda, atendimentos: rAtendimentos, atendimento: rAtendimento, clientes: rClientes,
    dossie: rDossie, processos: rProcessos, processo: rProcesso, prazos: rPrazos, financeiro: rFinanceiro
  };

  /* ---------- Eventos ---------- */

  const MSG = {
    config: 'Em Configurações ficam o escritório, os usuários e os feriados locais.',
    auditoria: 'A auditoria mostra quem fez o quê, quando e de onde.',
    'novo-cliente': 'Na demonstração, o cadastro de clientes está desativado.',
    'nova-cobranca': 'Na demonstração, use Finalizar atendimento para lançar uma cobrança.',
    mais: 'Aqui ficam Editar cadastro e Inativar cliente.',
    tribunal: 'Abre a intimação no site do tribunal.',
    whatsapp: 'Abre o WhatsApp com a mensagem de cobrança pronta.'
  };

  app.addEventListener('click', e => {
    const t = e.target.closest('[data-go], [data-act], [data-say], [data-dur], [data-slot]');
    if (!t) return;
    if (t.dataset.say) return say(MSG[t.dataset.say]);
    if (t.dataset.go) {
      const g = t.dataset.go;
      if (g === 'prazos') st.prazoModo = 'lista';
      if (g === 'agenda' && st.current !== 'agenda') st.drawer = null;
      return show(g);
    }
    if (t.dataset.dur) { st.drawer.dur = +t.dataset.dur; return syncForm(); }
    const id = t.dataset.id;
    switch (t.dataset.act) {
      case 'iniciar': return iniciar(+id);
      case 'dossie': return abrirDossie(id);
      case 'abrir-at': st.atendimento = +id; return show('atendimento');
      case 'at-nota': return addNota();
      case 'at-finalizar': return dialogFinalizar();
      case 'd-fechar': return closeDialog();
      case 'd-finalizar': return finalizar();
      case 'ag-abrir': st.drawer = { mode: 'detalhe', id: +id }; return render();
      case 'ag-fechar': st.drawer = null; return render();
      case 'ag-novo': return novoAgendamento({});
      case 'ag-salvar': return salvarAgendamento();
      case 'ag-sem': st.week = id === '0' ? 0 : st.week + +id; st.drawer = null; return render();
      case 'ag-confirmar': {
        const a = appt(+id);
        a.status = 'Confirmado';
        registrar(a.cli, 'confirmado', `${a.assunto}, ${diaMes(doChave(a.dia))} às ${hm(a.ini)} com ${ADV[a.adv]}.`);
        say(`Presença de ${first(cli(a.cli).nome)} confirmada.`);
        return render();
      }
      case 'ag-cancelar': {
        const a = appt(+id);
        a.status = 'Cancelado';
        st.drawer = null;
        say(`Agendamento de ${first(cli(a.cli).nome)} cancelado. O horário ficou livre.`);
        return render();
      }
      case 'dossie-agendar': return novoAgendamento({ cli: st.dossie, dia: chave(somar(TODAY, 1)), ini: 660 });
      case 'aba': st.aba = id; return render();
      case 'tl-link':
        if (id === 'agenda') { st.drawer = null; return show('agenda'); }
        if (id === 'processo') return show('processo');
        if (id === 'prazos') { st.prazoModo = 'lista'; return show('prazos'); }
        if (id === 'docs') { st.aba = 'documentos'; return render(); }
        if (id === 'fin') { st.aba = 'financeiro'; return render(); }
        if (id === 'atendimento') {
          const x = atendimentos.find(a => a.cli === st.dossie);
          if (x) { st.atendimento = x.id; return show('atendimento'); }
        }
        return;
      case 'processo':
        if (id === PROC) { st.grau = '2º grau'; return show('processo'); }
        return say('Na demonstração, só o processo da Lúcia Ferreira está completo.');
      case 'grau': st.grau = id; return render();
      case 'criar-prazo': return abrirCalc(+id);
      case 'calc-cancelar': st.prazoModo = 'lista'; return render();
      case 'prazo-novo': return abrirCalc(0);
      case 'cumprir': {
        const p = prazos.find(x => x.id === +id);
        p.status = 'Cumprido';
        say(`Prazo cumprido: ${p.desc}.`);
        return render();
      }
      case 'fin-aba': st.finAba = id; return st.current === 'financeiro' ? render() : show('financeiro');
      case 'pagar': return pagar(+id);
    }
    if (t.dataset.slot && e.target === t) {
      // Clique num horário livre abre o agendamento já naquele dia e horário
      const s = parseFloat(getComputedStyle(viewport).getPropertyValue('--s')) || 1;
      const y = (e.clientY - t.getBoundingClientRect().top) / s;
      const ini = Math.min(DAY_END - 60, DAY_START + Math.floor(y / (HOUR_PX / 2)) * 30);
      return novoAgendamento({ dia: t.dataset.slot < HOJE ? HOJE : t.dataset.slot, ini });
    }
  });

  veu.addEventListener('click', e => { if (e.target === veu) closeDialog(); });

  app.addEventListener('input', e => {
    const id = e.target.id;
    if (id === 'cliBusca') { st.clienteBusca = e.target.value; $('#cliRows').innerHTML = linhasClientes(); }
    if (id === 'fAssunto') st.drawer.assunto = e.target.value;
    if (st.calc && ['cDesc', 'cProc', 'cDisp', 'cDias'].includes(id)) {
      const f = st.calc;
      if (id === 'cDesc') f.desc = e.target.value;
      if (id === 'cProc') f.proc = e.target.value;
      if (id === 'cDisp') f.disp = e.target.value;
      if (id === 'cDias') f.dias = parseInt(e.target.value, 10) || 0;
      $('#cErr').textContent = '';
      if (id === 'cDisp' || id === 'cDias') $('#memorial').innerHTML = memorialHtml();
    }
  });

  app.addEventListener('change', e => {
    const id = e.target.id, v = e.target.value;
    if (id === 'agAdv') { st.advFiltro = v; st.drawer = null; return render(); }
    if (id === 'cliSit') { st.clienteSit = v; $('#cliRows').innerHTML = linhasClientes(); }
    if (id === 'pzFiltro') { st.prazoFiltro = v; return render(); }
    if (st.drawer && st.drawer.mode === 'novo') {
      if (id === 'fCli') st.drawer.cli = v;
      if (id === 'fAdv') st.drawer.adv = v;
      if (id === 'fDia') st.drawer.dia = v;
      if (id === 'fIni') st.drawer.ini = +v;
      syncForm();
    }
    if (st.calc) {
      if (id === 'cCli') st.calc.cli = v;
      if (id === 'cAdv') st.calc.adv = v;
      if (id === 'cDobro') { st.calc.dobro = e.target.checked; $('#memorial').innerHTML = memorialHtml(); }
    }
  });

  app.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'calcForm') return salvarPrazo();
    if (e.target.id === 'buscaProc') {
      const n = $('#cnj').value.replace(/\D/g, '');
      if (n === PROC.replace(/\D/g, '')) { st.grau = '2º grau'; return show('processo'); }
      if (n.length !== 20) return say('Digite os 20 dígitos do número do processo.');
      return say(`Na demonstração, consulte o processo ${PROC}.`);
    }
  });

  app.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'notaTxt') { e.preventDefault(); addNota(); }
    if (e.key === 'Escape') {
      if (!veu.hidden) return closeDialog();
      if (st.drawer && st.current === 'agenda') { st.drawer = null; render(); }
    }
  });

  /* ---------- Ponte com a página da Agnus ---------- */

  // Estados que cada passo da rolagem mostra
  const ESTADOS = {
    painel: () => show('painel'),
    processos: () => show('processos'),
    calc: () => {
      if (!(st.current === 'prazos' && st.prazoModo === 'calc')) abrirCalc(1);
    },
    agenda: () => {
      st.week = 0;
      st.advFiltro = '';
      novoAgendamento({ cli: 'helena', adv: 'paula', dia: HOJE, ini: 660, assunto: 'Usucapião: assinatura da procuração' });
    },
    atendimento: () => {
      const l = appts.find(a => a.cli === 'lucia' && a.dia === HOJE);
      iniciar(l.id);
    },
    dossie: () => abrirDossie('lucia', 'linha-do-tempo'),
    financeiro: () => { st.finAba = 'resumo'; show('financeiro'); }
  };

  window.addEventListener('message', e => {
    if (e.source !== parent || !e.data || e.data.demo !== 'show') return;
    const go = ESTADOS[e.data.state || e.data.screen];
    if (go) go();
  });

  show('painel');
  tell('ready');
})();
