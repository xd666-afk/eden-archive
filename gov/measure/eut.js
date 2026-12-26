const EUT=(()=>{
 const day=92160, year=480.2,cycle=32.4, epoch=Date.UTC(2026,11,12), offset=337*day+(5*64+50)*60
 const mod=(a,b)=>((a%b)+b)%b,pad=n=>String(n).padStart(2,'0')
 const start=y=>480*(y-105)+Math.floor((y-1)/5)-20
 const now=(ms=Date.now())=>Math.floor((ms-epoch)/1000)+offset
 function date(s){
   const d=Math.floor(s/day)
   let y=105+Math.floor(d/year)
   while(start(y)>d)y--
   while(start(y+1)<=d)y++
   const n=d-start(y),t=mod(s,day)
   return {y,n,label:y+'年 '+(n===480?'校历日':(1+Math.floor(n/40))+'月 '+(n%40+1)+'日'),clock:[Math.floor(t/3840),Math.floor(t/60)%64,t%60].map(pad).join(':')}
 }
 // 近日点与北地冬至重合。由真近点角求平近点角。
 const e=.012, E=Math.acos(e),short=year*(E-e*Math.sin(E))/(2*Math.PI)
 const bounds=[0,year/2-short,year-2*short,year-short,year]
 function season(d){
   const k=Math.floor((d-80)/year),spring=80+k*year
   const i=bounds.findIndex((b,j)=>j>0&&d<spring+b)-1
   return {i,begin:spring+bounds[i],end:spring+bounds[i+1],spring}
 }
 const phase=d=>mod(d-327,cycle)/cycle
 return {now,date,phase,season,day,year,cycle,start,bounds,pad}
})()
