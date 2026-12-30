/* 伊顿风物系列矢量版纹。网页、预览与导出的卡面共用同一图稿。 */
const BankArt=(()=>{
  'use strict';
  let counter=0;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const copper='#ff773d', snow='#f2f2e6', navy='#102433';
  const sign=fill=>`<g transform="translate(42 39)" fill="${fill}">
    <path d="M4 16 32 1l28 15v7L32 9 4 23zM4 41l28 14 28-14v7L32 63 4 48z"/>
    <path d="m4 28 13-6.5v8L12 32l5 2.5v8L4 36zm56 0v8l-13 6.5v-8l5-2.5-5-2.5v-8z"/>
    <path fill="${copper}" d="m32 15 10 5v24l-10 5-10-5V20z"/>
    <text x="84" y="29" font-size="29" font-weight="700" letter-spacing="3">伊顿中央银行</text>
    <text x="85" y="55" font-size="15" font-weight="700" letter-spacing="2.6">EDEN CENTRAL BANK</text></g>`;
  const chip=`<g transform="translate(52 195)" fill="#d3c6a0" stroke="#695d49" stroke-width="2">
    <rect width="77" height="59" rx="8"/><path fill="none" d="M0 19h23l7-6h18l6 6h23M0 40h23l7 6h18l6-6h23M23 19v21m31-21v21M15 0l15 13m18 33 15 13M63 0 48 13M30 46 15 59"/></g>`;
  const hash=i=>Math.sin(i*11.7)*.48+Math.sin(i*4.007)*.32+Math.cos(i*3.1)*.2;
  function hills(colors,base,amplitude,hatch){
    return colors.map((color,j)=>{
      const y=x=>Math.round(base+j*38+amplitude*(.76*Math.sin(x*.013+1.1*j)+.28*Math.cos(.029*x+4*j)+.13*Math.sin(x*.08+2*j)+.14*hash(x+34*j)));
      const d='M0 500'+repeat(201,i=>`L${i*4} ${y(i*4)}`)+'V500Z';
      return `<path d="${d}" fill="${color}"/>`+(j===1?`<path d="${d}" fill="url(#${hatch})"/>`:'');
    }).join('');
  }
  const stars=repeat(74,i=>`<circle cx="${(i*631+15)%800}" cy="${(i*i*11+5*i+32)%316}" r="${i%9===0?1.9:1}" fill="${snow}" opacity="${.1+(i%7)/10}"/>`);
  // 正投影网格只取朝向观察者的半球。轮廓以外的轨道先印，实色球面将其遮住。
  function globe(){
    const R=193,tilt=.30,s=Math.sin(tilt),c=Math.cos(tilt);
    const point=(x,y)=>`${(R*x).toFixed(2)} ${(R*y).toFixed(2)}`;
    const meridians=repeat(72,i=>{
      const a=i*Math.PI/36,sa=Math.sin(a),ca=Math.cos(a);
      const start=Math.atan2(-c*ca,s);
      return 'M'+repeat(33,j=>{
        const b=start+(Math.PI/2-start)*j/32;
        return point(Math.cos(b)*sa,-c*Math.sin(b)+s*Math.cos(b)*ca)+' ';
      });
    });
    const parallels=repeat(35,i=>{
      const a=(i-17)*Math.PI/36,x=Math.cos(a),y=-c*Math.sin(a);
      const t=-s*Math.tan(a)/c;
      if(t>=1)return '';
      if(t<=-1)return `<ellipse cy="${R*y}" rx="${R*x}" ry="${R*s*x}"/>`;
      const edge=x*Math.sqrt(1-t*t),v=y+s*x*t;
      return `<path d="M${point(-edge,v)}A${point(x,s*x)} 0 ${t<0?1:0} 0 ${point(edge,v)}"/>`;
    });
    return `<g transform="translate(574 224)">
      <circle r="${R}" fill="#1d465b"/>
      <g fill="none" stroke="#c4dfda" stroke-width="1.35" opacity=".86">
       <path d="${meridians}"/>${parallels}
      </g>
      <circle r="${R}" fill="none" stroke="#b8d8db" stroke-width="2.5"/>
    </g>`;
  }
  const sphere=globe();
  function moons(uid){
    return `<rect width="800" height="490" fill="#102739"/>${stars}
      <g transform="rotate(-23 574 224)">
       <g fill="none" stroke="#8cb3bf" opacity=".62">
        ${repeat(8,i=>`<ellipse cx="574" cy="224" rx="${326+i*11}" ry="${103+i*2}"/>`)}
       </g>
       <ellipse cx="574" cy="224" rx="450" ry="133" fill="none" stroke="${copper}" stroke-width="5"/>
       <circle cx="309" cy="331.5" r="13" fill="${copper}" stroke="${navy}" stroke-width="5"/>
       ${sphere}
      </g>
      <circle cx="300" cy="138" r="26" fill="${copper}"/><circle cx="300" cy="138" r="34" fill="none" stroke="${copper}" opacity=".6"/>
      ${hills(['#738f9c','#385b72','#122b3f','#0b1b29'],324,48,uid)}`;
  }
  function rail(uid){
    return `<rect width="800" height="490" fill="#e5e2cf"/>
      <circle cx="584" cy="162" r="116" fill="#fe713b"/>
      <g stroke="#3d5b65" stroke-width="1.3" fill="none" opacity=".54">
       ${repeat(20,i=>`<path d="M260 ${122+i*4}Q465 ${129+i*6} 810 ${40+i*6}"/>`)}
      </g>
      ${hills(['#a3b3ae','#69848b','#4a6776','#243e51'],264,47,uid)}
      <g fill="#11293a">
        ${repeat(9,i=>`<path transform="translate(${i*100-46} 278)" d="M0 145V0H100V145H89V68C89 8 11 8 11 68V145Z"/>`)}
        <path d="M0 266h800v12H0zM0 260h800v3H0z"/>
        ${repeat(51,i=>`<rect x="${i*16}" y="254" width="2" height="12"/>`)}
        <g transform="translate(224 229)">
          ${repeat(4,i=>`<g transform="translate(${i*111} 0)"><path d="M0 25V0H109v25Z"/><path d="M0 18h109v4H0z" fill="${copper}"/>${repeat(8,k=>`<rect x="${k*12+8}" y="5" width="8" height="8" fill="#d4e0d7"/>`)}</g>`)}
          <path d="M445 25V-4h75l13 13v16Z"/><path d="M505 0h12l9 10h-21z" fill="${snow}"/><path d="M445 18h88v4h-88z" fill="${copper}"/>
        </g>
      </g>
      ${hills(['#102433'],396,31,uid)}`;
  }
  function harbor(uid){
    return `<rect width="800" height="490" fill="#1e4b57"/>
      <g fill="none" stroke="#80b7ba" stroke-width="1.2" opacity=".62">${repeat(27,i=>`<ellipse cx="596" cy="117" rx="${124+i*6}" ry="${124+i*6}"/>`)}</g>
      <path d="M585 115 0 132V253Z" fill="#8dc0bd" opacity=".3"/>
      <path d="M605 111 800 39V159L605 126Z" fill="#bcdcd9" opacity=".47"/>
      <path d="M585 118 0 192M595 118l205-23" stroke="${snow}" stroke-width="2"/>
      <circle cx="360" cy="234" r="45" fill="#f6955f"/>
      ${hills(['#27616b','#204551'],304,31,uid)}
      <g fill="#102431">
       <path d="m557 144 37-13 42 13 1 13h-81zm8-43 31-20 31 20zM558 136h76v-7h-76z"/>
       <path d="M596 82V50m-36 85v-21h72v21" fill="none" stroke="#101f30" stroke-width="4"/>
       <path d="M574 102h44v29h-44z" fill="${snow}"/><path d="M574 100v32m44-32v32m-28-32v32" stroke="#102431" stroke-width="5"/>
       <path fill="${snow}" d="M571 157h50l12 156h-74z"/><path fill="${copper}" d="M568 190h56l3 36h-62zm-6 73h68l3 39h-74z"/>
       <path d="M601 157h20l12 156h-37z" opacity=".4"/>
       <path d="M480 305v-43l35-21 35 21v43zm158 0v-26l28-19 38 19v26zM392 340l70-43h265l73 28v60H320z"/>
       ${repeat(3,i=>`<path d="M${494+i*16} 268h9v12h-9z" fill="#efb072"/>`)}
      </g>
      <path fill="${navy}" d="M0 338h800v152H0z"/>
      <g stroke="#87b5ba" fill="none">${repeat(22,i=>`<path d="M-10 ${320+i*6}q${30+i} ${((i%4)-3)*6-17} ${60+i*2} 0${`t${60+i*2} 0`.repeat(14)}"/>`)}</g>`;
  }
  // 穗河的筒仓矮而宽。前景燕麦穗从左右两侧探入，收割后的畦沟向远岸汇合。
  function grain(uid){
    const tank=(x,y,w)=>`<g transform="translate(${x} ${y}) scale(${w/100})">
      <path fill="#274742" d="M-4 4 37-20H63L104 4V12H-4Z M0 9H100V144H0Z"/>
      <path fill="#e4c991" d="M4 10H71V140H4ZM4 4 39-16H57L72 4Z"/>
      <path fill="#a6996b" d="M50 10H73V140H50Z"/>
      <path d="M0 21H100M0 116H100M44-21V-31H57V-21" fill="none" stroke="#284d48" stroke-width="4"/>
      <path d="${repeat(12,i=>`M${6+i*7} 10V135`)}" stroke="#314d42" opacity=".6" fill="none"/>
      <path d="M9 48H28V60H9Z" fill="#345752"/></g>`;
    const oats=repeat(10,i=>{
      const x=i*34-22,y=413+(i%3)*18,angle=-30+8*(i%4),body=135+hash(3*i)*53;
      return `<g transform="translate(${x} ${y}) rotate(${angle})" fill="${i%2?'#efb552':'#f9dd95'}">
        <path d="M0 10Q-14 -90 0 -${body+65}" stroke="currentColor" stroke-width="2.8" fill="none"/>
        <g transform="translate(-4 -${body})">
          ${repeat(7,k=>`<g transform="translate(${.5*k} ${18-11*k}) scale(${k%2?1:-1} 1)">
           <path d="M0 0Q-23 -20-33 -2M-32 -3l-8 23" stroke="currentColor" stroke-width="1.7" fill="none"/>
           <path d="M-32 -4Q-19 6-35 19Q-42 3-32-4Z"/></g>`)}
        </g></g>`;
    });
    return `<rect width="800" height="490" fill="#f0e3bc"/>
      <circle cx="500" cy="167" r="129" fill="#f37b36"/>
      <g fill="none" stroke="#bd7434" opacity=".6">${repeat(11,i=>`<circle cx="500" cy="167" r="${136+5*i}"/>`)}</g>
      <path fill="#eee3c2" d="M314 121H601L426 127H306ZM502 96H680L532 101H500Z"/>
      ${hills(['#ada878','#768769'],204,25,uid)}
      <path fill="#274742" d="M434 86H694V93H434ZM409 203V92H425V53H456V203Z"/>
      <path fill="#f3c068" d="M415 104H422V200H415ZM432 60H441V78H432Z"/>
      ${tank(656,148,70)}${tank(559,126,93)}${tank(452,119,103)}
      <path fill="#25483e" d="M0 217H328L374 191H664L706 213H800V281H0Z"/>
      <path d="${repeat(30,i=>`M${358+i*10} 206v8`)}" stroke="#d9ad5d" stroke-width="6"/>
      <path fill="#f5c451" d="M0 248Q297 209 800 243V450H0Z"/>
      <path fill="#df8e31" d="M0 257Q317 232 508 276T800 277V450H0Z"/>
      <path fill="#2d584a" d="M10 323Q395 299 800 232V257Q339 290 10 350Z"/>
      <path d="${repeat(27,i=>`M${684+i*5} 254Q${417+i*14} ${275+i} ${-116+i*46} 425`)}" fill="none" stroke="#ffda76" stroke-width="5"/>
      <path fill="#173e38" d="M0 277Q173 235 342 360T800 354V450H0Z"/>
      <g color="#f6ce72">${oats}</g>`;
  }
  function forge(uid){
    const stack=(x,y,w)=>`<g transform="translate(${x} ${y})">
      <path d="M0 0h${w}l7 244h-${w+14}Z" fill="#243446"/>
      <path d="M1 0H${w}V6H1ZM0 18H${w}V26H0ZM0 37H${w+1}V44H0Z" fill="#e6ae78"/>
      <path d="M0 0H5L1 239H-6Z" fill="#f27948"/></g>`;
    const sparks=repeat(62,i=>{
      const a=(i%9)*.29+.24,r=34+((i*47)%109),dx=Math.cos(a),dy=Math.sin(a);
      return `<path d="M${(532+dx*r).toFixed(1)} ${(384-dy*r).toFixed(1)}l${(dx*10).toFixed(1)} ${(-dy*10).toFixed(1)}" stroke="${i%4?'#ffbd68':'#fff3b7'}" stroke-width="${2+i%3}"/>`;
    });
    return `<rect width="800" height="490" fill="#231f2b"/>
      <circle cx="541" cy="318" r="288" fill="#a33827"/>
      <circle cx="541" cy="318" r="222" fill="#f35e2e"/>
      <g fill="none" stroke="#ed8545" opacity=".6">${repeat(11,i=>`<circle cx="541" cy="318" r="${232+5*i}"/>`)}</g>
      ${hills(['#623030','#442537'],271,32,uid)}
      ${stack(371,136,18)}${stack(313,170,24)}${stack(749,117,21)}
      <g fill="#111f2b">
        <path d="M0 266H127L194 231V262L258 231V262L322 231V262H437V432H0Z M629 291H677V254L747 228V265L800 239V446H629Z"/>
        <path d="M0 157H226L426 283L412 293L222 168H0Z"/>
        <path d="M0 198H200L388 323V325L198 202H0Z"/>
        <path fill="none" stroke="#14242c" stroke-width="5" d="M151 160 180 202 205 165 230 219 253 185 277 252 300 210 323 279 347 244 372 311"/>
        <path fill="#d66938" d="${repeat(17,i=>`M${8+i*22} 283h14v19h-14z`)}${repeat(9,i=>`M${638+i*21} 312h11v24h-11z`) }"/>
        <path d="M-2 403 363 369H800V443H0Z"/>
      </g>
      <path fill="none" d="M608 -9V123L574 191M687 -9V123L704 166" stroke="#14202a" stroke-width="9"/>
      <g transform="translate(47 7) rotate(-29 628 176)">
        <path d="M492 111H744L713 257H558L539 142Z" fill="#14222e" stroke="#0e1825" stroke-width="5"/>
        <path d="M506 119H727L712 128H540ZM567 244H714L710 254H570Z" fill="#c55031"/>
        <path d="M541 147H738M550 210H728" stroke="#53616a" stroke-width="6"/>
        <path d="M557 157V202M709 157V202" stroke="#a85638" stroke-width="9"/>
        <circle cx="630" cy="177" r="36" fill="#253745" stroke="#5f727a" stroke-width="6"/>
        <circle cx="630" cy="177" r="14" fill="#14222e"/>
      </g>
      <path d="M547 184Q508 186 515 222L510 374H555L536 236Q530 199 558 190Z" fill="#ff9935"/>
      <path d="M544 185Q513 188 524 227L523 367H539L534 225Q526 192 556 184Z" fill="#fff0aa"/>
      <path d="M0 393 534 354 800 392 800 418H0Z" fill="#ed602b"/>
      <path d="M0 403 534 356 800 400 529 377Z" fill="#ffc657"/>
      <path d="M203 390 534 355 699 384 522 366Z" fill="#fff4c7"/>
      ${sparks}`;
  }
  // 《越冰船》中的圣赫尔达号，保留货轮的桅杆、四方船桥与低矮的黑色舷板。
  function ice(uid){
    const floes=repeat(23,i=>{
      const x=(i*239)%875-55,y=319+(i*17+i*i*7)%89,s=(y-285)/100;
      return `<g transform="translate(${x} ${y}) scale(${s} ${s})">
        <path fill="#388798" d="M0 0 88 2 69 14 13 14Z"/>
        <path fill="${i%3?'#d6f1ec':'#9cd4d6'}" d="M0 0 38-9 88 2 58 9 23 7Z"/></g>`;
    });
    return `<rect width="800" height="490" fill="#9cd5db"/>
      <circle cx="540" cy="143" r="107" fill="#fff3d2"/>
      <path fill="#e6f7eb" d="M45 148H335L154 155H34ZM560 66H800V70L515 72ZM180 123H476L401 128H225Z"/>
      <path fill="#5c9eaf" d="M0 184 127 137 171 154 232 140 336 207 476 224 607 178 666 106 731 78 800 115V303H0Z"/>
      <path fill="#e1f0e9" d="M0 184 127 137 171 154 232 140 200 176 124 157 108 180 0 209ZM618 167 666 106 731 78 800 115 706 98 657 158Z"/>
      <path fill="#2f6e8b" d="M0 195 50 175 78 199 150 162 243 216 318 252H505L659 153 686 174 757 120 800 133V290H0Z"/>
      <path fill="#85c5cf" d="M75 197 150 162 126 202 165 223 147 257 135 245 55 285ZM604 248 659 153 683 176 656 228ZM702 252 757 120 800 133V169L764 188 746 248Z"/>
      <path fill="url(#${uid})" d="M624 218 659 153 686 174 670 215 633 240ZM0 193 61 184 83 226 0 291Z"/>
      <path fill="#1b536c" d="M0 258H800V456H0Z"/>
      <path stroke="#7bc7c5" stroke-width="2" d="${repeat(23,i=>`M${i*283%760} ${264+i*5}h${i%4*30+69}`)}"/>
      <g fill="${navy}" stroke="${navy}">
        <path d="M241 238V129M226 153h37M614 243V100M589 135H638M196 240v-30M694 210v-32" stroke-width="5"/>
        <path d="M177 236 241 152 360 233M320 236 241 133 434 171 614 105 694 211M527 231 614 137 696 224" fill="none" stroke-width="2"/>
        <path d="M614 96 660 106 614 114Z" fill="${copper}" stroke="none"/>
        <path d="M359 213 342 132H379L389 211Z"/>
        <path fill="${copper}" stroke="none" d="M345 146H381L385 168H350Z"/>
        <path d="M323 243V206H410V171H507V203H548V246Z" fill="#fae6c9" stroke-width="4"/>
        <path d="M396 168H517V178H396ZM309 201H558V209H309Z"/>
        ${repeat(5,i=>`<rect x="${420+i*16}" y="181" width="12" height="16"/>`)}
        ${repeat(10,i=>`<rect x="${337+i*21}" y="217" width="11" height="10"/>`)}
        <path d="M172 229H511L554 210H723L660 302H228L185 284Z"/>
        <path d="M239 275H682L671 290H260Z" fill="#964436"/>
        <path d="M189 240H521L564 220H707" fill="none" stroke="#d37245" stroke-width="4"/>
        ${repeat(7,i=>`<circle cx="${330+i*31}" cy="256" r="4" fill="#c6ede6"/>`)}
        <circle cx="654" cy="240" r="6" fill="#eef5eb"/>
      </g>
      <path fill="#f1f5eb" d="M0 276 83 278 175 268 213 287 322 298 213 305 103 300 58 324 0 317ZM626 309 682 273 690 285 742 271 800 284V329L717 316Z"/>
      <path fill="#66bac7" d="M0 316 108 299 212 306 86 319 0 357ZM629 311 705 301 789 311 800 321V355L755 326Z"/>
      ${floes}`;
  }
  function clock(uid){
    const houses=repeat(4,i=>{
      const n=76+(i%2)*21,y=233+39*i;
      return `<g transform="translate(${-18-i*38} ${y})">
        ${repeat(11,j=>{
          const h=12*(j*11%3);
          return `<g transform="translate(${n*j} ${h-10})">
            <path d="M0 42V3L14-12H${n-17}L${n} 6V67H0Z" fill="${['#9f6354','#864945','#57383d','#252b36'][i]}"/>
            <path fill="#f9b376" d="M-1 1 12-12H${n-14}L${n+2} 1Z"/>
            <path fill="#ffd696" d="M11 11h5v10h-5zm14 0h5v10h-5zm23 0h9v10h-9z"/>
            </g>`;
        })}</g>`;
    });
    return `<rect width="800" height="490" fill="#ffb06d"/>
      <circle cx="544" cy="171" r="157" fill="#ffe6b8"/>
      <path fill="none" stroke="#c56a44" stroke-width="1.5" d="${repeat(18,i=>`M321 ${20+i*8}Q470 ${231-i*5} 800 ${148-i*6}`)}"/>
      <path fill="#8c514a" d="M0 180 154 136 240 144 354 213 577 252 800 197V420H0Z"/>
      <g transform="translate(71 127) rotate(6)">
        <path fill="#55383c" d="M0 37Q0 1 36 0H281Q315 0 316 43V94H0Z"/>
        <path fill="#ab5c43" d="M10 37Q13 5 36 5H277Q302 5 308 37Z"/>
        ${repeat(8,i=>`<path d="M${18+i*37} 9l-5 32-5 52h15l1-53 6-31Z" fill="#da875b"/>`)}
        <path fill="#f7ac6b" d="${repeat(7,i=>`M${28+i*37} 48h14v5h-14z`) }"/></g>
      <path d="M0 146 92 189 315 202 470 223 800 172V326H0Z" fill="#b7694f"/>
      <path d="M0 224 302 243 454 258 800 217" fill="none" stroke="#ef9464" stroke-width="15"/>
      ${houses}
      <path d="M466 387 455 295 477 281 477 100 459 95 459 81 497 58 630 58 674 88V99L658 107V281L683 300V394Z" fill="#28303b"/>
      <path d="M475 83 500 60H635L651 83ZM487 103H625V299H487ZM468 302H641V396H468Z" fill="#e7a973"/>
      <path d="M501 103H609V292H501ZM480 308H632V400H480Z" fill="#f9cf8e"/>
      <path d="M633 104H648V288H633ZM647 311H667V392H647Z" fill="#a3614b"/>
      <path fill="#663d39" d="${repeat(6,i=>`M${503+i*19} 245h10v40h-10z`)}"/>
      <path d="M504 395V361A52 52 0 0 1 608 361V395Z" fill="#262233"/>
      <path d="M519 382V358A37 37 0 0 1 593 358V382Z" fill="url(#${uid})"/>
      <g transform="translate(556 172)" stroke="#29313b">
        <circle r="61" fill="#ffebbd" stroke-width="7"/>
        ${repeat(64,i=>`<path transform="rotate(${i*5.625})" d="M0-54V-${i%8?49:42}" stroke-width="${i%8?1.5:4}"/>`)}
        <path d="M-28-15 0 0 33-30" fill="none" stroke-linecap="round" stroke-width="6"/>
        <circle r="6" fill="#de4b28" stroke-width="3"/>
      </g>
      <path fill="#161f2a" d="M0 376H800V413H0Z"/>
      <path d="M0 381H800M0 388H800" stroke="#e5a06d" stroke-width="2.5"/>`;
  }
  // 西陆火山的套色地形版画。各圈沿相同的山脊发散，在火口边缘收紧。
  function caldera(uid){
    const line=repeat(150,i=>{
      const a=i*Math.PI/75;
      const k=1+.087*Math.sin(3*a)+.055*Math.cos(8*a)+.04*Math.sin(13*a)+.021*Math.sin(26*a)+.008*hash(i);
      return `${Math.round(221*k*Math.cos(a))} ${Math.round(163*k*Math.sin(a))} `;
    });
    const bands=['#372a43','#5b3146','#883b4a','#bc4d46','#e65c36','#ff8a43','#ffd085','#ffe2af'];
    return `<rect width="800" height="490" fill="#161f34"/>
      <defs>
        <path id="${uid}rim" d="M${line}Z"/>
        <pattern id="${uid}survey" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M0 0H60V60H0Z" fill="none" stroke="#b0c9da" opacity=".15"/>
          <path d="M30 25V35M25 30H35" stroke="#bed1d9" opacity=".55"/>
        </pattern>
      </defs>
      <path d="M0 0H800V490H0Z" fill="url(#${uid}survey)"/>
      <g transform="translate(529 192) rotate(-26)">
        ${repeat(43,i=>{
          const t=i/42,r=1.6-1.36*t;
          const dx=28*Math.sin(7*t)-9,dy=5*Math.cos(9*t);
          const band=Math.floor(i/6);
          return `<use href="#${uid}rim" transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) scale(${r.toFixed(3)} ${(r+.045*Math.cos(t*9)).toFixed(3)})" fill="${bands[band]}" stroke="${bands[Math.min(7,band+2)]}" stroke-width="${i%6?1.2:2.2}" vector-effect="non-scaling-stroke"/>`;
        })}
        <use href="#${uid}rim" transform="translate(10 -4) scale(.217 .18)" fill="#451f33"/>
        <use href="#${uid}rim" transform="translate(9 2) scale(.17 .125)" fill="#12182a"/>
      </g>
      <g transform="translate(538 185)" stroke="#ffedbd" fill="none">
        <circle r="155" stroke-width="1.6"/><circle r="163" stroke-dasharray="2 7"/>
        <path d="M-203 0H-130M-10 0H10M130 0H204M0-173V-130M0-10V10M0 130V193" stroke-width="2.8"/>
        <path d="M-483 176H-279L-162 46H-32" stroke-width="1.5"/>
        <circle cx="-32" cy="46" r="6" fill="#ffedbd"/>
      </g>
      <path d="${repeat(17,i=>`M${53+i*9} 322v${i%4?8:16}`)}" stroke="#ffdb9d" stroke-width="2.8"/>`;
  }
  const drawings={moons,rail,harbor,grain,forge,ice,clock,caldera};
  function card(skin,id='',back=false){
    const uid='etch'+(++counter),light=['rail','grain','ice','clock'].includes(skin);
    const [,,description,en]=BankConfig.designs.find(d=>d[0]===skin);
    const code=Eden.esc(id||'EB　/　PERSONAL');
    return `<svg xmlns="http://www.w3.org/2000/svg" class="eb-card" viewBox="0 0 800 490" width="800" height="490" role="img" aria-label="${description} · 实体卡图样${back?'背面':'正面'}" font-family="Microsoft YaHei, sans-serif">
      <defs><pattern id="${uid}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 5 0" stroke="#f7efe3" opacity=".45"/></pattern></defs>
      ${back?`<rect width="800" height="490" fill="${navy}"/>
       <rect y="132" width="800" height="78" fill="#091620"/>
       <rect x="48" y="237" width="704" height="64" fill="url(#${uid})"/>
       <path d="M48 326h704" stroke="#829fa8"/>
       <text fill="${snow}" x="48" y="368" font-size="23" letter-spacing="3">实体卡图样　 /　 仅供伊顿本机模拟</text>
       <text fill="${copper}" x="752" y="77" font-size="22" text-anchor="end" letter-spacing="3">EDEN　/　${en}</text>`
       :`${drawings[skin](uid)}${chip}`}
      ${sign(light&&!back?navy:snow)}
      <rect y="406" width="800" height="84" fill="#0b1b29"/>
      <path d="M0 406h800" stroke="#afc8cc" opacity=".65"/>
      <text font-family="Consolas,monospace" fill="${snow}" x="48" y="458" font-size="28" letter-spacing="3">${code}</text>
      <text font-family="Consolas,monospace" fill="#c5d6d5" text-anchor="end" x="700" y="456" font-size="22" letter-spacing="2">${en}</text>
      <path fill="${copper}" d="M727 437h10l-10 22h-10zm15 0h10l-10 22h-10zm15 0h10l-10 22h-10z"/>
      <rect x="1.5" y="1.5" width="797" height="487" stroke="#afc8cc" stroke-opacity=".78" stroke-width="3" fill="none"/>
    </svg>`;
  }
  // 延伸入主画面外的轨道，与网站的大弧形转场同向。
  function orbit(){
    return `<svg class="eb-orbit" aria-hidden="true" viewBox="0 0 1120 620" fill="none">
      <g transform="rotate(-24 560 310)">
        <g stroke="#8aadb8" opacity=".46">${repeat(6,i=>`<ellipse cx="560" cy="310" rx="${458+i*43}" ry="${200+i*13}"/>`)}</g>
        <ellipse cx="560" cy="310" rx="546" ry="228" stroke="${copper}" stroke-width="2.5"/>
        <g class="eb-beacon"><circle cx="106" cy="436.65" r="14" fill="${copper}" stroke="#0e151b" stroke-width="5"/></g>
        <circle cx="1014" cy="183.35" r="8" fill="${snow}"/>
      </g></svg>`;
  }
  return {card,orbit};
})();
