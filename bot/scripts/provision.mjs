import { readFile } from 'node:fs/promises';
import { runFunction } from '../node_modules/@tgcloud/cli/src/api/endpoints.js';
import { loadCredentials } from '../node_modules/@tgcloud/cli/src/core/credentials.js';
const x=JSON.parse(await readFile('/dev/stdin','utf8'));
const source=`import {kv,fetch} from 'sdk'; export default async function (x){
 const res=await fetch(x.url+'/ingest',{method:'POST',headers:{[x.mode==='sites'?'OAI-Sites-Authorization':'Authorization']:'Bearer '+x.bearer,'Content-Type':'application/json'},body:JSON.stringify({chat_id:'1',message_id:'1',event_type:'test',name:'Synthetic test',body:'Loki setup test',sent_at:Math.floor(Date.now()/1000)})});
 if(!res.ok)return {http:res.status,ok:false};
 const result=await kv.compareAndSwap('loki:config',null,{url:x.url,bearer:x.bearer,mode:x.mode,pairCode:x.pairCode,pairExpires:Date.now()+3600000});
 return {ok:result.ok===true,alreadyConfigured:result.ok!==true};
}`;
try{
 const r=await runFunction(loadCredentials().token,'tasks/provision',{'tasks/provision':source},x,{});
 const v=r.result;
 console.log(JSON.stringify({ok:v?.ok===true,alreadyConfigured:v?.alreadyConfigured===true,http:v?.http??null}));
 if(!v?.ok)process.exitCode=1;
}catch{console.error('Provision failed. Check Telegram login and bridge configuration.');process.exitCode=1;}
