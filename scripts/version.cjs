// Wrangler serves only this build's output. Keep the source checkout playable.
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')

function stamp(html,sha,now){
 if(!/^[a-f0-9]{40}$/i.test(sha))throw Error('Expected a full WORKERS_CI_COMMIT_SHA')
 const marker='<span id="version">Local build</span>'
 if(!html.includes(marker))throw Error('Missing local version marker in index.html')
 const [date,time]=now.toISOString().slice(0,19).split('T')
 const version='v'+date.replaceAll('-','.')+'.'+time.replaceAll(':','')+' · '+sha.slice(0,7)
 return html.replace(marker,'<span id="version" title="Built '+date+' '+time+' UTC">'+version+'</span>')
}

function productionHtml(html){
 const local='<script src="dev/local.js"></script>'
 if(html.split(local).length!==2)throw Error('Expected one local entry point in index.html')
 return html.replace('<script src="dev/catalog.js"></script>','').replace(local,'<script>startGame()</script>')
}

function build(out,env=process.env){
 const rules=readFileSync(path.join(root,'.assetsignore'),'utf8')
 // Only literal file exceptions are build inputs. Directory exceptions let
 // Wrangler traverse folders and are never instructions to copy a whole tree.
 const files=rules.split(/\r?\n/).filter(line=>line.startsWith('!/')&&!line.endsWith('/')).map(line=>line.slice(2))
 if(!files.includes('index.html'))throw Error('Missing index.html in asset list')
 mkdirSync(out,{recursive:true})
 writeFileSync(path.join(out,'.assetsignore'),rules)
 for(const file of files){
  if(!/^(?:[\w-]+\/)*[\w-]+\.(?:html|js|css|png)$/.test(file)||/^(dev\/|playtest)/i.test(file)){
   throw Error('Unexpected asset '+file)
  }
  let data=readFileSync(path.join(root,file))
  if(file==='index.html'){
   data=productionHtml(data.toString())
   if(env.WORKERS_CI==='1')data=stamp(data,env.WORKERS_CI_COMMIT_SHA,new Date())
  }
  if(!file.endsWith('.png')&&/playtest|devLink|dev\/|choose seed|fixed seed/i.test(data)){
   throw Error('Developer code in '+file)
  }
  const target=path.join(out,file)
  mkdirSync(path.dirname(target),{recursive:true})
  writeFileSync(target,data)
 }
}
if(require.main===module)build(path.resolve('dist'))
module.exports={stamp,productionHtml,build}
