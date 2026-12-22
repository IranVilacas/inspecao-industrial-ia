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
   desc:'Identificação, sistema por demão/lote, preparação, rugosidade, condições ambientais, DFT com várias leituras por demão, aderência, sais, inspeção visual e fotos.',
   fields:[
     {name:'tag', label:'TAG do equipamento', required:true, placeholder:'Ex.: T-204'},
     {name:'areaModule', label:'Área / módulo / convés', placeholder:'Ex.: Terminal — área de tanques'},
     {name:'substrate', label:'Substrato / área inspecionada', required:true, placeholder:'Ex.: Costado do tanque T-204 — lado norte'},
     {name:'primerProduct', label:'Primer — produto', placeholder:'Ex.: Epóxi rico em zinco'},
     {name:'primerBatch', label:'Primer — lote', placeholder:'Lote do primer'},
     {name:'intermediateProduct', label:'Intermediária — produto', placeholder:'Ex.: Epóxi high build'},
     {name:'intermediateBatch', label:'Intermediária — lote', placeholder:'Lote da intermediária'},
     {name:'finishProduct', label:'Acabamento — produto', placeholder:'Ex.: Poliuretano (PU)'},
     {name:'finishBatch', label:'Acabamento — lote', placeholder:'Lote do acabamento'},
     {name:'surfacePrep', label:'Preparação da superfície — método', type:'select', options:['Jateamento abrasivo','Hidrojateamento','Ferramenta mecânica','Ferramenta manual','Limpeza com solvente','Outro']},
     {name:'cleanlinessGrade', label:'Grau de limpeza', placeholder:'Ex.: Sa 2½ / St 3 (conforme procedimento)'},
     {name:'surfaceCondition', label:'Condição antes da aplicação', placeholder:'Ex.: Sem óleo; oxidação leve localizada'},
     {name:'roughness', label:'Perfil de rugosidade (µm)', type:'number', min:0, step:'1'},
     {name:'roughnessMethod', label:'Rugosidade — método', placeholder:'Ex.: Fita réplica / rugosímetro'},
     {name:'ambientTemp', label:'Temperatura ambiente (°C)', type:'number', step:'0.1'},
     {name:'steelTemp', label:'Temperatura do aço (°C)', type:'number', step:'0.1'},
     {name:'humidity', label:'Umidade relativa (%)', type:'number', min:0, max:100, step:'0.1'},
     {name:'dewPoint', label:'Ponto de orvalho (°C)', type:'number', step:'0.1'},
     {name:'dftPrimer', label:'DFT primer — leituras (µm, separadas por espaço)', placeholder:'Ex.: 72 78 75 80'},
     {name:'dftIntermediate', label:'DFT intermediária — leituras (µm)', placeholder:'Ex.: 118 125 121 130'},
     {name:'dftFinish', label:'DFT acabamento — leituras (µm)', placeholder:'Ex.: 48 52 50 55'},
     {name:'dftTotal', label:'DFT total — leituras (µm)', placeholder:'Ex.: 245 258 252 261'},
     {name:'dftSpec', label:'DFT especificado / critério do projeto', placeholder:'Ex.: Total mínimo conforme especificação do projeto'},
     {name:'adhesionMethod', label:'Aderência — método', placeholder:'Ex.: Pull-off / corte em X'},
     {name:'adhesion', label:'Aderência — resultado', placeholder:'Ex.: valor/unidade ou Boa/Regular/Ruim'},
     {name:'adhesionCriterion', label:'Aderência — critério aplicável', placeholder:'Critério do procedimento/especificação'},
     {name:'saltTest', label:'Contaminação por sais — ensaio', placeholder:'Ex.: Bresle / condutividade'},
     {name:'saltResult', label:'Contaminação por sais — resultado', placeholder:'Resultado e unidade, quando aplicável'},
     {name:'visualInspection', label:'Inspeção visual (bolhas, descascamento, corrosão, poros, danos)', type:'textarea', placeholder:'Descreva descontinuidades encontradas ou ausência delas'},
     {name:'coatingState', label:'Estado do revestimento', type:'select', options:['Íntegro','Descascando','Bolhas','Corrosão sob filme','Danos mecânicos']}]}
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
 pintura:[{id:51,title:'Tanque T-204 — lado norte',location:'Terminal terrestre',startDate:'2026-12-12',progress:90,result:'Aprovado',responsible:'Iran Vilacas',inspector:'Iran Vilacas',qualification:'Inspetor de Pintura Industrial',procedure:'Procedimento interno de pintura',acceptanceCriteria:'Especificação do projeto',conclusion:'Revestimento aprovado com retoque pontual no rodapé.',requestedBy:'Manutenção',executedBy:'Iran Vilacas',verifiedBy:'',approvedBy:'',notes:'Retoque pontual no rodapé.',tag:'T-204',areaModule:'Área de tanques',substrate:'Costado do tanque T-204 — lado norte',primerProduct:'Epóxi',primerBatch:'Exemplo',intermediateProduct:'Epóxi',intermediateBatch:'Exemplo',finishProduct:'PU',finishBatch:'Exemplo',surfacePrep:'Jateamento abrasivo',cleanlinessGrade:'Conforme procedimento',surfaceCondition:'Preparada',roughness:65,roughnessMethod:'Fita réplica',ambientTemp:28,steelTemp:30,humidity:72,dewPoint:22.5,dftPrimer:'72 78 75',dftIntermediate:'118 125 121',dftFinish:'48 52 50',dftTotal:'245 258 252',dftSpec:'Conforme especificação do projeto',adhesionMethod:'Pull-off',adhesion:'Boa',adhesionCriterion:'Procedimento aplicável',saltTest:'Bresle',saltResult:'Registrado em campo',visualInspection:'Sem bolhas; retoque no rodapé',coatingState:'Íntegro',photos:[]}]
};
const seedNC=[
 {id:71,title:'Retoque de pintura — rodapé T-204',related:'T-204 / Pintura',classification:'Menor',description:'Retoque pontual pendente no rodapé.',responsible:'Iran Vilacas',deadline:'2026-12-30',action:'Executar retoque e reinspecionar DFT/visual.',status:'Aberta',closureProof:'',closureApproval:'',photo:''},
 {id:72,title:'Respingos junta J-07',related:'J-07 / Solda',classification:'Observação',description:'Respingos removidos.',responsible:'Iran Vilacas',deadline:'2026-12-21',action:'Limpeza e nova inspeção visual.',status:'Encerrada',closureProof:'Foto após limpeza',closureApproval:'Verificado em campo',photo:''}];
