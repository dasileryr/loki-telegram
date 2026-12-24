import { kv } from 'sdk';
import { config } from '../lib/bridge.js';
export default async function(connection){
 const c=await config(); if(!c?.owner||connection.user?.id!==c.owner)return;
 if(connection.is_enabled){c.connection=connection.id;await kv.set('loki:config',c);}
 else if(c.connection===connection.id){delete c.connection;await kv.set('loki:config',c);}
}
