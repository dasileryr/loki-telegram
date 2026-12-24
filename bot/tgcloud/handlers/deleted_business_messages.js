import { config, forward } from '../lib/bridge.js';
export default async function(update){
 const c=await config();if(!c?.owner||!c.connection||update.business_connection_id!==c.connection||update.chat?.type!=='private')return;
 for(const id of update.message_ids??[])await forward({event_type:'business',chat_id:String(update.chat.id),message_id:String(id),deleted:true});
}
