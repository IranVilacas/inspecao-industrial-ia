// Inspeção Industrial — Iran Vilacas
// Uma página por tipo de ensaio, cada uma com formulário próprio,
// data de início, avanço (%) e status derivado do avanço.
const C = window.InspecaoCore;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hoje = () => new Date().toISOString().slice(0, 10);
const fmtData = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('pt-BR') : '—';

/* ---------- Configuração dos tipos de inspeção ---------- */
const TYPES = [
 { id:'equipamentos', icon:'🏭', label:'Equipamentos', title:'Inspeção de Equipamentos' },
 { id:'lp', icon:'💧', label:'Líquido Penetrante', title:'Líquido Penetrante (LP)',
   desc:'Ensaio não destrutivo para descontinuidades abertas na superfície: limpeza, penetrante, remoção, revelador e avaliação das indicações.',
   fields:[
     {name:'piece', label:'Peça / junta', required:true, placeholder:'Ex.: Junta J-12 — tubulação L-88'},
     {name:'method', label:'Método', type:'select', options:['Visível colorido','Fluorescente']},
     {name:'developer', label:'Revelador', type:'select', options:['Seco','Úmido aquoso','Úmido não aquoso']},
     {name:'dwell', label:'Tempo de penetração (min)', type:'number', min:0, value:15},
     {name:'indications', label:'Indicações encontradas', placeholder:'Ex.: 2 indicações lineares de 4 mm'}]},
 { id:'pm', icon:'🧲', label:'Partícula Magnética', title:'Partícula Magnética (PM)',
   desc:'Ensaio não destrutivo para materiais ferromagnéticos: magnetização, aplicação das partículas e avaliação das indicações.',
   fields:[
     {name:'piece', label:'Peça / junta', required:true, placeholder:'Ex.: Solda de filete — suporte S-04'},
     {name:'technique', label:'Técnica de magnetização', type:'select', options:['Yoke (eletroímã)','Bobina','Eletrodos','Condutor central']},
     {name:'particle', label:'Partícula', type:'select', options:['Úmida fluorescente','Úmida colorida','Seca']},
     {name:'current', label:'Corrente', type:'select', options:['Alternada (CA)','Contínua (CC)','Retificada']},
     {name:'indications', label:'Indicações encontradas', placeholder:'Ex.: indicação linear na margem da solda'}]},
 { id:'espessura', icon:'📏', label:'Medição de Espessura', title:'Medição de Espessura',
   desc:'Medição ultrassônica de espessura de parede para acompanhar corrosão e perda de material ao longo do tempo.',
   fields:[
     {name:'point', label:'Ponto / linha', required:true, placeholder:'Ex.: Linha L-88 — ponto P3 (curva 90°)'},
     {name:'nominal', label:'Espessura nominal (mm)', type:'number', step:'0.1', min:0, required:true, value:12.7},
     {name:'measured', label:'Espessura medida (mm)', type:'number', step:'0.1', min:0, required:true, value:10.2},
     {name:'device', label:'Aparelho / sonda', placeholder:'Ex.: Ultrassom 5 MHz, sonda dupla'}]},
 { id:'ultrassom', icon:'🔊', label:'Ultrassom', title:'Ultrassom (UT)',
   desc:'Ensaio não destrutivo por ondas sonoras de alta frequência para detectar descontinuidades internas e medir espessura, sem danificar a peça.',
   fields:[
     {name:'piece', label:'Peça / junta', required:true, placeholder:'Ex.: Junta J-15 — vaso V-101, solda circunferencial'},
     {name:'technique', label:'Técnica', type:'select', options:['Pulso-eco','Phased array (PAUT)','TOFD','Transmissão']},
     {name:'probe', label:'Cabeçote / sonda', placeholder:'Ex.: Angular 60°, 4 MHz'},
     {name:'couplant', label:'Acoplante', type:'select', options:['Gel','Óleo','Água','Graxa']},
     {name:'indications', label:'Indicações encontradas', placeholder:'Ex.: eco de fundo reduzido; indicação a 8 mm de profundidade'}]},
 { id:'solda', icon:'🔥', label:'Ensaio Visual de Solda', title:'Ensaio Visual de Solda (EVS)',
   desc:'Inspeção visual de juntas soldadas: preparação, perfil do cordão, defeitos superficiais e critério de aceitação.',
   fields:[
     {name:'joint', label:'Junta / cordão', required:true, placeholder:'Ex.: Junta J-07 — vaso V-101, costado'},
     {name:'process', label:'Processo de soldagem', type:'select', options:['Eletrodo revestido (SMAW)','TIG (GTAW)','MIG/MAG (GMAW)','Arame tubular (FCAW)','Arco submerso (SAW)']},
     {name:'defects', label:'Defeitos observados', placeholder:'Ex.: mordedura leve, respingos, sem trinca'},
     {name:'criterion', label:'Critério / norma de referência', placeholder:'Ex.: AWS D1.1 / procedimento interno'}]},
 { id:'pintura', icon:'🎨', label:'Pintura', title:'Inspeção de Pintura',
   desc:'Preparação de superfície, sistema de pintura, espessura de filme seco (DFT), aderência e estado do revestimento.',
   fields:[
     {name:'substrate', label:'Substrato / área', required:true, placeholder:'Ex.: Costado do tanque T-204 — lado norte'},
     {name:'system', label:'Sistema de pintura', placeholder:'Ex.: Epóxi 2 demãos + PU acabamento'},
     {name:'dft', label:'DFT medido (µm)', type:'number', min:0, value:280},
     {name:'adhesion', label:'Aderência', type:'select', options:['Boa','Regular','Ruim','Não testada']},
     {name:'coatingState', label:'Estado do revestimento', type:'select', options:['Íntegro','Descascando','Bolhas','Corrosão sob filme']}]}
];
const GENERIC = TYPES.filter(t => t.id !== 'equipamentos');

