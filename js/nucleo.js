// Regras e contas do app, sem tela. Testado por tools/testar.js.
const DIA = 864e5;
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };
const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const deIso = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const somaDia = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
const segunda = s => somaDia(s, -((deIso(s).getDay() + 6) % 7));
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const limita = (n, a, b) => Math.min(b, Math.max(a, n));

const MUSC = { chest: 'Peito', 'upper-back': 'Costas', deltoids: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps', quadriceps: 'Quadríceps',
  hamstring: 'Posterior', gluteal: 'Glúteos', calves: 'Panturrilha', abs: 'Abdômen', trapezius: 'Trapézio', 'lower-back': 'Lombar', forearm: 'Antebraço', adductors: 'Adutores' };
const EQUIP = { barra: 'Barra', halteres: 'Halteres', maquina: 'Máquina', cabo: 'Cabo', smith: 'Smith', kettlebell: 'Kettlebell', corpo: 'Peso do corpo', tempo: 'Por tempo', cardio: 'Cardio' };
const OBJ = { perder: ['Perder gordura', -.2, 2], manter: ['Manter e definir', 0, 1.8], ganhar: ['Ganhar massa', .1, 1.8] };
const ATIV = { 1.3: 'Sentado quase o dia todo', 1.45: 'Me movimento um pouco', 1.6: 'Em pé boa parte do dia', 1.75: 'Trabalho físico pesado' };
const REF = { cafe: 'Café da manhã', almoco: 'Almoço', lanche: 'Lanche', jantar: 'Jantar', ceia: 'Ceia' };

// ---------- metas ----------
const idade = (nasc, ref = new Date()) => { const n = deIso(nasc); let a = ref.getFullYear() - n.getFullYear(); if (ref.getMonth() < n.getMonth() || ref.getMonth() === n.getMonth() && ref.getDate() < n.getDate()) a--; return a; };
const tmb = (p, peso) => 10 * peso + 6.25 * p.altura - 5 * idade(p.nasc) + (p.sexo === 'm' ? 5 : -161); // Mifflin-St Jeor
function objetivoSeguro(p, peso) {
  if (p.obj !== 'perder') return [p.obj, ''];
  if (idade(p.nasc) < 18) return ['manter', 'Antes dos 18 anos o app não calcula corte de calorias. A meta é de manutenção.'];
  if (peso / (p.altura / 100) ** 2 < 18.5) return ['manter', 'Seu peso já está abaixo da faixa saudável para a altura. A meta é de manutenção.'];
  return ['perder', ''];
}
function metas(p, peso, gasto) {
  const [obj, aviso] = objetivoSeguro(p, peso), [, aj, pk] = OBJ[obj];
  const tdee = gasto || tmb(p, peso) * p.ativ;
  const ref = Math.min(peso, 27 * (p.altura / 100) ** 2); // evita proteína exagerada com peso alto
  const k = Math.round(Math.max(tdee * (1 + aj), p.sexo === 'm' ? 1500 : 1200) / 10) * 10;
  const pr = Math.round(ref * pk), g = Math.round(Math.max(ref * .8, k * .25 / 9));
  return { k, p: pr, g, c: Math.max(0, Math.round((k - pr * 4 - g * 9) / 4)), agua: Math.round(peso * 35 / 250) * 250, aviso };
}

// ---------- alimentação ----------
const macros = (f, g) => ({ k: f[2] * g / 100, p: f[3] * g / 100, c: f[4] * g / 100, l: f[5] * g / 100, fi: f[6] * g / 100 });
const soma = its => its.reduce((t, i) => { for (const x in t) t[x] += i[x] || 0; return t; }, { k: 0, p: 0, c: 0, l: 0, fi: 0 });
const itensDia = d => Object.values(d?.r || {}).flat();
const item = (f, g) => ({ f: f[0], n: f[1], g: Math.round(g), ...macros(f, g) });
function buscar(lista, q, n = 40) {
  const ps = norm(q).split(/\s+/).filter(Boolean);
  return lista.map(f => { const t = norm(f[1]); if (!ps.every(p => t.includes(p))) return null;
    return [f, (t.startsWith(ps[0]) ? 0 : 5) + (/coz|grelh|assad/.test(t) ? 0 : 1) + (f[8] ? -2 : 0) + t.length / 60]; }).filter(Boolean).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);
}

