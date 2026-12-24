import { kv, fetch } from 'sdk';
export const config=()=>kv.get('loki:config');
export async function forward(event){
 const c=await config(); if(!c||!c.url||!c.bearer)return false;
 const res=await fetch(c.url+'/ingest',{method:'POST',headers:{[c.mode==='sites'?'OAI-Sites-Authorization':'Authorization']:'Bearer '+c.bearer,'Content-Type':'application/json'},body:JSON.stringify(event)});
 if(!res.ok)throw Error('Bridge HTTP '+res.status); return true;
}
export async function businessMessage(message){
 const c=await config(); if(!c?.owner || !c?.connection || message.business_connection_id!==c.connection || message.chat?.type!=='private'||message.from?.id===c.owner||message.is_from_offline||message.sender_business_bot)return;
 if(typeof message.text!=='string' || message.text.length>4096)return;
 await forward({event_type:'business',chat_id:String(message.chat.id),message_id:String(message.message_id),name:[message.from?.first_name,message.from?.last_name].filter(Boolean).join(' ').slice(0,100),body:message.text,sent_at:message.date});
}
