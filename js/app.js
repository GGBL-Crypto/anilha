{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const f0 = n => Math.round(n).toLocaleString('pt-BR'), f1 = n => (Math.round(n * 10) / 10).toLocaleString('pt-BR'), f2 = n => (Math.round(n * 100) / 100).toLocaleString('pt-BR');
const pct = (a, b) => b > 0 ? limita(a / b * 100, 0, 100) : 0;
const dt = (d, o) => (typeof d === 'string' ? deIso(d) : new Date(d)).toLocaleDateString('pt-BR', o);
const curta = d => dt(d, { day: 'numeric', month: 'short' }).replace('.', '').replace(' de ', ' ');
const nomeDia = d => d === iso() ? 'Hoje' : d === somaDia(iso(), -1) ? 'Ontem' : d === somaDia(iso(), 1) ? 'Amanhã' : dt(d, { weekday: 'long' }).replace(/^./, c => c.toUpperCase());
const nS = n => `${n} ${n === 1 ? 'série' : 'séries'}`;
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const dur = ms => { const m = Math.round(ms / 6e4); return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };
const IC = { casa: 'M3 11l9-8 9 8M5 10v10h14V10', treino: 'M2 12h20M6 6v12M18 6v12M3.5 9v6M20.5 9v6', prato: 'M7 3v7a2 2 0 01-4 0V3M5 12v9M17 21v-7M17 14c-3 0-4-3-4-6s2-5 4-5v11', graf: 'M4 20V10M10 20V4M16 20v-7M22 20H2', mais: 'M12 4v16M4 12h16', menos: 'M4 12h16',
  x: 'M5 5l14 14M19 5L5 19', ok: 'M4 13l5 5L20 6', esq: 'M15 4l-8 8 8 8', dir: 'M9 4l8 8-8 8', lixo: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', eng: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', troca: 'M4 8h14l-4-4M20 16H6l4 4', cima: 'M12 20V5M5 11l7-7 7 7', baixo: 'M12 4v15M5 13l7 7 7-7',
  busca: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', foto: 'M3 8h4l2-3h6l2 3h4v11H3zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7z', lapis: 'M4 20l1-5L16 4l4 4L9 19z', ponto: 'M4.5 11v2M12 11v2M19.5 11v2' };
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const bt = (a, t, c = '', d = '') => `<button class="bt ${c}" data-a="${a}" ${d}>${t}</button>`;
const icb = (a, i, t, d = '', c = 'f') => `<button class="ic ${c}" data-a="${a}" aria-label="${t}" title="${t}" ${d}>${ic(i)}</button>`;

// ---------- versão instalável (fora do claude.ai) ----------
const NO_CLAUDE = !!window.claude?.use, INSTALADO = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, NA_WEB = !NO_CLAUDE && location.protocol.startsWith('http');
let convite = null;
if (NA_WEB && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
if (INSTALADO) $('meta[name=viewport]').content += ',viewport-fit=cover';
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; if (!perfil()) mostra(); });
const instalar = () => !NA_WEB || INSTALADO ? '' : `<div class="painel pilha"><h3>Instale antes de começar</h3>${convite ? bt('instala', 'Instalar o Anilha', 'w') : `<p>${IOS ? 'No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. Abra pelo ícone novo: os dados do navegador não passam para ele.' : 'No Chrome do celular, abra o menu de três pontos e toque em Instalar app ou Adicionar à tela inicial.'}</p>`}</div>`;

// ---------- leitura dos dados ----------
const perfil = () => Dados.get('perfil'), plano = () => Dados.get('plano') || { treinos: [] };
const sess = () => Dados.lista('s-').sort((a, b) => a.ini - b.ini);
const diaDoc = d => Dados.get('d-' + d) || { r: {} };
const mudaDia = (d, fn) => { const x = structuredClone(diaDoc(d)); x.r ||= {}; fn(x); Dados.set('d-' + d, x); };
const exs = () => [...EXERCICIOS, ...Dados.lista('x-')];
const mapaEx = Object.fromEntries(EXERCICIOS.map(e => [e.id, e]));
const ex = id => mapaEx[id] || Dados.get(id) || { id, n: 'Exercício removido', eq: 'maquina', p: [], s: [], c: [] };
const comidas = () => [...Dados.lista('f-').map(x => x.f), ...ALIMENTOS];
const comida = id => comidas().find(f => f[0] === id);
const pesoAtual = (ate = '9') => { const ds = Dados.dias(), k = Object.keys(ds).filter(d => ds[d].peso && d <= ate).sort().at(-1); return k ? ds[k].peso : perfil().peso; };
const meta = () => { const p = perfil(); return p.metaFixa ? { ...metas(p, pesoAtual()), ...p.metaFixa } : metas(p, pesoAtual(), p.gasto); };
const live = () => Dados.get('live');
const foto = (e, c = '') => mapaEx[e.id] ? `<div class="foto ${c}" ${c ? `role="img" aria-label="Início e fim do movimento: ${esc(e.n)}"` : ''} style="background-image:url('img/${e.id}.jpg')"></div>` : `<div class="foto"></div>`;
const resumoSerie = (eq, s) => eq === 'cardio' ? `${f0(num(s.r))} min${num(s.k) ? `, ${f1(num(s.k))} km` : ''}` : eq === 'tempo' ? `${f0(num(s.r))} s` : num(s.k) ? `${f2(num(s.k))} kg × ${f0(num(s.r))}` : `${f0(num(s.r))} repetições`;

// ---------- desenho ----------
function corpo(niveis, h = 'var(--giz)', b = 'rgb(0 0 0/.3)') {
  const lado = (ps, vb, nome) => `<svg viewBox="${vb}" role="img" aria-label="${nome}">${ps.map(([s, ds]) => { const v = niveis[s] || 0; return `<g fill="${v ? `color-mix(in srgb,${h} ${Math.round(35 + v * 65)}%,transparent)` : b}">${ds.map(d => `<path d="${d}"/>`).join('')}</g>`; }).join('')}</svg>`;
  return `<div class="bonecos">${lado(CORPO.frente, '60 110 610 1250', 'Corpo de frente')}${lado(CORPO.costas, '784 110 610 1250', 'Corpo de costas')}</div>`;
}
const niveisEx = es => { const m = {}; es.forEach(e => { e.s.forEach(k => m[k] = Math.max(m[k] || 0, .3)); e.p.forEach(k => m[k] = 1); }); return m; };
const PL = [['p', 'Proteína', '100%'], ['c', 'Carboidrato', '100%'], ['l', 'Gordura', '86%'], ['fi', 'Fibra', '64%'], ['ag', 'Água', '50%']];
function barraDia(t, m, agua) {
  const v = { p: [t.p, m.p, 'g'], c: [t.c, m.c, 'g'], l: [t.l, m.g, 'g'], fi: [t.fi, 30, 'g'], ag: [agua / 1000, m.agua / 1000, 'L'] };
  return `<div><div class="barra" aria-hidden="true"><span class="gola"></span>${PL.map(([k, , h], n) => { const p = pct(v[k][0], v[k][1]); return `<div class="pl esc ${p >= 50 ? 'ch' : ''} ${p >= 50 && (k === 'l' || k === 'ag') ? 'pr' : ''}" style="--c:var(--m-${k});--h:${h};--p:${p}%;--n:${n}"><i></i><b>${f0(v[k][1] ? v[k][0] / v[k][1] * 100 : 0)}%</b></div>`; }).join('')}<span></span></div>
  <div class="rot"><span></span>${PL.map(([k, n]) => `<div><b>${n === 'Carboidrato' ? 'Carbo' : n}</b><span>${k === 'ag' ? f1(v[k][0]) : f0(v[k][0])}/${f1(v[k][1])} ${v[k][2]}</span></div>`).join('')}</div></div>`;
}
const COR = { 25: 'var(--m-p)', 20: 'var(--m-c)', 15: 'var(--amar)', 10: 'var(--verd)', 5: 'var(--giz)', 2.5: '#b3261e', 1.25: '#9a9da6' }, ALT = { 25: 100, 20: 100, 15: 88, 10: 74, 5: 56, 2.5: 44, 1.25: 34 };
const mini = (kg, barra, gde) => { const a = anilhas(kg, barra); return `<div class="mini ${gde ? 'gde' : ''}" role="img" aria-label="${a.lado.length ? 'De cada lado: ' + a.lado.map(f2).join(', ') + ' kg' : 'Só a barra'}">${a.lado.map(x => `<i class="${x === 15 || x === 5 || x === 1.25 ? 'cl' : ''}" style="--c:${COR[x]};height:${ALT[x]}%">${gde ? f2(x) : ''}</i>`).join('')}</div>`; };

const grafs = {};
function linha(id, pts, o = {}) { grafs[id] = { pts, o }; return `<div class="graf" id="${id}" style="height:${o.h || 190}px"></div>`; }
function desenhaGrafs() {
  for (const el of $$('.graf')) {
    const g = grafs[el.id]; if (!g || !el.clientWidth) continue;
    const { pts, o } = g, W = el.clientWidth, H = o.h || 190, t = 14, b = 24, dir = 44, ys = pts.flatMap(p => p.t != null ? [p.y, p.t] : [p.y]);
    let a = Math.min(...ys), z = Math.max(...ys); const f = Math.max((z - a) * .15, o.min || 1); a -= f; z += f;
    const x0 = pts[0].x, xz = pts.at(-1).x, X = v => 6 + (xz === x0 ? .5 : (v - x0) / (xz - x0)) * (W - dir - 12), Y = v => t + (z - v) / (z - a) * (H - t - b);
    const cam = k => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p[k]).toFixed(1)}`).join('');
    const tem = pts[0].t != null, grade = [0, .5, 1].map(q => a + f + (z - a - 2 * f) * q);
    el.innerHTML = `<svg height="${H}" role="img" aria-label="${esc(o.nome || '')}: de ${f1(pts[0].y)} para ${f1(pts.at(-1).y)} ${o.u || ''}">
      ${[...new Set(grade.map(v => f1(v)))].length > 1 ? grade.map(v => `<line x1="0" x2="${W - dir}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".18"/><text x="${W}" y="${Y(v) + 4}" text-anchor="end">${f1(v)}</text>`).join('') : ''}
      ${tem ? pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="3" fill="currentColor" opacity=".5"/>`).join('') : ''}
      <path d="${cam(tem ? 't' : 'y')}" fill="none" stroke="currentColor" stroke-width="${tem ? 4 : 2.5}" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${X(xz)}" cy="${Y(tem ? pts.at(-1).t : pts.at(-1).y)}" r="6" fill="currentColor"/>
      <text x="2" y="${H - 4}">${curta(x0)}</text>${xz - x0 > DIA ? `<text x="${W - dir}" y="${H - 4}" text-anchor="end">${curta(xz)}</text>` : ''}
      <line class="mira" y1="${t}" y2="${H - b}" stroke="currentColor" opacity="0"/></svg><div class="dicax" hidden></div>`;
    const dica = $('.dicax', el), mira = $('.mira', el);
    el.onpointermove = e => { const px = e.clientX - el.getBoundingClientRect().left, p = pts.reduce((m, q) => Math.abs(X(q.x) - px) < Math.abs(X(m.x) - px) ? q : m), x = X(p.x);
      dica.hidden = false; dica.textContent = `${curta(p.x)}: ${p.d || f1(p.y) + ' ' + (o.u || '')}`; dica.style.left = limita(x, dica.offsetWidth / 2, W - dica.offsetWidth / 2) + 'px'; mira.setAttribute('x1', x); mira.setAttribute('x2', x); mira.setAttribute('opacity', .6); };
    el.onpointerdown = el.onpointermove; el.onpointerleave = () => { dica.hidden = true; mira.setAttribute('opacity', 0); };
  }
}

