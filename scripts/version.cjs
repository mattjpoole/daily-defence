// Wrangler runs this after Cloudflare's test step, in the disposable build checkout.
const {readFileSync,writeFileSync}=require('node:fs')

function stamp(html,sha,now){
 if(!/^[a-f0-9]{40}$/i.test(sha))throw Error('Expected a full WORKERS_CI_COMMIT_SHA')
 const marker='<span id="version">Local build</span>'
 if(!html.includes(marker))throw Error('Missing local version marker in index.html')
 const [date,time]=now.toISOString().slice(0,19).split('T')
 const version='v'+date.replaceAll('-','.')+'.'+time.replaceAll(':','')+' · '+sha.slice(0,7)
 return html.replace(marker,'<span id="version" title="Built '+date+' '+time+' UTC">'+version+'</span>')
}

if(require.main===module&&process.env.WORKERS_CI==='1'){
 const html=readFileSync('index.html','utf8')
 writeFileSync('index.html',stamp(html,process.env.WORKERS_CI_COMMIT_SHA,new Date()))
}
module.exports={stamp}