// Cardápio: parte fixa + fontes de proteína, carboidrato e gordura ajustadas à meta da refeição.
const PARTE = { cafe: .25, almoco: .3, lanche: .15, jantar: .3 };
const CARD = {
  cafe: [
    { n: 'Pão, ovos e fruta', fix: [['t182', 70]], p: 't488', c: 't53', l: 't461' },
    { n: 'Mingau de aveia com whey', fix: [['t182', 70], ['x21', 200]], p: 'x0', c: 't7', l: 'x5' },
    { n: 'Tapioca com ovo e queijo', fix: [['t226', 150]], p: 't488', c: 'x9', l: 't461' },
    { n: 'Iogurte com granola', fix: [['t222', 130]], p: 'x7', c: 'x12', l: 't588' }],
  almoco: [
    { n: 'Frango, arroz e feijão', fix: [['t561', 85], ['t100', 80], ['t157', 60]], p: 't410', c: 't3', l: 't260' },
    { n: 'Patinho, arroz e feijão preto', fix: [['t567', 85], ['t78', 40], ['t110', 50]], p: 't377', c: 't3', l: 't260' },
    { n: 'Tilápia com batata', fix: [['t100', 100], ['t157', 60]], p: 'x31', c: 't91', l: 't260' }],
  lanche: [
    { n: 'Whey, banana e pasta de amendoim', fix: [], p: 'x0', c: 't182', l: 'x5' },
    { n: 'Pão integral com atum', fix: [['t157', 45]], p: 'x19', c: 'x10', l: 't260' },
    { n: 'Iogurte proteico e fruta', fix: [], p: 'x7', c: 't222', l: 't588' }],
  jantar: [
    { n: 'Frango com batata-doce', fix: [['t100', 100], ['t78', 40]], p: 't410', c: 't88', l: 't260' },
    { n: 'Carne moída com macarrão', fix: [['t157', 60], ['t78', 40]], p: 't326', c: 'x30', l: 't260' },
    { n: 'Omelete com arroz', fix: [['t157', 60], ['t78', 40]], p: 't488', c: 't3', l: 't260' },
    { n: 'Salmão com mandioca', fix: [['t100', 100]], p: 'x18', c: 't129', l: 't260' }]
};
function montarRefeicao(ref, i, meta, acha) {
  const op = CARD[ref][i % CARD[ref].length], q = PARTE[ref], alvo = { p: meta.p * q, c: meta.c * q, l: meta.g * q };
  const fix = op.fix.map(([id, g]) => [acha(id), g]).filter(x => x[0] && x[1]).map(([f, g]) => item(f, g));
  const P = acha(op.p), C = acha(op.c), L = acha(op.l), g = { P: 0, C: 0, L: 0 }, b = soma(fix);
  for (let n = 0; n < 12; n++) { // converge porque cada fonte pesa pouco nas outras
    g.P = limita((alvo.p - b.p - (C[3] * g.C + L[3] * g.L) / 100) / P[3] * 100, 0, 350);
    g.C = limita((alvo.c - b.c - (P[4] * g.P + L[4] * g.L) / 100) / C[4] * 100, 0, 450);
    g.L = limita((alvo.l - b.l - (P[5] * g.P + C[5] * g.C) / 100) / L[5] * 100, 0, 60);
  }
  const passo = (f, x) => { const u = /^unidade:(\d+)/.exec(f[8]); return u ? Math.round(x / u[1] * 2) / 2 * u[1] : Math.round(x / 5) * 5; };
  const its = [[P, g.P], [C, g.C], [L, g.L]].map(([f, x]) => item(f, passo(f, x))).filter(x => x.g > 0);
  return { ref, i, n: op.n, its: [...its, ...fix] };
}

