let fly
function planet(topic){
const layers=[14,18,17,13,19],names=['卫星影像','海底地形','洋流潮汐','气候分区','陆地水系']
main.innerHTML='<canvas id="stars"></canvas><canvas id="earth" tabindex="0" aria-label="伊顿，方向键旋转，加减键缩放"></canvas><div id="labels"></div><div class="planetTitle"><div class="kicker"><i></i>PLANET　 /　 04</div><h2>伊顿</h2><small id="level">EDEN　·　1.10 G</small><button class="landing">⌖　登陆城精览</button></div><div class="layers">'+names.map((n,i)=>btn(n,'','layer')).join('')+'</div><div class="zooms">'+['＋','−','⌖','☼','☁'].map((t,i)=>'<button title="'+['放大','缩小','复位','切换昼夜光照','切换云层'][i]+'">'+t+'</button>').join('')+'</div><div class="mapfoot"><button class="cityTrigger" popovertarget="cityPanel" aria-controls="cityPanel"><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="M10 0v6m0 8v6M0 10h6m8 0h6"/><circle cx="10" cy="10" r="1" fill="currentColor"/></svg>定位城市<svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m1 7 5-5 5 5"/></svg></button><div id="cityPanel" popover="auto" role="group" aria-label="城市定位"><div class="cityHead"><i></i>北地<b>EDEN　/　06</b></div>'+cities.map((name,i)=>'<button aria-label="'+name+'" data-city="'+i+'"><small>'+pad(i+1)+'</small>'+name+'</button>').join('')+'</div><span>拖动旋转　 /　 滚轮缩放　 /　 点击城市查阅</span>'+btn('地理档案　↗','','original')+'</div>'
const c=$('#earth'),ctx=c.getContext('2d'),stars=$('#stars'),pi=Math.PI,clamp=(a,b,d)=>Math.max(b,Math.min(a,d))
let w,h,lon=-.43633,lat=.20944,zoom=1,layer=0,tex,lighting=true,frame,end,alive=true,animate=0,hd=true
const points=coords.map(([x,y],i)=>{let a=document.createElement('button');a.textContent=cities[i];a.onclick=()=>entry(i);$('#labels').append(a);return [pi*(x/887-1),pi*(.5-y/887),a]})
function size(){
 w=c.clientWidth;h=c.clientHeight;stars.width=w;stars.height=h
 let s=stars.getContext('2d');for(let i=0;i<w*h/620;i++){s.fillStyle='rgba(195,225,255,'+Math.random()*.7+')';s.fillRect(Math.random()*w,Math.random()*h,i%6?1:1.6,1)}schedule()
}
const base=orbitRoot
let gpu=null
try{gpu=orbitMesh(()=>schedule())}catch(err){console.warn('WebGL unavailable',err)}
const tiles=[
 {name:'east',label:'北地东岸',x:945,y:212,w:192,h:160,min:2.1,max:5.8},
 {name:'delta',label:'铁木河三角洲',x:1017,y:272,w:48,h:40,min:10,max:19},
 {name:'city',label:'登陆城城区',x:1030,y:284,w:22,h:19,min:20,max:34}
]
let globe={name:'world'},vapor={},loaded=-1,clouds=true
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
function request(tile,path,callback){
 if(tile.busy)return
 tile.busy=true
 let im=new Image()
 im.crossOrigin='anonymous'
 im.onload=()=>{
  if(!alive)return
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
  canvas.width=tile.W=path?1774:im.width;canvas.height=tile.H=path?887:im.height
  if(path)g.drawImage(im,path>=3?36:0,path===2?81:path>=3?96:0,1774,887,0,0,1774,887)
  else g.drawImage(im,0,0)
  tile.buf=g.getImageData(0,0,tile.W,tile.H).data
  tile.time=performance.now()
  if(callback)callback()
  schedule()
 }
 im.onerror=()=>{tile.failed=true; if(!path&&tile.name==='world'&&layer===0){const backup={};request(backup,-1,()=>{if(!layer){tex=backup;loaded=0}})}}
 im.src=path?url(layers[Math.max(0,path)]):base+'/eden-archive/gov/archive/atlas/'+tile.name+'.webp'
}
let firstPaint=true,previousLayer=-1,ghost=null
function dissolve(){
 if(ghost){ghost.remove();ghost=null}
 if(still.matches||firstPaint||!c.width||!c.height)return
 const copy=document.createElement('canvas')
 copy.className='layer-snapshot'
 copy.setAttribute('aria-hidden','true')
 copy.style.pointerEvents='none'
 copy.width=c.width;copy.height=c.height
 copy.getContext('2d').drawImage(c,0,0)
 c.after(copy);ghost=copy
 const fade=copy.animate([{opacity:1},{opacity:0}],{duration:360,easing:'cubic-bezier(.32,0,.25,1)',fill:'forwards'})
 fade.onfinish=()=>{copy.remove();if(ghost===copy)ghost=null}
}
function change(i){
 layer=i;$('.original').textContent=i?'查看原图　↗':'地理档案　↗';document.querySelectorAll('.layer').forEach((a,j)=>a.classList.toggle('sel',i===j))
 const map=i?{}:globe
 if(map.buf){tex=map;loaded=i;schedule();return}
 request(map,i,()=>{if(layer===i){tex=map;loaded=i}})
 if(!i&&!vapor.busy){vapor.name='vapor';request(vapor)}
}
function schedule(moving=false){
 if(!alive)return;hd=!moving;cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);clearTimeout(end)
 if(moving)end=setTimeout(()=>schedule(),130)
}
const rgb=new Float64Array(3)
// Bilinear samples use texel centres and cyclic longitude at the survey seam.
function sample(t,u,v,alpha,wrap){
 const W=t.W,H=t.H,d=t.buf
 let x=u*W-.5,y=clamp(v*H-.5,0,H-1.001),ix=Math.floor(x),iy=y|0
 let fx=x-ix,fy=y-iy
 if(ix<0)ix=wrap?W-1:0
 let a=(iy*W+ix)*4,b=ix===W-1?(wrap?iy*W*4:a):a+4,c=a+W*4,e=b+W*4
 for(let k=0;k<3;k++){
 let top=d[a+k]+fx*(d[b+k]-d[a+k]),bottom=d[c+k]+fx*(d[e+k]-d[c+k])
 rgb[k]+=alpha*(top+fy*(bottom-top)-rgb[k])
 }
}
function draw(){
 if(!tex)return
 if(previousLayer!==loaded){dissolve();previousLayer=loaded}
 if(firstPaint){firstPaint=false;c.classList.add("reveal")}
 let scale=hd?Math.min(devicePixelRatio,1.55):Math.min(1,570/h,850/w),W=c.width=Math.round(w*scale),H=c.height=Math.round(h*scale),r=Math.min(w*.409,h*.396)*zoom,cx=w*.5,cy=h*.512,R=r*scale,X=cx*scale,Y=cy*scale
 const sat=loaded===0,now=performance.now(),dens=r*pi/887
 const dx0=Math.acos(clamp(Math.sin(lat)*Math.sin(points[0][1])+Math.cos(lat)*Math.cos(points[0][1])*Math.cos(lon-points[0][0]),-1,1))
 let active=[],status='伊顿全景',fading=false
 if(sat)for(let t of tiles){
  let distance=dx0-(t.w/2+3)*pi/887
  if(dens<t.min*.78||distance>Math.asin(Math.min(1,Math.hypot(w,h)/2/r))+.09)continue
  if(!t.busy)request(t)
  if(!t.buf)continue
  let fade=smooth((now-t.time)/320)
  if(fade<1)fading=true
  t.alpha=smooth((dens-t.min)/(t.max-t.min))*fade
  if(t.alpha>0)active.push(t)
  if(t.alpha>.35&&Math.abs(Math.atan2(Math.sin(lon-points[0][0]),Math.cos(lon-points[0][0])))*887/pi<t.w*.45&&Math.abs(lat-points[0][1])*887/pi<t.h*.44)status=t.label
 }
 $('#level').textContent=(sat?status:names[loaded])+'　/　'+zoom.toFixed(1)+'×'
 let sin=Math.sin(lat),cos=Math.cos(lat)
 const hardware=sat&&gpu?.available
 c.setAttribute('aria-label',(hardware?'伊顿三维地形':names[loaded])+'，方向键旋转，加减键缩放')
 if(hardware){
 ctx.drawImage(gpu.render(W,H,R,lon,lat,zoom,dens,lighting,clouds,tex,vapor,tiles,active,hd),0,0)
 }else{
 let data=ctx.createImageData(W,H),d=data.data
 for(let v=Math.max(0,Math.floor(Y-R));v<Math.min(H,Y+R);v++){
 let y=(Y-v)/R,o=1-y*y;if(o<=0)continue
 let dx=Math.sqrt(o)*R
 for(let u=Math.max(0,Math.ceil(X-dx));u<Math.min(W,X+dx);u++){
 let x=(u-X)/R,z=Math.sqrt(Math.max(0,o-x*x)),a=lon+Math.atan2(x,z*cos-y*sin),b=Math.asin(clamp(y*cos+z*sin,-1,1))
 let tx=(887+a*887/pi+3548)%1774,ty=443.5-b*887/pi,j=(v*W+u)*4
 sample(tex,tx/1774,ty/887,1,true)
 if(!sat){
  const edge=Math.min(tx,1774-tx),p=Math.min(ty,887-ty)
  if(edge<10)sample(tex,1-tx/1774,ty/887,.5*(1-smooth(edge/10)),true)
  if(p<53){
   let f=1-smooth(p/53),ice=ty>443?[217,228,239]:[8,40,76]
   for(let k=0;k<3;k++)rgb[k]+=f*(ice[k]-rgb[k])
  }
 }
 for(let k=0;k<active.length;k++){
  let t=active[k],U=(tx-t.x)/t.w,V=(ty-t.y)/t.h
  let edge=Math.min(U,V,1-U,1-V)
  if(edge>0)sample(t,U,V,t.alpha*smooth(edge*7),false)
 }
 let sun=z*.835-x*.48+y*.27,lum=lighting?.105+1.01*smooth((sun+.15)/.89):1
 let air=(1-z)**3*(.36+lum*.53),glint=0,cloud=0
 if(sat){
  let water=clamp((rgb[2]-rgb[0]-20)/50,0,1)
  if(lighting)glint=water*Math.exp(-((x+.255)**2+(y-.145)**2)*36)*46/Math.max(1,zoom*.48)
  if(clouds&&vapor.buf&&dens<6)cloud=vapor.buf[(Math.min(vapor.H-1,ty*vapor.H/887|0)*vapor.W+(tx*vapor.W/1774|0))*4]/255*.83*(1-smooth((dens-1)/5))
 }
 for(let k=0;k<3;k++)d[j+k]=((rgb[k]+glint)*(1-cloud)+cloud*249)*lum+air*(k===0?75:k===1?154:224)
 d[j+3]=255
 }}
 ctx.putImageData(data,0,0)
 }
 if(fading){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 let glow=ctx.createRadialGradient(X,Y,R*.996,X,Y,R*1.062)
 glow.addColorStop(0,'#99dcffac');glow.addColorStop(.09,'#459fea55');glow.addColorStop(1,'#3388ff00');ctx.globalCompositeOperation='destination-over';ctx.fillStyle=glow;ctx.fillRect(0,0,W,H)
 let used=[]
 for(let [a,b,el] of points){
 let x=Math.sin(a-lon)*Math.cos(b),z=Math.cos(a-lon)*Math.cos(b),y=Math.sin(b),l=cx+x*r,t=cy-(y*cos-z*sin)*r
 el.hidden=z*cos+y*sin<.04||t<75||t>h-55||l<8||l>w-15
 el.style.left=l+'px';el.style.top=t+'px';el.classList.toggle('tiny',used.some(([p,q])=>Math.abs(l-p)<68&&Math.abs(t-q)<25));if(!el.hidden)used.push([l,t])
 }
}
const limit=()=>Math.max(10,887*73/(pi*Math.min(w*.409,h*.396)))
function move(a,b,s,m=true){if(ghost){ghost.remove();ghost=null}lon=a%(2*pi);lat=clamp(b,-pi/2,pi/2);zoom=clamp(s,.65,limit());schedule(m)}
const picker=$('#cityPanel'),trigger=$('.cityTrigger'),options=Array.from(picker.querySelectorAll('button'))
picker.onbeforetoggle=e=>trigger.setAttribute('aria-expanded',String(e.newState==='open'))
picker.ontoggle=e=>{
 if(e.newState==='open') (options.find(b=>b.hasAttribute('aria-current'))||options[0]).focus({preventScroll:true})
}
trigger.onkeydown=e=>{
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();picker.showPopover()}
}
picker.onkeydown=e=>{
 const pos=options.indexOf(e.target)
 const dest={ArrowLeft:pos-1,ArrowRight:pos+1,ArrowUp:pos-2,ArrowDown:pos+2,Home:0,End:options.length-1}[e.key]
 if(typeof dest==='number'){e.preventDefault();options[(dest+options.length)%options.length].focus()}
 if(e.key==='Escape'){e.preventDefault();picker.hidePopover();trigger.focus()}
}
options.forEach((button,i)=>button.onclick=()=>{
 picker.hidePopover();trigger.focus({preventScroll:true});fly(i)
})
fly=(i,detail=false)=>{
 options.forEach((b,j)=>j===i?b.setAttribute('aria-current','location'):b.removeAttribute('aria-current'))
 cancelAnimationFrame(animate);let [a,b]=i<0?[-.43633,.20944]:points[i],l=lon,p=lat,q=zoom,start=performance.now(),dist=Math.atan2(Math.sin(a-l),Math.cos(a-l))
 function step(t){let progress=still.matches?1:clamp((t-start)/(detail?1550:970),0,1),u=1-(1-progress)**4,goal=i<0?1:detail?Math.max(4,Math.min(62,w/12,h/13)*887/(pi*Math.min(w*.409,h*.396))):i===0?6:2.55;move(l+dist*u,p+(b-p)*u,q*(goal/q)**smooth(progress),progress<1);if(progress<1)animate=requestAnimationFrame(step)}animate=requestAnimationFrame(step)}
