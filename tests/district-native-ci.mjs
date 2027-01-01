// Run native Node/Caddy processes against a disposable MariaDB/MySQL database.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import crypto from 'node:crypto';import net from 'node:net';import assert from 'node:assert/strict';import {spawn,execFileSync} from 'node:child_process';
const caddy=process.env.NATIVE_TEST_CADDY;if(!caddy)throw Error('Set NATIVE_TEST_CADDY to a Caddy 2 binary.');
const root=process.cwd(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'drawsplat native-check-'));
let database,drop,api,gateway;
const freePort=()=>new Promise(resolve=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
const stop=async child=>{if(!child||child.exitCode!==null)return;child.kill('SIGTERM');await Promise.race([new Promise(r=>child.once('exit',r)),new Promise(r=>setTimeout(r,3000))]);if(child.exitCode===null)child.kill('SIGKILL');};
try{
 if(process.env.NATIVE_TEST_DATABASE_CONFIG){database=JSON.parse(fs.readFileSync(process.env.NATIVE_TEST_DATABASE_CONFIG));}
 else{
  const args=['compose','--env-file','selfhost/district/.env','-f','selfhost/district/compose.yml'];const container=execFileSync('docker',[...args,'ps','-q','db'],{encoding:'utf8'}).trim();const host=execFileSync('docker',['inspect','-f','{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}',container],{encoding:'utf8'}).trim();
  const suffix=crypto.randomBytes(6).toString('hex'),name='native_check_'+suffix,user='native_'+suffix,password=crypto.randomBytes(24).toString('hex');
  const sql=commands=>execFileSync('docker',[...args,'exec','-T','db','sh','-c','export MYSQL_PWD="$MYSQL_ROOT_PASSWORD"; if command -v mariadb >/dev/null; then client=mariadb; else client=mysql; fi; "$client" -uroot'],{input:commands,stdio:['pipe','pipe','pipe']});
  sql(`CREATE DATABASE ${name} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; CREATE USER '${user}'@'%' IDENTIFIED BY '${password}'; GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON ${name}.* TO '${user}'@'%';`);
  drop=()=>sql(`DROP DATABASE ${name}; DROP USER '${user}'@'%';`);database={host,port:3306,database:name,username:user,password,engine:/^DB_IMAGE=mysql:/m.test(fs.readFileSync('selfhost/district/.env','utf8'))?'mysql':'mariadb'};
  if (database.engine === 'mysql') {
   // Provision the disposable server's public key through Docker, outside the DB connection.
   const keyFile=path.join(dir,'mysql-public.pem');
   const publicKey=execFileSync('docker',[...args,'exec','-T','db','cat','/var/lib/mysql/public_key.pem']);
   assert.equal(crypto.createPublicKey(publicKey).asymmetricKeyType,'rsa');
   fs.writeFileSync(keyFile,publicKey,{flag:'wx'});
   process.env.MYSQL_SERVER_PUBLIC_KEY_FILE=keyFile;
  }
 }
 for(const name of execFileSync('git',['ls-files','server/mysql-backend'],{encoding:'utf8'}).trim().split('\n')){if(!name)continue;fs.mkdirSync(path.dirname(path.join(dir,name)),{recursive:true});fs.copyFileSync(path.join(root,name),path.join(dir,name));}
 // Combined launcher installs dependencies into the disposable copy.
 for(const name of ['selfhost/district/components.js','selfhost/district/prepare-native.js','selfhost/district/run-native.js','selfhost/district/start-native.js','selfhost/district/Caddyfile','data/drawsplat-tools.json','_headers','start-here.html']){fs.mkdirSync(path.dirname(path.join(dir,name)),{recursive:true});fs.copyFileSync(path.join(root,name),path.join(dir,name));}
 for(const name of ['app/whiteboard.html','splatworks/gridsplat/index.html','splatworks/showsplat/index.html','solutions/videosplat/index.html']){fs.mkdirSync(path.dirname(path.join(dir,name)),{recursive:true});fs.writeFileSync(path.join(dir,name),'<!doctype html><title>Native gateway test</title>');}
 const planFile=path.join(dir,'drawsplat-district-plan.json');const plan={version:1,components:['whiteboard','gridsplat','videosplat'],database:database.engine||'mariadb',domain:'',hosting:'native'};fs.writeFileSync(planFile,JSON.stringify(plan));
 const apiPort=await freePort(),webPort=await freePort();const prepare=()=>execFileSync(process.execPath,['selfhost/district/prepare-native.js','--api-port',String(apiPort),'--web-port',String(webPort)],{cwd:dir,stdio:'pipe'});prepare();
 const settingsFile=path.join(dir,'selfhost/district/native-private/settings.json'),settings=JSON.parse(fs.readFileSync(settingsFile));const config=path.join(dir,'selfhost/district/native-web/Caddyfile');execFileSync(caddy,['validate','--config',config,'--adapter','caddyfile'],{stdio:'pipe'});
 const launch=()=>spawn(process.execPath,['selfhost/district/start-native.js'],{cwd:dir,stdio:'pipe',env:{...process.env,DRAWSPLAT_CADDY:caddy,DRAWSPLAT_NO_OPEN:'1',XDG_DATA_HOME:path.join(dir,'caddy-data'),XDG_CONFIG_HOME:path.join(dir,'caddy-config')}});api=launch();
 let logs='';for(const process of [api])for(const stream of [process.stdout,process.stderr])stream.on('data',chunk=>{logs+=chunk.toString();});
 const origin='http://localhost:'+webPort,base=origin+'/api/drawsplat/mysql';
 async function wait(url){for(let i=0;i<100;i++){try{if((await fetch(url)).ok)return;}catch{}await new Promise(r=>setTimeout(r,300));}throw Error('Native service did not become ready: '+url+'; check process status '+api.exitCode);}
 async function request(url,body,token){const response=await fetch(url,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:response.status,data:await response.json()};}
 await wait(origin+'/setup');assert.equal((await fetch(origin+'/start-here.html')).status,200);assert.equal((await fetch(origin+'/selfhost/district/native-private/settings.json')).status,404);assert.equal((await fetch(origin+'/server/mysql-backend/server.js')).status,404);assert.equal((await fetch(origin+'/splatworks/showsplat/')).status,404);assert.equal((await fetch(origin+'/splatworks/gridsplat/')).status,200);assert.equal((await fetch(origin+'/solutions/videosplat/')).headers.get('cross-origin-embedder-policy'),'require-corp');
 const password=crypto.randomBytes(20).toString('hex');const setup={...database,setupKey:settings.setupToken,adminEmail:'native-admin@example.test',adminPassword:password};assert.equal((await request(origin+'/setup',{...setup,action:'test'})).status,200);assert.equal((await request(origin+'/setup',{...setup,action:'finish'})).status,200);await wait(base+'/health');
 const login=async()=>{const response=await request(base+'/auth/login',{email:setup.adminEmail,password});assert.equal(response.status,200);return response.data.token;};const token=await login();const rows=[{teacher_email:'native-teacher@example.test',class_name:'Native classroom',student_email:'native-student@example.test'}];assert.equal((await request(base+'/district/roster',{rows},token)).data.classesCreated,1);
 assert.equal((await request(base+'/auth/register',{email:'unknown@example.test',password})).status,403);const before=fs.readFileSync(path.join(dir,'selfhost/district/native-private/config.json'),'utf8');
 plan.components.push('showsplat');fs.writeFileSync(planFile,JSON.stringify(plan));prepare();assert.equal(JSON.parse(fs.readFileSync(settingsFile)).setupToken,settings.setupToken);assert.equal(fs.readFileSync(path.join(dir,'selfhost/district/native-private/config.json'),'utf8'),before);await stop(api);api=launch();for(const stream of [api.stdout,api.stderr])stream.resume();await wait(origin+'/start-here.html');await wait(base+'/health');assert.equal((await fetch(origin+'/splatworks/showsplat/')).status,200);assert.equal((await request(base+'/district/roster',null,await login())).data.classes.length,1);
 console.log('Combined native launcher passed: first-run setup, supervised restart, admin login, classrooms, private files, component routes, media headers and rerun preservation.');
}finally{await stop(api);await stop(gateway);if(drop)drop();fs.rmSync(dir,{recursive:true,force:true});}