// ---------- treino ----------
const T = {
  FA: ['Corpo inteiro A', 'Barbell_Squat:3:6-10 Barbell_Bench_Press_-_Medium_Grip:3:6-10 Seated_Cable_Rows:3:8-12 Side_Lateral_Raise:3:12-15 Lying_Leg_Curls:3:10-15 Plank:3:30-60'],
  FB: ['Corpo inteiro B', 'Romanian_Deadlift:3:8-10 Incline_Dumbbell_Press:3:8-12 Wide-Grip_Lat_Pulldown:3:8-12 Leg_Extensions:3:10-15 Dumbbell_Bicep_Curl:3:10-12 Triceps_Pushdown_-_Rope_Attachment:3:10-15'],
  FC: ['Corpo inteiro C', 'Leg_Press:3:10-12 Dumbbell_Shoulder_Press:3:8-12 One-Arm_Dumbbell_Row:3:8-12 Butterfly:3:10-15 Barbell_Hip_Thrust:3:8-12 Standing_Calf_Raises:4:10-15'],
  UA: ['Superior A', 'Barbell_Bench_Press_-_Medium_Grip:4:6-8 Bent_Over_Barbell_Row:4:6-10 Dumbbell_Shoulder_Press:3:8-12 Wide-Grip_Lat_Pulldown:3:10-12 Barbell_Curl:3:8-12 Triceps_Pushdown:3:10-12'],
  LA: ['Inferior A', 'Barbell_Squat:4:6-8 Leg_Press:3:10-12 Lying_Leg_Curls:3:10-12 Leg_Extensions:3:12-15 Standing_Calf_Raises:4:10-15 Cable_Crunch:3:12-15'],
  UB: ['Superior B', 'Incline_Dumbbell_Press:4:8-12 Seated_Cable_Rows:4:8-12 Butterfly:3:12-15 Face_Pull:3:12-15 Side_Lateral_Raise:4:12-15 Hammer_Curls:3:10-12 Lying_Triceps_Press:3:10-12'],
  LB: ['Inferior B', 'Romanian_Deadlift:4:6-10 Hack_Squat:3:8-12 Barbell_Hip_Thrust:3:8-12 Seated_Leg_Curl:3:10-15 Seated_Calf_Raise:4:12-15 Hanging_Leg_Raise:3:8-15'],
  PU: ['Empurrar', 'Barbell_Bench_Press_-_Medium_Grip:4:6-8 Incline_Dumbbell_Press:3:8-12 Dumbbell_Shoulder_Press:3:8-12 Side_Lateral_Raise:4:12-15 Triceps_Pushdown_-_Rope_Attachment:3:10-15 Cable_Rope_Overhead_Triceps_Extension:3:10-15'],
  PL: ['Puxar', 'Wide-Grip_Lat_Pulldown:4:8-10 Bent_Over_Barbell_Row:3:6-10 Seated_Cable_Rows:3:10-12 Reverse_Machine_Flyes:3:12-15 Barbell_Curl:3:8-12 Hammer_Curls:3:10-12'],
  LE: ['Pernas', 'Barbell_Squat:4:6-8 Romanian_Deadlift:3:8-10 Leg_Press:3:10-12 Lying_Leg_Curls:3:10-15 Leg_Extensions:3:12-15 Standing_Calf_Raises:4:10-15']
};
const DIVISAO = { 2: ['FA', 'FB'], 3: ['FA', 'FB', 'FC'], 4: ['UA', 'LA', 'UB', 'LB'], 5: ['PU', 'PL', 'LE', 'UB', 'LB'], 6: ['PU', 'PL', 'LE', 'UA', 'UB', 'LB'] };
const TROCA = { // academia: [com halteres, só o corpo]
  'Barbell_Squat': ['Goblet_Squat', 'Bodyweight_Squat'], 'Barbell_Bench_Press_-_Medium_Grip': ['Dumbbell_Bench_Press', 'Pushups'], 'Seated_Cable_Rows': ['One-Arm_Dumbbell_Row', 'Chin-Up'],
  'Side_Lateral_Raise': [0, 'Superman'], 'Lying_Leg_Curls': ['Split_Squat_with_Dumbbells', 'Bodyweight_Walking_Lunge'], 'Romanian_Deadlift': ['Dumbbell_Lunges', 'Bodyweight_Walking_Lunge'],
  'Incline_Dumbbell_Press': [0, 'Push-Ups_With_Feet_Elevated'], 'Wide-Grip_Lat_Pulldown': ['One-Arm_Dumbbell_Row', 'Pullups'], 'Leg_Extensions': ['Goblet_Squat', 'Bodyweight_Squat'],
  'Dumbbell_Bicep_Curl': [0, 'Chin-Up'], 'Triceps_Pushdown_-_Rope_Attachment': ['Standing_Dumbbell_Triceps_Extension', 'Bench_Dips'], 'Leg_Press': ['Split_Squat_with_Dumbbells', 'Bodyweight_Walking_Lunge'],
  'Dumbbell_Shoulder_Press': [0, 'Push-Ups_With_Feet_Elevated'], 'One-Arm_Dumbbell_Row': [0, 'Pullups'], 'Butterfly': ['Dumbbell_Flyes', 'Incline_Push-Up'], 'Barbell_Hip_Thrust': ['Glute_Kickback', 'Glute_Kickback'],
  'Standing_Calf_Raises': ['Standing_Dumbbell_Calf_Raise', 'Mountain_Climbers'], 'Bent_Over_Barbell_Row': ['One-Arm_Dumbbell_Row', 'Pullups'], 'Barbell_Curl': ['Dumbbell_Bicep_Curl', 'Chin-Up'],
  'Triceps_Pushdown': ['Standing_Dumbbell_Triceps_Extension', 'Bench_Dips'], 'Cable_Crunch': ['Crunches', 'Crunches'], 'Face_Pull': ['Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench', 'Superman'],
  'Hammer_Curls': [0, 'Plank'], 'Lying_Triceps_Press': ['Standing_Dumbbell_Triceps_Extension', 'Bench_Dips'], 'Hack_Squat': ['Goblet_Squat', 'Bodyweight_Squat'], 'Seated_Leg_Curl': ['Dumbbell_Lunges', 'Bodyweight_Walking_Lunge'],
  'Seated_Calf_Raise': ['Standing_Dumbbell_Calf_Raise', 'Mountain_Climbers'], 'Hanging_Leg_Raise': ['Reverse_Crunch', 'Reverse_Crunch'], 'Cable_Rope_Overhead_Triceps_Extension': ['Bench_Dips', 'Side_Bridge'],
  'Reverse_Machine_Flyes': ['Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench', 'Superman']
};
// completa treinos que encolheram porque duas trocas deram no mesmo exercício
const RESERVA = [{ perna: 'Goblet_Squat Dumbbell_Lunges Split_Squat_with_Dumbbells Standing_Dumbbell_Calf_Raise Glute_Kickback Plank', puxa: 'One-Arm_Dumbbell_Row Incline_Dumbbell_Curl Dumbbell_Shrug Concentration_Curls Plank', cima: 'Dumbbell_Bench_Press Side_Lateral_Raise Pushups Dumbbell_Shrug Concentration_Curls' },
  { perna: 'Bodyweight_Squat Bodyweight_Walking_Lunge Glute_Kickback Mountain_Climbers Reverse_Crunch Plank', puxa: 'Pullups Chin-Up Superman Side_Bridge Plank', cima: 'Pushups Pullups Bench_Dips Superman Plank' }];
