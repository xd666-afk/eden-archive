const measureMotion=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const easing='cubic-bezier(.2,.78,.2,1)'
 const play=(el,frames,duration=320)=>{
   if(!el||reduce.matches)return
   el.getAnimations().filter(a=>a.id==='measure-feedback').forEach(a=>a.cancel())
   el.animate(frames,{duration,easing,id:'measure-feedback'})
 }
 function sequence(root,selector){
   root.querySelectorAll(selector).forEach((el,i)=>el.style.setProperty('--seq',i))
 }
 function accent(el){
   play(el,[{backgroundColor:'#ff7a303d',boxShadow:'inset 3px 0 #ff792e'},{backgroundColor:'transparent',boxShadow:'inset 0 0 transparent'}],490)
 }
 function prepare(){
   const sheet=document.querySelector('#sheet')
   if(sheet){
     sequence(sheet,'.drawing g')
     sequence(sheet,'.unit-ref tbody tr')
     sequence(sheet,'.objects a')
     const inputs=sheet.querySelectorAll('.unit-pair input')
     const samples=sheet.querySelectorAll('.samples button')
     function feedback(picked,typing){
       samples.forEach(btn=>btn.classList.toggle('picked',btn===picked))
       const chosen=Array.from(sheet.querySelectorAll('.unit-pair select'),s=>s.selectedIndex)
       if(!location.hash.endsWith('/temperature'))sheet.querySelectorAll('tbody tr').forEach((tr,i)=>tr.classList.toggle('current',chosen.includes(i)))
       const out=sheet.querySelector('output')
       play(out,typing?[{color:'#fff'},{color:'#93dfd7'}]:[{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'none'}],240)
     }
     feedback(samples[0],true)
     inputs.forEach(el=>el.addEventListener('input',()=>feedback(null,true)))
     sheet.querySelectorAll('.unit-pair select').forEach(el=>el.addEventListener('change',()=>feedback()))
     sheet.querySelector('.unit-pair button')?.addEventListener('click',e=>{
       play(e.currentTarget,[{transform:'rotate(0)'},{transform:'rotate(180deg)'}],400)
       inputs.forEach((el,i)=>play(el,[{transform:'translateX('+(i?-14:14)+'px)',opacity:.25},{transform:'none',opacity:1}]))
       feedback()
     })
     samples.forEach(btn=>btn.addEventListener('click',()=>feedback(btn)))
   }
 }
 let previous='',pending
 function route(view){
   const hash=location.hash.slice(1)||'clock'
   const units=hash.startsWith('standards')&&previous.startsWith('standards')
   const oldIndex=Array.from(document.querySelectorAll('.units-nav a')).findIndex(el=>el.hasAttribute('aria-current'))
   const newIndex=Array.from(document.querySelectorAll('.units-nav a')).findIndex(el=>el.hash===location.hash)
   const initial=!previous
   previous=hash
   function update(){
     view()
     if(hash.startsWith('standards'))prepare()
   }
   pending?.skipTransition()

   if(units){
     update()
     const travel=newIndex>=0&&newIndex>oldIndex?22:-22
     play(document.getElementById('sheet'),[{opacity:.3,transform:'translateX('+travel+'px)'},{opacity:1,transform:'translateX(0)'}],340)
     return
   }

   if(initial||reduce.matches||!document.startViewTransition){
     update()
     play(document.querySelector('main:not([hidden])'),[{opacity:.25,transform:'translateY(10px)'},{opacity:1,transform:'none'}])
     return
   }
   const transition=document.startViewTransition(update)
   pending=transition
   transition.finished.finally(()=>{if(pending===transition){pending=null}})
 }
 return {route,sequence,accent,play}
})()