let items, records, nonconformities;
try { items = JSON.parse(localStorage.getItem('inspecaoIA')) || seedEquip; } catch (e) { items = seedEquip; }
try { records = JSON.parse(localStorage.getItem('inspecaoRegistros')) || seedRecords; } catch (e) { records = seedRecords; }
try { nonconformities = JSON.parse(localStorage.getItem('inspecaoNC')) || seedNC; } catch (e) { nonconformities = seedNC; }
if (!Array.isArray(nonconformities)) nonconformities = seedNC;
GENERIC.forEach(t => { if (!Array.isArray(records[t.id])) records[t.id] = []; });
items.forEach(e => { if (e.progress == null) e.progress = 0; if (!e.startDate) e.startDate = hoje(); });
function save() {
  try { localStorage.setItem('inspecaoIA', JSON.stringify(items)); } catch (e) {}
  try { localStorage.setItem('inspecaoRegistros', JSON.stringify(records)); } catch (e) {}
  try { localStorage.setItem('inspecaoNC', JSON.stringify(nonconformities)); } catch (e) {}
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
const PAGES = [{ id:'geral', icon:'📊', label:'Visão geral' }, ...TYPES, { id:'naoconformidades', icon:'⚠️', label:'Não conformidades' }, { id:'informacoes', icon:'ℹ️', label:'Informações' }];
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
  if (f.type === 'textarea') return `<label>${f.label}<textarea name="${f.name}" placeholder="${esc(f.placeholder || '')}"></textarea></label>`;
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
   <h3>Relatório técnico e responsáveis</h3>
   <label>Inspetor<input name="inspector" value="Iran Vilacas"></label>
   <label>Qualificação do inspetor<input name="qualification" placeholder="Ex.: Inspetor de Pintura Industrial"></label>
   <label>Procedimento<input name="procedure" placeholder="Procedimento / instrução aplicável"></label>
   <label>Critérios de aceitação<textarea name="acceptanceCriteria" placeholder="Critérios da especificação/procedimento (sem limite universal)"></textarea></label>
   <label>Solicitou<input name="requestedBy" placeholder="Quem solicitou"></label>
   <label>Executou<input name="executedBy" value="Iran Vilacas"></label>
   <label>Verificou<input name="verifiedBy" placeholder="Quem verificou"></label>
   <label>Aprovou<input name="approvedBy" placeholder="Quem aprovou"></label>
   <label>Conclusão técnica<textarea name="conclusion" placeholder="Conclusão validada pelo inspetor"></textarea></label>
   <label>Fotos (antes / durante / depois)<input name="photos" type="file" accept="image/*" multiple></label>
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
  if (t.id === 'pintura') {
    C.dftByCoat(r).forEach(x => parts.push(`<small><b>DFT ${x.coat}:</b> mín ${x.stats.min} • máx ${x.stats.max} • média ${x.stats.avg} µm (${x.stats.count} leituras)</small>`));
    const env = C.environmentSummary(r);
    if (env.spread != null) parts.push(`<small><b>Aço − orvalho:</b> ${env.spread} °C${env.condensationRisk ? ' ⚠️ risco de condensação' : ''}</small>`);
    if (r.system) parts.push(`<small><b>Sistema (legado):</b> ${esc(r.system)}</small>`);
  }
  if (r.inspector || r.responsible) parts.push(`<small><b>Inspetor:</b> ${esc(r.inspector || r.responsible)}${r.qualification ? ' — ' + esc(r.qualification) : ''}</small>`);
  return parts.join('<br>');
}
function renderType(t) {
  const q = (document.querySelector(`.type-search[data-type="${t.id}"]`)?.value || '').toLowerCase();
  $('#sum-' + t.id).innerHTML = summaryLine(records[t.id]);
  $('#list-' + t.id).innerHTML = records[t.id]
    .filter(r => (r.title + r.location + (r.result || '')).toLowerCase().includes(q))
    .map(r => `<article class="item"><div style="flex:1">
      <b>${esc(r.title)}</b> <span class="badge result-${esc(r.result)}">${esc(r.result || 'Pendente')}</span><br>
      <small>${esc(r.location)} • Executou: ${esc(r.executedBy || r.responsible || '—')}</small><br>
      ${recordDetails(t, r)}
      ${r.notes ? `<br><small>${esc(r.notes)}</small>` : ''}
      ${r.photos && r.photos.length ? `<div class="thumbs">${r.photos.map(src => `<img src="${src}" alt="Foto da inspeção">`).join('')}</div>` : ''}
      ${progressBlock(t.id, r.id, r.progress, r.startDate)}
      <div class="row"><button onclick="laudoRegistro('${t.id}',${r.id})">📄 Laudo</button>
      <button onclick="removerRegistro('${t.id}',${r.id})">Excluir</button></div>
    </div></article>`).join('') || '<p>Nenhuma inspeção cadastrada nesta página ainda.</p>';
}
window.removerRegistro = (type, id) => { records[type] = records[type].filter(x => x.id !== id); save(); renderAll(); };
window.laudoRegistro = (type, id) => {
  const t = TYPES.find(x => x.id === type), r = records[type].find(x => x.id === id);
  const details = [];
  t.fields.forEach(f => { if (r[f.name] !== '' && r[f.name] != null) details.push(`${f.label}: ${r[f.name]}`); });
  if (type === 'espessura') details.push(`Perda de espessura: ${C.thicknessLoss(r.nominal, r.measured)}%`);
  if (type === 'pintura') {
    C.dftByCoat(r).forEach(x => details.push(`DFT ${x.coat}: mín ${x.stats.min} µm | máx ${x.stats.max} µm | média ${x.stats.avg} µm (${x.stats.count} leituras: ${x.stats.readings.join(', ')})`));
    const env = C.environmentSummary(r);
    if (env.spread != null) details.push(`Temperatura do aço − ponto de orvalho: ${env.spread} °C${env.condensationRisk ? ' — risco de condensação' : ''}`);
    if (r.system) details.push(`Sistema (registro legado): ${r.system}`);
  }
  details.push(`Evidências fotográficas: ${(r.photos || []).length} foto(s) anexada(s)`);
  $('#reportText').textContent = C.technicalReportText({ typeTitle: t.title, record: r,
    dateStr: new Date().toLocaleDateString('pt-BR'), startDateStr: fmtData(r.startDate), details });
  showReportPhotos(r.photos || []);
  $('#reportDlg').showModal();
};
function showReportPhotos(photos) {
  const img = $('#reportImg'); img.style.display = 'none';
  $('#reportPhotos').innerHTML = (photos || []).map(src => `<img src="${src}" alt="Evidência fotográfica">`).join('');
}
function readPhotos(fileList) {
  const files = [...(fileList || [])].filter(f => f && f.size);
  return Promise.all(files.map(f => new Promise(res => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(''); r.readAsDataURL(f);
  }))).then(list => list.filter(Boolean));
}
document.querySelectorAll('.type-form').forEach(form => {
  form.onsubmit = e => {
    e.preventDefault();
    const t = TYPES.find(x => x.id === form.dataset.type), f = new FormData(form);
    const r = { id: Date.now(), title: f.get('title'), location: f.get('location'),
      startDate: f.get('startDate') || hoje(), progress: C.clampProgress(f.get('progress')),
      result: f.get('result'), notes: f.get('notes'),
      inspector: f.get('inspector'), qualification: f.get('qualification'), procedure: f.get('procedure'),
      acceptanceCriteria: f.get('acceptanceCriteria'), requestedBy: f.get('requestedBy'),
      executedBy: f.get('executedBy'), responsible: f.get('executedBy'),
      verifiedBy: f.get('verifiedBy'), approvedBy: f.get('approvedBy'), conclusion: f.get('conclusion') };
    t.fields.forEach(fd => { const v = f.get(fd.name); r[fd.name] = fd.type === 'number' ? (v === '' ? '' : Number(v)) : v; });
    readPhotos(form.querySelector('[name=photos]').files).then(photos => {
      r.photos = photos;
      records[t.id].unshift(r); save(); renderAll();
      form.reset(); form.querySelector('[name=startDate]').value = hoje();
      form.querySelector('[name=inspector]').value = 'Iran Vilacas';
      form.querySelector('[name=executedBy]').value = 'Iran Vilacas';
    });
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
  const sc = C.riskScore(e), lv = C.riskLevel(sc);
  $('#reportText').textContent = C.technicalReportText({ typeTitle: 'Inspeção de Equipamentos',
    record: { ...e, title: e.name, tag: e.name, result: lv.label + ' · score ' + sc + '/100' },
    dateStr: new Date().toLocaleDateString('pt-BR'), startDateStr: fmtData(e.startDate),
    details: [`Tipo: ${e.type} | Ambiente: ${e.environment}`, `Corrosão (0-10): ${e.corrosion}`,
      `Espessura restante (%): ${e.thickness}`, `Score de risco: ${sc}/100 — ${lv.label}`,
      `Recomendação: ${lv.action}`, `Evidências fotográficas: ${e.photo ? 1 : 0} foto(s)`] });
  showReportPhotos(e.photo ? [e.photo] : []);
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
      startDate: f.get('startDate') || hoje(), progress: C.clampProgress(f.get('progress')),
      inspector: f.get('inspector'), qualification: f.get('qualification'), procedure: f.get('procedure'),
      acceptanceCriteria: f.get('acceptanceCriteria'), requestedBy: f.get('requestedBy'),
      executedBy: f.get('executedBy'), responsible: f.get('executedBy'),
      verifiedBy: f.get('verifiedBy'), approvedBy: f.get('approvedBy'), conclusion: f.get('conclusion') });
    save(); renderAll(); e.target.reset();
    $('#corrOut').textContent = 4; $('#progOut').textContent = '0%';
    document.querySelector('#form [name=startDate]').value = hoje();
  };
  const file = f.get('photo');
  if (file && file.size) { const r = new FileReader(); r.onload = () => add(r.result); r.readAsDataURL(file); } else add('');
};