const POR_TEMPO = new Set(EXERCICIOS.filter(e => e.eq === 'tempo').map(e => e.id));
function gerarPlano(dias, local) {
  const col = { academia: -1, halteres: 0, corpo: 1 }[local];
  return { nome: `${dias} dias por semana`, treinos: DIVISAO[dias].map(cod => {
    const vistos = new Set(), ex = [];
    const extra = col < 0 ? [] : RESERVA[col][cod[0] === 'L' ? 'perna' : cod === 'PL' ? 'puxa' : 'cima'].split(' ').map(e => e + ':3:10-15');
    for (const t of [...T[cod][1].split(' '), ...extra]) {
      if (ex.length >= 5 && extra.includes(t)) break;
      let [e, s, r] = t.split(':');
      if (col >= 0 && TROCA[e]) e = TROCA[e][col] || e;
      if (vistos.has(e)) continue; vistos.add(e);
      const tempo = POR_TEMPO.has(e), peso = +r.split('-')[0] <= 6;
      ex.push({ e, s: +s, r: tempo ? '30-60' : col === 1 ? '8-15' : r, d: peso && col < 1 ? 150 : 90 });
    }
    return { id: cod + novoId(), nome: T[cod][0], ex };
  }) };
}

const rm1 = (k, r) => r <= 0 ? 0 : r === 1 ? k : k * (1 + r / 30); // Epley
const valor = (eq, s) => eq === 'tempo' || eq === 'cardio' ? num(s.r) : eq === 'corpo' ? num(s.r) * (1 + num(s.k) / 70) : rm1(num(s.k), num(s.r));
const validas = x => x.s.filter(s => s.ok && !s.aq && num(s.r) > 0);
const volume = ses => ses.ex.reduce((t, x) => t + validas(x).reduce((a, s) => a + (s.cd ? 0 : num(s.k) * num(s.r)), 0), 0);
const nSeries = ses => ses.ex.reduce((t, x) => t + validas(x).length, 0);
// sessões sempre em ordem crescente de início
const ultimaVez = (ses, e, antes = Infinity) => { for (let i = ses.length - 1; i >= 0; i--) if (ses[i].ini < antes) { const x = ses[i].ex.find(x => x.e === e && validas(x).length); if (x) return { ini: ses[i].ini, s: validas(x) }; } return null; };
function recorde(ses, e, eq, antes = Infinity) {
  let m = null;
  for (const s of ses) if (s.ini < antes) for (const x of s.ex) if (x.e === e) for (const st of validas(x)) { const v = valor(eq, st); if (!m || v > m.v) m = { v, k: num(st.k), r: num(st.r), ini: s.ini }; }
  return m;
}
const faixa = r => { const [a, b] = String(r).split('-').map(num); return [a || 8, b || a || 12]; };
const degrau = eq => eq === 'halteres' || eq === 'kettlebell' ? 2 : eq === 'corpo' ? 0 : 2.5;
// Dupla progressão: bateu o topo da faixa em todas as séries, sobe a carga; senão, uma repetição a mais.
function sugestao(eq, r, ult) {
  if (!ult || eq === 'cardio') return null;
  const [lo, hi] = faixa(r), ks = ult.s.map(s => num(s.k)), k = Math.max(...ks), topo = ult.s.filter(s => num(s.k) === k), min = Math.min(...topo.map(s => num(s.r)));
  if (min >= hi && degrau(eq)) return { k: k + degrau(eq), r: lo, sobe: true };
  if (eq === 'tempo') return { k: 0, r: min + 5, sobe: false };
  return { k, r: degrau(eq) ? Math.min(min + 1, hi) : min + 1, sobe: false };
}
const ANILHAS = [25, 20, 15, 10, 5, 2.5, 1.25];
function anilhas(total, barra = 20) {
  let r = Math.max(0, (total - barra) / 2); const out = [];
  for (const a of ANILHAS) while (r >= a - 1e-6) { out.push(a); r -= a; }
  return { lado: out, sobra: Math.round(r * 200) / 100 };
}
function seriesPorMusculo(sess, achaEx) {
  const m = {};
  for (const s of sess) for (const x of s.ex) { const e = achaEx(x.e), n = validas(x).length; if (!e || e.eq === 'cardio' || !n) continue;
    e.p.forEach(k => m[k] = (m[k] || 0) + n); e.s.forEach(k => m[k] = (m[k] || 0) + n / 2); }
  return m;
}
function proximoTreino(plano, ses) {
  const ts = plano?.treinos || []; if (!ts.length) return null;
  for (let i = ses.length - 1; i >= 0; i--) { const j = ts.findIndex(t => t.id === ses[i].tid); if (j >= 0) return ts[(j + 1) % ts.length]; }
  return ts[0];
}
// Semanas seguidas batendo a meta de treinos; a semana atual só soma, nunca quebra.
function sequencia(ses, meta, hoje = iso()) {
  const c = {}; for (const s of ses) { const w = segunda(iso(new Date(s.ini))); (c[w] ||= new Set()).add(iso(new Date(s.ini))); }
  let w = segunda(hoje), n = (c[w]?.size || 0) >= meta ? 1 : 0;
  while ((c[w = somaDia(w, -7)]?.size || 0) >= meta) n++;
  return n;
}

