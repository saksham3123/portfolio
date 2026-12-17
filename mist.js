// Keep the hotspot native so it stays accurate even when WebGL is busy.
const fine=matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)')
const trail=Array.from({length:22},()=>{
 const puff=document.createElement('span')
 puff.className='vapour'
 return puff
})
let index=0,last=0
document.addEventListener('pointermove',e=>{
 if(!fine.matches||e.pointerType==='touch'||e.timeStamp-last<12)return
 last=e.timeStamp
 const puff=trail[index++%trail.length]
 const host=document.querySelector('dialog[open]')||document.body
 if(puff.parentNode!==host)host.append(puff)
 const x=e.clientX,y=e.clientY
 const drift=Math.sin(index*.34)*19
 puff.getAnimations().forEach(a=>a.cancel())
 puff.animate([
  {transform:'translate('+x+'px,'+y+'px) scale(.21)',opacity:.65},
  {transform:'translate('+(x+drift)+'px,'+(y-12)+'px) scale(.68) rotate(55deg)',opacity:.15,offset:.46},
  {transform:'translate('+(x+drift*1.4)+'px,'+(y-42)+'px) scale(1.35) rotate(125deg)',opacity:0}
 ],{duration:770,easing:'ease-out'})
})
