const {readFileSync,writeFileSync}=require('node:fs')
const {resolve,join}=require('node:path')
const {summarize}=require('./study.cjs')
function render(data){
 if(data.format!=='daily-defence-lab-v1')throw Error('Unexpected lab report format')
 const template=readFileSync(join(__dirname,'report.html'),'utf8')
 return template.replace('/*SUMMARY*/',()=>summarize.toString())
  .replace('/*RESULTS*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
}
if(require.main===module){
 const [input,output]=process.argv.slice(2)
 if(!input||!output||resolve(input)===resolve(output))throw Error('Expected results.json and a separate report.html path')
 writeFileSync(output,render(JSON.parse(readFileSync(input,'utf8'))))
}
module.exports={render}