/* ---------- Dados (localStorage) ---------- */
const seedEquip = [
 {id:1,name:'Vaso V-101',type:'Vaso de pressão',location:'Plataforma — convés principal',environment:'offshore',corrosion:8,thickness:62,ageYears:11,coating:'danificado',notes:'Pitting e descascamento da pintura.',photo:'',startDate:'2026-12-15',progress:70},
 {id:2,name:'Tanque T-204',type:'Tanque',location:'Terminal terrestre',environment:'terrestre',corrosion:3,thickness:90,ageYears:6,coating:'integro',notes:'Corrosão superficial leve.',photo:'',startDate:'2026-12-10',progress:100},
 {id:3,name:'Tubulação L-88',type:'Tubulação',location:'Área de processo',environment:'quimico',corrosion:6,thickness:74,ageYears:9,coating:'danificado',notes:'Suportes com oxidação avançada.',photo:'',startDate:'2026-12-18',progress:40}];
const seedRecords = {
 lp:[{id:11,title:'Junta J-12 — tubulação L-88',location:'Área de processo',startDate:'2026-12-20',progress:60,result:'Pendente',responsible:'Iran Vilacas',notes:'Aguardando revelação da segunda metade.',piece:'Junta J-12 — tubulação L-88',method:'Visível colorido',developer:'Úmido não aquoso',dwell:15,indications:'1 indicação linear de 3 mm'}],
 pm:[{id:21,title:'Suporte S-04 — solda de filete',location:'Convés principal',startDate:'2026-12-19',progress:100,result:'Aprovado',responsible:'Iran Vilacas',notes:'Sem indicações relevantes.',piece:'Solda de filete — suporte S-04',technique:'Yoke (eletroímã)',particle:'Úmida fluorescente',current:'Alternada (CA)',indications:'Nenhuma'}],
 espessura:[{id:31,title:'Linha L-88 — ponto P3',location:'Área de processo',startDate:'2026-12-18',progress:80,result:'Observação',responsible:'Iran Vilacas',notes:'Repetir medição na próxima parada.',point:'Linha L-88 — ponto P3 (curva 90°)',nominal:12.7,measured:9.8,device:'Ultrassom 5 MHz, sonda dupla'}],
 ultrassom:[{id:61,title:'Junta J-15 — vaso V-101',location:'Plataforma — convés principal',startDate:'2026-12-22',progress:50,result:'Pendente',responsible:'Iran Vilacas',notes:'Varredura da metade superior concluída.',piece:'Junta J-15 — vaso V-101, solda circunferencial',technique:'Pulso-eco',probe:'Angular 60°, 4 MHz',couplant:'Gel',indications:'Sem indicações relevantes até o momento'}],
 solda:[{id:41,title:'Junta J-07 — vaso V-101',location:'Plataforma — convés principal',startDate:'2026-12-21',progress:30,result:'Pendente',responsible:'Iran Vilacas',notes:'Inspeção visual em andamento.',joint:'Junta J-07 — vaso V-101, costado',process:'Eletrodo revestido (SMAW)',defects:'Respingos e mordedura leve',criterion:'Procedimento interno'}],
 pintura:[{id:51,title:'Tanque T-204 — lado norte',location:'Terminal terrestre',startDate:'2026-12-12',progress:90,result:'Aprovado',responsible:'Iran Vilacas',notes:'Retoque pontual no rodapé.',substrate:'Costado do tanque T-204 — lado norte',system:'Epóxi 2 demãos + PU acabamento',dft:285,adhesion:'Boa',coatingState:'Íntegro'}]
};
let items, records;
try { items = JSON.parse(localStorage.getItem('inspecaoIA')) || seedEquip; } catch (e) { items = seedEquip; }
try { records = JSON.parse(localStorage.getItem('inspecaoRegistros')) || seedRecords; } catch (e) { records = seedRecords; }
GENERIC.forEach(t => { if (!Array.isArray(records[t.id])) records[t.id] = []; });
items.forEach(e => { if (e.progress == null) e.progress = 0; if (!e.startDate) e.startDate = hoje(); });
function save() {
  try { localStorage.setItem('inspecaoIA', JSON.stringify(items)); } catch (e) {}
  try { localStorage.setItem('inspecaoRegistros', JSON.stringify(records)); } catch (e) {}
}

