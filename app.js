'use strict';
const KEY='afterlight-release-desk-v1';
const statuses=['Planned','In production','Scheduled','Released'];
const samples=[
{id:'demo-1',title:'Night Signal',kind:'Music',date:'2026-12-18',status:'Released',owner:'Mira Vale',notes:'Sample: master and cover delivered.',color:1},
{id:'demo-2',title:'A Quiet Orbit',kind:'Film',date:'2026-12-23',status:'Released',owner:'Studio Afterlight',notes:'Sample: short film.',color:4},
{id:'demo-3',title:'Golden Static',kind:'Music',date:'2027-01-08',status:'Scheduled',owner:'Sora Lane',notes:'Sample: release assets ready.',color:2},
{id:'demo-4',title:'The Last Frame',kind:'Film',date:'2027-01-15',status:'In production',owner:'Atlas Studio',notes:'Sample: sound and title cards in progress.',color:5},
{id:'demo-5',title:'Soft Gravity',kind:'Music',date:'2027-01-22',status:'Planned',owner:'Ellis North',notes:'Sample: artwork and metadata to plan.',color:3},
{id:'demo-6',title:'Glass Horizon',kind:'Film',date:'2027-02-03',status:'Scheduled',owner:'Studio Afterlight',notes:'Sample: premiere date confirmed.',color:0}
];
const clone=a=>a.map(x=>({...x}));
function valid(x){return x&&typeof x.id==='string'&&typeof x.title==='string'&&x.title.trim()&&['Music','Film'].includes(x.kind)&&statuses.includes(x.status)&&typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&typeof x.owner==='string'&&typeof x.notes==='string';}
function load(){try{const item=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(item)&&item.every(valid))return item;}catch{}return clone(samples);}
function localDay(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function formatDate(s){return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s+'T00:00:00Z'));}
function filterReleases(items,{view='all',query='',kind='all',status='all',sort='soon',today=localDay()}={}){
const q=query.trim().toLowerCase();
return items.filter(r=>(view==='all'||(view==='upcoming'?r.date>=today:r.date<today))&&(kind==='all'||r.kind===kind)&&(status==='all'||r.status===status)&&(!q||[r.title,r.owner,r.kind,r.status,r.notes].join(' ').toLowerCase().includes(q))).sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):sort==='recent'?b.date.localeCompare(a.date)||a.title.localeCompare(b.title):a.date.localeCompare(b.date)||a.title.localeCompare(b.title));}
function stats(items){return {total:items.length,planned:items.filter(r=>r.status==='Planned'||r.status==='In production').length,scheduled:items.filter(r=>r.status==='Scheduled').length,released:items.filter(r=>r.status==='Released').length};}
function safeCSV(v){let s=String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(items){return ['Title,Type,Release date,Status,Artist or director,Notes',...items.map(r=>[r.title,r.kind,r.date,r.status,r.owner,r.notes].map(safeCSV).join(','))].join('\r\n');}
if(typeof module!=='undefined')module.exports={filterReleases,stats,formatDate,csv,samples,valid};
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id),rows=$('rows'),form=$('release-form'),dlg=$('release-dialog'),delDlg=$('delete-dialog');
let releases=load(),view='all',currentId=null,toastTimer;
function notify(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3200);}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(releases));return true;}catch{notify('Changes are in memory only; local storage is unavailable.');return false;}}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
function visible(){return filterReleases(releases,{view,query:$('search').value,kind:$('kind-filter').value,status:$('status-filter').value,sort:$('sort-filter').value});}
function render(){
const s=stats(releases);$('total-count').textContent=s.total;$('planned-count').textContent=s.planned;$('scheduled-count').textContent=s.scheduled;$('released-count').textContent=s.released;
const list=visible();$('count-label').textContent='Showing '+list.length+' of '+releases.length+' releases';$('empty').hidden=list.length!==0;rows.replaceChildren();
for(const r of list){const row=el('div','release-row');row.setAttribute('role','row');const title=el('div','release-title');title.setAttribute('role','cell');const cover=el('div','cover c'+(Number(r.color)%6||0));cover.setAttribute('aria-hidden','true');cover.append(el('span','',r.kind==='Music'?'♫':'◈'));const words=el('div');words.style.minWidth='0';words.append(el('strong','',r.title),el('small','',r.owner||'Studio release'));title.append(cover,words);
const type=el('div','type');type.setAttribute('role','cell');const glyph=el('span','type-glyph',r.kind==='Music'?'♫':'▣');glyph.setAttribute('aria-hidden','true');type.append(glyph,el('span','',r.kind));const date=el('div','release-date',formatDate(r.date));date.setAttribute('role','cell');
const state=el('div','status-cell');state.setAttribute('role','cell');state.append(el('span','badge '+r.status.replaceAll(' ','-'),r.status));const action=el('div','actions');action.setAttribute('role','cell');const edit=el('button','icon-button','⋯');edit.type='button';edit.setAttribute('aria-label','Edit '+r.title);edit.addEventListener('click',()=>openDialog(r));action.append(edit);row.append(title,type,date,state,action);rows.append(row);}
}
function setView(v){view=v;document.querySelectorAll('.segment').forEach(b=>{const match=b.dataset.view===v;b.classList.toggle('selected',match);b.setAttribute('aria-pressed',String(match));});render();}
function reset(){['search','kind-filter','status-filter','sort-filter'].forEach(id=>$(id).value=id==='search'?'':id==='sort-filter'?'soon':'all');setView('all');}
function openDialog(r){currentId=r?.id??null;$('dialog-heading').textContent=r?'Edit release':'New release';$('title-input').value=r?.title??'';$('type-input').value=r?.kind??'Music';$('date-input').value=r?.date??localDay();$('status-input').value=r?.status??'Planned';$('owner-input').value=r?.owner??'';$('notes-input').value=r?.notes??'';$('delete-btn').hidden=!r;dlg.showModal();$('title-input').focus();}
function close(){dlg.close();}
form.addEventListener('submit',event=>{event.preventDefault();const title=$('title-input').value.trim();if(!title){$('title-input').setCustomValidity('Please enter a title.');$('title-input').reportValidity();return;}const prev=releases.find(r=>r.id===currentId),r={id:currentId??(globalThis.crypto?.randomUUID?.()??String(Date.now())+Math.random()),title,kind:$('type-input').value,date:$('date-input').value,status:$('status-input').value,owner:$('owner-input').value.trim(),notes:$('notes-input').value.trim(),color:prev?.color??releases.length%6};if(!valid(r))return;releases=prev?releases.map(item=>item.id===r.id?r:item):[...releases,r];const saved=persist();close();reset();if(saved)notify(prev?'Release updated.':'Release added.');});
$('title-input').addEventListener('input',()=> $('title-input').setCustomValidity(''));
$('new-btn').addEventListener('click',()=>openDialog());$('close-dialog').addEventListener('click',close);$('cancel-dialog').addEventListener('click',close);
$('delete-btn').addEventListener('click',()=>delDlg.showModal());
delDlg.addEventListener('close',()=>{if(delDlg.returnValue==='delete'&&currentId){releases=releases.filter(r=>r.id!==currentId);const saved=persist();close();render();if(saved)notify('Release deleted.');}delDlg.returnValue='';});
document.querySelectorAll('.segment').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$('search').addEventListener('input',render);['kind-filter','status-filter','sort-filter'].forEach(id=>$(id).addEventListener('change',render));$('reset-btn').addEventListener('click',reset);
$('export-btn').addEventListener('click',()=>{const file=new Blob(['\uFEFF'+csv(releases)],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='afterlight-releases.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);notify('Release list exported.');});
render();
}