// ---------- folhas (janelas de baixo) ----------
const folha = $('#folha'); let pilha = [];
const abre = fn => { pilha.push(fn); pinta(); };
const troca = fn => { pilha[pilha.length - 1] = fn; pinta(); };
const volta = () => { pilha.pop(); pilha.length ? pinta() : fecha(); };
const fecha = () => { pilha = []; if (folha.open) folha.close(); };
function pinta(manter) {
  const [t, h, c = ''] = pilha.at(-1)(), y = manter && $('.fc', folha)?.scrollTop;
  folha.innerHTML = `<div class="fh">${pilha.length > 1 ? icb('volta', 'esq', 'Voltar', '', '') : ''}<h2 id="folha-t">${esc(t)}</h2>${icb('fecha', 'x', 'Fechar', '', '')}</div><div class="fc ${c}">${h}</div>`;
  if (!folha.open) folha.showModal();
  if (manter) $('.fc', folha).scrollTop = y;
  desenhaGrafs(); const a = $('[data-foco]', folha); if (a && !manter) a.focus();
}
folha.addEventListener('close', () => { pilha = []; if (plano().treinos.some(t => t.novo)) mudaPlano(P => { P.treinos = P.treinos.filter(t => !t.novo || t.ex.length); P.treinos.forEach(t => delete t.novo); }); mostra(); });
folha.addEventListener('click', e => { if (e.target === folha) fecha(); });
let tmAviso, desfazFn;
function aviso(txt, desfaz, rec) {
  const a = $('#aviso'); desfazFn = desfaz; a.innerHTML = `<div class="${rec ? 'rec' : ''}"><span>${esc(txt)}</span>${desfaz ? '<button data-a="desfaz">Desfazer</button>' : ''}</div>`;
  try { a.hidePopover(); } catch { } a.showPopover(); clearTimeout(tmAviso); tmAviso = setTimeout(() => a.hidePopover(), desfaz ? 6000 : 3000);
}
const confirma = (t, txt, rot, fn) => abre(() => [t, `<p>${esc(txt)}</p><div class="dois">${bt('volta', 'Cancelar', 'g')}${bt('confirmado', rot, 'v')}</div>`]) || (A.confirmado = () => { volta(); fn(); });

// ---------- telas ----------
let aba = 'hoje', dia = iso(), exGraf = null, tick, agora = iso();
const ABAS = [['hoje', 'Hoje', 'casa'], ['treino', 'Treino', 'treino'], ['dieta', 'Dieta', 'prato'], ['progresso', 'Progresso', 'graf']];
function mostra() {
  const tela = $('#tela'), p = perfil();
  document.body.style.paddingLeft = ''; $('#nav').hidden = false;
  if (!p) { $('#nav').hidden = true; $('#nav').style.display = 'none'; document.body.style.paddingLeft = '0'; tela.className = ''; tela.innerHTML = boasVindas(); return; }
  $('#nav').style.display = '';
  const emS = aba === 'sessao' && live();
  if (aba === 'sessao' && !emS) aba = 'treino';
  $('#nav').innerHTML = `<span class="gr lado">Anilha</span>` + ABAS.map(([k, n, i], j) => (j === 2 ? `<button class="mais" data-a="rapido" aria-label="Registrar">${ic('mais')}</button>` : '') + `<button data-a="ir" data-v="${k}" ${aba === k || emS && k === 'treino' ? 'aria-current="page"' : ''}>${ic(i)}<span>${n}</span></button>`).join('');
  tela.className = emS ? 'sessao' : ''; tela.innerHTML = { hoje: tHoje, treino: tTreino, dieta: tDieta, progresso: tProg, sessao: tSessao }[aba](); desenhaGrafs(); descanso();
}
const ir = v => { aba = v; if (['hoje', 'treino', 'dieta', 'progresso'].includes(v)) history.replaceState(null, '', '#' + v); mostra(); scrollTo(0, 0); };

function tHoje() {
  const p = perfil(), d = iso(), doc = diaDoc(d), t = soma(itensDia(doc)), m = meta(), S = sess(), prox = proximoTreino(plano(), S), L = live(), seg = segunda(d), falta = m.k - t.k;
  const feito = S.filter(s => iso(new Date(s.ini)) === d).at(-1), ds = Dados.dias(), diasT = new Set(S.map(s => iso(new Date(s.ini)))), na = [...diasT].filter(x => x >= seg).length, seq = sequencia(S, p.dias);
  return `<section class="dia"><div class="topo"><div><h2>${new Date().getHours() < 12 ? 'Bom dia' : new Date().getHours() < 18 ? 'Boa tarde' : 'Boa noite'}, ${esc(p.nome)}</h2><small>${dt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</small></div>${icb('perfil', 'eng', 'Perfil e ajustes')}</div>
    <button class="falta" data-a="ir" data-v="dieta" style="width:100%"><span class="gr">${f0(Math.abs(falta))}</span><p class="s">${falta >= 0 ? 'kcal para fechar a meta' : 'kcal acima da meta'} de ${f0(m.k)}</p></button>
    ${barraDia(t, m, doc.agua || 0)}</section>
  <div class="corpo col">
    <section class="painel pilha" style="background:var(--verm);overflow:hidden">${L ? `<h2>${esc(L.nome)} em andamento</h2><p>${nS(L.ex.flatMap(x => x.s).filter(s => s.ok).length)} no caderno</p>${bt('ir', 'Continuar treino', '', 'data-v="sessao"')}`
      : feito ? `<h2>Treino feito</h2><p>${esc(feito.nome)}: ${nS(nSeries(feito))} em ${dur(feito.fim - feito.ini)}</p>${bt('verSessao', 'Ver resumo', '', `data-v="${feito.id}"`)}`
      : prox ? `<h2 style="font-size:28px">${esc(prox.nome)}</h2><div class="prox" style="grid-template-columns:1.2fr 1fr"><div class="pilha"><p>${prox.ex.length} exercícios, cerca de ${estima(prox)} min</p>${bt('comecar', 'Começar', '', `data-v="${prox.id}"`)}</div><div style="height:170px;margin:-34px -10px 0 0" class="bonecos">${corpo(niveisEx(prox.ex.map(x => ex(x.e)))).replace('<div class="bonecos">', '').replace(/<\/div>$/, '')}</div></div>`
      : `<h2>Monte seu treino</h2>${bt('novoTreino', 'Criar meu treino')}`}</section>
    <section class="pilha"><div class="topo"><h2>Semana</h2><small>${na} de ${p.dias} treinos${seq > 1 ? `<br>${seq} semanas seguidas na meta` : ''}</small></div>
      <div class="semana">${[...Array(7)].map((_, i) => { const x = somaDia(seg, i); return `<button data-a="irDia" data-v="${x}" class="${diasT.has(x) ? 't' : ''} ${x === d ? 'h' : ''} ${itensDia(ds[x]).length ? 'c' : ''}" aria-label="${dt(x, { weekday: 'long', day: 'numeric' })}${diasT.has(x) ? ', treinou' : ''}${itensDia(ds[x]).length ? ', dieta registrada' : ''}"><span>${'STQQSSD'[i]}</span><span class="d">${deIso(x).getDate()}</span><u></u></button>`; }).join('')}</div>
      <small>Vermelho: treinou. Traço amarelo: registrou a dieta.</small></section>
    <section class="pilha"><div class="topo"><h2>Água</h2><small>${f2((doc.agua || 0) / 1000)} de ${f1(m.agua / 1000)} L</small></div>
      <div class="agua" aria-hidden="true">${[...Array(Math.round(m.agua / 250))].map((_, i) => `<i class="${(doc.agua || 0) >= (i + 1) * 250 ? 'on' : ''}"></i>`).join('')}</div>
      <div class="lin">${icb('agua', 'menos', 'Tirar 250 ml', 'data-v="-250"')}${bt('agua', '+ 250 ml', 'g p cresce', 'data-v="250"')}${bt('agua', '+ 500 ml', 'g p cresce', 'data-v="500"')}</div></section>
    <section class="pilha"><div class="topo"><h2>Peso</h2><small>${doc.peso ? 'Pesagem de hoje feita' : 'De manhã, em jejum, é mais fiel'}</small></div>
      <div class="lin ent"><div class="numero"><b>${f1(pesoAtual())} kg</b></div>${bt('peso', doc.peso ? 'Corrigir' : 'Registrar peso', 'g p')}</div></section>
  </div>`;
}
const estima = t => Math.round(t.ex.reduce((s, x) => s + (ex(x.e).eq === 'cardio' ? num(x.r) * 60 : x.s * (40 + x.d)), 0) / 300) * 5;
const setMusc = t => [...new Set(t.ex.flatMap(x => ex(x.e).p))].slice(0, 4).map(k => MUSC[k]).join(', ');

function tTreino() {
  const S = sess(), P = plano(), prox = proximoTreino(P, S), L = live();
  return `<section class="campo v">${L ? `<div class="pilha"><h1>${esc(L.nome)}</h1><p>Em andamento há ${dur(Date.now() - L.ini)}</p>${bt('ir', 'Continuar treino', '', 'data-v="sessao"')}</div>` : prox ? `<p>Próximo treino</p><h1>${esc(prox.nome)}</h1><div class="prox"><div class="pilha"><p>${setMusc(prox)}</p>${bt('comecar', 'Começar', '', `data-v="${prox.id}"`)}</div>${corpo(niveisEx(prox.ex.map(x => ex(x.e))))}</div>` : `<h1>Monte seu treino</h1><p style="margin:10px 0 18px">Você escolhe tudo, e o app marca as séries e o descanso.</p>${bt('novoTreino', 'Criar meu treino')}`}</section>
  <div class="corpo col"><section class="pilha"><h2>Seus treinos</h2>${P.treinos.length ? bt('novoTreino', '+ Criar meu treino', 'v w') : ''}
    <div class="lista">${P.treinos.map(t => `<div class="li"><button class="cresce" data-a="editaTreino" data-v="${t.id}"><b>${esc(t.nome)}</b><small>${t.ex.length} exercícios. ${setMusc(t)}</small></button>${icb('editaTreino', 'lapis', 'Editar ' + esc(t.nome), `data-v="${t.id}"`, '')}${bt('comecar', 'Começar', 'g p', `data-v="${t.id}"`)}</div>`).join('') || '<p class="li s">Escolha os exercícios, séries, repetições e descanso do seu jeito.</p>'}</div>
    ${bt('livre', 'Treino livre, sem plano', 'o w')}</section>
  <section class="pilha"><h2>Exercícios</h2><button class="painel li" data-a="biblio" style="padding:14px"><span class="lin" style="gap:4px">${['Barbell_Squat', 'Barbell_Deadlift'].map(i => foto(ex(i))).join('')}</span><span class="cresce"><b>Biblioteca</b><small>${exs().length} exercícios com fotos e dicas</small></span>${ic('dir')}</button>
    <h2 style="margin-top:14px">Histórico</h2><div class="lista">${S.slice(-(tudoHist ? 999 : 6)).reverse().map(s => `<button class="li" data-a="verSessao" data-v="${s.id}"><span class="cresce"><b>${esc(s.nome)}</b><small>${curta(s.ini)}, ${dur(s.fim - s.ini)}, ${nS(nSeries(s))}${s.prs?.length ? `, ${s.prs.length} ${s.prs.length > 1 ? 'recordes' : 'recorde'}` : ''}</small></span>${ic('dir')}</button>`).join('') || '<p class="li s">Seu primeiro treino aparece aqui quando você terminar.</p>'}</div>${S.length > 6 && !tudoHist ? bt('hist', 'Ver todos', 'o w') : ''}</section></div>`;
}
let tudoHist = false;

