/* 三版北地图记。图形由线刻、剪影与实色叠印组成，副联也可独立使用。 */
window.Printwork=(()=>{
  const {esc,pad}=Eden;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const ridge=(pts,col)=>`<path fill="${col}" d="M0 256V${pts}V256Z"/>`;
  const rays=(x,y,r,n,color)=>`<g transform="translate(${x} ${y})" stroke="${color}" opacity=".5">${repeat(n,i=>`<path d="M${r} 0h360" transform="rotate(${i*360/n})"/>`)}</g>`;
  const water=(y,color)=>`<g stroke="${color}" fill="none" stroke-width="1.4">${repeat(11,i=>`<path d="M${(i*71)%134-52} ${y+i*7}h${70+i*11}m19 0h24m44 0h${110-i*6}m25 0h180"/>`)}</g>`;
  function rail(a,b,c,d){
    const fir=(x,y,s)=>`<path fill="${a}" transform="translate(${x} ${y}) scale(${s})" d="M0 0-5 16-2 15-10 31-6 29-16 49-11 47-22 68-16 66-27 88-20 86-32 112H32L20 86 27 88 16 66 22 68 11 47 16 49 6 29 10 31 2 15 5 16Z"/>`;
    return `<path fill="${b}" d="M0 0H480V256H0Z"/>${rays(338,96,71,122,d)}
    <circle cx="338" cy="96" r="70" fill="${c}"/><circle cx="338" cy="96" r="75" fill="none" stroke="${c}" stroke-width="1.4"/>
    ${ridge('79l43-21 15 8 46-40 44 39 13-4 30 20 15-3 39 23 30 1 38-23 14 6 61-48 22 20 18-6 52 34',d)}
    <path fill="${b}" d="m104 26-14 25-27 18 22-9-5 10 33-15 3-8 26 17zM388 37l-35 50 29-24 3 9 10-16 14 4z"/>
    <g stroke="${b}" stroke-width="1.3" opacity=".74">${repeat(27,i=>`<path d="m${i*16-20} ${69+Math.abs(i-8)*4} -54 63"/>`)}</g>
    ${ridge('69l44 15 16-2 42 19 42-9 64 36 41-8 44 3 60-18 23 4 82-40 22-1',a)}
    ${ridge('104l52 23 18-3 97 44 92 18 72-30 28 1 121-62',d)}
    <path d="M0 236q67-70 137-26l114 28 104-43 89-59 36 18v102H0" fill="${b}"/>
    <g fill="${a}"><path d="M0 137 480 111v7L0 145Z"/>
    ${repeat(7,i=>`<g transform="translate(${i*75-28} ${143-i*4})"><path d="M0 0 76-4v145h-8V39a29 34 0 0 0-58 2v100H0Z"/><path d="M3 10 73 6M4 14h12M4 19h8M5 25h4M4 48v76M73 36v79" fill="none" stroke="${b}" stroke-width="1.3"/></g>`)}
    <g transform="translate(43 134) rotate(-3.1)">
    ${repeat(4,i=>`<g transform="translate(${i*53} 0)"><path d="M0-16h49v13H0zM-1-18h51v2H-1zM4-4h4v4H4zm35 0h5v4h-5z"/><path d="M4-13h40v4H4z" fill="${b}"/>${repeat(7,j=>`<path d="M${9+j*6}-14v6" stroke="${a}" stroke-width="2"/>`)}</g>`)}
    <path d="M212-13h28v9h-28zM243-22h21v18h-21zM241-24h25v2h-25zM265-17h33l5 4v9h-38zm21-9h10l-2 10h-6zm-16 4h8v5h-8zM213-5h92l4 3h-96z"/>
    <path fill="${b}" d="M249-19h9v7h-9zM265-11h34v2h-34z"/>
    ${repeat(6,j=>`<circle cx="${248+j*10}" cy="-4" r="4" stroke="${b}"/>`)}</g></g>
    <path fill="${b}" d="M333 90c-11-11-16-4-31-13-5-7-16-5-27-8-11 0-16-8-32-5-21 2-34-13-73-12l32 6-59 2c24 6 70 1 82 12-18 2-29-2-44 1 22 6 66 4 74 11 13 5 48-3 62 5l16 6z"/>
    <path d="M0 139h50l87 117H0ZM480 131l-150 125h150Z" fill="${a}"/>
    ${[[16,78,1.42],[45,125,1],[72,175,.7],[454,94,1.5],[422,143,1.1],[391,183,.76]].map(p=>fir(...p)).join('')}
    ${water(234,a)}`;
  }
  function port(a,b,c,d){
    return `<path fill="${d}" d="M0 0H480V256H0Z"/>${rays(116,102,68,110,b)}
    <circle cx="116" cy="102" r="64" fill="${b}"/><path d="M320 62 0 148V55Z" fill="${b}" opacity=".88"/>
    ${ridge('110l38-13 17 7 23-3 63 24 19-6 55 19 45 3 73-51 31 30 34-37 28-4 54-46',a)}
    <path fill="${b}" d="M0 142h480v114H0z"/>${water(155,d)}
    <g fill="${a}"><path d="M236 183 280 129l34 4 45-26 58-2 63-25v176H182Z"/>
    <path d="M281 147 298 68h32l16 73zM294 68V46h40v22zM289 68h50v5h-50zM292 45l21-16 22 16z"/><path stroke="${a}" stroke-width="3" d="M313 17v15"/>
    <path fill="${c}" d="M301 49h26v14h-26zM295 82h37l4 19h-45zm-8 37h52l4 17h-60z"/><path stroke="${a}" stroke-width="4" d="M313 46v20"/>
    <g transform="translate(30 151)"><path d="M0 24h58v-5h67l23-9-15 26H12zM38 9h70v12H38zM50-7h42v18H50zM47-11h47v5H47zM64-31h6V0h-6z"/><path fill="${b}" d="M55-3h28V4H55z"/><path d="M20 29h110" stroke="${c}" stroke-width="4"/><path d="M8 19 66-25l64 44" stroke="${a}" fill="none" stroke-width="2"/></g></g>
    <g stroke="${b}" stroke-width="2" fill="none">${repeat(9,i=>`<path d="M${270+i*19} ${168-i*6}l-30 53 15-6-20 35"/>`)}</g>`;
  }
  function city(a,b,c,d){
    return `<path fill="${b}" d="M0 0H480V256H0Z"/>${rays(307,99,78,124,d)}
    <circle cx="307" cy="99" r="77" fill="${c}"/><circle cx="307" cy="99" r="83" fill="none" stroke="${c}" stroke-width="2"/>
    ${ridge('92l67-21 57 19 45-7 74 14 53-15 42 34 142-52',d)}
    <path d="M0 138 125 79l52 5 30-16 42 8 64 63 167-21v138H0Z" fill="${a}"/>
    <g transform="translate(37 75) rotate(-5)"><path fill="${a}" d="M0 18Q8-28 52-30h164l50 19 8 43H24z"/><path fill="${d}" d="M4 17Q9-24 52-26h162l30 11-201 3-23 28z"/>
    ${repeat(9,i=>`<path d="M${29+i*25} 27q-6-35 15-55" fill="none" stroke="${b}" stroke-width="2"/><path d="M${34+i*25} 5h13v4h-13z" fill="${b}"/>`)}
    <path d="M37 17h208" stroke="${c}" stroke-width="4"/></g>
    ${repeat(3,i=>`<g transform="translate(${-60+i*37} ${121+i*40})"><path d="M-30 14 528-27v22L-30 39Z" fill="${d}" stroke="${a}" stroke-width="4"/>
    ${repeat(15,j=>`<g transform="translate(${j*40} ${9-j*3})"><path d="M0 6V-7h26V6ZM-3-7l9-6h17l8 6" fill="${b}"/><path d="M4-4h7v6H4zm13 0h5v6h-5z" fill="${a}"/><path stroke="${b}" stroke-width="3" d="M30 13v15"/></g>`)}
    </g>`)}
    <path d="M367 220V103h-6V95l26-21 26 21v8h-6v117z" fill="${a}"/><circle cx="387" cy="122" r="14" fill="${b}"/><path stroke="${a}" d="M387 110v12l7 4" stroke-width="3"/><path stroke="${c}" d="M375 146v34m8-34v34m8-34v34m8-34v34" stroke-width="3"/>
    <path d="M0 232 480 197v59H0Z" fill="${a}"/>${water(225,b)}`;
  }
  const editions={rail:['环山铁路','北境线 · 河桥',rail,'#ff7133','#81999a'],port:['新港','航道 · 灯标',port,'#ff7133','#568995'],city:['登陆城','铁木河 · 钟楼',city,'#ef7935','#90998a']};
  function picture(key,mono=false){
    const [, ,draw,c,d]=editions[key]||editions.rail;
    return draw('#162933',mono?'#dee3d8':'#f1e9cf',mono?'#b6c5c0':c,mono?'#81989a':d);
  }
  function stamp(key='rail'){
    const [name,place]=editions[key]||editions.rail;
    return `<svg class="stamp" viewBox="0 0 520 338" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name} · ${place}纪念邮票">
    <path fill="#efe9d5" fill-rule="evenodd" d="M0 0H520V338H0Z${repeat(26,i=>`M${5+i*20} 0a5 5 0 0 0 10 0Z M${5+i*20} 338a5 5 0 0 1 10 0Z`)}${repeat(17,i=>`M0 ${5+i*19.9}a5 5 0 0 1 0 10Z M520 ${5+i*19.9}a5 5 0 0 0 0 10Z`)}"/>
    <svg x="20" y="20" width="480" height="256" viewBox="0 0 480 256" overflow="hidden">${picture(key)}</svg>
    <g fill="#192c32" font-family="Microsoft YaHei,sans-serif"><path d="M20 278h480v2H20zM20 293h34L38 305zM20 298v18h34v-18l-16 11z"/>
    <text x="64" y="314" font-size="21" font-weight="bold" letter-spacing="2">伊顿邮政</text>
    <text x="181" y="312" font-family="monospace" font-size="16" letter-spacing="1">EDEN POST</text>
    <text x="499" y="313" text-anchor="end" font-size="19" letter-spacing="1">${name}　${place}</text></g></svg>`;
  }
  function postmark(id,time){
    const {y,n,clock}=EUT.date(time);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 236 150" class="postmark" aria-hidden="true">
    <g stroke="currentColor" fill="none"><circle cx="163" cy="75" r="68" stroke-width="4"/><circle cx="163" cy="75" r="60" stroke-width="2"/><path d="M99 53h128M99 96h128" stroke-width="2.5"/>
    ${repeat(5,i=>`<path d="M0 ${44+i*16}q23-12 46 0t42 0" stroke-width="3"/>`)}</g>
    <g text-anchor="middle" fill="currentColor" font-weight="700" font-family="monospace">
    <text x="163" y="43" font-size="18" font-family="Microsoft YaHei,sans-serif">${esc(Rail.name(id))}</text>
    <text x="163" y="82" font-size="20">${y}.${n===480?'校历':pad(1+Math.floor(n/40))+'.'+pad(n%40+1)}</text>
    <text x="163" y="119" font-size="15">${esc(Rail.code(id))}　${clock.slice(0,5)}</text></g></svg>`;
  }
  const panorama=(key='city',mono=false)=>`<svg viewBox="0 0 480 256" class="engraving" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" overflow="hidden">${picture(key,mono)}</svg>`;
  return {editions,stamp,postmark,panorama};
})();
