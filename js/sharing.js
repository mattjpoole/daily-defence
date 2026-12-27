const Sharing=(()=>{
 const $=s=>document.querySelector(s)
 const gameURL='https://daily-defence.com',shareScreen=$('#shareScreen')
 async function copyText(text,control){
  try{
   await navigator.clipboard.writeText(text)
   if(shareScreen.open)$('#shareStatus').textContent='Copied!'
   else control.textContent='Copied!'
  }catch{
   const field=document.createElement('textarea')
   field.readOnly=true
   field.value=text
   field.setAttribute('aria-label','Select and copy')
   if(shareScreen.open)$('#shareStatus').replaceChildren(field)
   else control.replaceWith(field)
   field.select()
  }
 }
 function openShare(score,perfect){
  const title=score?'Share your result':'Share Daily Defence'
  const text=score?score+'\n\nCan you '+(perfect?'match':'beat')+' my defence?':
   '🏰 Can you defend the keep?\n\nOne map. Five waves. A new tower defence challenge every day.'
  const message=text+'\n\n'+gameURL
  const url=encodeURIComponent(gameURL),body=encodeURIComponent(message)
  $('#shareTitle').textContent=title
  $('#sharePreview').textContent=message
  $('#whatsapp').href='https://wa.me/?text='+body
  $('#facebook').href='https://www.facebook.com/sharer/sharer.php?u='+url
  $('#twitter').href='https://twitter.com/intent/tweet?text='+body
  $('#bluesky').href='https://bsky.app/intent/compose?text='+body
  $('#telegram').href='https://t.me/share/url?url='+url+'&text='+encodeURIComponent(text)
  $('#email').href='mailto:?subject='+encodeURIComponent('Daily Defence · Can you defend the keep?')+'&body='+body
  $('#copyLink').onclick=e=>copyText(gameURL,e.currentTarget)
  const data={title:'Daily Defence',text,url:gameURL}
  // The Windows share sheet can get stuck outside the game's control.
  const windows=/^Win/i.test(navigator.userAgentData?.platform||navigator.platform)
  const native=!windows&&navigator.share&&(!navigator.canShare||navigator.canShare(data))
  $('#copyText').hidden=!!native&&$('#settings').hidden
  $('#copyText').onclick=e=>copyText(message,e.currentTarget)
  $('#shareMore').hidden=!native
  $('#shareMore').onclick=async ()=>{
   try{await navigator.share(data)}catch(err){
    if(err.name!=='AbortError')$('#shareStatus').textContent='Sharing unavailable. Try Copy link.'
   }
  }
  $('#shareStatus').textContent='Facebook shares the link only.'
  shareScreen.showModal()
 }
 $('#shareGame').onclick=()=>openShare()
 return {gameURL,copyText,openShare,shareScreen}
})()