// ---------- sessão ----------
// valor cinza da série: a carga já feita hoje vale mais que a do último treino
const previsto = (x, j, u) => { const ant = u?.s[Math.min(j, u.s.length - 1)], hj = x.s.slice(0, j).filter(s => s.ok && !s.aq && num(s.k)).at(-1); return { k: hj ? num(hj.k) : num(ant?.k), r: num(ant?.r) || faixa(x.r)[0] }; };
function tSessao() {
  const L = live(), S = sess(), p = perfil();
  return `<header class="barraf"><div class="cresce"><b>${esc(L.nome)}</b><div class="gr" id="crono">${mmss((Date.now() - L.ini) / 1000)}</div></div>${icb('sair', 'x', 'Descartar treino', '', '')}${bt('terminar', 'Terminar', 'p')}</header>
  <div class="corpo" style="gap:16px">${L.ex.map((x, i) => {
    const e = ex(x.e), u = ultimaVez(S, x.e), sg = sugestao(e.eq, x.r, u), cb = { cardio: ['km', 'min'], tempo: ['', 'segundos'], corpo: ['+ kg', 'repetições'] }[e.eq] || [e.eq === 'halteres' ? 'kg cada' : 'kg', 'repetições'], prox = x.s.find(s => !s.ok) || x.s.at(-1), kg = num(prox?.k) || previsto(x, x.s.indexOf(prox), u).k;
    return `<section class="exs" data-i="${i}"><div class="lin"><button data-a="verEx" data-v="${x.e}" class="lin cresce">${foto(e)}<span><h3>${esc(e.n)}</h3><small>${x.s.filter(s => !s.aq).length} séries de ${esc(x.r)}${e.eq === 'tempo' ? ' s' : e.eq === 'cardio' ? ' min' : ''}, descanso ${mmss(x.d)}</small></span></button>${icb('menuEx', 'ponto', 'Opções de ' + esc(e.n), `data-i="${i}"`, '')}</div>
    ${u ? `<div class="dica"><span>Última: ${u.s.slice(0, 4).map(s => esc(resumoSerie(e.eq, s))).join('; ')}</span></div>` : ''}
    ${sg ? `<div class="dica"><span>${sg.sobe ? `Bateu o topo da faixa. Suba para <b>${f2(sg.k)} kg × ${sg.r}</b>` : `Meta de hoje: <b>${esc(resumoSerie(e.eq, sg))}</b>`}</span>${bt('usaSug', 'Usar', 'g p', `data-i="${i}" data-k="${sg.k}" data-r="${sg.r}"`)}</div>` : ''}
    ${e.eq === 'barra' ? `<button data-a="calc" data-v="${kg}" class="lin ent" aria-label="Calculadora de anilhas"><span data-mini="${i}">${mini(kg, p.barra ?? 20)}</span><small>Anilhas por lado</small></button>` : ''}
    <div><div class="serie cab"><span>Série</span><span>${cb[0]}</span><span>${cb[1]}</span><span></span></div>${x.s.map((s, j) => { const pv = previsto(x, j, u); return `<div class="serie ${s.ok ? 'f' : ''}"><button class="n ${s.aq ? 'aq' : ''}" data-a="tipo" data-i="${i}" data-j="${j}" aria-label="${s.aq ? 'Aquecimento' : 'Série'} ${j + 1}. Tocar para mudar">${s.aq ? 'A' : x.s.slice(0, j + 1).filter(z => !z.aq).length}</button>
      <input inputmode="decimal" data-c="k" data-i="${i}" data-j="${j}" value="${esc(s.k)}" placeholder="${pv.k ? f2(pv.k) : e.eq === 'tempo' ? '' : '0'}" ${e.eq === 'tempo' ? 'disabled' : ''} aria-label="${cb[0] || 'carga'}, série ${j + 1}"><input inputmode="numeric" data-c="r" data-i="${i}" data-j="${j}" value="${esc(s.r)}" placeholder="${f0(pv.r)}" aria-label="${cb[1]}, série ${j + 1}"><button class="ok" data-a="feita" data-i="${i}" data-j="${j}" aria-pressed="${!!s.ok}" aria-label="Concluir série ${j + 1}">${ic('ok')}</button></div>`; }).join('')}</div>
    <div class="lin">${bt('maisSerie', '+ Série', 'g p cresce', `data-i="${i}"`)}${x.s.length > 1 ? bt('menosSerie', 'Tirar última', 'o p', `data-i="${i}"`) : ''}</div>${x.nota ? `<small>Nota: ${esc(x.nota)}</small>` : ''}</section>`;
  }).join('')}${bt('addNaSessao', '+ Adicionar exercício', 'o w')}</div>`;
}
const mudaLive = (fn, pintar = true) => { const L = structuredClone(live()); const r = fn(L); Dados.set('live', L); if (pintar) mostra(); return r; };
const serieNova = () => ({ k: '', r: '', ok: false });
function comecar(t) {
  if (live()) { ir('sessao'); return aviso('Você já tem um treino em andamento'); }
  som(); Dados.set('live', { id: novoId(), tid: t?.id || null, nome: t?.nome || 'Treino livre', ini: Date.now(), ex: (t?.ex || []).map(x => ({ e: x.e, r: x.r, d: x.d, s: Array.from({ length: x.s }, serieNova) })) }); fecha(); ir('sessao');
}
let ac; const som = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { } };
// O toque é marcado no relógio de áudio assim que o descanso começa: não depende do cronômetro da tela.
const TOQUE = { forte: [0, .18, .36, .9, 1.08, 1.26, 1.8, 1.98, 2.16], curto: [0, .22, .44], mudo: [] };
let notas = [], toque = null, acabou = false;
const calaToque = () => { notas.forEach(o => { try { o.stop(); } catch { } }); notas = []; toque = null; };
function tocar(em = 0) {
  if (!ac) return; const tipo = perfil()?.som || 'forte', nota = (t, f, d, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo === 'forte' ? 'square' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); notas.push(o); };
  const b = ac.currentTime + em; TOQUE[tipo].forEach((t, i) => nota(b + t, i % 3 === 2 ? 1320 : 990, .17, .4));
  if (tipo !== 'mudo' && em > 3.5) [3, 2, 1].forEach(x => nota(b - x, 660, .08, .15)); // contagem dos 3 segundos finais
}
const vibra = () => { try { navigator.vibrate?.([300, 120, 300, 120, 500]); } catch { } };
function marcaToque(d) { if (toque?.fim === d.fim) return; calaToque(); const s = (d.fim - Date.now()) / 1000; if (!ac || s <= 0) return; toque = { fim: d.fim, em: ac.currentTime + s }; tocar(s); }
const proxima = L => { for (const x of L.ex) { const j = x.s.findIndex(s => !s.ok); if (j >= 0) return `${ex(x.e).n}, série ${j + 1}`; } return ''; };
function descanso() {
  const el = $('#descanso'), L = live(), d = L?.desc, on = d && d.fim > Date.now();
  if (!L) acabou = false; if (!d) { if (!acabou) calaToque(); }
  el.hidden = !on && !acabou; el.classList.toggle('fim', !on && acabou); if (el.hidden) return;
  if (!on) { el.innerHTML = `<div class="lin"><div class="cresce"><div class="gr" style="font-size:22px">Descanso acabou</div><p>${esc(proxima(L))}</p></div>${bt('visto', 'Vamos')}</div>`; return; }
  marcaToque(d);
  el.innerHTML = `<div class="enche"></div><div class="lin"><div class="cresce"><small style="color:#fff">Descanso</small><div class="gr" id="dt"></div></div>${bt('desc', '-15 s', 'o', 'data-v="-15"')}${bt('desc', '+15 s', 'o', 'data-v="15"')}${bt('desc', 'Pular', '', 'data-v="0"')}</div>`; bate();
}
function bate() {
  if (iso() !== agora) { if (dia === agora) dia = iso(); agora = iso(); if (!folha.open) mostra(); }
  const L = live(); if (!L) return;
  const c = $('#crono'); if (c) c.textContent = mmss((Date.now() - L.ini) / 1000);
  if (!L.desc) return;
  const s = (L.desc.fim - Date.now()) / 1000, t = $('#dt');
  if (s > 0) { if (t) { t.textContent = mmss(Math.ceil(s)); $('#descanso .enche').style.transform = `scaleX(${1 - s / L.desc.tot})`; } return; }
  const tocou = toque?.fim === L.desc.fim && ac?.state === 'running' && ac.currentTime >= toque.em - .6;
  acabou = true; mudaLive(x => { delete x.desc; }, false);
  if (!tocou) { calaToque(); som(); tocar(); } // áudio suspenso com a tela bloqueada: toca ao voltar
  vibra(); descanso(); if (folha.open) aviso('Descanso acabou. Próxima série!');
}
setInterval(bate, 500);

function resumoSessao(s, novo) {
  const m = seriesPorMusculo([s], ex), mx = Math.max(1, ...Object.values(m));
  return [novo ? 'Treino concluído' : s.nome, `${novo ? '' : `<small>${dt(s.ini, { weekday: 'long', day: 'numeric', month: 'long' })}</small>`}
    <div class="painel" style="background:var(--verm)"><div class="bonecos" style="height:230px">${corpo(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v / mx]))).slice(21, -6)}</div></div>
    <div class="tres">${[[dur(s.fim - s.ini), 'duração'], [nSeries(s), nSeries(s) === 1 ? 'série' : 'séries'], [f0(volume(s)) + ' kg', 'volume total']].map(([a, b]) => `<div class="numero"><b style="font-size:22px">${a}</b><small>${b}</small></div>`).join('')}</div>
    ${s.prs?.length ? `<div class="painel pilha" style="background:var(--amar);color:var(--preto)"><h3>${s.prs.length > 1 ? 'Recordes' : 'Recorde'} de hoje</h3>${s.prs.map(r => `<p>${esc(ex(r.e).n)}: <b>${esc(r.t)}</b></p>`).join('')}</div>` : ''}
    <div class="lista">${s.ex.map(x => `<div class="li"><span class="cresce"><b>${esc(ex(x.e).n)}</b><small>${validas(x).map(y => esc(resumoSerie(ex(x.e).eq, y))).join('; ')}</small>${x.nota ? `<small>Nota: ${esc(x.nota)}</small>` : ''}</span></div>`).join('')}</div>
    ${novo ? bt('fecha', 'Fechar', 'w') : `<div class="dois">${bt('repetir', 'Repetir treino', '', `data-v="${s.id}"`)}${bt('apagaSessao', 'Apagar', 'g', `data-v="${s.id}"`)}</div>`}`];
}

// ---------- biblioteca ----------
let bq = '', bm = '', aoEscolher = null;
const biblio = () => [aoEscolher ? 'Escolher exercício' : 'Exercícios', `<input type="search" id="bq" data-busca="ex" placeholder="Buscar supino, agachamento, cabo" value="${esc(bq)}" aria-label="Buscar exercício">
  <div class="chips">${[['', 'Todos'], ...Object.entries(MUSC), ['cardio', 'Cardio']].map(([k, n]) => `<button class="chip" data-a="musc" data-v="${k}" aria-pressed="${bm === k}">${n}</button>`).join('')}</div><div class="lista" id="lex">${listaEx()}</div>${bt('criaEx', 'Criar exercício', 'o w')}`, 'alta'];
const listaEx = () => { const q = norm(bq).split(/\s+/); return exs().filter(e => (!bm || (bm === 'cardio' ? e.eq === 'cardio' : e.eq !== 'cardio' && e.p.includes(bm))) && q.every(w => norm(e.n + ' ' + EQUIP[e.eq] + ' ' + e.p.map(k => MUSC[k]).join(' ')).includes(w)))
  .map(e => `<div class="li"><button class="lin cresce" data-a="verEx" data-v="${e.id}">${foto(e)}<span><b>${esc(e.n)}</b><small>${EQUIP[e.eq]}${e.eq === 'cardio' ? '' : ', ' + e.p.map(k => MUSC[k]).join(', ').toLowerCase()}</small></span></button>${aoEscolher ? bt('escolhe', 'Escolher', 'g p', `data-v="${e.id}"`) : ''}</div>`).join('') || '<p class="li s">Nada encontrado. Tente outro nome ou crie o exercício.</p>'; };
const serieEx = e => sess().map(s => { const v = s.ex.filter(x => x.e === e.id).flatMap(validas); if (!v.length) return null; const m = v.reduce((a, b) => valor(e.eq, b) > valor(e.eq, a) ? b : a); return { x: s.ini, y: ['corpo', 'tempo', 'cardio'].includes(e.eq) ? num(m.r) : valor(e.eq, m), d: resumoSerie(e.eq, m) }; }).filter(Boolean);
const unEx = e => ({ corpo: 'repetições', tempo: 's', cardio: 'min' })[e.eq] || 'kg estimados para 1 repetição';
const verEx = id => () => { const e = ex(id), r = recorde(sess(), id, e.eq), pts = serieEx(e);
  return [e.n, `${mapaEx[id] ? foto(e, 'anima') : ''}<ul class="pilha">${e.c.map(c => `<li class="lin">${ic('ok')}<span>${esc(c)}</span></li>`).join('')}</ul>
  <div class="painel lin">${`<div class="bonecos" style="height:170px;flex:none">${corpo(niveisEx([e]), 'var(--m-p)', '#3c3e45').slice(21, -6)}</div>`}<div class="pilha"><div><small>Trabalha</small><b style="display:block">${e.p.map(k => MUSC[k]).join(', ')}</b></div>${e.s.length ? `<div><small>Ajuda</small><span style="display:block">${e.s.map(k => MUSC[k]).join(', ')}</span></div>` : ''}<div><small>Equipamento</small><span style="display:block">${EQUIP[e.eq]}</span></div></div></div>
  ${r ? `<div><small>Seu recorde, em ${curta(r.ini)}</small><div class="numero"><b>${esc(resumoSerie(e.eq, r))}</b></div></div>` : ''}${pts.length > 1 ? `<div><small>Evolução, ${unEx(e)}</small>${linha('g-ex', pts, { u: '', h: 170, nome: 'Evolução' })}</div>` : ''}
  ${aoEscolher ? bt('escolhe', 'Escolher este', 'w', `data-v="${id}"`) : ''}${id.startsWith('x-') ? bt('apagaEx', 'Apagar exercício', 'o w', `data-v="${id}"`) : ''}`]; };

