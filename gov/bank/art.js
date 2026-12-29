/* 三套原创矢量版纹。网页、预览与导出的卡面共用同一图稿。 */
const BankArt=(()=>{
  'use strict';
  let counter=0;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const copper='#ff773d', snow='#f2f2e6', navy='#102433';
  const sign=fill=>`<g transform="translate(42 39)" fill="${fill}">
    <path d="M4 16 32 1l28 15v7L32 9 4 23zM4 41l28 14 28-14v7L32 63 4 48z"/>
    <path d="m4 28 13-6.5v8L12 32l5 2.5v8L4 36zm56 0v8l-13 6.5v-8l5-2.5-5-2.5v-8z"/>
    <path fill="${copper}" d="m32 15 10 5v24l-10 5-10-5V20z"/>
    <text x="84" y="29" font-size="31" font-weight="700" letter-spacing="5">伊顿银行</text>
    <text x="85" y="55" font-size="17" font-weight="700" letter-spacing="4.6">EDEN BANK</text></g>`;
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
  function moons(uid){
    return `<rect width="800" height="490" fill="#102739"/>${stars}
      <g transform="rotate(-23 574 224)">
       <circle cx="574" cy="224" r="193" fill="#1d465b" stroke="#acced0" stroke-width="2"/>
       <g fill="none" stroke="#bed9d5" stroke-width="1.15" opacity=".83">
        ${repeat(37,i=>`<ellipse cx="574" cy="224" rx="${(193*Math.sin((i+.3)*.042)).toFixed(1)}" ry="193"/>`)}
        ${repeat(33,i=>{const a=(i-16)*.094;return `<ellipse cx="574" cy="${(224+184*Math.sin(a)).toFixed(1)}" rx="${(193*Math.cos(a)).toFixed(1)}" ry="${(57*Math.cos(a)).toFixed(1)}"/>`})}
       </g>
       <g fill="none" stroke="#8cb3bf" opacity=".62">
        ${repeat(8,i=>`<ellipse cx="574" cy="224" rx="${326+i*11}" ry="${103+i*2}"/>`)}
       </g>
       <ellipse cx="574" cy="224" rx="450" ry="133" fill="none" stroke="${copper}" stroke-width="5"/>
       <circle cx="309" cy="331.5" r="13" fill="${copper}" stroke="${navy}" stroke-width="5"/>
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
  function card(skin,id='',back=false){
    const uid='etch'+(++counter),light=skin==='rail';
    const [,,description,en]=BankConfig.designs.find(d=>d[0]===skin);
    const code=Eden.esc(id||'EB　/　PERSONAL');
    return `<svg xmlns="http://www.w3.org/2000/svg" class="eb-card" viewBox="0 0 800 490" width="800" height="490" role="img" aria-label="${description} · 电子卡${back?'背面':'正面'}" font-family="Microsoft YaHei, sans-serif">
      <defs><pattern id="${uid}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 5 0" stroke="#f7efe3" opacity=".45"/></pattern></defs>
      ${back?`<rect width="800" height="490" fill="${navy}"/>
       <rect y="132" width="800" height="78" fill="#091620"/>
       <rect x="48" y="237" width="704" height="64" fill="url(#${uid})"/>
       <path d="M48 326h704" stroke="#829fa8"/>
       <text fill="${snow}" x="48" y="368" font-size="23" letter-spacing="3">电子卡　 /　 仅供伊顿本机模拟</text>
       <text fill="${copper}" x="752" y="77" font-size="22" text-anchor="end" letter-spacing="3">EDEN　/　${en}</text>`
       :`${({rail,harbor,moons})[skin](uid)}${chip}`}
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
