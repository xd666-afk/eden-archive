/* 离线绘制明信片。分享图只写寄收地和称呼，不带街道、门牌及本机邮单号。 */
window.Postcard=(()=>{
  async function plate(xml,w,h){
    const src=xml.replace('<svg ',`<svg width="${w}" height="${h}" color="#1b302f" `);
    const img=new Image();
    const url=URL.createObjectURL(new Blob([src],{type:'image/svg+xml;charset=utf-8'}));
    try{img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
  }
  async function save({d,plan}){
    const canvas=document.createElement('canvas'),A=Printwork;
    const stamp=Object.hasOwn(A.editions,d.stamp)?d.stamp:'rail';
    const [picture,ticket,seal]=await Promise.all([
      plate(A.panorama(stamp),1920,1024),plate(A.stamp(stamp),1040,676),plate(A.postmark(d.from,plan.at),708,450)
    ]);
    const ctx=canvas.getContext('2d'),ink='#182b31',orange='#b2421c',line='#80918b',paper='#f2efdf';
    const font=(size,bold=false,mono=false)=>{ctx.font=(bold?'700 ':'')+size+'px '+(mono?'Consolas,monospace':'"Microsoft YaHei",sans-serif')};
    function lines(text,width){
      const list=[];
      for(const passage of text.split(/\r?\n/)){
        let buffer='';
        for(const ch of passage){
          if(buffer&&ctx.measureText(buffer+ch).width>width){list.push(buffer);buffer=''}
          buffer+=ch;
        }
        if(buffer||list.at(-1)!=='')list.push(buffer);
      }
      return list;
    }
    const content=d.letter||'';
    font(33);
    const rows=lines(content,965);
    const h=Math.max(1180,630+rows.length*56);
    canvas.width=1800;canvas.height=h;
    const rect=(x,y,w,t,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,t)};
    const write=(text,x,y,color=ink,width=1430)=>{ctx.fillStyle=color;ctx.fillText(text,x,y,width)};
    rect(0,0,1800,h,paper);
    ctx.save();ctx.globalAlpha=.085;ctx.drawImage(picture,840,h-560,1050,560);ctx.restore();
    for(let i=-1;i<25;i++){
      ctx.save();ctx.translate(80*i,0);ctx.transform(1,0,-.52,1,0,0);rect(0,0,48,22,i%2?ink:'#fa733b');ctx.restore();
    }
    font(52,true);write('伊顿邮政',88,120);
    font(26,true,true);write('EDEN POST   /   '+Rail.code(d.from)+'  —  '+Rail.code(d.to),340,116);
    rect(90,167,1620,2,ink);rect(1125,225,2,h-380,line);
    ctx.drawImage(ticket,1320,228,390,254);
    ctx.save();ctx.translate(1390,535);ctx.rotate(-.2);ctx.globalAlpha=.9;ctx.drawImage(seal,-208,-116,368,234);ctx.restore();
    font(27,true);write('寄往　'+Rail.name(d.to),1196,681,orange,498);
    font(38,true);write(d.receiver,1196,748,ink,500);
    font(25,true,true);write(Life.time(plan.at)+'  EUT',1196,820,ink,480);
    font(29);write('北地纪念邮票　/　'+A.editions[stamp][0],1196,h-207,ink,496);
    font(46,true);write(d.receiver,91,287,ink,924);
    for(let i=0;i<Math.max(7,rows.length);i++)rect(90,394+i*56,966,1,'#b7beb1');
    font(33);rows.forEach((str,i)=>write(str,91,381+i*56,ink,966));
    ctx.textAlign='right';font(34,true);write(d.sender,1050,h-221,ink,900);
    font(24);write('寄自　'+Rail.name(d.from),1050,h-165,ink,900);ctx.textAlign='left';
    rect(90,h-111,1620,2,ink);
    font(22,true,true);write('EDEN     /     '+Rail.code(d.from)+'    +    '+Rail.code(d.to),90,h-54);
    font(24,true);write('北地邮路　　'+Rail.name(d.from)+'　→　'+Rail.name(d.to),1196,h-54,ink,510);
    const file=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!file)throw Error('No canvas data');
    const a=document.createElement('a');
    const day=EUT.date(plan.at);
    a.href=URL.createObjectURL(file);
    a.download='伊顿明信片-'+Rail.code(d.from)+'-'+Rail.code(d.to)+'-'+day.y+'-'+(day.n+1)+'.png';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  return {save};
})();
