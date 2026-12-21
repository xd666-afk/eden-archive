/* 北地客运营业表。时分为伊顿公用站钟，线路里程与计费见编务说明。 */
const Rail=(()=>{
  const {pad,image}=Eden;
  const places={
    landing:['登陆城','LD','首都 · 铁木河北岸',59,'站房在下层台地。去老城请在钟楼西侧候车，携手推车的旅客可沿折返坡道到达中层饮水台。','广场西棚|02 路蒸汽公共汽车|中层台地、老城议会广场|6|05:30|22:30|20','南廊出口|步行|邮局、电报局、站前百货|4'],
    harbor:['新港','XP','东岸 · 深水港',31,'从市中心站沿候船廊方向步行约 00:10 到客运码头。港区货车从库墙一侧通行。出发前请看廊口的泊位牌。','客运东廊|沿海客货船|贝港|10|07:40,13:30,17:20','港池南廊|沿海客货船|石滩|10|06:50,15:10'],
    grain:['穗城','SC','穗河三角洲 · 高台',48,'铁路货场在粮仓东侧，河港在南侧。前往河港请走高台外沿的客行廊，勿穿过装粮栈桥。','站南长廊|河港班船|下游集镇|16|06:30,09:40,14:00,16:40','站西口|农社马车|农具街、西郊试验站|8|06:10|18:10|60'],
    ridge:['铁岭','TL','南麓 · 工业谷地',54,'南线客车停靠谷地北侧的客站。厂内线、矿车线及货运支线均不办理客运。上山近路有石阶，携带行李可绕行宽台。','站前坡下|交班汽车|机械制造厂、文化宫、夜校|5|05:00|23:00|30','西侧站口|步行|坡台住宅区|18'],
    west:['西港','XG','西线 · 长峡北岸',79,'车站在城北。沿着主街往南可到码头，退潮时的临时浮桥入口另挂牌。大件行李可在广场雨棚边交付搬运。','站前广场|公共马车|公共食堂、客运码头|4|06:00|20:00|30','南向主街|步行|沿岸货栈、渔市|22'],
    plain:['南原','NY','南麓平原 · 联运站',35,'客运厅向北，仓场街在站南。由跨线廊往南走到货栈区。球赛日进东看台的旅客从站北广场分流。','站北广场|街区汽车|站北三街区、市政广场|5|05:50|22:20|30','跨线廊|步行|站南仓场街|9'],
    east:['东门镇','DM','东线 · 丘陵',21,'从登陆城开出的首列六节车厢列车在此停下。电力牵引试验止于本站，继续向北的客车在东侧站台乘降。','站西侧|步行|西坡老街|12','东侧站台|站内换乘|北线方向|7'],
    north:['北原镇','BY','北线 · 林带东缘',26,'灰湖镇的客货马车在站前卸下皮货后返程。去镇上的旅客可在此换车，沿湖的小站离镇中心较远。','林场路口|客货马车|灰湖镇|12|07:20,13:40','站西口|步行|皮货集市|8'],
    lake:['灰湖南岸','HH','北线 · 湖湾',51,'站台在湖湾南侧，服务养路工区与湖岸人家。此处没有直达灰湖镇的常班车。去镇中心请在北原镇转乘。','站舍背面|步行|南湾养路所|6'],
    gorge:['西峡口','XK','西线 · 峡谷口',25,'西行列车在此检查制动。站台与峡谷桥头之间是工务区。旅客候车室设在背风一侧。','东栅门|步行|峡口工区|10'],
    mesa:['石台驿','ST','南线 · 西段',27,'平原西段的加水站，长途客车在这里更换机务班。南侧台面设饮水处，赶集的马车停在站外石墙下。','南侧石墙|乡社马车|河滩集市|7|08:30,15:30'],
    water:['十九号水站','WS','南线 · 四等站',27,'水鹤已经换成给水栓，木牌上的老名字一直沿用。东行客车仅作短停，携行李的旅客请提前到车门旁等候。','站牌东侧|步行|水站集市|6','站外东棚|乡社马车|黑石沟工棚、柳河道口|8|08:20,12:15,16:55'],
    shed:['三号工棚','GP','南线 · 乡社',56,'从铺轨时的苇席棚发展而来的砖房集镇。站台只在干线一侧，榨油坊运料的货车从老道口绕行。','老道口|步行|榨油坊、工棚集市|11','老道口西侧|班车|西山口料场|12|06:25,14:30']
  };
  const ids=Object.keys(places),name=k=>places[k][0],code=k=>places[k][1];
  const DAY=1440, day=t=>Math.floor(t/DAY), two=x=>pad(Math.floor(x));
  const hm=t=>two((t%DAY+DAY)%DAY/60)+':'+two((t%60+60)%60);
  const parse=x=>Number(x.split(':')[0])*60+Number(x.split(':')[1]);
  // A running station clock anchored on the first visit, shared between tabs.
  const storage=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('eden.rail.'+key))??fallback}catch{return fallback}};
  const save=(key,v)=>{try{localStorage.setItem('eden.rail.'+key,JSON.stringify(v));return true}catch{return false}};
  let epoch=storage('epoch',0);
  if(!Number.isFinite(epoch)||epoch<=0||epoch>Date.now()){epoch=Date.now();save('epoch',epoch)}
  const now=()=>350+Math.max(0,Date.now()-epoch)/60000;
  function date(d,full=false){
    const cal=new Date(Date.UTC(105,8,18+d));
    return (full?'伊顿纪元 '+cal.getUTCFullYear()+' 年 ':'')+(cal.getUTCMonth()+1)+' 月 '+cal.getUTCDate()+' 日';
  }
  const duration=t=>(t>=DAY?Math.floor(t/DAY)+'日 ':'')+hm(t);
  // 首末两站均计入，换乘站只算一次。
  const stopCount=trip=>trip.legs.reduce((count,leg)=>{
    const stops=train(leg.no).stops;
    return count+stops.findIndex(p=>p.id===leg.to)-stops.findIndex(p=>p.id===leg.from);
  },1);
  const clockLabel=(t,d)=>day(t)===d?'当日':day(t)===d+1?'次日':day(t)===d-1?'前日':(day(t)>d?'＋':'')+(day(t)-d)+'日';
  const route={
    N:{name:'北境线',color:'#72ced2',path:['landing','east','north','lake','gorge','west'],km:[340,2140,1240,2540,780],mins:[225,1550,935,1930,595],wait:[16,35,12,28]},
    S:{name:'南麓线',color:'#ff813f',path:['west','mesa','plain','water','shed','ridge','grain','landing'],km:[1850,2390,640,285,475,630,690],mins:[1370,1660,340,127,230,320,373],wait:[28,40,2,3,24,21]},
    C:{name:'东岸线',color:'#eac46c',path:['landing','harbor'],km:[106],mins:[82],wait:[]},
    E:{name:'东门区间',color:'#ac9bff',path:['landing','east'],km:[340],mins:[200],wait:[]}
  };
  const trains=[];
  function run(line,first,last,prefix,times,vehicle){
    const r=route[line],a=r.path.indexOf(first),b=r.path.indexOf(last),dir=Math.sign(b-a);
    for(const [j,txt] of times.entries()){
      let at=parse(txt),km=0;
      const stops=[],no=line+String(prefix+j*2).padStart(3,'0');
      for(let n=a;;n+=dir){
        const dep=at+(n===a||n===b?0:r.wait[n-1]);
        const id=r.path[n],platform=ids.indexOf(id)<6?{C:5,N:1,S:3,E:1}[line]+(dir<0?1:0):(dir<0?2:1);
        stops.push({id,arr:at,dep,km,platform});
        if(n===b)break;
        const seg=Math.min(n,n+dir);km+=r.km[seg];at=dep+r.mins[seg];
      }
      trains.push({line,no,first,last,vehicle,stops,km,start:stops[0].dep,end:at,berth:at-stops[0].dep>=600});
    }
  }
  run('N','landing','west',101,['07:20'],'heavy');
  run('N','west','landing',102,['09:15'],'heavy');
  run('S','plain','landing',201,['06:10','18:40'],'heavy');
  run('S','landing','plain',202,['06:35','19:10'],'heavy');
  run('S','west','landing',211,['10:00'],'heavy');
  run('S','landing','west',212,['13:55'],'heavy');
  run('S','ridge','landing',231,['07:45','16:15'],'heavy');
  run('S','landing','ridge',232,['09:05','22:05'],'heavy');
  run('C','landing','harbor',301,['06:00','07:30','09:20','11:50','14:10','16:20','18:05','20:40','22:15'],'coast');
  run('C','harbor','landing',302,['05:30','07:45','09:15','11:10','13:40','16:10','18:10','20:15','22:30'],'coast');
  run('E','landing','east',401,['06:20','12:15','17:30'],'motor');
  run('E','east','landing',402,['06:50','12:55','18:20'],'motor');
  const train=no=>trains.find(t=>t.no===no);
  function board(id,d,arrivals=false){
    const list=[];
    for(const s of trains){
      const i=s.stops.findIndex(p=>p.id===id);
      if(i===-1||i===(arrivals?0:s.stops.length-1))continue;
      const stop=s.stops[i],at=arrivals?stop.arr:stop.dep;
      const origin=d-day(at);
      list.push({s,i,stop,origin,at:origin*DAY+at});
    }
    return list.sort((a,b)=>a.at-b.at);
  }
  // A run is identified by its origin day. Intermediate departures can be several days later.
  function leg(s,i,j,origin){
    return {no:s.no,origin,from:s.stops[i].id,to:s.stops[j].id,
       dep:s.stops[i].dep+origin*DAY,arr:s.stops[j].arr+origin*DAY,
       km:s.stops[j].km-s.stops[i].km,platform:s.stops[i].platform,berth:s.berth};
  }
  function trips(from,to,d){
    const results=[];
    const push=legs=>results.push({legs,from,to,dep:legs[0].dep,arr:legs.at(-1).arr,
      km:legs.reduce((n,l)=>n+l.km,0),berth:legs.some(l=>l.berth)});
    if(from===to||!ids.includes(from)||!ids.includes(to))return [];
    for(const {s,i,origin} of board(from,d)){
      const j=s.stops.findIndex(p=>p.id===to);
      if(j>i){push([leg(s,i,j,origin)]);continue}
      for(const hub of ['landing','west']){
        const h=s.stops.findIndex(p=>p.id===hub);
        if(h<=i||hub===to)continue;
        const first=leg(s,i,h,origin),ready=first.arr+30;
        const passed=s.stops.slice(i,h).map(p=>p.id);
        const options=[];
        for(const other of trains){
          const a=other.stops.findIndex(p=>p.id===hub),b=other.stops.findIndex(p=>p.id===to);
          if(a<0||b<=a||other.stops.slice(a+1,b+1).some(p=>passed.includes(p.id)))continue;
          options.push(leg(other,a,b,Math.ceil((ready-other.stops[a].dep)/DAY)));
        }
        options.sort((a,b)=>a.arr-b.arr);
        if(options.length)push([first,options[0]]);
      }
    }
    const best=Math.min(...results.map(t=>t.km));
    return results.filter(t=>t.km<=best*1.5).sort((a,b)=>a.dep-b.dep);
  }
  // 票价分段计算，内部使用整数表示末位，展示时保留一位小数。
  function fare(t,sleep=false){
    return t.legs.reduce((n,l)=>n+10+Math.round(l.km*(sleep&&l.berth?23:14)/100),0);
  }
  const money=n=>(n/10).toFixed(1);
  function active(time){
    const list=[];
    for(const s of trains){
      for(let origin=Math.floor((time-s.start)/DAY);origin*DAY+s.end>time;origin--){
        const t=time-origin*DAY;
        const i=s.stops.findLastIndex(p=>p.arr<=t);
        if(i<0||i>=s.stops.length-1)continue;
        const a=s.stops[i],b=s.stops[i+1],ratio=Math.max(0,(t-a.dep)/(b.arr-a.dep));
        list.push({s,origin,i,a,b,ratio,stopped:t<a.dep,km:a.km+(b.km-a.km)*ratio,at:origin*DAY+b.arr});
      }
    }
    return list;
  }
  function connect(value,t){
    const [gate,mode,dest,walk,first,until,step]=value.split('|');
    const times=[];
    if(step)for(let v=parse(first);v<=parse(until);v+=Number(step))times.push(v);
    else if(first)times.push(...first.split(',').map(parse));
    const ready=t+Number(walk);
    const next=times.length?Math.min(...times.map(m=>m+DAY*Math.ceil((ready-m)/DAY))):null;
    return {gate,mode,dest,walk,next,times,step};
  }
  return {places,ids,code,name,day,date,now,DAY,duration,stopCount,hm,clockLabel,route,trains,train,board,trips,fare,money,active,connect,storage,save};
})();
