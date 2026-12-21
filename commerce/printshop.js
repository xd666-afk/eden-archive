/* 六城商号联合印务 · 橱窗招贴与门牌 */
const Press=(()=>{
 const {makers,all,goods,price}=Book;
 const strokes={
   go:'M6 18 18 6M6 6H18V18',next:'M3 12H21M14 5l7 7-7 7',prev:'M21 12H3M10 5l-7 7 7 7',
   clip:'M5 3h14v18l-7-5-7 5Z',close:'m5 5 14 14M5 19 19 5',
   search:'M21 21l-6-6M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
   down:'m6 9 6 6 6-6',print:'M6 8V3h12v5M6 18H2V8h20v10h-4M6 13h12v8H6ZM17 11h2',
   add:'M12 4v16M4 12h16',minus:'M4 12h16',check:'m4 13 5 5L20 6',open:'M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7',
   pin:'M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12Zm0-9a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z'
 };
 const svg=(name,solid=false)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="${solid?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linejoin="miter"><path d="${strokes[name]}"/></svg>`;
 const pad=n=>String(n).padStart(2,'0');
 const sign=k=>`<img class="sign" alt="" src="/eden-archive/commerce/${k}.svg">`;
 const stamp=k=>`<i aria-hidden="true" class="stamp" style="--stamp:url(/eden-archive/commerce/${k}.svg)"></i>`;
 const ink=k=>`--tone:${makers[k].tone};--stock:${makers[k].paper}`;
 const img=(n,alt,high=false)=>`<img class="photo" src="/eden-archive/commerce/${n}.webp" alt="${alt}" ${high?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`;
 const adLine=k=>makers[k].ad.split('\n').join('<br>');
 const picAlt={
   window:'南廊橱窗里的九仓罐头和峡口饮料，玻璃上有钟楼的倒影',gorge:'餐车上的峡口瓶树汁和冰杯',silo:'橙红色的九仓罐头、热饼和一碗矿工豆',
   field:'穗河农社的麦袋、鲜菜与麦茶',weave:'靛蓝条纹绒草挎包与织机',breakwater:'防波堤上的三堤青鱼罐头',carrier:'廊棚下的赤橙岭轮自行车',qin:'秦记转运货栈的木制门牌与磅秤',
   works:'铁岭装配厅内的蒸汽牵引车',yard:'新港船台上的客货船与门吊'
 };
 const ads=['meal','bottle','beans','fish','oat','bike','bag','weigh','tractor','coaster'];
 function poster(k){
    const brand=makers[k],n=all.indexOf(k),item=Book.get(ads[n]);
    return `<article class="bill design-${n%3}" style="${ink(k)}">
     <div class="bill-lint"><b>${brand.name}</b><small>${brand.city}　 /　${pad(n+1)}</small></div>
     <div class="bill-art">${img(brand.photo,picAlt[brand.photo],true)}</div>
     <div class="bill-words"><div>${adLine(k)}</div><div class="roundel">${sign(k)}</div></div>
     <div class="bill-end"><span>${item.name}<small>${item.size}</small></span><strong>${item.price===null?'来函洽订':price(item.price)}</strong></div>
     <div class="bill-lines"></div>
    </article>`;
 }
 return {pad,svg,img,ink,sign,stamp,picAlt,poster,adLine};
})();