/* ---------- Não conformidades ---------- */
function renderNC() {
  const el = $('#ncList'); if (!el) return;
  const sum = C.ncSummary(nonconformities, hoje());
  $('#ncKpis').innerHTML = [['Abertas', sum.open], ['Encerradas', sum.closed], ['Vencidas (abertas)', sum.overdue], ['Total', sum.total]]
    .map(x => `<div class="kpi"><b>${x[1]}</b><small>${x[0]}</small></div>`).join('');
  const q = ($('#ncSearch')?.value || '').toLowerCase();
  el.innerHTML = nonconformities
    .filter(x => (x.title + x.related + x.responsible + x.status).toLowerCase().includes(q))
    .map(x => {
      const overdue = x.status !== 'Encerrada' && x.deadline && x.deadline < hoje();
      return `<article class="item"><div style="flex:1">
      <b>${esc(x.title)}</b> <span class="badge ${x.status === 'Encerrada' ? 'Concluída' : 'result-Reprovado'}">${esc(x.status)}</span>
      ${overdue ? '<span class="badge Crítico">Vencida</span>' : ''}<br>
      <small>${esc(x.related || '—')} • ${esc(x.classification || '')} • Responsável: ${esc(x.responsible || '—')} • Prazo: ${fmtData(x.deadline)}</small><br>
      <small><b>Descrição:</b> ${esc(x.description || '—')}</small><br>
      <small><b>Ação corretiva:</b> ${esc(x.action || '—')}</small>
      ${x.closureProof ? `<br><small><b>Comprovação:</b> ${esc(x.closureProof)}</small>` : ''}
      ${x.closureApproval ? `<br><small><b>Aprovação do encerramento:</b> ${esc(x.closureApproval)}</small>` : ''}
      ${x.photo ? `<div class="thumbs"><img src="${x.photo}" alt="Evidência da não conformidade"></div>` : ''}
      <div class="row"><button onclick="toggleNC(${x.id})">${x.status === 'Encerrada' ? 'Reabrir' : 'Encerrar'}</button>
      <button onclick="removerNC(${x.id})">Excluir</button></div></div></article>`;
    }).join('') || '<p>Nenhuma não conformidade cadastrada.</p>';
}
window.toggleNC = id => {
  const x = nonconformities.find(n => n.id === id); if (!x) return;
  x.status = x.status === 'Encerrada' ? 'Aberta' : 'Encerrada'; save(); renderAll();
};
window.removerNC = id => { nonconformities = nonconformities.filter(x => x.id !== id); save(); renderAll(); };
const ncForm = $('#ncForm');
if (ncForm) ncForm.onsubmit = e => {
  e.preventDefault(); const f = new FormData(e.target);
  readPhotos(e.target.querySelector('[name=photo]').files).then(photos => {
    nonconformities.unshift({ id: Date.now(), title: f.get('title'), related: f.get('related'),
      classification: f.get('classification'), description: f.get('description'),
      responsible: f.get('responsible'), deadline: f.get('deadline'), action: f.get('action'),
      status: f.get('status'), closureProof: f.get('closureProof'),
      closureApproval: f.get('closureApproval'), photo: photos[0] || '' });
    save(); renderAll(); e.target.reset();
    e.target.querySelector('[name=responsible]').value = 'Iran Vilacas';
  });
};
const ncSearch = $('#ncSearch'); if (ncSearch) ncSearch.oninput = renderNC;

