import { api, kv } from 'sdk';
import { config, forward } from '../lib/bridge.js';
export default async function (msg){
 if(msg.chat?.type!=='private'||!msg.from?.id)return;
 const c=await config(); if(!c)return;
 const text=typeof msg.text==='string'?msg.text.trim():'';
 if(!c.owner){
   if(c.pairCode && Date.now()<c.pairExpires && text==='/pair '+c.pairCode){const next={...c,owner:msg.from.id};delete next.pairCode;delete next.pairExpires;if(!(await kv.compareAndSwap('loki:config',c,next)).ok)return;await api.sendMessage({chat_id:msg.chat.id,text:'Loki подключён к твоему аккаунту. Отправь /test для проверки. Личные чаты пока не подключены.'});}
   return;
 }
 if(msg.from.id!==c.owner)return;
 if(text==='/start')await api.sendMessage({chat_id:msg.chat.id,text:'Loki Telegram. /test — отправить тестовое событие; /status — состояние. Обычные сообщения здесь не переношу.'});
 if(text==='/status')await api.sendMessage({chat_id:msg.chat.id,text:c.connection?'Выбранные личные чаты подключены.':'Автоматизация личных чатов ещё не подключена.'});
 if(text==='/test'){try{await forward({event_type:'test',chat_id:String(msg.chat.id),message_id:String(msg.message_id),name:'Тест Loki',body:'Проверка соединения Telegram Serverless → Loki MCP',sent_at:msg.date});await api.sendMessage({chat_id:msg.chat.id,text:'Тест передан в приватный MCP-мост.'});}catch{await api.sendMessage({chat_id:msg.chat.id,text:'Мост пока недоступен. Проверь настройки своего моста.'});}}
}