$(".landing").onclick=()=>{if(layer)change(0);fly(0,true)}
let fingers=new Map(),gap=()=>{let [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
c.onpointerdown=e=>{cancelAnimationFrame(animate);c.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)}
c.onlostpointercapture=c.onpointercancel=c.onpointerup=e=>fingers.delete(e.pointerId)
c.onpointermove=e=>{let a=fingers.get(e.pointerId);if(!a)return;let g=fingers.size===2?gap():0;fingers.set(e.pointerId,e);let r=Math.min(w,h)*.4*zoom
 if(g)move(lon,lat,zoom*gap()/g);else move(lon-(e.x-a.x)/r/Math.max(.24,Math.cos(lat)),lat+(e.y-a.y)/r,zoom)}
c.onwheel=e=>{
 e.preventDefault();cancelAnimationFrame(animate)
 const factor=Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-235,235)*.00165)
 const next=clamp(zoom*factor,.65,limit()),r=Math.min(w*.409,h*.396)
 // Invert the spherical projection twice to preserve the point beneath the cursor.
 let X=(e.clientX-w*.5)/r,Y=(h*.512-e.clientY)/r
 if(Math.hypot(X,Y)>=Math.min(next,zoom)*.99)return move(lon,lat,next)
 let x=X/zoom,y=Y/zoom,z=Math.sqrt(1-x*x-y*y)
 let b=Math.asin(clamp(y*Math.cos(lat)+z*Math.sin(lat),-1,1))
 let a=lon+Math.atan2(x,z*Math.cos(lat)-y*Math.sin(lat))
 x=X/next;y=Y/next;z=Math.sqrt(1-x*x-y*y)
 let p=Math.asin(clamp(Math.sin(b)/Math.hypot(y,z),-1,1))-Math.atan2(y,z)
 if(Math.abs(p)>pi/2)return move(lon,lat,next)
 move(a-Math.atan2(x,z*Math.cos(p)-y*Math.sin(p)),p,next)
}
c.onkeydown=e=>{let a=e.key;move(lon+((a==='ArrowRight')-(a==='ArrowLeft'))*.13/zoom,lat+((a==='ArrowUp')-(a==='ArrowDown'))*.13/zoom,zoom*(a==='+'?1.25:a==='-'?.8:1))}
document.querySelectorAll('.layer').forEach((a,i)=>a.onclick=()=>change(i))
document.querySelectorAll('.zooms button').forEach((a,i)=>a.onclick=()=>{cancelAnimationFrame(animate);if(i===4){clouds=!clouds;a.classList.toggle("sel",!clouds);schedule()}else if(i===2)fly(-1);else if(i===3){lighting=!lighting;a.classList.toggle('sel',!lighting);schedule()}else move(lon,lat,zoom*(i?.76:1.32))})
$('.original').onclick=()=>layer===0?entry(entries.findIndex(e=>e.title==='三大陆与南极冰盖')):photo(layers[layer])
const at=Eden.towns.find(t=>t.key===topic)
if(at)target=cities.indexOf(at.name)
size();change(Math.max(0,['surface','seabed','currents','climate','water'].indexOf(topic)));if(target>=0){fly(target);target=-1}window.addEventListener('resize',size)
return ()=>{alive=false;ghost?.remove();gpu?.dispose();cancelAnimationFrame(animate);cancelAnimationFrame(frame);clearTimeout(end);window.removeEventListener('resize',size)}
}
// Hardware path uses the six original Blender patches. The 2D renderer is kept
// for systems without WebGL and for flat thematic overlays.
function orbitMesh(ready){
 const view=document.createElement('canvas')
 const g=view.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true})
 if(!g||g.getParameter(g.MAX_TEXTURE_SIZE)<4096)return null
 const program=g.createProgram(),resources=[],abort=new AbortController()
 let ok=false,disposed=false
 function shader(type,src){
  const s=g.createShader(type)
  g.shaderSource(s,src);g.compileShader(s)
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s))
  g.attachShader(program,s);g.deleteShader(s)
 }
 shader(g.VERTEX_SHADER,`#version 300 es
 precision highp float;
 layout(location=0) in vec3 surface;
 layout(location=1) in vec3 slope;
 layout(location=2) in float water;
 uniform mat3 camera;
 uniform vec2 scale;
 uniform float relief;
 out vec3 world;
 out vec3 normal;
 out float sea;
 void main(){
   vec3 p=surface/32000.;
   world=normalize(p);
   vec3 q=camera*mix(world,p,relief);
   normal=camera*mix(world,slope,relief);
   sea=1.-smoothstep(.48,.52,water);
   gl_Position=vec4(q.xy*scale+vec2(0.,-.024),-q.z*.8,1.);
 }`)
 shader(g.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 world;
 in vec3 normal;
 in float sea;
 uniform mat3 camera;
 uniform sampler2D albedo,weather,coast,delta,city;
 uniform float clouds,lit,lod,gloss;
 uniform vec3 detail;
 out vec4 pixel;
 vec3 overlay(vec3 base,sampler2D tile,vec2 p,vec4 rect,float fade){
   vec2 q=(p-rect.xy)/rect.zw;
   float border=.5-max(abs(q.x-.5),abs(q.y-.5));
   if(fade<=0.||border<=0.)return base;
   return mix(base,textureLod(tile,q,0.).rgb,fade*smoothstep(0.,.14,border));
 }
 void main(){
   vec3 n=normalize(world),v=camera*n,N=normalize(normal);
   const float PI=3.14159265359;
   vec2 uv=vec2(.5+atan(n.x,-n.y)/(2.*PI),.5-asin(clamp(n.z,-1.,1.))/PI);
   vec3 c=textureLod(albedo,uv,lod).rgb;
   vec2 p=uv*vec2(1774.,887.);
   c=overlay(c,coast,p,vec4(945,212,192,160),detail.x);
   c=overlay(c,delta,p,vec4(1017,272,48,40),detail.y);
   c=overlay(c,city,p,vec4(1030,284,22,19),detail.z);
   vec3 L=normalize(vec3(-.55,.31,.79));
   float day=dot(v,L);
   float slopeLight=dot(N,L);
   float light=mix(1.,(.15+.99*smoothstep(-.16,.85,day))*(1.+.52*(slopeLight-day)),lit);
   float cloud=0.;
   if(clouds>0.){
    vec3 sky=transpose(camera)*vec3(v.xy,sqrt(max(0.,1.021-dot(v.xy,v.xy))));
    sky=normalize(sky);
    vec2 q=vec2(.5+atan(sky.x,-sky.y)/(2.*PI),.5-asin(clamp(sky.z,-1.,1.))/PI);
    cloud=clouds*textureLod(weather,q,max(0.,lod-.6)).r;
    float shadow=textureLod(weather,uv+vec2(-.001,-.001),lod).r;
    c*=1.-.27*clouds*shadow;
   }
   vec3 H=normalize(L+vec3(0.,0.,1.));
   float spec=pow(max(0.,dot(v,H)),72.)*lit*gloss*sea;
   c+=vec3(.28,.29,.30)*spec;
   c=mix(c,vec3(1.,1.,.99),cloud);
   float rim=pow(1.-clamp(v.z,0.,1.),3.);
   c=c*clamp(light,.07,1.45)+vec3(.009,.025,.045)*max(.2,light);
   c=mix(c,vec3(.28,.63,.99),rim*(.42+.4*light));
   pixel=vec4(c,1.);
 }`)
 g.linkProgram(program)
 if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program))
 g.useProgram(program)
 const u=key=>g.getUniformLocation(program,key)
 function buffer(target,data){
  const b=g.createBuffer();resources.push(b);g.bindBuffer(target,b);g.bufferData(target,data,g.STATIC_DRAW);return b
 }
 // Decimation keeps identical border samples on every adjacent face.
 const indices=new Map()
 function grid(step){
  if(indices.has(step))return indices.get(step)
  const data=new Uint32Array(36*(384/step)**2)
  let k=0
  for(let f=0;f<6;f++)for(let y=0;y<384;y+=step)for(let x=0;x<384;x+=step){
   let a=(f*385+y)*385+x,b=a+step,c=a+385*step,d=c+step
   data[k++]=a;data[k++]=b;data[k++]=d;data[k++]=a;data[k++]=d;data[k++]=c
  }
  const pair=[buffer(g.ELEMENT_ARRAY_BUFFER,data),k];indices.set(step,pair);return pair
 }
 const slots=['albedo','weather','coast','delta','city'].map((name,i)=>{
  const t=g.createTexture()
  g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,i<2?g.REPEAT:g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,i<2?g.LINEAR_MIPMAP_LINEAR:g.LINEAR)
  g.uniform1i(u(name),i)
  return {t,src:null}
 })
 function bind(i,src){
  let slot=slots[i]
  if(!src.buf||slot.src===src)return
  g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,slot.t)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,src.W,src.H,0,g.RGBA,g.UNSIGNED_BYTE,src.buf)
  if(i<2)g.generateMipmap(g.TEXTURE_2D)
  slot.src=src
 }
 g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE)
 view.onwebglcontextlost=()=>{ok=false;if(!disposed)ready()}
 fetch(orbitRoot+'/eden-archive/gov/archive/orbit/eden.bin',{signal:abort.signal}).then(r=>r.arrayBuffer()).then(data=>{
  if(disposed||data.byteLength!==8893500)return
  buffer(g.ARRAY_BUFFER,data)
  g.vertexAttribPointer(0,3,g.SHORT,false,10,0)
  g.vertexAttribPointer(1,3,g.BYTE,true,10,6)
  g.vertexAttribPointer(2,1,g.UNSIGNED_BYTE,true,10,9)
  for(let i=0;i<3;i++)g.enableVertexAttribArray(i)
  ok=true;ready()
 }).catch(()=>{})
 return {
  get available(){return ok&&!g.isContextLost()},
  render(w,h,r,lon,lat,zoom,dens,lighting,clouds,tex,vapor,tiles,active,hd){
   if(view.width!==w||view.height!==h){view.width=w;view.height=h}
   g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
   bind(0,tex);bind(1,vapor);tiles.forEach((t,i)=>bind(i+2,t))
   let a=Math.cos(lon),b=Math.sin(lon),c=Math.cos(lat),s=Math.sin(lat)
   g.uniformMatrix3fv(u('camera'),false,[a,-b*s,b*c,b,a*s,-a*c,0,c,s])
   g.uniform2f(u('scale'),2*r/w,2*r/h)
   g.uniform1f(u('relief'),Math.min(1,3/zoom))
   g.uniform1f(u('gloss'),1/Math.max(1,zoom*.5))
   g.uniform1f(u('lit'),+lighting)
   g.uniform1f(u('lod'),Math.max(0,Math.log2(4096/(Math.PI*2*r))-.36))
   g.uniform1f(u('clouds'),clouds&&vapor.buf?.87*Math.max(0,Math.min(1,(6-dens)/4)):0)
   g.uniform3fv(u('detail'),tiles.map(t=>active.includes(t)?t.alpha:0))
   const [index,count]=grid(!hd?4:zoom<1.7?2:1)
   g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,index)
   g.drawElements(g.TRIANGLES,count,g.UNSIGNED_INT,0)
   return view
  },
  dispose(){
   disposed=true;abort.abort();resources.forEach(b=>g.deleteBuffer(b))
   slots.forEach(({t})=>g.deleteTexture(t));g.deleteProgram(program)
   g.getExtension('WEBGL_lose_context')?.loseContext()
  }
 }
}
