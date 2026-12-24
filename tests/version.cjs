const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {tmpdir}=require('node:os')
const {execFileSync}=require('node:child_process')
const {stamp}=require('../scripts/version.cjs')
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

test('Wrangler stamps only the Cloudflare checkout and leaves local files alone',t=>{
 const dir=fs.mkdtempSync(path.join(tmpdir(),'daily-defence-test-'))
 const file=path.join(dir,'index.html')
 t.after(()=>{fs.unlinkSync(file);fs.rmdirSync(dir)})
 fs.writeFileSync(file,html)
 const {build}=JSON.parse(fs.readFileSync('wrangler.jsonc','utf8'))
 assert.equal(build.command,'node scripts/version.cjs')
 for(const ci of ['0','1']){
  execFileSync(process.execPath,[path.resolve('scripts/version.cjs')],{
   cwd:dir,env:{...process.env,WORKERS_CI:ci,WORKERS_CI_COMMIT_SHA:sha}
  })
  const output=fs.readFileSync(file,'utf8')
  if(ci==='0')assert.equal(output,html)
  else{
   assert.match(output,/v\d{4}\.\d{2}\.\d{2}\.\d{6} · abcdef0/)
   assert.equal(output.replace(/<span id="version"[^>]*>[^<]*<\/span>/,'<span id="version">Local build</span>'),html)
  }
 }
})
