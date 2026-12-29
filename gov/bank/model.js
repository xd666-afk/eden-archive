/* 只处理本机虚构金额。可用额、储蓄额和回单全部从同一份顺序流水派生。 */
const EdenLedger=(()=>{
  'use strict';
  const cfg=BankConfig.simulation,scale=10**cfg.digits;
  const own=(o,k)=>Object.hasOwn(o,k);
  const units=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
  const decimals=n=>String(Math.abs(n)%scale).padStart(cfg.digits,'0');
  function amount(n,group=true){
    const whole=Math.floor(Math.abs(n)/scale);
    return (n<0?'-':'')+(group?units.format(whole):String(whole))+(cfg.digits?'.'+decimals(n):'');
  }
  const format=n=>amount(n)+(cfg.currency?' '+cfg.currency:'');
  function parse(input){
    const s=String(input).trim();
    if(!/^\d+(?:\.\d+)?$/.test(s))return null;
    const [whole,part='']=s.split('.');
    if(part.length>cfg.digits)return null;
    const n=Number(whole+part.padEnd(cfg.digits,'0'));
    return Number.isSafeInteger(n)&&n>0?n:null;
  }
  const positive=x=>Number.isSafeInteger(x)&&x>0;
  const modes={opening:'结转',income:'入账',payment:'消费',transfer:'转账',deposit:'存入',withdraw:'取出'};
  const validID=s=>typeof s==='string'&&/^[A-Z0-9-]{4,34}$/.test(s);
  function book(data){
    if(data?.v!==1||!validID(data.id)||!validID(data.serial)||!Number.isSafeInteger(data.rev)||data.rev<0||
       typeof data.lock!=='boolean'||!BankConfig.designs.some(d=>d[0]===data.skin)||!data.items?.length||
       !Array.isArray(data.items)||data.items[0].kind!=='opening')throw Error('invalid');
    let cash=0,saved=0;
    const pockets=Object.fromEntries(Object.keys(cfg.pockets).map(k=>[k,0]));
    const rows=data.items.map((item,i)=>{
      const {kind,n,ref,note,at}=item;
      if(!own(modes,kind)||!positive(n)||typeof note!=='string'||note.length>80||
         !Number.isSafeInteger(at)||Math.abs(at)>1e12||(i&&(kind==='opening'||at<data.items[i-1].at)))throw Error('invalid');
      const internal=kind==='withdraw'||kind==='deposit';
      if(typeof ref!=='string'||!(internal?own(pockets,ref):kind==='transfer'?own(cfg.contacts,ref):ref===''))throw Error('invalid');
      const change=['income','withdraw','opening'].includes(kind)?n:-n;
      if(internal){
        pockets[ref]-=change;
        saved-=change;
        if(pockets[ref]<0)throw Error('invalid');
      }
      cash+=change;
      if(cash<0||!Number.isSafeInteger(cash+saved))throw Error('invalid');
      return {...item,number:data.serial+'-'+String(i+1).padStart(4,'0'),
        change,net:internal?0:change,cash,saved,total:cash+saved,pocket:internal?pockets[ref]:null};
    });
    return {cash,saved,pockets,total:cash+saved,rows};
  }
  function fresh(town,now=EUT.now()){
    const id=Life.number('EB',town);
    return {v:1,id,serial:'J'+id.split('-').at(-1),rev:0,skin:BankConfig.designs[0][0],lock:false,
      items:cfg.seed.map(([ago,kind,n,ref,note])=>({at:now-ago*60,kind,n,ref,note}))};
  }
  function validate(data,action){
    const {cash,pockets}=book(data);
    const {kind,n,ref,note}=action;
    if(!positive(n))return `请输入大于零的金额，最多保留 ${cfg.digits} 位小数。`;
    if(kind==='transfer'){
      if(data.lock)return '电子卡已暂停转账。请在卡片页恢复后再办理。';
      if(!own(cfg.contacts,ref)||!cfg.purposes.includes(note))return '请选择名单内的收款人和用途。';
      if(n>cfg.transferLimit)return '单笔转账上限为 '+format(cfg.transferLimit)+'。';
    }else if(!['deposit','withdraw'].includes(kind)||!own(pockets,ref))return '请选择储蓄项目。';
    if(kind==='withdraw'){
      if(n>pockets[ref])return '取出金额超过该项储蓄余额。';
    }else if(n>cash)return '可用余额不足。请调整金额或先取出储蓄。';
    return '';
  }
  function apply(data,action,now=EUT.now()){
    const next={...data,rev:data.rev+1}, {kind,ref,n}=action;
    if(kind==='skin'&&BankConfig.designs.some(d=>d[0]===ref))next.skin=ref;
    else if(kind==='lock'&&typeof ref==='boolean')next.lock=ref;
    else{
      const problem=validate(data,action);
      if(problem)throw Error(problem);
      const note=kind==='transfer'?action.note:(kind==='deposit'?'转入':'取出')+cfg.pockets[ref].name;
      next.items=[...data.items,{at:Math.max(data.items.at(-1).at,now),kind,n,ref,note}];
    }
    book(next);
    return next;
  }
  // 帮助日后接入不同站点的预填请求。没有入账权限，也不会读取外部表单或网址参数。
  function intent(channel,reference,n){
    if(!cfg.channels.includes(channel)||!validID(reference)||!positive(n))return null;
    return Object.freeze({channel,reference,n,simulation:true,requiresConfirmation:true});
  }
  const memory=new Map(),prefix='eden.bank.v1.';
  function identity(guest=false){
    const me=Life.profile();
    const resident=validID(me.id)&&me.id.startsWith('RC-');
    if(!guest&&resident)return {key:prefix+me.id,alias:String(me.alias||'居民').slice(0,32),town:Life.town(me.town),resident:true};
    return {key:prefix+'guest',alias:'访客',town:'landing',resident:false,canSwitch:resident};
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
    const {key,town}=person;
    let raw=read(key),data;
    if(raw===null){
      data=fresh(town);
      raw=JSON.stringify(data);
      persist(key,raw);
    }
    try{
      data=data||JSON.parse(raw);
      return {key,raw,data,...book(data),temporary:memory.has(key)};
    }catch{
      // 禁止覆盖旧版本或无法识别的账本。可由本人下载原档或明确选择重置。
      return {key,raw,invalid:true};
    }
  }
  async function commit(snapshot,action,who){
    const execute=()=>{
      const person=who();
      if(person.key!==snapshot.key||read(snapshot.key)!==snapshot.raw)throw Error('账户已在其他页面更新。本次操作未执行，请核对后再试。');
      const next=action.kind==='reset'?fresh(person.town):apply(snapshot.data,action);
      persist(person.key,JSON.stringify(next));
      return open(person);
    };
    return navigator.locks?.request?navigator.locks.request(snapshot.key,execute):execute();
  }
  return {prefix,modes,format,amount,parse,book,fresh,validate,apply,intent,identity,open,commit};
})();
