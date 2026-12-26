const measureMotion=(()=>{
 function accent(el){
   document.querySelectorAll('[data-adjusted]').forEach(x=>x.removeAttribute('data-adjusted'))
   el?.setAttribute('data-adjusted','')
 }
 function prepare(){
   const sheet=document.querySelector('#sheet')
   if(sheet){
     const inputs=sheet.querySelectorAll('.unit-pair input')
     const samples=sheet.querySelectorAll('.samples button')
     function feedback(picked){
       samples.forEach(btn=>btn.classList.toggle('picked',btn===picked))
       const chosen=Array.from(sheet.querySelectorAll('.unit-pair select'),s=>s.selectedIndex)
       if(!location.hash.endsWith('/temperature'))sheet.querySelectorAll('tbody tr').forEach((tr,i)=>tr.classList.toggle('current',chosen.includes(i)))
     }
     feedback(samples[0])
     inputs.forEach(el=>el.addEventListener('input',()=>feedback(null)))
     sheet.querySelectorAll('.unit-pair select').forEach(el=>el.addEventListener('change',()=>feedback()))
     sheet.querySelector('.unit-pair button')?.addEventListener('click',e=>{
       feedback()
     })
     samples.forEach(btn=>btn.addEventListener('click',()=>feedback(btn)))
   }
 }
 let first=true
 function route(view){
   function update(){
     view()
     if(location.hash.startsWith('#standards'))prepare()
   }
   if(first||!window.edsTurn)update()
   else window.edsTurn(update)
   first=false
 }
 return {route,accent}
})()
