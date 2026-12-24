import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
const [project,owner]=process.argv.slice(2);
if(!/^appgprj_[a-zA-Z0-9]+$/.test(project??'')||!/^\S+@\S+\.\S+$/.test(owner??''))throw Error('Usage: npm run build:sites -- PROJECT_ID OWNER_EMAIL');
const code=await readFile('worker/index.js','utf8');
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});await mkdir('dist/drizzle',{recursive:true});
await writeFile('dist/server/index.js',code.replace('const sitesOwner = null;', 'const sitesOwner = '+JSON.stringify(owner.toLowerCase())+';'));
await writeFile('dist/.openai/hosting.json',JSON.stringify({project_id:project,capabilities:['mcp'],d1:'DB',r2:null}));
await copyFile('drizzle/0000_inbox.sql','dist/drizzle/0000_inbox.sql');
console.log('Built private Sites artifact. Do NOT publish it publicly or commit dist/.');
