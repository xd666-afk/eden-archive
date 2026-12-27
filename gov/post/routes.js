/* 收寄、封发与转运均按伊顿统一时间。时刻以秒保存，运行图使用自基准日起的分。 */
window.PostRoutes=(()=>{
  const {DAY,HOUR,midnight,now,hub,office,short,clock}=Life;
  const epoch=Rail.epochDay*DAY;
  const methods={
    common:['平寄','按日两次封发，随普通邮袋转运。',0],
    signed:['挂号','分袋登记，投递时核对收件人。',30],
    express:['快邮','优先封发，接续最早可达班次。',90]
  };
  const kinds={letter:'信函',card:'明信片',parcel:'包裹'};
  const weightUnits={块:1,锭:8,束:64};
  const weight=d=>d.kind==='parcel'?Number(d.weight)*weightUnits[d.unit]:1;
  const units=n=>n%64===0?n/64+' 束':n%8===0?n/8+' 锭':n+' 块';
  const range=(id,door=false)=>door?[8*HOUR,18*HOUR]:hub(id)?[6*HOUR,21*HOUR]:[7*HOUR+30*60,18*HOUR];
  const hours=(id,door=false)=>range(id,door).map(clock).join(' — ');
  function opening(s,id,door=false){
    const [start,close]=range(id,door),t=midnight(s),minute=s-t;
    return minute<start?t+start:minute>=close?t+DAY+start:s;
  }
  const earliest=(id,door=false,s=now())=>opening(Math.ceil((s+60*(door?32:8))/60)*60,id,door);
  function available(s,from,door,t=now()){
    if(!Number.isSafeInteger(s)||s%60||s<earliest(from,door,t))return '时间已过或来不及收寄，请选择下一个可寄时间。';
    if(s>=midnight(t)+40*DAY)return '可预约今起四十日内的交寄时间。';
    if(opening(s,from,door)!==s)return '该时刻不在收寄时段内，请选 '+hours(from,door)+'，截止时刻前交寄。';
    return '';
  }
  function sealed(s,method){
    if(method==='express')return s+16*60;
    if(method==='signed')return s+40*60;
    const start=midnight(s);
    return [10*HOUR,17*HOUR,DAY+10*HOUR].map(t=>t+start).find(t=>t>=s+32*60);
  }
  function onward(from,to,s){
    if(from===to)return [];
    const minute=(s-epoch)/60,day=Rail.day(minute);
    // 班次每日重复。考虑跨日发车和经枢纽接续，按到达时刻排序。
    const trip=[...Rail.trips(from,to,day),...Rail.trips(from,to,day+1)]
      .filter(t=>t.dep>=minute).sort((a,b)=>a.arr-b.arr||a.legs.length-b.legs.length||b.dep-a.dep)[0];
    if(!trip)throw Error('两地间暂未排定邮路');
    return trip.legs.map(l=>({no:l.no,from:l.from,to:l.to,dep:epoch+60*l.dep,arr:epoch+60*l.arr,km:l.km}));
  }
  function plan(d){
    const at=Number(d.when),local=d.from===d.to,fast=d.method==='express';
    const seal=sealed(at+(d.take==='door'?32*60:0),d.method);
    const legs=onward(d.from,d.to,seal);
    const arrived=legs.at(-1)?.arr??(seal+(fast?32:64)*60);
    const collection=d.drop==='desk';
    const delivered=opening(arrived+(fast?32:64)*60,d.to,!collection);
    const base=d.kind==='parcel'?28:d.kind==='letter'?8:5;
    const bulk=d.kind==='parcel'?Math.ceil(weight(d)/8)*4:0;
    const distance=legs.reduce((sum,l)=>sum+l.km,0);
    const route=local?0:Math.ceil(distance/400)*(1+Math.ceil(weight(d)/16));
    const items=[['基本邮资',base],['包裹计重',bulk],['跨站转运',route],[methods[d.method][0]+'附费',methods[d.method][2]],['上门揽收',d.take==='door'?15:0],['投递到址',collection?0:10]].filter(([,amount])=>amount);
    const fee=items.reduce((sum,[,n])=>sum+n,0);
    return {at,local,seal,legs,arrived,delivered,fee,items};
  }
  function events(r){
    const {d,plan:p}=r;
    const all=[[r.created,'邮单已登记','可在交寄前撤销预约']];
    if(r.cancelled)return [...all,[r.cancelled,'预约已撤销','原邮单停止流转']];
    all.push([p.at,d.take==='door'?'上门揽收':'窗口交寄',office(d.from)],[p.seal,'封发',p.local?'转本站投递班':office(d.from)]);
    for(const l of p.legs){
      all.push([l.dep,l.no+' 邮袋发车',Rail.name(l.from)+' → '+Rail.name(l.to)]);
      all.push([l.arr,l.to===d.to?'到达收件地邮局':'中转交接',office(l.to)]);
    }
    all.push([p.delivered,d.drop==='desk'?'到局待取':'投递到址',office(d.to)+(d.method==='common'?'':'　·　核名签收')]);
    if(r.received)all.push([r.received,'已签收',d.receiver]);
    return all;
  }
  const state=(r,s=now())=>events(r).filter(e=>e[0]<=s).at(-1)?.[1]||'邮单已登记';
  function nextTrains(id,t=now()){
    const d=Rail.day((t-epoch)/60);
    return [d,d+1,d+2].flatMap(n=>Rail.board(id,n)).map(b=>({at:epoch+b.at*60,no:b.s.no,to:b.s.last,line:Rail.route[b.s.line].name})).filter(b=>b.at>=t).slice(0,3);
  }
  const rangeLabel=(ts,t=now())=>(midnight(t)===midnight(ts)?'今日':midnight(ts)===midnight(t)+DAY?'明日':short(ts))+' '+clock(ts);
  return {methods,kinds,weightUnits,weight,units,hours,earliest,available,plan,events,state,nextTrains,rangeLabel};
})();
