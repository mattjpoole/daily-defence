// Serve the checkout's game assets and seed picker only on this computer.
const {createServer}=require('node:http')
const {readFileSync,readFile}=require('node:fs')
const {join,extname}=require('node:path')
const root=join(__dirname,'..')
const files=new Set(readFileSync(join(root,'.assetsignore'),'utf8').split(/\r?\n/)
 .filter(line=>line.startsWith('!/')&&!line.endsWith('/')).map(line=>line.slice(1)))
for(const file of ['playtest.html','playtest-v2.html','dev/local.js','dev/catalog.js',
 'dev/highlands.html','dev/highlands-pipes.js','dev/pipe-comparison.js','dev/woodland.html','dev/marshlands.html','dev/music-playground.js',
 'dev/music-playground.css','dev/woodland-samples.md','dev/sounds.html','dev/sounds.js',
 'dev/achievements.html','combat.png',
 'dev/local.css','dev/sounds.css','dev/control.js','dev/enemies.html'])files.add('/'+file)
const types={'.md':'text/plain; charset=utf-8','.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png'}
function serve(req,res){
 const path=req.url.split('?')[0]||'/'
 const file=path==='/'?'/index.html':path
 if(!files.has(file))return res.writeHead(404).end()
 readFile(join(root,file),(error,data)=>{
  if(error)return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':types[extname(file)],'Cache-Control':'no-store'})
  res.end(data)
 })
}
if(require.main===module)createServer(serve).listen(4173,'127.0.0.1',()=>{
 console.log('Daily Defence dev game at http://127.0.0.1:4173/?seed=21071')
})
module.exports={serve}