// ---------- editor de treino ----------
const mudaPlano = fn => { const P = structuredClone(plano()); P.treinos ||= []; fn(P); Dados.set('plano', P); };
const editor = id => () => { const t = plano().treinos.find(t => t.id === id); if (!t) return ['Treino', '<p>Este treino foi apagado.</p>'];
  return [t.novo ? 'Criar treino' : 'Editar treino', `<label>Nome<input id="tn" data-tn="${id}" value="${esc(t.nome)}" maxlength="40"></label>
  ${t.ex.map((x, i) => { const e = ex(x.e); return `<div class="painel pilha"><div class="lin" style="gap:2px"><h3 class="cresce">${esc(e.n)}</h3>${i ? icb('moveEx', 'cima', 'Subir', `data-t="${id}" data-i="${i}" data-v="-1"`, '') : ''}${i < t.ex.length - 1 ? icb('moveEx', 'baixo', 'Descer', `data-t="${id}" data-i="${i}" data-v="1"`, '') : ''}${icb('tiraEx', 'lixo', 'Remover', `data-t="${id}" data-i="${i}"`, '')}</div>
    <div class="tres">${[['s', 'Séries', x.s], ['r', e.eq === 'cardio' ? 'Minutos' : e.eq === 'tempo' ? 'Segundos' : 'Repetições', x.r], ['d', 'Descanso (s)', x.d]].map(([c, n, v]) => `<label>${n}<input data-te="${c}" data-t="${id}" data-i="${i}" value="${esc(v)}" inputmode="${c === 'r' ? 'text' : 'numeric'}"></label>`).join('')}</div></div>`; }).join('') || '<p class="vazio">Escolha os exercícios deste treino.</p>'}
  ${bt('addNoTreino', '+ Adicionar exercício', t.ex.length ? 'g w' : 'w', `data-v="${id}"`)}${t.ex.length ? `<div class="dois">${bt('fecha', 'Salvar treino')}${bt('comecar', 'Começar agora', 'v', `data-v="${id}"`)}</div>` : ''}${bt('apagaTreino', 'Apagar treino', 'o w', `data-v="${id}"`)}`]; };

// ---------- dieta ----------
function tDieta() {
  const d = diaDoc(dia), its = itensDia(d), t = soma(its), m = meta(), ontem = diaDoc(somaDia(dia, -1)), refs = Object.keys(REF).filter(r => r !== 'ceia' || d.r?.ceia?.length || new Date().getHours() >= 21 || dia !== iso());
  return `<section class="campo a pilha" style="gap:20px"><div class="topo">${icb('dia', 'esq', 'Dia anterior', 'data-v="-1"', '')}<div style="text-align:center"><h2>${nomeDia(dia)}</h2><small>${curta(dia)}</small></div>${icb('dia', 'dir', 'Próximo dia', 'data-v="1"', '')}</div>
    <div class="lin ent" style="align-items:end"><h1 style="font-size:clamp(52px,15vw,84px);letter-spacing:-.045em;line-height:.88">${f0(t.k)}</h1><p style="text-align:end">de ${f0(m.k)} kcal<br><b>${t.k <= m.k ? `faltam ${f0(m.k - t.k)}` : `${f0(t.k - m.k)} acima`}</b></p></div>
    <div class="mac">${[['Proteína', t.p, m.p], ['Carboidrato', t.c, m.c], ['Gordura', t.l, m.g]].map(([n, a, b]) => `<div><span>${n}</span><i style="--p:${pct(a, b)}%"></i><span>${f0(a)} / ${f0(b)} g</span></div>`).join('')}</div>
    <div class="dois">${bt('cardapio', 'Montar cardápio', 'e')}${NO_CLAUDE ? bt('descrever', 'Descrever ou foto', 'o') : bt('salvas', 'Refeições salvas', 'o')}</div></section>
  <div class="corpo col">${refs.map(r => { const l = d.r?.[r] || [], s = soma(l), on = ontem.r?.[r]; return `<section class="ref"><div class="topo"><h2>${REF[r]} ${l.length ? `<small>${f0(s.k)} kcal, ${f0(s.p)} g de proteína</small>` : ''}</h2><div class="lin" style="gap:4px">${l.length ? icb('menuRef', 'ponto', 'Opções de ' + REF[r], `data-r="${r}"`, '') : ''}${icb('addC', 'mais', 'Adicionar em ' + REF[r], `data-r="${r}"`)}</div></div>
    <div class="lista" style="margin-top:10px">${l.map((i, j) => `<button class="li" data-a="editaItem" data-r="${r}" data-j="${j}"><span class="cresce"><b>${esc(i.n)}</b><small>${f0(i.g)} g, ${f0(i.p)} P, ${f0(i.c)} C, ${f0(i.l)} G</small></span><b>${f0(i.k)}</b></button>`).join('') || `<div class="li s"><span class="cresce">Nada registrado</span>${on?.length ? bt('copiaOntem', 'Copiar do dia anterior', 'g p', `data-r="${r}"`) : ''}</div>`}</div></section>`; }).join('')}</div>`;
}
let refA = 'cafe', cq = '', cAba = 'buscar';
const refAgora = () => { const h = new Date().getHours(); return h < 10 ? 'cafe' : h < 15 ? 'almoco' : h < 18 ? 'lanche' : h < 23 ? 'jantar' : 'ceia'; };
const recentes = () => { const ds = Dados.dias(), v = new Map(); for (const d of Object.keys(ds).sort().reverse().slice(0, 30)) for (const i of itensDia(ds[d])) if (i.f && !v.has(i.f) && comida(i.f)) v.set(i.f, i.g); return [...v].slice(0, 25); };
const linhaC = (f, g) => { const x = macros(f, g || 100); return `<div class="li"><button class="cresce" data-a="porcao" data-v="${esc(f[0])}" ${g ? `data-g="${g}"` : ''}><b>${esc(f[1])}</b><small>${f0(x.k)} kcal em ${f0(g || 100)} g, ${f1(x.p)} P, ${f1(x.c)} C, ${f1(x.l)} G</small></button>${g ? icb('poe', 'mais', 'Adicionar ' + esc(f[1]), `data-v="${esc(f[0])}" data-g="${g}"`) : ''}</div>`; };
const listaC = () => cq.trim() ? buscar(comidas(), cq).map(f => linhaC(f)).join('') || '<p class="li s">Nada encontrado. Crie o alimento com os dados do rótulo.</p>' : recentes().map(([id, g]) => linhaC(comida(id), g)).join('') || ['t3', 't561', 't410', 't488', 't53', 't182', 'x0', 't7'].map(id => linhaC(comida(id))).join('');
const addComida = () => [REF[refA], `<div class="seg">${[['buscar', 'Buscar'], ['salvas', 'Salvas'], ...(NO_CLAUDE ? [['ia', 'Descrever']] : [])].map(([k, n]) => `<button data-a="cAba" data-v="${k}" aria-pressed="${cAba === k}">${n}</button>`).join('')}</div>${cAba === 'buscar' ? `<input type="search" id="cq" data-busca="c" data-foco placeholder="Arroz, frango, whey" value="${esc(cq)}" aria-label="Buscar alimento"><div><small id="lct">${cq ? 'Resultados' : recentes().length ? 'Usados há pouco' : 'Mais comuns'}</small><div class="lista" id="lc">${listaC()}</div></div>${bt('criaC', 'Criar alimento pelo rótulo', 'o w')}`
  : cAba === 'salvas' ? (Dados.lista('r-').map(r => `<div class="painel lin"><div class="cresce"><h3>${esc(r.n)}</h3><small>${r.its.length} itens, ${f0(soma(r.its).k)} kcal</small></div>${icb('apagaRef', 'lixo', 'Apagar ' + esc(r.n), `data-v="${r.id}"`, '')}${bt('usaRef', 'Adicionar', 'p', `data-v="${r.id}"`)}</div>`).join('') || '<p class="vazio">Registre uma refeição que você repete e toque nos três pontos dela para salvar aqui.</p>') : telaIA()}`, 'alta'];
const porcao = (f, g0, ed) => { const med = f[8] ? f[8].split(':') : null; let un = med && !g0 ? 'm' : 'g', q = med && !g0 ? 1 : g0 || 100;
  const g = () => un === 'm' ? q * +med[1] : q, num4 = () => { const x = macros(f, g()); return [[f0(x.k), 'kcal'], [f1(x.p), 'proteína'], [f1(x.c), 'carbo'], [f1(x.l), 'gordura']].map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join(''); };
  A.un = el => { const x = g(); un = el.dataset.v; q = un === 'm' ? Math.max(.5, Math.round(x / +med[1] * 2) / 2) : Math.round(x); pinta(true); };
  A.passo = el => { q = Math.max(0, Math.round((q + (un === 'm' ? .5 : 10) * +el.dataset.v) * 100) / 100); $('#qt').value = f2(q).replace(/\./g, ''); $('#n4').innerHTML = num4(); };
  E.qt = v => { q = num(v); $('#n4').innerHTML = num4(); };
  A.salvaPorcao = () => { if (g() <= 0 || g() > 5000) return aviso('Informe uma quantidade entre 1 e 5.000 g'); const it = item(f, g()); if (ed) { mudaDia(dia, d => { d.r[ed.r][ed.j] = it; }); fecha(); } else { poe([it]); cq = ''; volta(); } };
  return () => [f[1], `${med ? `<div class="seg"><button data-a="un" data-v="m" aria-pressed="${un === 'm'}">${esc(med[0])} (${med[1]} g)</button><button data-a="un" data-v="g" aria-pressed="${un === 'g'}">gramas</button></div>` : ''}
    <div class="qt"><button data-a="passo" data-v="-1" aria-label="Menos">${ic('menos')}</button><input id="qt" data-e="qt" inputmode="decimal" value="${String(q).replace('.', ',')}" aria-label="Quantidade"><button data-a="passo" data-v="1" aria-label="Mais">${ic('mais')}</button></div>
    <div class="quatro painel" id="n4">${num4()}</div>${bt('salvaPorcao', ed ? 'Salvar' : 'Adicionar em ' + REF[refA], 'w')}${ed ? bt('tiraItem', 'Remover', 'o w', `data-r="${ed.r}" data-j="${ed.j}"`) : ''}<small>${f[0][0] === 't' ? 'Fonte: tabela TACO, Unicamp.' : f[0][0] === 'x' ? 'Valor médio de rótulos. Confira o seu.' : 'Alimento criado por você ou estimado.'}</small>`]; };
const poe = (its, r = refA) => { mudaDia(dia, d => { (d.r[r] ||= []).push(...its); }); aviso(`${its.length > 1 ? its.length + ' itens adicionados' : 'Adicionado'} em ${REF[r]}`); };

let card = null;
const cardapio = () => { const m = meta(), refs = Object.keys(PARTE); card ||= refs.map((r, i) => montarRefeicao(r, 0, m, comida)); const t = soma(card.flatMap(x => x.its));
  return ['Cardápio do dia', `<p class="s">Porções calculadas para a sua meta. Troque o que não combina com você.</p><div class="quatro painel">${[[t.k, m.k, 'kcal'], [t.p, m.p, 'proteína'], [t.c, m.c, 'carbo'], [t.l, m.g, 'gordura']].map(([a, b, n]) => `<div><b>${f0(a)}</b><small>de ${f0(b)}<br>${n}</small></div>`).join('')}</div>
  ${card.map((x, i) => `<section class="painel pilha"><div class="lin"><div class="cresce"><small>${REF[x.ref]}, ${f0(soma(x.its).k)} kcal</small><h3>${esc(x.n)}</h3></div>${icb('trocaRef', 'troca', 'Trocar ' + REF[x.ref], `data-i="${i}"`)}</div><ul>${x.its.map(y => { const md = comida(y.f)?.[8]?.split(':'), n = md && y.g / md[1]; return `<li class="lin ent" style="padding:4px 0"><span>${esc(y.n)}</span><b style="white-space:nowrap">${y.g} g${md && md[0] === 'unidade' ? ` (${f1(n)} un.)` : ''}</b></li>`; }).join('')}</ul>${bt('regRef', 'Registrar em ' + REF[x.ref], 'g p', `data-i="${i}"`)}</section>`).join('')}${bt('regTudo', 'Registrar o dia todo', 'w')}<small>Sugestão automática para adultos saudáveis. Com alergia, doença ou gestação, siga o seu nutricionista.</small>`, 'alta']; };

