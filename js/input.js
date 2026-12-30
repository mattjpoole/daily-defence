// Translate browser events into board positions and menu actions.
function bindInput(map,field,{site,menu,world,escape,point,cast,fieldInput}){
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const source={pointer:e.pointerType||null,clickCount:e.detail}
  if(b.dataset.site)return site(+b.dataset.site,source)
  if(!b.dataset.action)return
  const [action,id,k]=b.dataset.action.split(' ')
  menu(action,id,k,source)
 })
 document.onkeydown=e=>{if(e.key==='Escape')escape()}
 function coords(e){
  const r=map.getBoundingClientRect()
  const {width,height}=world()
  return [(e.clientX-r.left)*width/r.width,(e.clientY-r.top)*height/r.height]
 }
 field.onpointermove=e=>point(coords(e))
 field.onpointerleave=()=>point(null)
 field.onclick=e=>{
  const p=coords(e)
  if(!e.target.closest('button'))fieldInput?.(p,{pointer:e.pointerType||null,clickCount:e.detail})
  if(cast(p))e.stopPropagation()
  else if(!e.target.closest('button'))escape()
 }
}
