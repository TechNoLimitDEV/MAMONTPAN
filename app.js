'use strict';
const $=id=>document.getElementById(id);
const group=new URLSearchParams(location.search).get('group');
const valid=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,39}$/.test(s);
const status=s=>{$('status').textContent=s;};
let stats=[];
const link=id=>{const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('group',id);return u.href;};
async function api(path,method='GET',body,admin=false){
 const base=(window.STUDY_API||'').replace(/\/$/,'');
 if(!base)throw Error('Сначала настройте адрес API в config.js.');
 const headers={};if(body!==undefined)headers['Content-Type']='application/json';
 if(admin){if(!$('secret').value)throw Error('Введите секрет организатора.');headers.Authorization='Bearer '+$('secret').value;}
 const r=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),credentials:'omit',cache:'no-store'});
 const data=await r.json();if(!r.ok)throw Error(data.error||'Ошибка сервера');return data;
}
function act(fn){return async e=>{const b=e.currentTarget;b.disabled=true;try{await fn();}catch(err){status(err.message);}finally{b.disabled=false;}};}
function render(){ $('rows').replaceChildren(); $('total').textContent=stats.reduce((n,r)=>n+Number(r.count),0); for(const r of stats){const tr=document.createElement('tr');for(const v of [r.id,r.count]){const td=document.createElement('td');td.textContent=v;tr.append(td);}const td=document.createElement('td'),a=document.createElement('a');a.href=link(r.id);a.textContent='Открыть';td.append(a);tr.append(td);$('rows').append(tr);}}
async function refresh(){stats=(await api('/groups','GET',undefined,true)).groups;render();status('Статистика обновлена.');}
if(group!==null){$('participant').hidden=false;$('groupName').textContent=valid(group)?group:'Некорректный код';const key='study-confirmed:'+group;let done=false,busy=false;try{done=localStorage.getItem(key)==='yes';}catch{};function sync(){$('confirm').disabled=busy||done||!valid(group)||!$('consent').checked;}
$('consent').addEventListener('change',sync);sync();if(done)status('В этом браузере участие уже подтверждено.');
$('confirm').addEventListener('click',async()=>{if(busy||done||!$('consent').checked||!valid(group))return;busy=true;sync();try{await api('/confirm','POST',{group,consent:true});done=true;try{localStorage.setItem(key,'yes');}catch{}status('Спасибо! Подтверждение записано.');}catch(err){status(err.message);}finally{busy=false;sync();}});
}else{$('admin').hidden=false;$('refresh').addEventListener('click',act(refresh));$('create').addEventListener('click',act(async()=>{const id=$('group').value.trim();if(!valid(id))throw Error('Допустимы строчные латинские буквы, цифры и дефис.');await api('/groups','POST',{id},true);$('url').value=link(id);await refresh();status('Группа готова.');}));$('copy').addEventListener('click',act(async()=>{if(!$('url').value)throw Error('Сначала создайте группу.');await navigator.clipboard.writeText($('url').value);status('Ссылка скопирована.');}));$('csv').addEventListener('click',act(async()=>{await refresh();const blob=new Blob(['\ufeffgroup,confirmations\n'+stats.map(r=>r.id+','+r.count).join('\n')],{type:'text/csv;charset=utf-8'});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download='study-statistics.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}));}