// ---------- Claude ----------
let sample = null, imagens = false, iaTxt = '', iaFoto = null, iaIts = null, iaOc = false;
const semIA = 'Funciona quando o app está aberto pelo claude.ai, com a sua conta.';
const telaIA = () => sample ? `<p class="s">Escreva o que comeu${imagens ? ' ou mande uma foto' : ''}. O Claude estima porções e nutrientes, e você confere antes de salvar.</p><textarea id="ia" data-e="ia" placeholder="2 conchas de feijão, 4 colheres de arroz, um bife médio e salada" aria-label="O que você comeu">${esc(iaTxt)}</textarea>${imagens ? `<label>Foto do prato (opcional)<input type="file" accept="image/*" id="iaf"></label>` : ''}
  ${bt('iaVai', iaOc ? 'Calculando' : 'Calcular nutrientes', 'w', iaOc ? 'disabled' : '')}${iaIts ? `<div class="lista">${iaIts.map((i, j) => `<div class="li"><span class="cresce"><b>${esc(i.n)}</b><small>${f0(i.g)} g, ${f0(i.k)} kcal, ${f0(i.p)} P, ${f0(i.c)} C, ${f0(i.l)} G</small></span>${icb('iaTira', 'x', 'Tirar ' + esc(i.n), `data-j="${j}"`, '')}</div>`).join('')}</div>${iaIts.length ? bt('iaPoe', `Adicionar em ${REF[refA]}: ${f0(soma(iaIts).k)} kcal`, 'v w') : ''}` : ''}` : `<p class="vazio">${semIA}</p>`;
const erroIA = e => ({ rate_limited: 'Limite de uso do Claude atingido. Tente daqui a pouco.', not_granted: 'O Claude não foi autorizado neste app.' })[e?.code] || 'O Claude não respondeu. Tente de novo.';
async function pequena(file) { const b = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .85)); }
const FOCO = { semana: ['Analisar minha semana', 'Analise a última semana: o que foi bem, o que atrapalha o objetivo e no máximo 3 ações concretas para os próximos 7 dias.'], jantar: ['O que comer agora', 'Sugira 3 opções simples de refeição brasileira que encaixem no que falta hoje, com gramas aproximadas.'], treino: ['Revisar meu treino', 'Revise o plano de treino: volume por músculo, equilíbrio e progressão. Aponte no máximo 3 mudanças.'] };
let coachTxt = '';
function dadosCoach() { const p = perfil(), ds = Dados.dias(), h = iso(), S = sess(), m = meta();
  return { objetivo: OBJ[p.obj][0], idade: idade(p.nasc), sexo: p.sexo, altura_cm: p.altura, peso_kg: pesoAtual(), metas_dia: { kcal: m.k, proteina_g: m.p, carbo_g: m.c, gordura_g: m.g }, comido_hoje: Object.fromEntries(Object.entries(soma(itensDia(diaDoc(h)))).map(([k, v]) => [{ k: 'kcal', p: 'proteina_g', c: 'carbo_g', l: 'gordura_g', fi: 'fibra_g' }[k], Math.round(v)])),
    ultimos_14_dias: [...Array(14)].map((_, i) => somaDia(h, i - 13)).map(d => { const t = soma(itensDia(ds[d])); return { d, kcal: Math.round(t.k), proteina: Math.round(t.p), peso: ds[d]?.peso }; }).filter(x => x.kcal || x.peso), treinos_recentes: S.filter(s => s.ini > Date.now() - 21 * DIA).map(s => ({ d: iso(new Date(s.ini)), nome: s.nome, ex: s.ex.map(x => `${ex(x.e).n}: ${validas(x).map(y => resumoSerie(ex(x.e).eq, y)).join('; ')}`) })),
    plano: plano().treinos.map(t => ({ nome: t.nome, ex: t.ex.map(x => `${ex(x.e).n} ${x.s}x${x.r}`) })), treinos_por_semana: p.dias }; }

// ---------- progresso ----------
let per = 90;
function tProg() {
  const ds = Dados.dias(), h = iso(), S = sess(), p = perfil(), m = meta(), todos = Object.keys(ds).filter(d => ds[d].peso).sort().map(d => [d, ds[d].peso]), tr = tendencia(todos).filter(([d]) => d >= somaDia(h, -per)), seg = segunda(h);
  const mus = seriesPorMusculo(S.filter(s => iso(new Date(s.ini)) >= somaDia(h, -6)), ex), mx = 20, feitos = [...new Set(S.flatMap(s => s.ex.filter(x => validas(x).length).map(x => x.e)))].filter(i => ex(i).p.length || ex(i).eq === 'cardio'), cont = i => S.filter(s => s.ex.some(x => x.e === i)).length;
  if (!feitos.includes(exGraf)) exGraf = feitos.sort((a, b) => cont(b) - cont(a))[0];
  const eg = exGraf && ex(exGraf), pts = eg ? serieEx(eg) : [], g = gastoReal(ds), cal = [...Array(14)].map((_, i) => somaDia(h, i - 13)).map(d => [d, soma(itensDia(ds[d])).k]), mk = Math.max(m.k * 1.25, ...cal.map(x => x[1])), diasT = new Set(S.map(s => iso(new Date(s.ini)))), i0 = somaDia(seg, -77);
  const recs = feitos.map(i => [i, recorde(S, i, ex(i).eq)]).filter(x => x[1]).sort((a, b) => b[1].ini - a[1].ini).slice(0, 6), meds = Object.keys(ds).filter(d => ds[d].med).sort();
  return `<section class="campo z pilha">${tr.length > 1 ? `<div class="lin ent" style="align-items:end"><div><h1 style="font-size:clamp(46px,13vw,72px)">${f1(tr.at(-1)[2])} kg</h1><p>Tendência do peso, ${tr.at(-1)[2] - tr[0][2] >= 0 ? '+' : '−'}${f1(Math.abs(tr.at(-1)[2] - tr[0][2]))} kg no período</p></div></div>${linha('g-peso', tr.map(([d, y, t]) => ({ x: +deIso(d), y, t, d: `${f1(y)} kg, tendência ${f1(t)}` })), { h: 230, u: 'kg', nome: 'Peso' })}<div class="lin">${[[30, '30 dias'], [90, '90 dias'], [3650, 'Tudo']].map(([v, n]) => `<button class="chip" style="${per === v ? '' : 'background:#0004'}" data-a="per" data-v="${v}" aria-pressed="${per === v}">${n}</button>`).join('')}</div>` : `<h1>${f1(pesoAtual())} kg</h1><p>Pese-se em dois dias diferentes para ver a linha de tendência. Ela ignora a oscilação de água de um dia para o outro.</p>`}${bt('peso', 'Registrar peso', '')}</section>
  <div class="corpo col">
  <section class="pilha"><h2>Séries por músculo, 7 dias</h2><div class="painel lin" style="align-items:center"><div class="bonecos" style="height:210px;flex:none;width:46%">${corpo(Object.fromEntries(Object.entries(mus).map(([k, v]) => [k, Math.min(1, v / 14)])), 'var(--m-c)', '#3c3e45').slice(21, -6)}</div><p class="s">Quanto mais azul, mais séries. A faixa clara nas barras marca 10 a 20 séries por semana, boa referência para crescer.</p></div>
    <div>${Object.keys(MUSC).filter(k => mus[k] || ['chest', 'upper-back', 'deltoids', 'quadriceps', 'hamstring', 'gluteal'].includes(k)).map(k => `<div class="bar"><span>${MUSC[k]}</span><i style="--p:${pct(mus[k] || 0, 30)}%"></i><b>${f1(mus[k] || 0)}</b></div>`).join('')}</div></section>
  <section class="pilha"><h2>Força</h2>${eg ? `<select id="sel" data-m="exg" aria-label="Exercício">${feitos.map(i => `<option value="${i}" ${i === exGraf ? 'selected' : ''}>${esc(ex(i).n)}</option>`).join('')}</select>${pts.length > 1 ? `<small>Melhor série de cada treino, ${unEx(eg)}</small>${linha('g-forca', pts, { h: 190, nome: 'Força' })}` : `<p class="s">${esc(pts[0]?.d || '')}. A linha aparece no segundo treino com este exercício.</p>`}<h3>Recordes</h3><div class="lista">${recs.map(([i, r]) => `<button class="li" data-a="verEx" data-v="${i}"><span class="cresce"><b>${esc(ex(i).n)}</b><small>${curta(r.ini)}</small></span><b>${esc(resumoSerie(ex(i).eq, r))}</b></button>`).join('')}</div>` : '<p class="vazio">Termine um treino para acompanhar sua força em cada exercício.</p>'}</section>
  <section class="pilha"><h2>Calorias, 14 dias</h2>${cal.some(x => x[1]) ? `<div class="cols">${cal.map(([d, k]) => `<button data-a="irDia" data-v="${d}" class="${k > m.k * 1.1 ? 'alem' : ''}" aria-label="${curta(d)}: ${f0(k)} kcal" title="${curta(d)}: ${f0(k)} kcal"><i style="height:${k / mk * 100}%"></i></button>`).join('')}<div class="meta" style="bottom:${m.k / mk * 100}%"></div></div><div class="lin ent s"><span>${curta(cal[0][0])}</span><span>Tracejado: meta de ${f0(m.k)}</span><span>Hoje</span></div>` : '<p class="vazio">Registre refeições para comparar com a meta.</p>'}</section>
  <section class="pilha"><h2>Seu gasto real</h2><div class="painel pilha">${g.gasto ? `<div class="numero"><b>${f0(g.gasto)} kcal por dia</b><small>Calculado do que você comeu (média ${f0(g.media)}) e do ritmo do peso (${g.semana >= 0 ? '+' : '−'}${f2(Math.abs(g.semana))} kg por semana).</small></div>${p.gasto === g.gasto && !p.metaFixa ? '<p>Sua meta já usa este valor.</p>' : bt('usaGasto', 'Ajustar minha meta por ele', 'p', `data-v="${g.gasto}"`)}` : `<p>O app aprende quantas calorias você gasta de verdade e corrige a meta.</p><small>${[g.falta.dias && `${g.falta.dias} dias de dieta completos`, g.falta.pesos && `${g.falta.pesos} pesagens`, g.falta.vao && `${g.falta.vao} dias entre a primeira e a última pesagem`].filter(Boolean).join(', ').replace(/^./, c => 'Ainda precisa de ' + c) || 'Os registros estão fora do esperado. Confira pesos e refeições.'}</small>`}</div></section>
  <section class="pilha"><h2>Frequência, 12 semanas</h2><div class="calor" role="img" aria-label="${[...diasT].filter(d => d >= i0).length} dias de treino em 12 semanas">${[...Array(84)].map((_, i) => somaDia(i0, i)).map(d => `<i class="${d > h ? 'x' : diasT.has(d) ? 't' : ''}" title="${curta(d)}"></i>`).join('')}</div><small>Cada coluna é uma semana, de segunda a domingo.</small></section>
  <section class="pilha"><div class="topo"><h2>Medidas</h2>${bt('medir', 'Registrar', 'g p')}</div>${meds.length ? `<div class="lista">${MED.map(([k, n]) => { const c = meds.filter(d => ds[d].med[k]); if (!c.length) return ''; const a = ds[c[0]].med[k], z = ds[c.at(-1)].med[k]; return `<div class="li"><span class="cresce"><b>${n}</b><small>desde ${curta(c[0])}</small></span><span>${c.length > 1 ? `${z - a >= 0 ? '+' : '−'}${f1(Math.abs(z - a))}` : ''}</span><b>${f1(z)} cm</b></div>`; }).join('')}</div>` : '<p class="vazio">Cintura, braço e coxa mostram mudanças que a balança esconde.</p>'}</section>
  ${!NO_CLAUDE ? '' : `<section class="pilha tudo"><h2>Conversar com os seus dados</h2>${sample ? `<div class="chips">${Object.entries(FOCO).map(([k, [n]]) => `<button class="chip" data-a="coach" data-v="${k}">${n}</button>`).join('')}</div><div class="texto" id="coach" aria-live="polite">${esc(coachTxt)}</div>` : `<p class="vazio">${semIA}</p>`}</section>`}</div>`;
}
const MED = [['cintura', 'Cintura'], ['quadril', 'Quadril'], ['peito', 'Peito'], ['braco', 'Braço'], ['coxa', 'Coxa'], ['pant', 'Panturrilha']];

