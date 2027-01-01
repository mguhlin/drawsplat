const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createSetupApp,settings,connectionError}=require('../server/mysql-backend/setup-server');const {createDatabasePool,databaseConfig}=require('../server/mysql-backend/db-config');
function assertPrivate(file) {
  if (process.platform !== 'win32') return assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  const powershell=path.join(process.env.SystemRoot,'System32/WindowsPowerShell/v1.0/powershell.exe');
  require('node:child_process').execFileSync(powershell, ['-NoProfile','-NonInteractive','-Command',`
    $ErrorActionPreference='Stop'
    $acl=[IO.File]::GetAccessControl($env:TEST_FILE)
    $rules=$acl.GetAccessRules($true,$true,[Security.Principal.SecurityIdentifier])
    if (!$acl.AreAccessRulesProtected -or $rules.Count -ne 1 -or
        $rules[0].IdentityReference -ne [Security.Principal.WindowsIdentity]::GetCurrent().User -or
        $rules[0].AccessControlType -ne 'Allow') { throw 'Unexpected file permissions' }
  `], {windowsHide:true,env:{...process.env, TEST_FILE:file}});
}

test('private configuration is owner-only and cannot overwrite an existing file', t => {
  const {createPrivateFile}=require('../server/mysql-backend/private-file');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'private setup '));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const file=path.join(dir,'settings [local].json');
  const text=JSON.stringify({title:'School 🎓',notes:'a'.repeat(10000)});
  createPrivateFile(file,text);
  assertPrivate(file);
  assert.throws(()=>createPrivateFile(file,'changed'));
  assert.equal(fs.readFileSync(file,'utf8'),text);
});
test('first-run wizard validates its key, installs once, stores private credentials and creates an admin',{skip:!process.env.MYSQL_SETUP_TEST_URL},async()=>{
 const db=databaseConfig({MYSQL_URL:process.env.MYSQL_SETUP_TEST_URL}),dir=fs.mkdtempSync(path.join(os.tmpdir(),'drawsplat-setup-')),file=dir+'/config.json',key='integration-only-setup-key-32characters',password='administrator-test-password';
 const pool=createDatabasePool({MYSQL_URL:process.env.MYSQL_SETUP_TEST_URL});const [tables]=await pool.query('SHOW TABLES');if(process.env.MYSQL_SETUP_PREIMPORTED==='true'){
 const [accounts]=await pool.query('SELECT COUNT(*) AS n FROM users');assert.equal(accounts[0].n,0);
 const [migrations]=await pool.query('SELECT name FROM drawsplat_migrations ORDER BY name');assert.deepEqual(migrations.map(r=>r.name).sort(),[...require('../server/mysql-backend/migrate').MIGRATION_FILES].sort());
 const [policy]=await pool.query("SELECT config_json FROM compliance_config WHERE config_key='main'");assert.equal(policy.length,1);
 const [columns]=await pool.query("SHOW COLUMNS FROM classrooms LIKE 'roster_key'");assert.equal(columns.length,1);
 }else assert.equal(tables.length,0,'Use a disposable EMPTY database');
 let completed=false;const listener=createSetupApp({SETUP_TOKEN:key,SETUP_CONFIG_FILE:file,MYSQL_HOST:db.host,MYSQL_PORT:db.port,MYSQL_DATABASE:db.database,MYSQL_USER:db.user,MYSQL_PASSWORD:db.password},()=>completed=true).listen(0,'127.0.0.1');await new Promise(r=>listener.once('listening',r));const base='http://127.0.0.1:'+listener.address().port;
 const post=async body=>{const r=await fetch(base+'/setup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,body:await r.json()};};
 try{
 assert.equal((await post({action:'test',setupKey:'wrong'})).status,403);
 assert.equal((await post({action:'test',setupKey:key})).status,200);assert.equal(fs.existsSync(file),false);
 assert.equal((await post({action:'finish',setupKey:key,adminEmail:'admin@example.test',adminPassword:password})).status,200);
 const cfg=JSON.parse(fs.readFileSync(file));assert.equal(cfg.ROSTER_ONLY,'true');assert.equal(cfg.PUBLIC_REGISTRATION,'false');assertPrivate(file);assert.ok(cfg.DRAWSPLAT_PEPPER.length>=32);
 const [users]=await pool.query('SELECT role,password_hash FROM users');assert.equal(users[0].role,'district_admin');assert.ok(users[0].password_hash);
 assert.equal((await post({action:'test',setupKey:key})).status,409);await new Promise(r=>setTimeout(r,400));assert.ok(completed);
 }finally{await new Promise(r=>listener.close(r));await pool.end();fs.rmSync(dir,{recursive:true});}
});

test('only the server operator can select a MySQL public key file', t => {
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mysql-key-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 const file=path.join(dir,'fixture.pem');
 fs.writeFileSync(file,'fixture-public-key');
 const body={databaseMode:'external',password:'fixture',MYSQL_SERVER_PUBLIC_KEY_FILE:'ignored'};
 assert.equal(settings(body,{}).MYSQL_SERVER_PUBLIC_KEY_FILE,undefined);
 const cfg=settings(body,{MYSQL_SERVER_PUBLIC_KEY_FILE:file});
 assert.equal(databaseConfig(cfg).serverPublicKey,'fixture-public-key');
 assert.equal(databaseConfig(cfg).allowPublicKeyRetrieval,undefined);
});
test('bundled mode rejects all browser overrides while external mode remains explicit',()=>{
 const env={MYSQL_HOST:'db',MYSQL_DATABASE:'drawsplat',MYSQL_USER:'generated',MYSQL_PASSWORD:'private-server-password'};
 const overrides={databaseMode:'bundled',host:'wrong-host',database:'wrong-db',username:'wrong-user',password:'wrong-password',ssl:true,ca:'wrong-ca'};
 const cfg=settings(overrides,env);assert.equal(cfg.MYSQL_USER,env.MYSQL_USER);assert.equal(cfg.MYSQL_PASSWORD,env.MYSQL_PASSWORD);assert.equal(cfg.MYSQL_HOST,'db');assert.equal(cfg.MYSQL_SSL,'false');assert.equal(cfg.MYSQL_SSL_CA,undefined);
 assert.equal(settings({...overrides,databaseMode:'external'},env).MYSQL_USER,'wrong-user');assert.throws(()=>settings({databaseMode:'unknown'},env));assert.throws(()=>settings({databaseMode:'bundled'},{}));
 assert.match(connectionError({code:'ER_ACCESS_DENIED_ERROR',message:'secret-password'},'bundled'),/Browser database fields were ignored/);assert.ok(!connectionError({code:'UNKNOWN',message:'secret-password'},'external').includes('secret-password'));
});