/* ---------- Componentes de avanço ---------- */
const statusClass = p => p >= 100 ? 'Concluída' : p > 0 ? 'Andamento' : 'NaoIniciada';
function progressBlock(kind, id, progress, startDate) {
  const p = C.clampProgress(progress);
  return `<div class="progress-line"><small>Início: <b>${fmtData(startDate)}</b></small>
    <span class="badge ${statusClass(p)}">${C.progressStatus(p)} · ${p}%</span></div>
    <div class="bar progress-bar"><i style="width:${p}%"></i></div>
    <label class="advance">Avanço <input type="range" min="0" max="100" step="5" value="${p}"
      oninput="setProgress('${kind}',${id},this.value)" aria-label="Avanço em %">
      <output>${p}%</output></label>`;
}
window.setProgress = (kind, id, value) => {
  const list = kind === 'equipamentos' ? items : records[kind];
  const r = list.find(x => x.id === id);
  if (r) { r.progress = C.clampProgress(value); save(); renderAll(); }
};
function summaryLine(list) {
  const s = C.typeSummary(list);
  return `<span><b>${s.total}</b> registro(s)</span><span><b>${s.running}</b> em andamento</span>` +
    `<span><b>${s.done}</b> concluída(s)</span><span>Avanço médio <b>${s.avgProgress}%</b></span>` +
    `<div class="bar progress-bar wide"><i style="width:${s.avgProgress}%"></i></div>`;
}

/* ---------- Navegação por páginas ---------- */
const PAGES = [{ id:'geral', icon:'📊', label:'Visão geral' }, ...TYPES, { id:'informacoes', icon:'ℹ️', label:'Informações' }];
$('#tabsList').innerHTML = PAGES.map(p =>
  `<a class="tab" data-page="${p.id}" href="#${p.id}">${p.icon} ${p.label}</a>`).join('');
/* Menu de seleção recolhível: recolhe ao escolher uma inspeção
   (Equipamentos, Solda, Pintura etc.) e reabre ao clicar no botão
   de cima (toggle). Vale no celular e no computador. */
