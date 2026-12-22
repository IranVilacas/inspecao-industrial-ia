const seed=[
{id:1,name:'Vaso V-101',type:'Vaso de pressão',location:'Plataforma — convés principal',environment:'offshore',corrosion:8,thickness:62,ageYears:11,coating:'danificado',notes:'Pitting e descascamento da pintura.',photo:''},
{id:2,name:'Tanque T-204',type:'Tanque',location:'Terminal terrestre',environment:'terrestre',corrosion:3,thickness:90,ageYears:6,coating:'integro',notes:'Corrosão superficial leve.',photo:''},
{id:3,name:'Tubulação L-88',type:'Tubulação',location:'Área de processo',environment:'quimico',corrosion:6,thickness:74,ageYears:9,coating:'danificado',notes:'Suportes com oxidação avançada.',photo:''}];
let items;try{items=JSON.parse(localStorage.getItem('inspecaoIA'))||seed}catch(e){items=seed}
const $=s=>document.querySelector(s), C=window.InspecaoCore;
function save(){try{localStorage.setItem('inspecaoIA',JSON.stringify(items))}catch(e){}}
function render(){
 const s=C.summary(items);
 $('#kpis').innerHTML=[['Equipamentos',s.total],['Críticos',s.critical],['Risco alto',s.high],['Score médio',s.avgScore+'/100']]
  .map(x=>`<div class="kpi"><b>${x[1]}</b><small>${x[0]}</small></div>`).join('');
 const al=C.alerts(items);
 $('#alerts').innerHTML=al.length?al.map(a=>`<li><b>${a.name}</b> — score ${a.score} <span class="badge ${a.level}">${a.level}</span></li>`).join(''):'<li>Nenhum alerta alto/crítico 🎉</li>';
 const q=($('#search').value||'').toLowerCase();
 $('#list').innerHTML=items.filter(e=>(e.name+e.type+e.location).toLowerCase().includes(q)).map(e=>{
  const sc=C.riskScore(e),lv=C.riskLevel(sc);
  return `<article class="item">${e.photo?`<img src="${e.photo}" alt="foto">`:'<img alt="">'}<div style="flex:1">
  <b>${e.name}</b> <span class="badge ${lv.label}">${lv.label} · ${sc}</span><br><small>${e.type} • ${e.location}</small>
  <div class="bar"><i style="width:${sc}%"></i></div><small>${lv.action}</small>
  <div class="row"><button onclick="laudo(${e.id})">📄 Laudo</button><button onclick="remover(${e.id})">Excluir</button></div></div></article>`}).join('')||'<p>Nada encontrado.</p>';
}
window.laudo=id=>{const e=items.find(x=>x.id===id);$('#reportText').textContent=C.reportText(e,new Date().toLocaleDateString('pt-BR'));
 const img=$('#reportImg');img.src=e.photo||'';img.style.display=e.photo?'block':'none';$('#reportDlg').showModal()};
window.remover=id=>{items=items.filter(x=>x.id!==id);save();render()};
$('#search').oninput=render;
document.querySelector('[name=corrosion]').oninput=e=>$('#corrOut').textContent=e.target.value;
$('#printBtn').onclick=()=>window.print();
$('#form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
 const add=photo=>{items.unshift({id:Date.now(),name:f.get('name'),type:f.get('type'),location:f.get('location'),
  environment:f.get('environment'),corrosion:+f.get('corrosion'),thickness:+f.get('thickness'),ageYears:+f.get('ageYears'),
  coating:f.get('coating'),notes:f.get('notes'),photo});save();render();e.target.reset();$('#corrOut').textContent=4};
 const file=f.get('photo');
 if(file&&file.size){const r=new FileReader();r.onload=()=>add(r.result);r.readAsDataURL(file)}else add('')};
render();
