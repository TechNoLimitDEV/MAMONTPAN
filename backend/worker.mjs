const valid=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,39}$/.test(s);
export default {async fetch(request,env){
 const origin=request.headers.get('Origin');
 const cors={'Access-Control-Allow-Origin':env.SITE_ORIGIN,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Cache-Control':'no-store','Vary':'Origin'};
 const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,'Content-Type':'application/json; charset=utf-8'}});
 if(origin!==env.SITE_ORIGIN)return json({error:'Origin not allowed'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 const path=new URL(request.url).pathname;
 const admin=Boolean(env.ADMIN_SECRET)&&request.headers.get('Authorization')==='Bearer '+env.ADMIN_SECRET;
 try{
 if(path==='/groups'&&['GET','POST'].includes(request.method)){
  if(!admin)return json({error:'Неверный секрет организатора'},401);
  if(request.method==='GET'){const {results}=await env.DB.prepare('SELECT id, count FROM groups ORDER BY id').all();return json({groups:results});}
  const {id}=await request.json();if(!valid(id))return json({error:'Некорректный код'},400);
  await env.DB.prepare('INSERT OR IGNORE INTO groups (id,count) VALUES (?,0)').bind(id).run();return json({ok:true});
 }
 if(path==='/confirm'&&request.method==='POST'){
  const {group,consent}=await request.json();if(!valid(group)||consent!==true)return json({error:'Требуется согласие и корректная группа'},400);
  const result=await env.DB.prepare('UPDATE groups SET count=count+1 WHERE id=?').bind(group).run();if(!result.meta.changes)return json({error:'Группа не найдена'},404);return json({ok:true});
 }
 return json({error:'Не найдено'},404);
 }catch{return json({error:'Ошибка обработки запроса'},500);}
}};