// ---------- peso e gasto ----------
function tendencia(pesos) { let t = null, ant; return pesos.map(([d, p]) => { const n = ant ? Math.max(1, Math.round((deIso(d) - deIso(ant)) / DIA)) : 1; t = t === null ? p : t + (p - t) * (1 - .9 ** n); ant = d; return [d, p, t]; }); }
// Gasto real = média ingerida − energia da variação de peso (7700 kcal/kg), nos últimos 28 dias.
function gastoReal(dias, hoje = iso()) {
  const ini = somaDia(hoje, -28), js = Object.entries(dias).filter(([d]) => d >= ini && d < hoje);
  const com = js.map(([d, x]) => [d, soma(itensDia(x)).k]).filter(x => x[1] >= 800), ps = js.filter(([, x]) => x.peso > 0).map(([d, x]) => [deIso(d) / DIA, x.peso]).sort((a, b) => a[0] - b[0]);
  const vao = ps.length ? ps.at(-1)[0] - ps[0][0] : 0;
  if (com.length < 10 || ps.length < 5 || vao < 13) return { falta: { dias: Math.max(0, 10 - com.length), pesos: Math.max(0, 5 - ps.length), vao: Math.max(0, Math.ceil(14 - vao)) } };
  const mx = ps.reduce((a, p) => a + p[0], 0) / ps.length, my = ps.reduce((a, p) => a + p[1], 0) / ps.length;
  const incl = ps.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / ps.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
  const media = com.reduce((a, x) => a + x[1], 0) / com.length, g = media - incl * 7700;
  return g > 1000 && g < 6000 ? { gasto: Math.round(g / 10) * 10, media: Math.round(media), semana: incl * 7 } : { falta: { dias: 0, pesos: 0, vao: 0 } };
}