// ---------- boas-vindas ----------
let bv = { passo: 0, sexo: '', obj: '', ativ: 1.45, dias: 4, local: 'academia', monta: 'app', nome: '', nasc: '', altura: '', peso: '' };
const opc = (c, v, t, s) => `<button class="op" data-a="bvSet" data-c="${c}" data-v="${v}" aria-pressed="${String(bv[c]) === String(v)}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`;
function boasVindas() {
  const cores = ['--m-p', '--m-c', '--amar', '--verd'], p = bv.passo;
  if (!p) return `<div class="bv capa"><h1 style="font-size:clamp(54px,17vw,92px);letter-spacing:-.05em">Anilha</h1><div class="barra" aria-hidden="true"><span class="gola"></span>${PL.map(([k, , h], n) => `<div class="pl" style="--c:var(--m-${k});--h:${h};--p:100%;--n:${n}"><i></i></div>`).join('')}<span></span></div><div class="pilha"><h2>Treino e dieta na mesma barra</h2><p>Quatro perguntas rápidas e você sai com metas e plano de treino prontos.</p>${instalar()}${bt('bvVai', 'Começar', 'v w')}${bt('importar', 'Restaurar uma cópia', 'o w')}</div></div>`;
  const c = [, () => `<h1>Sobre você</h1><label>Como quer ser chamado<input data-b="nome" id="b-nome" value="${esc(bv.nome)}" maxlength="24" autocomplete="given-name"></label><div class="dois">${opc('sexo', 'm', 'Masculino')}${opc('sexo', 'f', 'Feminino')}</div><small>Usado só na fórmula de gasto de energia.</small><label>Nascimento<input type="date" data-b="nasc" id="b-nasc" value="${esc(bv.nasc)}" max="${iso()}"></label><div class="dois"><label>Altura (cm)<input inputmode="numeric" data-b="altura" id="b-altura" value="${esc(bv.altura)}"></label><label>Peso (kg)<input inputmode="decimal" data-b="peso" id="b-peso" value="${esc(bv.peso)}"></label></div>`,
    () => `<h1>Seu objetivo</h1>${opc('obj', 'perder', 'Perder gordura', 'Corte moderado, com proteína alta para manter músculo')}${opc('obj', 'manter', 'Manter e definir', 'Mesmo peso, ganhando força')}${opc('obj', 'ganhar', 'Ganhar massa', 'Pequeno excedente para crescer sem exagero')}`,
    () => `<h1>Sua rotina</h1><p>Fora o treino, como é o seu dia?</p>${Object.entries(ATIV).map(([v, t]) => opc('ativ', v, t)).join('')}`,
    () => `<h1>Seu treino</h1><p>Quantos dias por semana?</p><div class="seg">${[2, 3, 4, 5, 6].map(n => `<button data-a="bvSet" data-c="dias" data-v="${n}" aria-pressed="${bv.dias == n}" style="font-size:20px">${n}</button>`).join('')}</div><p>Onde você treina?</p>${opc('local', 'academia', 'Academia completa')}${opc('local', 'halteres', 'Em casa, com halteres')}${opc('local', 'corpo', 'Só peso do corpo', 'Ajuda ter uma barra fixa')}<p>Quem monta o treino?</p>${opc('monta', 'app', 'O app monta para mim', 'Você pode mudar tudo depois')}${opc('monta', 'eu', 'Eu mesmo monto', 'Escolho exercícios, séries e descanso')}`][p]();
  return `<div class="bv" style="--c:var(${cores[p - 1]})"><div class="pilha" style="gap:18px"><div class="prog" role="img" aria-label="Passo ${p} de 4">${[1, 2, 3, 4].map(i => `<i class="${i <= p ? 'on' : ''}"></i>`).join('')}</div>${c}</div><div class="dois" style="grid-template-columns:auto 1fr">${bt('bvVolta', ic('esq'), 'g', 'aria-label="Voltar"')}${bt('bvVai', p === 4 ? 'Concluir' : 'Continuar', '')}</div></div>`;
}
const erroPerfil = b => !b.nome.trim() ? 'Escreva seu nome' : !b.sexo ? 'Escolha a opção da fórmula de energia' : !/^\d{4}-/.test(b.nasc) || idade(b.nasc) < 12 || idade(b.nasc) > 100 ? 'Confira a data de nascimento' : num(b.altura) < 120 || num(b.altura) > 230 ? 'Altura em centímetros, entre 120 e 230' : num(b.peso) < 30 || num(b.peso) > 300 ? 'Peso entre 30 e 300 kg' : '';