const tabsNav = $('#tabs'), tabsToggle = $('#tabsToggle'), tabsList = $('#tabsList');
function setTabsOpen(open) {
  tabsNav.classList.toggle('collapsed', !open);
  tabsList.style.display = open ? 'flex' : 'none';
  tabsToggle.setAttribute('aria-expanded', String(open));
  tabsToggle.title = open ? 'Recolher o menu de inspeções' : 'Abrir o menu de inspeções';
}
const tabsOpen = () => !tabsNav.classList.contains('collapsed');
tabsToggle.addEventListener('click', () => setTabsOpen(!tabsOpen()));
document.querySelectorAll('.tab').forEach(a =>
  a.addEventListener('click', () => setTabsOpen(false)));
function showPage() {
  const id = (location.hash || '#geral').slice(1);
  const valid = PAGES.some(p => p.id === id) ? id : 'geral';
  document.querySelectorAll('.page').forEach(sec => { sec.hidden = sec.id !== 'page-' + valid; });
  document.querySelectorAll('.tab').forEach(a => a.classList.toggle('active', a.dataset.page === valid));
  const current = PAGES.find(p => p.id === valid);
  if (current) $('#tabsCurrent').textContent = `${current.icon} ${current.label}`;
  window.scrollTo({ top: 0 });
}
window.addEventListener('hashchange', () => { showPage(); setTabsOpen(false); });

/* ---------- Páginas dos ensaios (LP, PM, espessura, solda, pintura) ---------- */
function fieldHtml(f) {
  if (f.type === 'select') return `<label>${f.label}<select name="${f.name}">${f.options.map(o => `<option>${o}</option>`).join('')}</select></label>`;
  return `<label>${f.label}<input name="${f.name}" type="${f.type || 'text'}" ${f.required ? 'required' : ''}
    ${f.min != null ? `min="${f.min}"` : ''} ${f.step ? `step="${f.step}"` : ''}
    ${f.value != null ? `value="${f.value}"` : ''} placeholder="${esc(f.placeholder || '')}"></label>`;
}
$('#typePages').innerHTML = GENERIC.map(t => `
<section class="page" id="page-${t.id}" hidden>
 <div class="card page-head"><h2>${t.icon} ${t.title}</h2><p class="hint">${t.desc}</p><div class="sum" id="sum-${t.id}"></div></div>
 <section class="grid" style="margin-top:16px">
  <form class="card type-form" data-type="${t.id}"><h2>Nova inspeção — ${t.label}</h2>
   <label>Título / identificação<input name="title" required placeholder="Ex.: ${esc(t.fields[0].placeholder || '')}"></label>
   <label>Local<input name="location" required placeholder="Ex.: Plataforma / área de processo"></label>
   ${t.fields.map(fieldHtml).join('')}
   <label>Data de início<input name="startDate" type="date" required value="${hoje()}"></label>
   <label>Avanço inicial (%)<input name="progress" type="range" min="0" max="100" step="5" value="0" oninput="this.nextElementSibling.textContent=this.value+'%'"><output>0%</output></label>
   <label>Resultado<select name="result"><option>Pendente</option><option>Aprovado</option><option>Observação</option><option>Reprovado</option></select></label>
   <label>Responsável<input name="responsible" value="Iran Vilacas"></label>
   <label>Observações<textarea name="notes" placeholder="Observações de campo..."></textarea></label>
   <button class="primary">Salvar inspeção</button></form>
  <div class="card"><h2>Inspeções — ${t.label}</h2>
   <input class="type-search" data-type="${t.id}" placeholder="Buscar nesta página...">
   <div id="list-${t.id}"></div></div>
 </section></section>`).join('');