// ---------- dados: guarda no aparelho e sincroniza quando a conta permite ----------
const Dados = {
  docs: {}, sujo: new Set(), col: null, pronto: false, estado: 'local', aoMudar() {}, aoEstado() {},
  abrir() {
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith('anilha:')) this.docs[k.slice(7)] = JSON.parse(localStorage.getItem(k)); }
      this.sujo = new Set(this.docs._sujo || []); } catch { }
    delete this.docs._sujo;
  },
  ls(k, v) { try { localStorage.setItem('anilha:' + k, JSON.stringify(v)); } catch { this.cheio = true; } },
  get(k) { const d = this.docs[k]; return d && !d.del ? d : undefined; },
  lista(pre) { return Object.keys(this.docs).filter(k => k.startsWith(pre) && !this.docs[k].del).sort().map(k => this.docs[k]); },
  dias() { const o = {}; for (const k in this.docs) if (k.startsWith('d-') && !this.docs[k].del) o[k.slice(2)] = this.docs[k]; return o; },
  set(k, v, t) {
    // ponytail: vence a gravação mais nova por documento; basta para uma pessoa em vários aparelhos
    this.docs[k] = { ...v, _t: t || Date.now() }; this.ls(k, this.docs[k]); this.sujo.add(k); this.ls('_sujo', [...this.sujo]);
    clearTimeout(this.tm); this.tm = setTimeout(() => this.enviar(), 1200);
  },
  del(k) { if (this.docs[k]) this.set(k, { del: true }); },
  st(e) { if (e !== this.estado) { this.estado = e; this.aoEstado(e); } },
  async enviar() {
    if (!this.pronto || this.enviando) return; this.enviando = true;
    let erro = null;
    for (const k of [...this.sujo]) {
      const d = this.docs[k]; if (!d) { this.sujo.delete(k); continue; }
      this.st('enviando');
      try { await this.col.doc(k).set(JSON.parse(JSON.stringify(d))); if (this.docs[k] === d) this.sujo.delete(k); }
      catch (e) { erro = e; if (e?.code !== 'invalid_argument') break; }
    }
    this.enviando = false; this.ls('_sujo', [...this.sujo]);
    this.st(erro ? 'erro' : 'ok');
    if (this.sujo.size && !(erro && /quota|invalid|revoked|granted/.test(erro.code))) { clearTimeout(this.tm); this.tm = setTimeout(() => this.enviar(), erro ? 8000 : 300); }
  },
  juntar(docs, final) {
    let mudou = false; const la = new Set();
    for (const s of docs) { const r = s.data(), l = this.docs[s.id]; la.add(s.id);
      if (!l || (r._t || 0) > (l._t || 0)) { this.docs[s.id] = JSON.parse(JSON.stringify(r)); this.ls(s.id, r); this.sujo.delete(s.id); mudou = true; }
      else if ((l._t || 0) > (r._t || 0)) this.sujo.add(s.id); }
    if (final && !this.pronto) { this.pronto = true; for (const k in this.docs) if (!la.has(k)) this.sujo.add(k); this.st('ok'); }
    if (final && this.sujo.size) this.enviar();
    if (mudou) this.aoMudar();
  },
  async conectar(claude) {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = await user?.id();
    if (!db || !id) return false;
    this.col = db.collection('data/users/' + id);
    return new Promise(ok => this.col.onSnapshot(s => { this.juntar(s.docs, !s.metadata.fromCache); if (!s.metadata.fromCache) ok(true); }, () => { this.pronto = false; this.st('erro'); ok(false); }));
  }
};