// ---------- perfil ----------
let downloads = null;
const ESTADO = { local: 'Dados guardados só neste aparelho.', ok: 'Sincronizado com a sua conta.', enviando: 'Sincronizando.', erro: 'Sem sincronizar agora. Seus dados estão guardados neste aparelho.' };
const fPerfil = () => { const p = perfil(), m = meta(); return ['Perfil e ajustes', `<div class="painel pilha"><small>Meta diária${p.metaFixa ? ' definida por você' : p.gasto ? ' pelo seu gasto real' : ' calculada'}</small><div class="quatro">${[[m.k, 'kcal'], [m.p, 'proteína'], [m.c, 'carbo'], [m.g, 'gordura']].map(([a, b]) => `<div><b>${f0(a)}</b><small>${b}</small></div>`).join('')}</div>${m.aviso ? `<p>${esc(m.aviso)}</p>` : ''}<div class="lin">${bt('metaFixa', 'Definir na mão', 'g p')}${p.metaFixa || p.gasto ? bt('metaAuto', 'Voltar ao cálculo', 'o p') : ''}</div></div>
  <div class="dois"><label>Nome<input data-p="nome" id="p-nome" value="${esc(p.nome)}"></label><label>Altura (cm)<input data-p="altura" id="p-alt" inputmode="numeric" value="${p.altura}"></label></div>
  <label>Objetivo<select data-p="obj" id="p-obj">${Object.entries(OBJ).map(([k, [n]]) => `<option value="${k}" ${p.obj === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label>Rotina fora do treino<select data-p="ativ" id="p-ativ">${Object.entries(ATIV).map(([k, n]) => `<option value="${k}" ${+k === p.ativ ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <div class="dois"><label>Treinos por semana<select data-p="dias" id="p-dias">${[2, 3, 4, 5, 6].map(n => `<option ${n === p.dias ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label>Peso da barra (kg)<select data-p="barra" id="p-barra">${[20, 15, 10, 0].map(n => `<option ${n === (p.barra ?? 20) ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
  <label>Onde treina<select data-p="local" id="p-local">${[['academia', 'Academia completa'], ['halteres', 'Em casa, com halteres'], ['corpo', 'Só peso do corpo']].map(([k, n]) => `<option value="${k}" ${p.local === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <div class="dois" style="align-items:end"><label>Som no fim do descanso<select data-p="som" id="p-som">${[['forte', 'Alarme forte'], ['curto', 'Bipe curto'], ['mudo', 'Só vibrar']].map(([k, n]) => `<option value="${k}" ${(p.som || 'forte') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${bt('testaSom', 'Testar som', 'g')}</div>
  ${bt('gerar', 'Gerar plano de treino novo', 'g w')}
  <div class="pilha"><h3>Seus dados</h3><small>${ESTADO[Dados.estado]}${Dados.cheio ? ' O armazenamento do navegador está cheio ou bloqueado.' : ''}</small><div class="dois">${bt('exportar', 'Salvar cópia', 'g p')}${bt('importar', 'Restaurar cópia', 'g p')}</div>${bt('zerar', 'Apagar tudo', 'o p')}</div>
  <small>Alimentos: TACO 4ª edição, Unicamp. Fotos: free-exercise-db, domínio público. Mapa do corpo: react-native-body-highlighter, licença MIT. As metas são estimativas para adultos saudáveis e não substituem médico ou nutricionista.</small>`]; };
const copia = () => JSON.stringify({ app: 'anilha', em: iso(), docs: Object.fromEntries(Object.entries(Dados.docs).filter(([k, d]) => !d.del && k !== 'live')) });
const fPeso = () => { let v = diaDoc(iso()).peso || pesoAtual(); A.pp = el => { v = Math.max(30, Math.round((v + +el.dataset.v) * 10) / 10); $('#pv').value = f1(v); }; E.pv = x => { v = num(x); }; A.salvaPeso = () => { if (v < 30 || v > 300) return aviso('Peso entre 30 e 300 kg'); mudaDia(iso(), d => { d.peso = Math.round(v * 10) / 10; }); fecha(); aviso('Peso registrado'); };
  return () => ['Peso de hoje', `<div class="qt"><button data-a="pp" data-v="-0.1" aria-label="Menos 100 gramas">${ic('menos')}</button><input id="pv" data-e="pv" inputmode="decimal" value="${f1(v)}" aria-label="Peso em quilos"><button data-a="pp" data-v="0.1" aria-label="Mais 100 gramas">${ic('mais')}</button></div>${bt('salvaPeso', 'Registrar peso', 'w')}`]; };
const fCalc = kg => { let t = kg || 60, b = perfil().barra ?? 20; const des = () => { const a = anilhas(t, b); return `${mini(t, b, true)}<p style="text-align:center">${t < b ? 'A barra sozinha já pesa mais que isso.' : a.lado.length ? `De cada lado: <b>${a.lado.map(f2).join(' + ')} kg</b>` : 'Só a barra.'}${a.sobra && t >= b ? ` Faltam ${f2(a.sobra)} kg por lado, sem anilha para isso.` : ''}</p>`; };
  A.ct = el => { t = Math.max(0, t + +el.dataset.v); $('#ct').value = f2(t); $('#cd').innerHTML = des(); }; E.ct = v => { t = num(v); $('#cd').innerHTML = des(); }; A.cb = el => { b = +el.dataset.v; pinta(true); };
  return () => ['Calculadora de anilhas', `<div class="painel" id="cd">${des()}</div><div class="qt"><button data-a="ct" data-v="-2.5" aria-label="Menos 2,5 kg">${ic('menos')}</button><input id="ct" data-e="ct" inputmode="decimal" value="${f2(t)}" aria-label="Peso total em quilos"><button data-a="ct" data-v="2.5" aria-label="Mais 2,5 kg">${ic('mais')}</button></div><div><small>Barra</small><div class="seg">${[20, 15, 10, 0].map(n => `<button data-a="cb" data-v="${n}" aria-pressed="${b === n}">${n ? n + ' kg' : 'Sem barra'}</button>`).join('')}</div></div>`]; };
const form = (t, campos, rot, fn, topo = '') => { A.formOk = () => { const v = Object.fromEntries(campos.map(c => [c[0], $('#f-' + c[0]).value])); const e = fn(v); if (e) aviso(e); }; return () => [t, `${topo}<div class="dois">${campos.map(([k, n, val = '', tipo = 'decimal']) => `<label ${tipo === 'text' ? 'style="grid-column:1/-1"' : ''}>${n}${Array.isArray(tipo) ? `<select id="f-${k}">${tipo.map(([a, b]) => `<option value="${a}">${b}</option>`).join('')}</select>` : `<input id="f-${k}" inputmode="${tipo}" value="${esc(val)}" maxlength="60">`}</label>`).join('')}</div>${bt('formOk', rot, 'w')}`]; };

// ---------- ações ----------
const E = { ia: v => { iaTxt = v; } };
const A = {
  ir: el => { fecha(); ir(el.dataset.v); }, volta, fecha, desfaz: () => { $('#aviso').hidePopover(); desfazFn?.(); mostra(); if (folha.open) pinta(true); },
  irDia: el => { if (el.dataset.v > iso()) return; dia = el.dataset.v; ir('dieta'); }, dia: el => { dia = somaDia(dia, +el.dataset.v); mostra(); },
  perfil: () => abre(fPerfil), peso: () => abre(fPeso()), calc: el => abre(fCalc(+el.dataset.v)), hist: () => { tudoHist = true; mostra(); }, per: el => { per = +el.dataset.v; mostra(); },
  agua: el => { mudaDia(iso(), d => { d.agua = Math.max(0, (d.agua || 0) + +el.dataset.v); }); folha.open ? (fecha(), aviso('Água registrada')) : mostra(); },
  rapido: () => { refA = refAgora(); dia = iso(); const pr = proximoTreino(plano(), sess()); abre(() => ['Registrar', `<div class="pilha">${bt('addC', `Comida em ${REF[refA]}`, 'w', `data-r="${refA}"`)}<div class="dois">${bt('agua', 'Água, 250 ml', 'g', 'data-v="250"')}${bt('peso', 'Peso', 'g')}</div>${live() ? bt('ir', 'Continuar treino', 'v w', 'data-v="sessao"') : pr ? bt('comecar', `Começar ${esc(pr.nome)}`, 'v w', `data-v="${pr.id}"`) : bt('livre', 'Treino livre', 'v w')}${bt('calc', 'Calculadora de anilhas', 'o w', 'data-v="60"')}</div>`]); },
  // treino
  comecar: el => comecar(plano().treinos.find(t => t.id === el.dataset.v)), livre: () => comecar(null),
  novoTreino: () => { const id = novoId(); mudaPlano(P => P.treinos.push({ id, nome: 'Meu treino', ex: [], novo: 1 })); abre(editor(id)); }, editaTreino: el => abre(editor(el.dataset.v)),
  moveEx: el => { const i = +el.dataset.i; mudaPlano(P => { const x = P.treinos.find(t => t.id === el.dataset.t).ex; x.splice(i + +el.dataset.v, 0, x.splice(i, 1)[0]); }); pinta(true); },
  tiraEx: el => { const a = plano(); mudaPlano(P => P.treinos.find(t => t.id === el.dataset.t).ex.splice(+el.dataset.i, 1)); pinta(true); aviso('Exercício removido', () => Dados.set('plano', a)); },
  apagaTreino: el => { const a = plano(); mudaPlano(P => { P.treinos = P.treinos.filter(t => t.id !== el.dataset.v); }); fecha(); aviso('Treino apagado', () => Dados.set('plano', a)); },
  addNoTreino: el => { aoEscolher = e => { mudaPlano(P => P.treinos.find(t => t.id === el.dataset.v).ex.push(padrao(e))); volta(); }; bq = bm = ''; abre(biblio); },
  biblio: () => { aoEscolher = null; bq = bm = ''; abre(biblio); }, musc: el => { bm = el.dataset.v; $$('.chip', folha).forEach(c => c.setAttribute('aria-pressed', c === el)); $('#lex').innerHTML = listaEx(); },
  verEx: el => { if (!folha.open) aoEscolher = null; abre(verEx(el.dataset.v)); }, escolhe: el => { while (pilha.length > 1 && pilha.at(-1) !== biblio) pilha.pop(); const f = aoEscolher; aoEscolher = null; f(ex(el.dataset.v)); },
  criaEx: () => { const v = aoEscolher; abre(form('Criar exercício', [['n', 'Nome', bq, 'text'], ['p', 'Músculo principal', '', Object.entries(MUSC)], ['eq', 'Equipamento', '', Object.entries(EQUIP)]], 'Criar exercício', x => { if (!x.n.trim()) return 'Dê um nome ao exercício'; const id = 'x-' + novoId(); Dados.set(id, { id, n: x.n.trim(), eq: x.eq, p: [x.p], s: [], c: [] }); aoEscolher = v; bq = ''; volta(); })); },
  apagaEx: el => { const id = el.dataset.v; confirma('Apagar exercício?', 'Os treinos antigos continuam no histórico, sem o nome dele.', 'Apagar', () => { Dados.del(id); fecha(); }); },
  // sessão
  feita: el => { som(); const { i, j } = el.dataset, L = live(), x = L.ex[i], s = x.s[j], e = ex(x.e), S = sess(), u = ultimaVez(S, x.e), pv = previsto(x, +j, u);
    if (s.ok) return mudaLive(n => { n.ex[i].s[j].ok = false; n.prs = (n.prs || []).filter(r => r.s !== i + '-' + j); });
    const k = s.k === '' ? (pv.k ? String(pv.k).replace('.', ',') : '') : s.k, r = s.r === '' ? String(pv.r) : s.r;
    if (!num(r)) return aviso('Informe as repetições'); const nova = { ...s, k, r, ok: true, ...(e.eq === 'cardio' ? { cd: 1 } : {}) }, m = recorde(S, x.e, e.eq), v = valor(e.eq, nova), jaHoje = Math.max(0, ...x.s.filter(y => y.ok && !y.aq).map(y => valor(e.eq, y))), pr = !s.aq && m && v > m.v + 1e-6 && v > jaHoje;
    acabou = false; mudaLive(n => { n.ex[i].s[j] = nova; if (pr) n.prs = [...(n.prs || []).filter(z => z.e !== x.e), { e: x.e, t: resumoSerie(e.eq, nova), s: i + '-' + j }]; n.desc && delete n.desc; if (e.eq !== 'cardio' && n.ex.some(z => z.s.some(y => !y.ok))) n.desc = { fim: Date.now() + x.d * 1000, tot: x.d }; });
    if (pr) aviso(`Recorde em ${e.n}: ${resumoSerie(e.eq, nova)}`, null, true); },
  tipo: el => mudaLive(L => { const s = L.ex[el.dataset.i].s[el.dataset.j]; s.aq = !s.aq; }), maisSerie: el => mudaLive(L => { const s = L.ex[el.dataset.i].s, u = s.at(-1); s.push({ ...serieNova(), k: u?.k || '', r: u?.r || '' }); }), menosSerie: el => mudaLive(L => { L.ex[el.dataset.i].s.pop(); }),
  usaSug: el => mudaLive(L => { L.ex[el.dataset.i].s.forEach(s => { if (!s.ok && !s.aq) { if (+el.dataset.k) s.k = String(+el.dataset.k).replace('.', ','); s.r = el.dataset.r; } }); }),
  menuEx: el => { const i = +el.dataset.i, x = live().ex[i]; A.mx = b => { const v = b.dataset.v; if (v === 'troca') { aoEscolher = e => { mudaLive(L => { L.ex[i] = { ...L.ex[i], e: e.id, s: L.ex[i].s.map(serieNova) }; }, false); fecha(); }; bq = ''; bm = ex(x.e).p[0] || ''; return abre(biblio); } if (v === 'nota') return abre(form('Nota do exercício', [['t', 'Nota', x.nota || '', 'text']], 'Salvar nota', f => { mudaLive(L => { L.ex[i].nota = f.t.trim(); }, false); fecha(); })); if (v === 'desc') return abre(form('Descanso', [['d', 'Segundos entre séries', x.d, 'numeric']], 'Salvar descanso', f => { mudaLive(L => { L.ex[i].d = limita(num(f.d), 10, 900); }, false); fecha(); })); const a = structuredClone(live()); mudaLive(L => { v === 'sobe' ? L.ex.splice(i - 1, 0, L.ex.splice(i, 1)[0]) : L.ex.splice(i, 1); L.prs = (L.prs || []).map(r => ({ ...r, s: '' })); }, false); fecha(); if (v === 'tira') aviso('Exercício removido', () => Dados.set('live', a)); };
    abre(() => [ex(x.e).n, `<div class="pilha">${bt('mx', 'Trocar por outro do mesmo músculo', 'g w', 'data-v="troca"')}${bt('mx', 'Mudar descanso', 'g w', 'data-v="desc"')}${bt('mx', 'Escrever nota', 'g w', 'data-v="nota"')}${i ? bt('mx', 'Mover para cima', 'g w', 'data-v="sobe"') : ''}${bt('mx', 'Remover deste treino', 'o w', 'data-v="tira"')}</div>`]); },
  addNaSessao: () => { aoEscolher = e => { const x = padrao(e); mudaLive(L => L.ex.push({ e: x.e, r: x.r, d: x.d, s: Array.from({ length: x.s }, serieNova) }), false); fecha(); }; bq = bm = ''; abre(biblio); },
  desc: el => { const v = +el.dataset.v; mudaLive(L => { if (!L.desc) return; if (!v || L.desc.fim + v * 1000 <= Date.now()) delete L.desc; else { L.desc.fim += v * 1000; L.desc.tot = Math.max(5, L.desc.tot + v); } }, false); descanso(); },
  visto: () => { acabou = false; calaToque(); descanso(); }, testaSom: () => { som(); calaToque(); tocar(); vibra(); if (perfil().som === 'mudo') aviso('Som desligado, só vibração'); },
  sair: () => confirma('Descartar treino?', 'As séries marcadas neste treino serão perdidas.', 'Descartar', () => { Dados.del('live'); fecha(); ir('treino'); }),
  terminar: () => { const L = live(), falta = L.ex.flatMap(x => x.s).filter(s => !s.ok).length, feitas = L.ex.flatMap(validas).length; if (!feitas) return aviso('Conclua ao menos uma série, ou descarte no X'); const fim = () => { const s = { id: 's-' + L.id, tid: L.tid, nome: L.nome, ini: L.ini, fim: Date.now(), ex: L.ex.map(x => ({ e: x.e, s: x.s.filter(y => y.ok), ...(x.nota ? { nota: x.nota } : {}) })).filter(x => x.s.length), prs: (L.prs || []).map(({ e, t }) => ({ e, t })) }; Dados.set(s.id, s); Dados.del('live'); ir('treino'); pilha = []; abre(() => resumoSessao(s, true)); }; falta ? confirma('Terminar agora?', `${falta} ${falta > 1 ? 'séries ficaram' : 'série ficou'} sem marcar e não ${falta > 1 ? 'entram' : 'entra'} no histórico.`, 'Terminar', fim) : fim(); },
  verSessao: el => { const s = Dados.get(el.dataset.v); if (s) abre(() => resumoSessao(s)); }, repetir: el => { const s = Dados.get(el.dataset.v), t = plano().treinos.find(t => t.id === s.tid); comecar({ id: s.tid, nome: s.nome, ex: s.ex.map(x => ({ ...(t?.ex.find(y => y.e === x.e) || padrao(ex(x.e))), s: x.s.length })) }); },
  apagaSessao: el => { const s = Dados.get(el.dataset.v); Dados.del(el.dataset.v); fecha(); aviso('Treino apagado', () => Dados.set(s.id, s)); },
  // dieta
  addC: el => { refA = el.dataset.r; cq = ''; cAba = 'buscar'; if (aba !== 'dieta') ir('dieta'); pilha = []; abre(addComida); }, cAba: el => { cAba = el.dataset.v; pinta(); }, salvas: () => { refA = refAgora(); cAba = 'salvas'; abre(addComida); }, descrever: () => { refA = refAgora(); cAba = 'ia'; abre(addComida); },
  porcao: el => { const f = comida(el.dataset.v); if (f) abre(porcao(f, +el.dataset.g || 0)); }, poe: el => { poe([item(comida(el.dataset.v), +el.dataset.g)]); },
  editaItem: el => { const { r, j } = el.dataset, i = diaDoc(dia).r[r][j]; const f = comida(i.f) || ['z', i.n, ...['k', 'p', 'c', 'l', 'fi'].map(x => (i[x] || 0) / (i.g || 100) * 100), '', '']; refA = r; abre(porcao(f, i.g, { r, j: +j })); },
  tiraItem: el => { const a = diaDoc(dia), q = dia; mudaDia(dia, d => d.r[el.dataset.r].splice(+el.dataset.j, 1)); fecha(); aviso('Removido', () => Dados.set('d-' + q, a)); },
  copiaOntem: el => { const l = diaDoc(somaDia(dia, -1)).r[el.dataset.r]; poe(structuredClone(l), el.dataset.r); mostra(); },
  menuRef: el => { const r = el.dataset.r, l = diaDoc(dia).r[r]; A.salvaRef = () => abre(form('Salvar refeição', [['n', 'Nome', REF[r], 'text']], 'Salvar refeição', f => { if (!f.n.trim()) return 'Dê um nome'; const id = 'r-' + novoId(); Dados.set(id, { id, n: f.n.trim(), its: l }); fecha(); aviso('Refeição salva'); })); A.limpaRef = () => { const a = diaDoc(dia), q = dia; mudaDia(dia, d => { d.r[r] = []; }); fecha(); aviso('Refeição limpa', () => Dados.set('d-' + q, a)); };
    abre(() => [REF[r], `<div class="pilha">${bt('salvaRef', 'Salvar para repetir', 'g w')}${bt('limpaRef', 'Limpar refeição', 'o w')}</div>`]); },
  usaRef: el => { poe(structuredClone(Dados.get(el.dataset.v).its)); fecha(); }, apagaRef: el => { const r = Dados.get(el.dataset.v); Dados.del(r.id); pinta(true); aviso('Refeição apagada', () => Dados.set(r.id, r)); },
  criaC: () => abre(form('Criar alimento', [['n', 'Nome', cq, 'text'], ['por', 'Porção do rótulo (g)', '100'], ['k', 'Calorias (kcal)'], ['p', 'Proteína (g)'], ['c', 'Carboidrato (g)'], ['l', 'Gordura (g)'], ['fi', 'Fibra (g)']], 'Criar alimento', v => { const g = num(v.por); if (!v.n.trim()) return 'Dê um nome ao alimento'; if (!g) return 'Informe a porção em gramas'; const x = ['p', 'c', 'l'].map(q => num(v[q])); if (x[0] + x[1] + x[2] > g * 1.05) return 'Os nutrientes somam mais que a porção. Confira o rótulo'; const id = 'f-' + novoId(), k = num(v.k) || x[0] * 4 + x[1] * 4 + x[2] * 9, f = [id, v.n.trim(), ...[k, ...x, num(v.fi)].map(q => Math.round(q / g * 1000) / 10), 'Meus alimentos', g !== 100 ? `porção:${g}` : '']; Dados.set(id, { f }); troca(porcao(f, 0)); })),
  cardapio: () => { card = null; abre(cardapio); }, trocaRef: el => { const x = card[el.dataset.i]; card[el.dataset.i] = montarRefeicao(x.ref, x.i + 1, meta(), comida); pinta(true); }, regRef: el => { const x = card[el.dataset.i]; poe(structuredClone(x.its), x.ref); }, regTudo: () => { const a = diaDoc(dia), q = dia; mudaDia(dia, d => card.forEach(x => { d.r[x.ref] = [...(d.r[x.ref] || []), ...structuredClone(x.its)]; })); fecha(); aviso('Dia registrado', () => Dados.set('d-' + q, a)); },
  // Claude
  iaVai: async () => { if (!iaTxt.trim() && !iaFoto) return aviso('Escreva o que comeu ou escolha uma foto'); iaOc = true; iaIts = null; pinta(true);
    try { const r = await sample.json(`Estime os alimentos desta refeição brasileira. ${iaFoto ? 'Use a foto anexada e o texto. ' : ''}Texto da pessoa: """${iaTxt}"""\nResponda só JSON: {"itens":[{"nome":"nome em português","gramas":0,"kcal":0,"proteina":0,"carboidrato":0,"gordura":0,"fibra":0}]}. Valores para a quantidade consumida, já preparada. Se não houver comida, itens vazio.`, iaFoto ? { images: [iaFoto] } : {});
      iaIts = (Array.isArray(r?.itens) ? r.itens : []).map(x => ({ f: '', n: String(x.nome || 'Alimento').slice(0, 60), g: limita(num(x.gramas), 1, 5000), k: Math.min(num(x.kcal), 9000), p: Math.min(num(x.proteina), 900), c: Math.min(num(x.carboidrato), 900), l: Math.min(num(x.gordura), 900), fi: Math.min(num(x.fibra), 200) })).slice(0, 30); if (!iaIts.length) aviso('Nenhum alimento reconhecido. Descreva com mais detalhes'); }
    catch (e) { aviso(erroIA(e)); } iaOc = false; if (folha.open && $('#ia')) pinta(true); },
  iaTira: el => { iaIts.splice(+el.dataset.j, 1); pinta(true); }, iaPoe: () => { poe(iaIts); iaIts = null; iaTxt = ''; iaFoto = null; fecha(); },
  coach: async el => { const b = $$('[data-a=coach]'); b.forEach(x => x.disabled = true); const ver = t => { coachTxt = t; const c = $('#coach'); if (c) c.textContent = t; }; ver('Lendo seus registros');
    try { const r = await sample(`Você é treinador e nutricionista esportivo prudente. ${FOCO[el.dataset.v][1]}\nEscreva em português do Brasil, simples e direto, até 220 palavras, texto corrido e listas com hífen, sem markdown. Use só os dados abaixo; se faltarem dados, diga o que registrar. Não sugira dietas extremas, remédios ou substâncias. Diante de dor ou sinal de transtorno alimentar, oriente a buscar um profissional.\nDados: ${JSON.stringify(dadosCoach())}`, { onText: ({ text }) => ver(text) }); ver(r.text); } catch (e) { ver(e?.text || erroIA(e)); } $$('[data-a=coach]').forEach(x => x.disabled = false); },
  // progresso e perfil
  usaGasto: el => { Dados.set('perfil', { ...perfil(), gasto: +el.dataset.v, metaFixa: null }); mostra(); aviso('Meta ajustada'); },
  medir: () => { const m = diaDoc(iso()).med || {}; abre(form('Medidas de hoje (cm)', MED.map(([k, n]) => [k, n, m[k] ? f1(m[k]) : '']), 'Salvar medidas', v => { const x = Object.fromEntries(Object.entries(v).map(([k, y]) => [k, num(y)]).filter(y => y[1])); if (!Object.keys(x).length) return 'Preencha ao menos uma medida'; mudaDia(iso(), d => { d.med = x; }); fecha(); aviso('Medidas salvas'); })); },
  metaFixa: () => { const m = meta(); abre(form('Definir meta', [['p', 'Proteína (g)', m.p], ['c', 'Carboidrato (g)', m.c], ['g', 'Gordura (g)', m.g], ['agua', 'Água (ml)', m.agua]], 'Salvar meta', v => { const x = { p: num(v.p), c: num(v.c), g: num(v.g), agua: num(v.agua) || m.agua }; x.k = Math.round(x.p * 4 + x.c * 4 + x.g * 9); if (x.k < 1200) return `Isso dá ${x.k} kcal. Abaixo de 1.200 só com acompanhamento profissional`; if (x.k > 8000) return 'Valor alto demais. Confira os gramas'; Dados.set('perfil', { ...perfil(), metaFixa: x }); volta(); aviso(`Meta de ${f0(x.k)} kcal salva`); }, '<p class="s">As calorias são somadas a partir dos gramas.</p>')); },
  metaAuto: () => { Dados.set('perfil', { ...perfil(), metaFixa: null, gasto: null }); pinta(true); },
  gerar: () => confirma('Gerar plano novo?', 'Seu plano atual será trocado. O histórico de treinos continua.', 'Gerar plano', () => { const a = plano(), p = perfil(); Dados.set('plano', gerarPlano(p.dias, p.local)); fecha(); ir('treino'); aviso('Plano novo pronto', () => Dados.set('plano', a)); }),
  instala: async () => { convite.prompt(); await convite.userChoice; convite = null; mostra(); },
  exportar: async () => { const n = `anilha-${iso()}.json`; try {
    const arq = new File([copia()], `anilha-${iso()}.txt`, { type: 'text/plain' }); // no celular, a folha de compartilhar é mais confiável que baixar
    if (!NO_CLAUDE && matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [arq] })) { try { await navigator.share({ files: [arq] }); aviso('Cópia pronta'); } catch (e) { if (e.name !== 'AbortError') throw e; } return; } if (downloads) { await downloads.save({ filename: n, data: copia() }); return aviso('Cópia salva'); } if (window.claude) { await navigator.clipboard.writeText(copia()); return aviso('Cópia na área de transferência. Cole num arquivo de texto'); } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([copia()], { type: 'application/json' })); a.download = n; a.click(); aviso('Cópia salva em Downloads'); } catch { aviso('A cópia não foi salva'); } },
  importar: () => abre(() => ['Restaurar cópia', `<p class="s">Os registros da cópia substituem os do mesmo dia. O resto fica como está.</p><label>Arquivo da cópia<input type="file" id="imp" accept=".json,.txt,application/json"></label>`]),
  zerar: () => confirma('Apagar tudo?', 'Perfil, treinos e refeições serão apagados deste aparelho e da sua conta. Não dá para desfazer.', 'Apagar tudo', () => { Object.keys(Dados.docs).forEach(k => Dados.del(k)); bv.passo = 0; fecha(); mostra(); }),
  // boas-vindas
  bvSet: el => { const { c, v } = el.dataset; bv[c] = c === 'dias' || c === 'ativ' ? +v : v; mostra(); }, bvVolta: () => { bv.passo--; mostra(); },
  bvVai: () => { if (bv.passo === 1) { const e = erroPerfil(bv); if (e) return aviso(e); } if (bv.passo === 2 && !bv.obj) return aviso('Escolha um objetivo'); if (bv.passo < 4) { bv.passo++; mostra(); return scrollTo(0, 0); }
    navigator.storage?.persist?.().catch(() => { }); const { passo, monta, ...b } = bv, t = window.claude && !Dados.pronto ? 1 : 0; // antes da nuvem responder, o que já existe lá vence
    const p = { ...b, nome: b.nome.trim(), altura: num(b.altura), peso: num(b.peso), barra: 20 }; Dados.set('perfil', p, t); Dados.set('plano', monta === 'eu' ? { treinos: [] } : gerarPlano(p.dias, p.local), t); if (!Dados.get('d-' + iso())) Dados.set('d-' + iso(), { r: {}, peso: p.peso }, t); ir(monta === 'eu' ? 'treino' : 'hoje'); const m = meta(); aviso(m.aviso || `Tudo pronto: ${f0(m.k)} kcal por dia`); }
};
const padrao = e => ({ e: e.id, s: e.eq === 'cardio' ? 1 : 3, r: e.eq === 'cardio' ? '20' : e.eq === 'tempo' ? '30-60' : '8-12', d: 90 });

document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && !el.disabled) A[el.dataset.a]?.(el); });
document.addEventListener('input', e => { const t = e.target, d = t.dataset;
  if (d.b) bv[d.b] = t.value; else if (d.e) E[d.e]?.(t.value);
  else if (d.c && d.i) { mudaLive(L => { L.ex[d.i].s[d.j][d.c] = t.value; }, false); const m = $(`[data-mini="${d.i}"]`); if (m && d.c === 'k') { m.innerHTML = mini(num(t.value), perfil().barra ?? 20); m.closest('button').dataset.v = num(t.value); } }
  else if (d.busca === 'ex') { bq = t.value; $('#lex').innerHTML = listaEx(); } else if (d.busca === 'c') { cq = t.value; $('#lc').innerHTML = listaC(); $('#lct').textContent = cq.trim() ? 'Resultados' : 'Usados há pouco'; }
  else if (d.tn) mudaPlano(P => { P.treinos.find(x => x.id === d.tn).nome = t.value.trim() || 'Treino'; });
  else if (d.te) mudaPlano(P => { const x = P.treinos.find(x => x.id === d.t).ex[d.i]; x[d.te] = d.te === 'r' ? t.value : d.te === 's' ? limita(Math.round(num(t.value)), 1, 12) : limita(num(t.value), 0, 900); });
});
document.addEventListener('change', async e => { const t = e.target, k = t.dataset.p;
  if (t.dataset.m === 'exg') { exGraf = t.value; mostra(); }
  else if (k) { const v = ['altura', 'ativ', 'dias', 'barra'].includes(k) ? num(t.value) : t.value.trim(); if (k === 'altura' && (v < 120 || v > 230) || k === 'nome' && !v) { aviso(k === 'nome' ? 'Escreva seu nome' : 'Altura entre 120 e 230 cm'); t.value = perfil()[k]; return; } Dados.set('perfil', { ...perfil(), [k]: v }); pinta(true); }
  else if (t.id === 'iaf') { try { iaFoto = t.files[0] ? await pequena(t.files[0]) : null; } catch { iaFoto = null; aviso('Não deu para abrir a foto. Tente JPG ou PNG'); } }
  else if (t.id === 'imp' && t.files[0]) { try { const j = JSON.parse(await t.files[0].text()); if (j.app !== 'anilha' || !j.docs?.perfil?.nasc) throw 0; for (const [k, d] of Object.entries(j.docs)) if (/^(perfil|plano|[dsfrx]-[\w-]+)$/.test(k) && d && typeof d === 'object') Dados.set(k, d); fecha(); ir('hoje'); aviso('Cópia restaurada'); } catch { aviso('Este arquivo não é uma cópia do Anilha'); } }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.serie input')) { e.preventDefault(); e.target.blur(); } if (e.key === 'Enter' && e.target.id === 'qt') A.salvaPorcao(); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (ABAS.some(a => a[0] === h) && h !== aba) { aba = h; mostra(); } });
let tmR; addEventListener('resize', () => { clearTimeout(tmR); tmR = setTimeout(desenhaGrafs, 120); });
document.addEventListener('visibilitychange', () => { if (document.hidden) Dados.enviar(); else { bate(); luz(); } });
let trava; const luz = async () => { if (live() && !document.hidden) try { trava = await navigator.wakeLock?.request('screen'); } catch { } }; // tela acesa durante o treino

const livreParaPintar = () => !folha.open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
Dados.aoMudar = () => { if (perfil() && livreParaPintar() || $('.bv') && perfil()) mostra(); };
Dados.aoEstado = () => {};
async function iniciar() {
  Dados.abrir(); if (ABAS.some(a => a[0] === location.hash.slice(1))) aba = location.hash.slice(1); if (live()) aba = 'sessao';
  const c = window.claude?.use ? window.claude : null;
  if (c) { const lig = Dados.conectar(c).catch(() => false); if (!perfil()) { $('#tela').innerHTML = '<p class="carrega">Buscando seus dados</p>'; await Promise.race([lig, new Promise(r => setTimeout(r, 10000))]); }
    c.use('sample').then(async s => { sample = s; if (s) try { imagens = !!(await s.limits()).images; } catch { } if (s && aba === 'progresso' && livreParaPintar()) mostra(); }); c.use('downloads').then(d => { downloads = d; }); }
  mostra(); luz();
}
iniciar();
}