function recordDetails(t, r) {
  const parts = t.fields.map(f => {
    let v = r[f.name];
    if (v === '' || v == null) return '';
    return `<small><b>${f.label}:</b> ${esc(v)}</small>`;
  }).filter(Boolean);
  if (t.id === 'espessura') parts.push(`<small><b>Perda de espessura:</b> ${C.thicknessLoss(r.nominal, r.measured)}%</small>`);
  return parts.join('<br>');
}
function renderType(t) {
  const q = (document.querySelector(`.type-search[data-type="${t.id}"]`)?.value || '').toLowerCase();
  $('#sum-' + t.id).innerHTML = summaryLine(records[t.id]);
  $('#list-' + t.id).innerHTML = records[t.id]
    .filter(r => (r.title + r.location + (r.result || '')).toLowerCase().includes(q))
    .map(r => `<article class="item"><div style="flex:1">
      <b>${esc(r.title)}</b> <span class="badge result-${esc(r.result)}">${esc(r.result || 'Pendente')}</span><br>
      <small>${esc(r.location)} • Responsável: ${esc(r.responsible || '—')}</small><br>
      ${recordDetails(t, r)}
      ${r.notes ? `<br><small>${esc(r.notes)}</small>` : ''}
      ${progressBlock(t.id, r.id, r.progress, r.startDate)}
      <div class="row"><button onclick="laudoRegistro('${t.id}',${r.id})">📄 Laudo</button>
      <button onclick="removerRegistro('${t.id}',${r.id})">Excluir</button></div>
    </div></article>`).join('') || '<p>Nenhuma inspeção cadastrada nesta página ainda.</p>';
}
window.removerRegistro = (type, id) => { records[type] = records[type].filter(x => x.id !== id); save(); renderAll(); };
window.laudoRegistro = (type, id) => {
  const t = TYPES.find(x => x.id === type), r = records[type].find(x => x.id === id);
  const lines = [`LAUDO — ${t.title.toUpperCase()}`, `Identificação: ${r.title}`, `Local: ${r.location}`,
    `Início: ${fmtData(r.startDate)} | Avanço: ${C.clampProgress(r.progress)}% (${C.progressStatus(r.progress)})`,
    `Resultado: ${r.result || 'Pendente'} | Responsável: ${r.responsible || '—'}`];
  t.fields.forEach(f => { if (r[f.name] !== '' && r[f.name] != null) lines.push(`${f.label}: ${r[f.name]}`); });
  if (type === 'espessura') lines.push(`Perda de espessura: ${C.thicknessLoss(r.nominal, r.measured)}%`);
  lines.push(`Observações: ${r.notes || '—'}`, `Data do laudo: ${new Date().toLocaleDateString('pt-BR')}`);
  $('#reportText').textContent = lines.join('\n');
  $('#reportImg').style.display = 'none';
  $('#reportDlg').showModal();
};
document.querySelectorAll('.type-form').forEach(form => {
  form.onsubmit = e => {
    e.preventDefault();
    const t = TYPES.find(x => x.id === form.dataset.type), f = new FormData(form);
    const r = { id: Date.now(), title: f.get('title'), location: f.get('location'),
      startDate: f.get('startDate') || hoje(), progress: C.clampProgress(f.get('progress')),
      result: f.get('result'), responsible: f.get('responsible'), notes: f.get('notes') };
    t.fields.forEach(fd => { r[fd.name] = fd.type === 'number' ? Number(f.get(fd.name)) : f.get(fd.name); });
    records[t.id].unshift(r); save(); renderAll();
    form.reset(); form.querySelector('[name=startDate]').value = hoje();
    form.querySelector('[name=responsible]').value = 'Iran Vilacas';
  };
});
document.querySelectorAll('.type-search').forEach(inp => { inp.oninput = () => renderType(TYPES.find(t => t.id === inp.dataset.type)); });

