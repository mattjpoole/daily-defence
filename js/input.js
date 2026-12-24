// Translate browser events into board positions and menu actions.
function bindInput(map,field,{site,menu,escape,point,cast}){
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.site)return site(+b.dataset.site)
  if(!b.dataset.action)return
  const [action,id,k]=b.dataset.action.split(' ')
  menu(action,id,k)
 })
 document.onkeydown=e=>{if(e.key==='Escape')escape()}
 function coords(e){
  const r=map.getBoundingClientRect()
  return [(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*260/r.height]
 }
 field.onpointermove=e=>point(coords(e))
 field.onpointerleave=()=>point(null)
 field.onclick=e=>{
  if(cast(coords(e)))e.stopPropagation()
  else if(!e.target.closest('button'))escape()
 }
}
