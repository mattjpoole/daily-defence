const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {tmpdir}=require('node:os')
const {execFileSync}=require('node:child_process')
const {stamp,productionHtml}=require('../scripts/version.cjs')
const html=fs.readFileSync('index.html','utf8')
const sha='abcdef0123456789'.repeat(2)+'01234567'

test('the footer version increases across UTC midnight even on a rebuild of the same commit',()=>{
 const first=stamp(html,sha,new Date('2026-12-31T23:59:59Z'))
 const second=stamp(html,sha,new Date('2027-01-01T00:00:00Z'))
 assert.match(first,/v2026\.12\.31\.235959 · abcdef0/)
 assert.match(second,/v2027\.01\.01\.000000 · abcdef0/)
})

test('missing version markers and invalid commit metadata fail the build',()=>{
 assert.throws(()=>stamp(html,'invalid',new Date()),/COMMIT_SHA/)
 assert.throws(()=>stamp('<footer></footer>',sha,new Date()),/marker/)
})

test('the production build requires exactly one local entry point',()=>{
 assert.throws(()=>productionHtml(''),/entry point/)
 assert.throws(()=>productionHtml(html+html),/entry point/)
})

test('Wrangler publishes only daily assets and stamps only CI output',t=>{
 const dir=fs.mkdtempSync(path.join(tmpdir(),'daily-defence-test-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const {build,assets}=JSON.parse(fs.readFileSync('wrangler.jsonc','utf8'))
 assert.equal(build.command,'node scripts/version.cjs')
 assert.equal(assets.directory,'./dist')
 const out=path.join(dir,assets.directory)
 const expected=fs.readFileSync('.assetsignore','utf8').split(/\r?\n/)
  .filter(line=>line.startsWith('!/')&&!line.endsWith('/')).map(line=>line.slice(2))
 for(const ci of ['0','1']){
  execFileSync(process.execPath,[path.resolve('scripts/version.cjs')],{
   cwd:dir,env:{...process.env,WORKERS_CI:ci,WORKERS_CI_COMMIT_SHA:sha}
  })
  const files=fs.readdirSync(out,{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
   .map(f=>path.relative(out,path.join(f.parentPath,f.name)).split(path.sep).join('/'))
  assert.deepEqual(files.sort(),[...expected,'.assetsignore'].sort())
  for(const file of files){
   assert.doesNotMatch(file,/^(dev|playtest|tests|scripts)|\.cjs$/i)
   if(!/\.(html|js|css)$/.test(file))continue
   const text=fs.readFileSync(path.join(out,file),'utf8')
   assert.doesNotMatch(text,/playtest|devLink|dev\/|choose seed|fixed seed|URLSearchParams/i,file)
  }
  const output=fs.readFileSync(path.join(out,'index.html'),'utf8')
  assert.match(output,/<script>startGame\(\)<\/script>/)
  if(ci==='0')assert.equal(output,productionHtml(html))
  else{
   assert.match(output,/v\d{4}\.\d{2}\.\d{2}\.\d{6} · abcdef0/)
   assert.equal(output.replace(/<span id="version"[^>]*>[^<]*<\/span>/,'<span id="version">Local build</span>'),productionHtml(html))
  }
 }
 assert.equal(fs.readFileSync('index.html','utf8'),html)
})