/* ---------- Equipamentos (dashboard + score) ---------- */
function renderEquip() {
  const q = ($('#search').value || '').toLowerCase();
  $('#sum-equipamentos').innerHTML = summaryLine(items);
  $('#list').innerHTML = items.filter(e => (e.name + e.type + e.location).toLowerCase().includes(q)).map(e => {
    const sc = C.riskScore(e), lv = C.riskLevel(sc);
    return `<article class="item">${e.photo ? `<img src="${e.photo}" alt="foto">` : '<img alt="">'}<div style="flex:1">
    <b>${esc(e.name)}</b> <span class="badge ${lv.label}">${lv.label} · ${sc}</span><br><small>${esc(e.type)} • ${esc(e.location)}</small>
    <div class="bar"><i style="width:${sc}%"></i></div><small>${lv.action}</small>
    ${progressBlock('equipamentos', e.id, e.progress, e.startDate)}
    <div class="row"><button onclick="laudo(${e.id})">📄 Laudo</button><button onclick="remover(${e.id})">Excluir</button></div></div></article>`;
  }).join('') || '<p>Nada encontrado.</p>';
}
window.laudo = id => {
  const e = items.find(x => x.id === id);
  $('#reportText').textContent = C.reportText(e, new Date().toLocaleDateString('pt-BR')) +
    `\nInício: ${fmtData(e.startDate)} | Avanço: ${C.clampProgress(e.progress)}% (${C.progressStatus(e.progress)})`;
  const img = $('#reportImg'); img.src = e.photo || ''; img.style.display = e.photo ? 'block' : 'none';
  $('#reportDlg').showModal();
};
window.remover = id => { items = items.filter(x => x.id !== id); save(); renderAll(); };
$('#search').oninput = renderEquip;
document.querySelector('[name=corrosion]').oninput = e => $('#corrOut').textContent = e.target.value;
document.querySelector('#form [name=progress]').oninput = e => $('#progOut').textContent = e.target.value + '%';
document.querySelector('#form [name=startDate]').value = hoje();
$('#form').onsubmit = e => {
  e.preventDefault(); const f = new FormData(e.target);
  const add = photo => {
    items.unshift({ id: Date.now(), name: f.get('name'), type: f.get('type'), location: f.get('location'),
      environment: f.get('environment'), corrosion: +f.get('corrosion'), thickness: +f.get('thickness'),
      ageYears: +f.get('ageYears'), coating: f.get('coating'), notes: f.get('notes'), photo,
      startDate: f.get('startDate') || hoje(), progress: C.clampProgress(f.get('progress')) });
    save(); renderAll(); e.target.reset();
    $('#corrOut').textContent = 4; $('#progOut').textContent = '0%';
    document.querySelector('#form [name=startDate]').value = hoje();
  };
  const file = f.get('photo');
  if (file && file.size) { const r = new FileReader(); r.onload = () => add(r.result); r.readAsDataURL(file); } else add('');
};

/* ---------- Visão geral ---------- */
function renderGeral() {
  const byType = { equipamentos: items, ...records };
  const all = C.overallProgress(byType), s = C.summary(items);
  $('#kpis').innerHTML = [['Inspeções (todas)', all.total], ['Em andamento', all.running],
    ['Concluídas', all.done], ['Avanço médio', all.avgProgress + '%'],
    ['Equipamentos críticos', s.critical], ['Score médio', s.avgScore + '/100']]
    .map(x => `<div class="kpi"><b>${x[1]}</b><small>${x[0]}</small></div>`).join('');
  $('#typeCards').innerHTML = TYPES.map(t => {
    const sum = C.typeSummary(byType[t.id]);
    return `<a class="type-card" href="#${t.id}"><span class="type-icon">${t.icon}</span>
      <b>${t.title}</b><small>${sum.total} registro(s) • ${sum.running} em andamento • ${sum.done} concluída(s)</small>
      <div class="bar progress-bar"><i style="width:${sum.avgProgress}%"></i></div>
      <small>Avanço médio: <b>${sum.avgProgress}%</b> — abrir página →</small></a>`;
  }).join('');
  const al = C.alerts(items);
  $('#alerts').innerHTML = al.length ? al.map(a =>
    `<li><b>${esc(a.name)}</b> — score ${a.score} <span class="badge ${a.level}">${a.level}</span></li>`).join('')
    : '<li>Nenhum alerta alto/crítico 🎉</li>';
}
function renderAll() { renderGeral(); renderEquip(); GENERIC.forEach(renderType); }
$('#printBtn').onclick = () => window.print();
renderAll(); showPage();
