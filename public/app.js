const $=q=>document.querySelector(q),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const clock=new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',timeStyle:'medium'})
function tick(){$('time').textContent=clock.format(new Date())}
tick();setInterval(tick,1000)
let timer
$('.share').onclick=async()=>{
 try{await navigator.clipboard.writeText(location.href)}catch{return prompt('Ссылка на профиль',location.href)}
 const toast=$('.toast');toast.textContent='Ссылка скопирована';toast.classList.add('show')
 clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),1800)
}
function elastic({step,pull}){
 for(const el of document.querySelectorAll('button.round')){
 const target=el;let x=0,y=0,vx=0,vy=0,gx=0,gy=0,t=0,id=0,start
 function frame(now){
 let dt=Math.min(.04,(now-t)/1000);t=now
 for(;dt>0;dt-=.008){
 const h=Math.min(.008,dt)
 vx=step(x,vx,gx,h);vy=step(y,vy,gy,h);x+=vx*h;y+=vy*h
 }
 const a=Math.atan2(y,x),s=Math.hypot(x,y)/80
 target.style.transform='translate('+x+'px,'+y+'px) rotate('+a+'rad) scale('+(1+s)+','+(1-.55*s)+') rotate('+(-a)+'rad)'
 if(Math.abs(x-gx)+Math.abs(y-gy)+Math.abs(vx)+Math.abs(vy)>.04)id=requestAnimationFrame(frame)
 else id=0
 }
 function run(){if(!id){t=performance.now();id=requestAnimationFrame(frame)}}
 el.onpointerdown=e=>{start=e;el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{if(!start)return
 const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY,d=Math.hypot(dx,dy)||1
 gx=pull(d)*dx/d;gy=pull(d)*dy/d;run()}
 el.onlostpointercapture=()=>{start=null;gx=gy=0;run()}
 }
}
if(motion)WebAssembly.instantiateStreaming(fetch('motion.wasm')).then(r=>elastic(r.instance.exports)).catch(()=>elastic({step:(x,v,g,h)=>v+((g-x)*390-v*25)*h,pull:d=>25*d/(56+d)}))
if(motion && matchMedia('(pointer:fine)').matches){
 const card=$('main')
 let frame=0
 card.addEventListener('pointermove',e=>{
  if(frame)return
  frame=requestAnimationFrame(()=>{
   const box=card.getBoundingClientRect()
   card.style.setProperty('--light',100*(e.clientX-box.left)/box.width+'%')
   frame=0
  })
 })
}

async function visits(){
 const key='sqm-visit-time'
 const now=Date.now()
 let fresh=true
 try {fresh=now-Number(localStorage.getItem(key))>=1800000} catch {}
 const out=$('.visits output')
 try{
  const result=await fetch('/api/visits',{method:fresh?'POST':'GET',cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(!result.ok)throw Error()
  const {count}=await result.json()
  if(!Number.isSafeInteger(count))throw Error()
  out.textContent=new Intl.NumberFormat('ru-RU',{notation:count>=10000?'compact':'standard'}).format(count)
  out.parentNode.title='Визиты: '+count
  try {localStorage.setItem(key,String(now))} catch {}
 }catch{out.textContent='—';out.parentNode.title='Счётчик временно недоступен'}
}
if(document.visibilityState==='visible')visits()
else document.addEventListener('visibilitychange',()=>{if(!document.hidden)visits()},{once:true})
