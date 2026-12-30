/* 每个样户一份事件档。先在内存重放并校验全部分录，再一次性写入。
   收款方均为本地对手科目，不读取也不修改其他居民的浏览器账本。 */
const EdenLedger=(()=>{
  'use strict';
  const {simulation:cfg,provisional:p,snapshot:world,roles,network,products,businessProducts,windows,issues,branches}=BankConfig;
  const scale=10**cfg.digits, own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
  const positive=n=>Number.isSafeInteger(n)&&n>0,validID=s=>typeof s==='string'&&/^[A-Z0-9-]{4,40}$/.test(s);
  const digits=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
  function amount(n,group=true){
    const whole=Math.floor(Math.abs(n)/scale);
    return (n<0?'-':'')+(group?digits.format(whole):String(whole))+'.'+String(Math.abs(n)%scale).padStart(cfg.digits,'0');
  }
  const format=n=>amount(n)+' '+cfg.currency;
  function parse(input){
    const s=String(input).trim();
    if(s.length>18||!/^\d+(?:\.\d+)?$/.test(s))return null;
    const [whole,part='']=s.split('.');
    if(part.length>cfg.digits)return null;
    const n=Number(whole+part.padEnd(cfg.digits,'0'));
    return positive(n)?n:null;
  }
  const modes={opening:'结转',income:'入账',payment:'消费',transfer:'转账',deposit:'存入',withdraw:'取出',
    invoice:'货款',payroll:'代发',stage:'拨付',reverse:'冲正'};
  const stages=p.boat.stages.map(([name,percent],i)=>({name,percent,n:p.boat.order*percent/100,key:'stage'+i}));
  const random=()=>Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>n.toString(36).padStart(7,'0')).join('').toUpperCase();
  const require=(ok,why='账本结构或金额不符。')=>{if(!ok)throw Error(why)};
  const checkMoney=n=>require(positive(n),'请填写大于零的金额，最多保留一位小数。');
  const available=s=>s.posted-s.held;
  const inFlight=o=>['pending','review'].includes(o.state);
  const limited=s=>s.network==='limited';
  function fresh(town,scope='resident',owner='guest'){
    const company=scope==='company',branch=company?p.company.town:own(branches,town)?town:'landing';
    const tag=random(),id=(company?'EC':'EB')+'-'+Rail.code(branch)+'-'+tag.slice(-8);
    const seed=company?[[1536,'opening',p.boat.capital,'','造船自筹款结转']]:cfg.seed;
    return {v:world.version,world:world.key,scope,owner,branch,id,serial:'J'+tag,rev:0,
      initial:{lock:false,skin:BankConfig.designs[0][0]},events:[],
      items:seed.map(([ago,kind,n,ref,note])=>({at:world.at-ago*60,kind,n,ref,note}))};
  }
  // 每笔记账都指定等额的来源或去向。预留本身不作借贷分录。
  function post(s,entry,legs){
    const {kind,n,at,ref,note}=entry;
    require(own(modes,kind)&&positive(n)&&Number.isSafeInteger(at)&&at<=world.at&&
      (s.rows.length?at>=s.rows.at(-1).at&&kind!=='opening':kind==='opening')&&
      typeof ref==='string'&&typeof note==='string'&&note.length<=80);
    const internal=kind==='deposit'||kind==='withdraw',incoming=['opening','withdraw','income','reverse'].includes(kind);
    const change=incoming?n:-n;
    if(internal){
      require(!s.company&&own(s.pockets,ref));
      s.pockets[ref]-=change;s.saved-=change;
      require(s.pockets[ref]>=0,'取出金额超过该项储蓄余额。');
    }else{
      const splits=legs||[{key:ref||kind,n}];
      require(splits.every(a=>positive(a.n))&&splits.reduce((sum,a)=>sum+a.n,0)===n);
      for(const leg of splits){
        s.counter[leg.key]=(s.counter[leg.key]||0)+(incoming?-leg.n:leg.n);
        require(Number.isSafeInteger(s.counter[leg.key]));
      }
    }
    s.posted+=change;
    const cash=available(s),total=s.posted+s.saved;
    require(cash>=0&&Number.isSafeInteger(total),'可用余额不足，待结算额度不能重复使用。');
    const number=s.serial+'-'+String(s.rows.length+1).padStart(4,'0');
    s.rows.push({...entry,number,change,net:internal?0:change,cash,posted:s.posted,held:s.held,saved:s.saved,total,
      pocket:internal?s.pockets[ref]:null});
    return number;
  }
  function instruction(s,a){
    const {kind,n,ref}=a;
    checkMoney(n);
    require(n<=available(s),'可用余额不足，待结算额度不能重复使用。');
    let party,town,note,legs;
    if(!s.company){
      require(kind==='transfer');
      require(!s.lock,'转账已止付。请先核对卡片状态。');
      require(own(cfg.contacts,ref)&&cfg.purposes.includes(a.note),'请选择名单内的收款人和用途。');
      require(n<=cfg.transferLimit,'本次演示单笔转账上限为 '+format(cfg.transferLimit)+'。');
      ({name:party,town}=cfg.contacts[ref]);note=a.note;
    }else{
      require(a.role==='maker','须由企业经办人制单。');
      if(kind==='payroll'){
        require(Number.isInteger(a.count)&&a.count>0&&a.count<=p.boat.workers&&n%a.count===0,'请核对工资清单人数及每笔金额。');
        require(ref==='crew');
        party='船员清单 · '+a.count+' 人';town=p.company.town;note='工资代发';
        legs=Array.from({length:a.count},(_,i)=>({key:'crew'+(i+1),n:n/a.count}));
      }else if(kind==='stage'){
        const stage=stages.find(t=>!s.orders.some(o=>o.ref===t.key&&o.state==='settled'));
        require(stage&&ref===stage.key&&stage.n===n&&!s.orders.some(o=>o.kind==='stage'&&inFlight(o)),
          '请先核对上一节点的结算结果，不能重复拨款。');
        [party,town]=p.company.vendors.yard;note=stage.name;legs=[{key:'yard',n}];
      }else{
        require(kind==='invoice'&&own(p.company.vendors,ref),'请核对合同收款方。');
        [party,town]=p.company.vendors[ref];note='订单货款';
      }
    }
    return {kind,n,ref,party,note,town,local:town===s.branch,legs:legs||[{key:ref,n}]};
  }
  function fileRequest(s,a){
    const catalogue=s.company?businessProducts:products;
    require(own(catalogue,a.ref)&&own(branches,a.town)&&windows.includes(a.window),'请选择受理分行与联系时段。');
    const [name,,type]=catalogue[a.ref];
    if(type){
      checkMoney(a.n);require(a.n<=p.maxPrincipal,'超过本机试算范围。');
      if(type==='fixed')require(own(p.rates,a.term)&&p.rates[a.term][2]>0,'请选择存期。');
    }else require(a.n===0);
    if(a.issue)require(issues.includes(a.issue));
    if(a.related)require(s.orders.some(o=>o.number===a.related)||s.rows.some(r=>r.number===a.related)||s.requests.some(r=>r.number===a.related),'原凭证不在本账户中。');
    const state=type==='loan'?'review':'received';
    s.requests.push({...a,number:s.nextId,name,state,history:[state]});
  }
  function project(s,a){
    const {kind,ref,n,role}=a;
    const posted=entry=>post(s,{at:world.at,...entry});
    require(own(roles,role)&&(!s.company||role!=='reader'),'企业查阅人无权提交业务。');
    if(kind==='network'){
      require(own(network,ref)&&ref!==s.network);
      if(s.network==='normal')s.quota=Math.min(p.localQuota[s.scope],s.posted);
      if(ref==='normal')s.quota=0;
      s.network=ref;return;
    }
    if(kind==='skin'){
      require(!s.company&&BankConfig.designs.some(d=>d[0]===ref));s.skin=ref;return;
    }
    require(s.network!=='offline','线路中断，网上业务暂停。请保留凭据，待恢复后核对或到指定柜台办理。');
    if(kind==='lock'){
      require(!s.company&&typeof ref==='boolean'&&!s.lost.card&&ref!==s.lock,'已挂失卡片须到柜台核验。');
      s.lock=ref;return;
    }
    if(kind==='loss'){
      require(!s.company&&own(s.lost,ref)&&!s.lost[ref],'该凭证已挂失。');
      s.lost[ref]=true;if(ref==='card')s.lock=true;
      s.requests.push({number:s.nextId,ref,name:(ref==='card'?'实体卡':'存折')+'挂失',town:s.branch,state:'received',history:['received'],loss:true});
      return;
    }
    if(kind==='request'){
      require(!s.company||role==='maker','须由经办人提交申请。');
      fileRequest(s,a);return;
    }
    if(kind==='withdrawRequest'){
      const request=s.requests.find(r=>r.number===ref);
      require(request&&!request.loss&&request.state==='received'&&(!s.company||role==='maker'),'这份申请已不能撤销。');
      request.state='cancelled';request.history.push('cancelled');return;
    }
    if(kind==='deposit'||kind==='withdraw'){
      require(!s.company&&own(s.pockets,ref),'请选择储蓄项目。');
      require(!limited(s),'线路恢复后方可在网银划转储蓄。');
      checkMoney(n);
      posted({kind,ref,n,note:(kind==='deposit'?'转入':'取出')+cfg.pockets[ref].name});return;
    }
    if(['transfer','invoice','stage','payroll'].includes(kind)){
      const order=instruction(s,a),state=s.company?'review':'pending';
      s.held+=n;
      s.orders.push({...order,number:s.nextId,state,history:[state]});return;
    }
    const o=s.orders.find(t=>t.number===ref);
    require(o,'未找到本账户的业务编号。');
    const set=state=>{o.state=state;o.history.push(state)};
    if(kind==='reverse'){
      require(o.state==='settled'&&s.network==='normal'&&(!s.company||role==='checker'),'仅能对已结算且尚未冲正的账项办理复核。');
      require(o.kind!=='stage'||!s.orders.slice(s.orders.indexOf(o)+1).some(t=>t.kind==='stage'&&(t.state==='settled'||inFlight(t))),
        '后续节点已有付款，请先复核后续节点。');
      o.correction=post(s,{at:world.at,kind:'reverse',n:o.n,ref:o.ref,note:'冲正 · '+o.note,party:o.party,order:o.number},o.legs);
      set('reversed');return;
    }
    require(inFlight(o),'这笔指令已有处理结果，请勿重复办理。');
    if(kind==='approve'){
      require(s.company&&role==='checker'&&o.state==='review','须由复核人核对待审指令。');
      set('pending');return;
    }
    if(kind==='cancel'){
      require(!s.company||role==='maker'&&o.state==='review','已复核的企业指令不能由经办人撤销。');
      s.held-=o.n;set('cancelled');return;
    }
    require(!s.company||role==='checker','请由企业复核人办理。');
    if(kind==='reject'){
      require(s.company&&o.state==='review');
      s.held-=o.n;set('returned');return;
    }
    require(o.state==='pending'&&['settle','fail','return'].includes(kind),'指令仍待人工复核。');
    require(!(limited(s)&&!o.local),'跨城指令须等待通信恢复。');
    if(kind==='settle'&&limited(s)){
      require(o.n<=s.quota,'归属分行预留额度不足。请等待线路恢复。');
      s.quota-=o.n;
    }
    s.held-=o.n;
    if(kind==='settle'){
      o.receipt=post(s,{at:world.at,kind:o.kind,n:o.n,ref:o.ref,note:o.note,party:o.party,order:o.number},o.legs);
      set('settled');
    }else set(kind==='fail'?'failed':'returned');
  }
  function book(data){
    require(data?.v===world.version&&data.world===world.key&&validID(data.id)&&validID(data.serial)&&
      ['resident','company'].includes(data.scope)&&own(branches,data.branch)&&(data.owner==='guest'||validID(data.owner))&&
      Array.isArray(data.events)&&data.rev===data.events.length&&Array.isArray(data.items)&&data.items.length>0&&
      typeof data.initial.lock==='boolean'&&BankConfig.designs.some(d=>d[0]===data.initial.skin));
    const s={company:data.scope==='company',scope:data.scope,serial:data.serial,branch:data.branch,network:'normal',quota:0,
      rows:[],requests:[],orders:[],counter:Object.create(null),held:0,posted:0,saved:0,lost:{card:false,book:false},
      lock:data.initial.lock,skin:data.initial.skin,pockets:Object.fromEntries(Object.keys(cfg.pockets).map(k=>[k,0]))};
    for(const {at,n,kind,ref,note} of data.items){
      require(kind==='transfer'?own(cfg.contacts,ref):['deposit','withdraw'].includes(kind)?
        own(cfg.pockets,ref):ref===''&&['opening','income','payment'].includes(kind));
      post(s,{at,n,kind,ref,note});
    }
    data.events.forEach((event,i)=>{
      s.nextId=s.serial+'-B'+String(i+1).padStart(4,'0');
      project(s,event);
    });
    s.cash=available(s);s.total=s.posted+s.saved;
    require(s.cash>=0&&s.held===s.orders.filter(inFlight).reduce((n,o)=>n+o.n,0)&&
      Object.values(s.counter).reduce((n,v)=>n+v,s.total)===0);
    return s;
  }
  function apply(data,action,role='reader'){
    const next={...data,rev:data.rev+1,events:[...data.events,{...action,role}]};
    book(next);return next;
  }
  function validate(data,action,role){
    try{apply(data,action,role);return ''}catch(e){return e.message}
  }
  function intent(channel,reference,n){
    if(!cfg.channels.includes(channel)||!validID(reference)||!positive(n))return null;
    return Object.freeze({channel,reference,n,simulation:true,requiresConfirmation:true,world:world.key});
  }
  // V0.1 仅按原值无损换算。旧编号、交易次序与间隔保留，时间超过本期时整组平移。
  function migrate(raw,person){
    const old=JSON.parse(raw);
    require(old.v===1&&validID(old.id)&&validID(old.serial)&&Array.isArray(old.items)&&old.items.length&&
      Number.isSafeInteger(old.rev)&&old.rev>=0&&person.scope==='resident','旧账格式不完整。');
    const shift=Math.max(0,old.items.at(-1).at-world.at);
    const next={...fresh(person.town,person.scope,person.owner),initial:{lock:old.lock,skin:old.skin},
      id:old.id,serial:old.serial,imported:true,shift,
      items:old.items.map(({at,kind,n,ref,note})=>{
        require(positive(n)&&n%10===0,'旧账含小于 0.1 筹的尾数，无法无损导入。');
        require(Number.isSafeInteger(at)&&Math.abs(at)<1e12);
        return {at:at-shift,kind,n:n/10,ref,note};
      })};
    book(next);return next;
  }
  const memory=new Map(),prefix='eden.bank.v'+world.version+'.'+world.key+'.';
  function identity(guest=false,company=false){
    const me=Life.profile(),resident=validID(me.id)&&me.id.startsWith('RC-'),active=!guest&&resident;
    const scope=company?'company':'resident',owner=active?me.id:'guest';
    return {key:prefix+scope+'.'+owner,scope,owner,legacy:company?'':'eden.bank.v1.'+owner,
      alias:active?String(me.alias||'居民').slice(0,32):'访客',town:active?Life.town(me.town):'landing',
      resident:active,canSwitch:resident};
  }
  function read(key){
    if(memory.has(key))return memory.get(key);
    try{return localStorage.getItem(key)}catch{return null}
  }
  function persist(key,value){
    if(!memory.has(key)){
      try{localStorage.setItem(key,value);return}catch{
        if(read(key)!==null)throw Error('本机空间不足，原记录已保留，本次操作未入账。');
      }
    }
    memory.set(key,value);
  }
  function open(person){
    const {key,scope,owner,town,legacy}=person;
    let raw=read(key),data;
    if(raw===null){
      const previous=legacy?read(legacy):null;
      if(previous!==null){
        let old,reason='';
        try{old=migrate(previous,person)}catch(e){reason=e instanceof SyntaxError?'旧账格式不完整。':e.message}
        return {key,raw,legacyRaw:previous,invalid:true,legacy:true,old,reason};
      }
      data=fresh(town,scope,owner);
      raw=JSON.stringify(data);persist(key,raw);
    }
    try{
      data=data||JSON.parse(raw);
      require(data.owner===owner&&data.scope===scope);
      return {key,raw,data,...book(data),temporary:memory.has(key)};
    }catch{return {key,raw,invalid:true}}
  }
  // 以原始快照和当前角色约束一次写入。旧页重放、双击和切换账户均不能重复划款。
  async function commit(snapshot,action,who,role='reader'){
    const execute=()=>{
      const person=who();
      require(person.key===snapshot.key&&read(snapshot.key)===snapshot.raw&&
        (!snapshot.legacy||read(person.legacy)===snapshot.legacyRaw),'账户已在其他页面更新。本次操作未执行，请核对后再试。');
      let next;
      if(action.kind==='reset'){
        require(person.scope==='resident'||role==='maker','仅经办人可重置本机企业示例。');
        if(snapshot.invalid&&!snapshot.legacy){
          const backup=snapshot.key+'.backup.'+random();
          persist(backup,snapshot.raw);
          require(!memory.has(backup),'请先下载账本原档，当前空间不足。');
        }
        next=fresh(person.town,person.scope,person.owner);
      }else if(action.kind==='migrate'){
        require(snapshot.legacy);next=migrate(snapshot.legacyRaw,person);
      }else{
        require(!snapshot.invalid);
        const original=JSON.parse(snapshot.raw);
        require(original.scope===person.scope&&original.owner===person.owner);
        next=apply(original,action,role);
      }
      persist(person.key,JSON.stringify(next));
      return open(person);
    };
    return navigator.locks?.request?navigator.locks.request(snapshot.key,execute):execute();
  }
  return {prefix,modes,format,amount,parse,book,fresh,validate,apply,intent,identity,open,commit,migrate,stages,inFlight};
})();
