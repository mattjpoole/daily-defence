// Use the actual release schedule in a clean production build.
const {build}=require('../scripts/version.cjs')
const {mkdtempSync,rmSync}=require('node:fs')
const {join}=require('node:path')
const {tmpdir}=require('node:os')

function candidate(t){
 const root=mkdtempSync(join(tmpdir(),'dd-candidate-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 build(root,{})
 return root
}
module.exports={candidate}