/* ---------- Backup JSON ---------- */
const exportBtn = $('#exportBtn');
if (exportBtn) exportBtn.onclick = () => {
  const backup = C.makeBackup({ equipments: items, records, nonconformities });
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'inspecao-industrial-backup-' + hoje() + '.json';
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $('#backupMsg').textContent = 'Backup exportado em JSON.';
};
const importFile = $('#importFile');
if (importFile) importFile.onchange = () => {
  const file = importFile.files[0]; if (!file) return;
  file.text().then(text => {
    const data = C.parseBackup(text);
    if (!confirm('Importar backup e substituir os dados atuais deste navegador?')) return;
    items = data.equipments; records = data.records; nonconformities = data.nonconformities;
    GENERIC.forEach(t => { if (!Array.isArray(records[t.id])) records[t.id] = []; });
    save(); renderAll();
    $('#backupMsg').textContent = 'Backup importado com sucesso.';
  }).catch(err => { $('#backupMsg').textContent = 'Erro ao importar: ' + err.message; })
    .finally(() => { importFile.value = ''; });
};

/* ---------- Visão geral ---------- */
function renderGeral() {
  const byType = { equipamentos: items, ...records };
  const all = C.overallProgress(byType), s = C.summary(items);
  $('#kpis').innerHTML = [['Inspeções (todas)', all.total], ['Em andamento', all.running],
    ['Concluídas', all.done], ['Avanço médio', all.avgProgress + '%'],
    ['Equipamentos críticos', s.critical], ['Score médio', s.avgScore + '/100'],
    ['Não conformidades abertas', C.ncSummary(nonconformities, hoje()).open],
    ['Não conformidades vencidas', C.ncSummary(nonconformities, hoje()).overdue]]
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
function renderAll() { renderGeral(); renderEquip(); GENERIC.forEach(renderType); renderNC(); }
$('#printBtn').onclick = () => window.print();
renderAll(); showPage();
