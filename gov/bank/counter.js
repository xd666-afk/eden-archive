/* 公众与企业共用的申请、受理凭条和批次核对。 */
function BankCounter(api){
  'use strict';
  const {s,person,page,id,role,setRole,section,heading,line,btn,blank,ask,write,eye,value,rowsList,back}=api;
  const {data,options,act,link,formData,toast,time}=Life,{esc,icon,pad}=Eden;
  const {snapshot:world,provisional:p,states,roles,network,products,businessProducts,windows,issues,branches}=BankConfig;
  const {format,amount,parse,validate,stages,inFlight}=EdenLedger;
  const biz=s.company,firm=p.company,boat=p.boat,home=biz?'#business':'#online';
  const files=biz?'#filings':'#requests',apply=biz?'#file':'#apply',single=biz?'#filing':'#request';
  const track=biz?'#journal':'#orders',detail=biz?'#deal':'#order',slip=biz?'#voucher':'#receipt';
  const catalog=biz?businessProducts:products,own=(obj,k)=>Object.hasOwn(obj,k);
  const formStart=type=>`<form class="eb-form cb-business-form" data-operation="${type}" novalidate>`;
  const formEnd=label=>`<p class="cb-error" role="alert"></p><button class="act">${label} ${icon('arrow')}</button></form>`;
  const controls={approve:'复核通过',cancel:'撤销指令',reject:'退回经办人',settle:'模拟本批结算',fail:'模拟结算失败',
    return:'模拟分行退回',reverse:'模拟复核后冲正',withdrawRequest:'撤销申请'};
  const effect={
    approve:'本次仅完成企业内部复核。资金继续保留，等待银行结算。',
    cancel:'撤销后释放保留额度，凭条仍可查询。',reject:'本次不作付款，原保留额度将释放。',
    settle:'将从付款账户记账，同时记入模拟收款方。该操作只推进这一笔业务。',
    fail:'本次不作扣款，失败凭条保留，原额度释放。',return:'收款分行退回指令，原额度释放，本次不作扣款。',
    reverse:'模拟人工复核确认错账，另记一笔等额冲正并保留原始回单。实际争议请另行申请复核。',
    withdrawRequest:'撤销后原申请编号仍保留。'
  };
  const command=(name,style='inline')=>`<button type="button" class="${style}" data-move="${name}">${controls[name]}</button>`;
  const tag=state=>`<b class="cb-state" data-state="${state}">${states[state]}</b>`;
  const facts=pairs=>data(pairs,'eb-facts');
  const roleControl=()=>`<label class="cb-role"><span>本机模拟角色</span><select aria-label="企业模拟角色" data-role>${options(Object.entries(roles),role)}</select></label>`;
  const actions=(items)=>`<div class="actions">${items.join('')}</div>`;
  const createLink=key=>line(apply+'/'+key,catalog[key][0],catalog[key][1].split('。')[0]);
  const titleFor=[['business','企业账户'],['payment','订单付款'],['payroll','工资代发'],['stages','阶段拨付'],['credit','生产融资'],['journal','结算对账'],['filings','业务申请']];
  function title(){
    const active=({file:'filings',filing:'filings',deal:'journal',voucher:'journal'})[page]||page;
    const h=titleFor.find(([k])=>k===active)[1];
    return `<div class="cb-head">${page==='business'?`<div><div class="serial">企业银行　/　新港分行</div><h1>企业网上银行</h1></div>`:
      `<div class="eb-location">${back(home,'企业银行')}<span>/</span><h1>${h}</h1></div>`}${roleControl()}</div>
      <nav class="cb-tabs" aria-label="企业银行业务">${titleFor.map(([k,name])=>`<a href="#${k}"${active===k?' aria-current="page"':''}>${name}</a>`).join('')}</nav>
      <p class="cb-context">${firm.name}　/　${esc(person.alias)}的企业样户　·　${role==='reader'?'仅可查阅，制单请切换至经办人。':role==='maker'?'可制单和撤销待审指令，付款须交复核人。':'可核对及退回指令，不能代替经办人制单。'}</p>`;
  }
  function networkBox(){
    const locked=biz&&role==='reader';
    const [name,note]=network[s.network];
    return `<details class="cb-network"${s.network!=='normal'?' open':''}><summary>模拟专线　/　${name}${icon('down')}</summary>
      <p>${note}${s.network==='limited'?' 本地结算剩余额度 '+value(s.quota)+'。':''}</p>
      ${locked?'<p>调整演示情景请切换经办或复核角色。</p>':`<div>${Object.entries(network).map(([k,[label]])=>`<button type="button" data-network="${k}" aria-pressed="${k===s.network}">${label}</button>`).join('')}</div>`}
      ${link('#guide/lines','通信中断时怎么办')}</details>`;
  }
  function balances(){
    return `<div class="cb-balances">${[['账面余额',s.posted],['保留额度',s.held],['可用余额',s.cash]].map(([k,n])=>`<div>${k}<b>${value(n)}</b></div>`).join('')}</div>`;
  }
  function ordersList(items){
    return items.map(o=>`<a class="cb-row" href="${detail}/${o.number}"><div><b>${esc(o.party)}</b><small>${esc(o.note)}　${o.local?'同城':'跨城'}</small></div>
      <div>${tag(o.state)}<strong>${value(o.n)}</strong></div>${icon('go')}</a>`).join('');
  }
  function pending(){
    const waiting=s.orders.filter(inFlight);
    return waiting.length?`<a class="cb-pending" href="${track}"><span>${waiting.length} 笔${biz?'待处理':'待结算'}　·　已保留 ${value(s.held)}</span>${icon('arrow')}</a>`:'';
  }
  function orders(){
    return `<div class="eb-grid"><section>${section('转账进度',eye())}${balances()}
      ${ordersList([...s.orders].reverse())||blank('尚无新指令','首次提交后可在这里查到业务编号。以前的已结算汇款请在交易流水中查询。','#transfer','办理转账')}</section>
      <aside>${section('核对汇款')}${line('#transfer','提交新指令')}${line('#activity','已入账流水')}${line('#guide/funds','结算与撤销说明')}${networkBox()}</aside></div>`;
  }
  function order(){
    const o=s.orders.find(t=>t.number===id);
    if(!o)return blank('没有找到该指令','请核对账户及业务编号。',track,'查询记录');
    const waiting=inFlight(o),review=o.state==='review',done=o.state==='settled';
    const explanation={
      review:'经办人已制单，待企业复核。尚未划款。',pending:'已保留额度，收款方尚未入账。本凭条不能作到账证明。',
      settled:'已记入收款方模拟账户，请核对结算回单。',cancelled:'付款指令已撤销，保留额度已释放。',
      failed:'结算未完成，保留额度已释放，双方均未记账。',returned:'指令已退回，保留额度已释放。请核对后重新制单。',
      reversed:'另记一笔等额冲正，原始流水与复核记录同时保留。'
    }[o.state];
    const canBatch=(!biz||role==='checker')&&!review&&(waiting||done);
    const links=[
      ...(o.receipt?[link(slip+'/'+o.receipt,'原始回单')]:[]),
      ...(o.correction?[link(slip+'/'+o.correction,'冲正回单')]:[]),
      link(apply+'/'+(biz?'audit':'dispute')+'/'+o.number,'提出复核'),link(track,'全部指令')];
    return `<div class="eb-grid cb-docket">
      <section class="eb-proof"><div class="eb-proof-head">伊顿中央银行　/　业务凭条 ${eye()}</div>
        <div class="eb-code">${tag(o.state)}　${o.local?'同城':'跨城'}</div><strong class="eb-big">${value(o.n)}</strong>
        ${facts([['业务编号',o.number],['登记时点',time(world.at)],['付款账户',s.data.id],['收款方',o.party],['收款分行',Rail.name(o.town)],
          !biz&&['收款代号',BankConfig.simulation.contacts[o.ref].code],['用途',o.note],['处理经过',o.history.map(k=>states[k]).join(' → ')],
          ['本笔保留',value(waiting?o.n:0)],['收款方本笔入账',value(done?o.n:0)]])}
        ${o.kind==='payroll'?`<details class="cb-list"><summary>代发清单 ${icon('down')}</summary>${facts(o.legs.map((l,i)=>['船员 '+pad(i+1),value(l.n)]))}</details>`:''}
        <p class="eb-hint">${explanation} 本机模拟凭条。</p>
        ${actions([btn('print','打印凭条'),btn('save-proof','保存凭条')])}
      </section>
      <aside>${section('办理进度')}${balances()}<p class="eb-copy">${explanation}</p>
        ${review&&role!=='checker'?'<p class="eb-copy">在页首将企业模拟角色切换为复核人，可核对或退回这笔指令。</p>':''}
        ${review&&role==='checker'?actions([command('approve','act'),command('reject')]):''}
        ${waiting&&(!biz||review&&role==='maker')?actions([command('cancel','act ghost')]):''}
        ${canBatch?`<div class="cb-sim">
          <h3>分行批次模拟</h3><p>${done?'冲正仅用于演示分行确认错账后的补记流程。':'由你指定本次处理结果。离开页面不会自动到账。'}</p>
          ${waiting?actions([command('settle','act'),command('fail'),command('return')]):command('reverse')}</div>`:''}
        ${biz&&o.state==='pending'&&role!=='checker'?'<p class="eb-copy">切换至复核人可查看批次模拟。</p>':''}
        ${networkBox()}${actions(links)}</aside></div>`;
  }
  function requests(){
    return `<div class="eb-grid"><section>${section('申请与预约',eye())}
      ${[...s.requests].reverse().map(r=>`<a href="${single}/${r.number}" class="cb-row"><div><b>${r.name}</b><small>${r.number}</small></div>${tag(r.state)}${icon('go')}</a>`).join('')||
        `<p class="eb-copy">尚无受理记录。提交申请后，凭此处的业务编号到分行核验材料。</p>`}
      ${section('受理说明')}<p class="eb-copy">所有资料仅保存在当前浏览器。受理凭条不代表审批、放款或预约时间已经确认。涉及身份、授权或合同的事项须由柜台核实。</p>${networkBox()}</section>
      <aside>${section('选择业务')}${Object.keys(catalog).map(createLink).join('')}</aside></div>`;
  }
  function application(){
    if(!own(catalog,id))return blank('请先选择办理事项','请选择所属账户的业务。',files,'前往申请目录');
    const [name,note,type]=catalog[id];
    const dispute=['appeal','dispute','audit'].includes(id);
    const ref=location.hash.split('/')[2]||'';
    const related=[...s.orders,...s.rows,...s.requests].reverse().map(t=>[t.number,(t.name||t.note)+' · '+t.number]);
    const fixed=Object.keys(p.rates).filter(k=>p.rates[k][2]>0);
    return `<div class="eb-grid"><section>${section(name,link(files,'申请目录'))}
      ${formStart('request')}
        <label>受理分行<select name="town">${options(Object.keys(branches).map(k=>[k,Rail.name(k)+'分行']),own(branches,ref)?ref:s.branch)}</select></label>
        <label>希望联系时段<select name="slot">${options(windows.map(k=>[k,k]),windows[0])}</select></label>
        ${type==='fixed'?`<label>意向存期<select name="term">${options(fixed.map(k=>[k,BankEstimates.label(k)]),fixed.includes(ref)?ref:fixed[0])}</select></label>`:''}
        ${type?`<label>意向金额（筹）<input required name="sum" inputmode="decimal" maxlength="14" placeholder="0.0"></label>`:''}
        ${dispute?`<label>复核事由<select name="issue">${options(issues.map(k=>[k,k]),id==='appeal'?'审批争议':issues[0])}</select></label>
          <label>相关凭证<select name="related">${options([['','柜台另附材料'],...related],ref)}</select></label>`:''}
        <p class="eb-copy">使用本机模拟账户，勿填写真实资料。提交后凭编号办理，实际时段须经分行确认。</p>
        ${formEnd('核对申请')}</section>
      <aside>${section('办理材料')}<p class="eb-copy">${note}</p>
        ${type?line('#finance/'+(type==='loan'?'loan':'savings'),'先做利息试算','不影响申请金额'):''}
        ${line(files,'查阅已有申请')}${line('#branch/'+s.branch,'归属分行')}${networkBox()}</aside></div>`;
  }
  function request(){
    const r=s.requests.find(t=>t.number===id);
    if(!r)return blank('未找到申请','请核对本机账户和申请编号。',files,'申请记录');
    return `<div class="eb-grid cb-docket"><section class="eb-proof">
      <div class="eb-proof-head">伊顿中央银行　/　申请回执 ${eye()}</div>
      <div class="eb-code">${tag(r.state)}</div><h2>${r.name}</h2>
      ${facts([['业务编号',r.number],['登记时点',time(world.at)],['业务账户',s.data.id],['受理分行',Rail.name(r.town)],
        r.window&&['意向时段',r.window],r.n&&['意向金额',value(r.n)],r.term&&['意向存期',BankEstimates.period(r.term)],
        r.issue&&['复核事由',r.issue],r.related&&['凭证编号',r.related],['受理经过',r.history.map(k=>states[k]).join(' → ')]])}
      <p class="eb-hint">本机模拟回执，供核对受理记录。未发生资金划转。</p>${actions([btn('print','打印回执'),btn('save-proof','保存回执')])}</section>
      <aside>${section('下一步')}<p class="eb-copy">${r.loss?'凭证已挂失。补办或解挂须到柜台核验。':r.state==='cancelled'?'申请已撤销，原回执保留。':catalog[r.ref][1]}</p>
      ${!r.loss&&r.state!=='cancelled'?'<p class="eb-copy">仍需人工核验。预约时间、授信或担保结果尚未确认。</p>':''}
      ${line(files,'返回业务申请')}${line('#branch/'+r.town,'查询受理分行')}
      ${r.loss?line('#apply/'+r.ref,'办理补领'):''}
      ${!biz&&!r.loss&&r.ref!=='appeal'?line('#apply/appeal/'+r.number,'独立申诉'):''}
      ${r.state==='received'&&!r.loss&&(!biz||role==='maker')?actions([command('withdrawRequest')]):''}</aside></div>`;
  }
  function business(){
    return `<div class="eb-net cb-firm">
      <section><div class="eb-code">${Rail.name(s.branch)}分行　/　企业样户</div>
        <h2>${firm.name}</h2><p>${s.data.id}</p>
        <div class="eb-concept">可用余额　/　筹 ${eye()}</div><strong class="eb-big">${value(s.cash)}</strong>
        <div class="eb-bal"><div>账面余额<b>${value(s.posted)}</b></div><div>保留额度<b>${value(s.held)}</b></div></div>
        ${actions([act('#payment','办理付款'),link('#journal','结算对账')])}</section>
      <section class="cb-industrial"><div class="eb-code">生产项目　/　新港造船厂</div><h2>近海捕鱼船</h2>
        ${shipDrawing()}<p>合同总额 ${value(boat.order)}　·　${BankEstimates.ship.length} 格级</p>
        ${actions([link('#stages','分段拨付'),link('#finance/ship','融资实例')])}</section></div>
      ${pending()}<div class="eb-grid"><section>${section('近期指令',link('#journal','全部'))}
        ${ordersList(s.orders.slice(-3).reverse())||'<p class="eb-copy">当前样户以造船自筹款开账。选择经办人后，可提交货款、工资或分段付款指令。</p>'}
        ${line('#payroll','工资代发','按清单逐人核对，整批保留额度')}${line('#credit','融资与信用担保','生产设备、固定资产及短期周转')}${networkBox()}</section>
        <aside>${section('账户与授权')}${line('#file/register','企业开户与授权登记')}${line('#filings','查阅业务申请')}${line('#file/audit','对账差异复核')}
        <p class="eb-hint">企业账本与个人账本分开保存。模拟角色只演示经办与复核的分工，不能代替真实授权。</p>
        ${role==='maker'?btn('reset','重置企业样户'):''}</aside></div>`;
  }
  function shipDrawing(){
    return `<svg viewBox="0 0 460 154" class="cb-ship" role="img" aria-label="近海捕鱼船侧视线图" fill="none" stroke="currentColor" stroke-width="1.7">
      <path d="M5 110H453M24 128H436M28 27V138M423 27V138M5 43H450" stroke-dasharray="3 5" opacity=".38"/>
      <path d="M28 88H241L287 82 321 65H423L396 107 354 120H73L50 109Z" fill="currentColor" fill-opacity=".08"/>
      <path d="M45 88V74H207V88M45 80H207M79 74V88M116 74V88M155 74V88M190 74V88M209 88V67H229V46H305L313 65H338M209 65H316M220 45V41H310M225 88V72H242V87M308 64V76M342 65V53H414V65M365 53V65M389 53V65M253 41V20M259 41L253 20H244M244 27H269M272 40V31H281V40"/>
      <path d="M46 86L87 27 168 76M54 87L89 38 129 77M80 35H97M88 29V80M63 62H113M99 40L252 22 401 56M155 68H190V74M200 73V56H214V66" opacity=".82"/>
      <path d="M235 52H299L301 59H235ZM54 99H369L390 88M27 137H423M27 132V142M423 132V142" stroke="var(--eden)" stroke-width="2.4"/>
      <path d="M259 50V61M278 50V61M366 74H373M376 74H383" stroke-width="3"/>
      <circle cx="88" cy="27" r="3" fill="var(--eden)"/><path d="M354 102h12l5-9h-12z" fill="var(--eden)" stroke="none"/></svg>`;
  }
  function billing(kind){
    const payroll=kind==='payroll',stage=kind==='stages';
    const step=stages.find(t=>!s.orders.some(o=>o.ref===t.key&&o.state==='settled'));
    const waiting=s.orders.find(o=>o.kind==='stage'&&inFlight(o));
    return `<div class="eb-grid"><section>${section(stage?'建造合同节点':payroll?'船员工资清单':'合同货款',eye())}
      ${stage?`<p class="eb-copy">新港造船厂 · 近海捕鱼船<br>示例合同　${value(boat.order)}</p>
        <ol class="cb-stages">${stages.map((t,i)=>{
          const order=s.orders.find(o=>o.ref===t.key&&(inFlight(o)||o.state==='settled'));
          return `<li><span>${pad(i+1)}</span><div>${t.name}　${t.percent}%<b>${value(t.n)}</b></div>${order?link('#deal/'+order.number,states[order.state]):t===step?'当前节点':'后续节点'}</li>`;
        }).join('')}</ol><p class="eb-hint">比例按本例合同假定。贷款须另行审核，样户只有自筹款。每次付款前须核实工程凭据。</p>`:''}
      ${stage&&(!step||waiting)?(waiting?line('#deal/'+waiting.number,'核对本期拨付'):'本合同已完成拨付。'):`
        ${formStart(payroll?'payroll':stage?'stage':'invoice')}
        ${stage?`<input type="hidden" name="ref" value="${step.key}"><label class="cb-check"><input name="check" type="checkbox" required>已核对「${step.name}」节点的合同和交付凭据</label>`:
          payroll?`<label>本批人数<select name="count">${options(Array.from({length:boat.workers},(_,i)=>[i+1,(i+1)+' 人']),boat.workers)}</select></label>`:
          `<label>订单收款方<select name="ref">${options(Object.entries(firm.vendors).map(([key,[label,town]])=>[key,label+' · '+Rail.name(town)]),'yard')}</select></label>`}
        ${!stage?`<label>${payroll?'每人代发':'付款金额'}（筹）<input name="sum" inputmode="decimal" maxlength="14" placeholder="0.0" value="${payroll?amount(p.income.crew,false):''}"></label>`:''}
        ${payroll?'<output class="cb-pay" aria-live="polite"></output>':''}
        ${formEnd(stage?'提交节点付款':'核对清单')}
      `}
      </section><aside>${section('经办与复核')}${balances()}<p class="eb-copy">经办人核对资料后制单，款项暂时保留。复核人可退回或确认送交银行，分行核账后方可结算。</p>
      ${line('#journal','查询结算进度')}${stage?line('#file/equipment','申请固定资产贷款'):line('#guide/funds','结算说明')}${networkBox()}</aside></div>`;
  }
  function credit(){
    return `<div class="eb-grid"><section>${section('信贷与担保')}${['production','equipment','working','guarantee'].map(createLink).join('')}</section>
      <aside>${section('申请前准备')}<p class="eb-copy">经办人可提交意向。受理后由信贷部门核实实际控制人、资金用途及还款来源。信用担保须另行核定合同义务与责任范围。</p>
      ${line('#finance/ship','捕鱼船融资案例')}${line('#finance/loan/production','生产贷款试算')}${line('#filings','查看申请进度')}</aside></div>`;
  }
  function journal(){
    return `<div class="eb-grid cb-journal"><section>${section('付款指令',eye())}${balances()}${ordersList([...s.orders].reverse())||'<p class="eb-copy">还没有企业付款指令。</p>'}
        ${actions([act('#payment','新建付款'),link('#file/audit','申请差错复核')])}${networkBox()}</section>
      <section>${section('入账流水',btn('print','打印对账单'))}${rowsList([...s.rows].reverse(),slip)}
        ${actions([btn('csv','导出企业明细'),link('#filings','业务申请')])}</section></div>`;
  }
  function confirm(action,question,description,label,destination){
    const problem=validate(s.data,action,role);
    if(problem){toast(problem);return}
    ask(question,description,label,()=>write(action,'已更新本机模拟记录',result=>{
      const target=destination?.(result);
      if(target&&location.hash!==target)location.hash=target;
      else api.refresh();
    }));
  }
  function submit(form){
    const f=formData(form),kind=form.dataset.operation;
    const error=message=>{
      const el=form.querySelector('.cb-error');
      el.textContent=message;el.tabIndex=-1;el.focus();
    };
    if(biz&&role!=='maker')return error('请在页首切换至企业经办人后制单。');
    const isApplication=kind==='request',stage=stages.find(t=>t.key===f.ref);
    if(kind==='stage'&&!f.check)return error('请核对合同与交付凭据。');
    const n=kind==='stage'?stage?.n:f.sum==null?0:parse(f.sum);
    const action=isApplication?{kind,ref:id,town:f.town,window:f.slot,n,term:f.term,issue:f.issue,related:f.related}:
      kind==='payroll'?{kind,count:Number(f.count),ref:'crew',n:n*Number(f.count)}:{kind,ref:f.ref,n};
    const problem=validate(s.data,action,role);
    if(problem)return error(problem);
    const next=EdenLedger.book(EdenLedger.apply(s.data,action,role));
    const file=next.requests.at(-1),o=next.orders.at(-1);
    const values=isApplication?[
      ['受理事项',file.name],['受理分行',Rail.name(f.town)],['意向时段',f.slot],n&&['金额',format(n)],f.issue&&['事由',f.issue],
      f.term&&['意向存期',BankEstimates.period(f.term)],f.related&&['凭证编号',f.related]
    ]:[['收款方',o.party],['用途',o.note],['合计',format(o.n)],['制单后可用余额',value(next.cash)]];
    confirm(action,isApplication?'核对申请资料':'核对企业指令',facts(values)+`<p>${isApplication?'提交后须经人工核验，不会自动办结。':'制单后额度保留，待复核人确认。'}仅限本机模拟。</p>`,
      isApplication?'提交申请':'确认制单',result=>isApplication?single+'/'+result.requests.at(-1).number:detail+'/'+result.orders.at(-1).number);
  }
  function click(button){
    const {move,loss,network:channel}=button.dataset;
    if(loss){
      const name=loss==='card'?'实体卡':'存折';
      confirm({kind:'loss',ref:loss},'确认挂失'+name+'？',`<p>${loss==='card'?'实体卡将停止新增转账。已受理的指令须另行核对。':'存折将登记为挂失，实体卡状态不变。'}解除挂失和补领均须柜台核验，本机不能自行解挂。</p>`,'确认挂失',r=>single+'/'+r.requests.at(-1).number);
    }else if(move){
      confirm({kind:move,ref:id},controls[move]+'？',`<p>${effect[move]}</p>`,controls[move]);
    }else if(channel){
      if(s.network!==channel)write({kind:'network',ref:channel},'本账户的模拟专线已切换为'+network[channel][0]);
    }else return false;
    return true;
  }
  function init(){
    const chooser=document.querySelector('[data-role]');
    if(chooser)chooser.onchange=()=>{
      const editor=document.querySelector('.cb-business-form'),draft=editor&&formData(editor);
      setRole(chooser.value);
      const next=document.querySelector('.cb-business-form');
      if(draft&&next){
        for(const [key,v] of Object.entries(draft)){
          const el=next.elements[key];
          if(el&&el.type!=='checkbox'&&el.type!=='hidden')el.value=v;
        }
        next.dispatchEvent(new Event('input'));
      }
    };
    const form=document.querySelector('.cb-business-form');
    if(!form)return;
    const update=()=>{
      form.querySelector('.cb-error').textContent='';
      if(form.dataset.operation!=='payroll')return;
      const count=Number(form.elements.count.value),n=parse(form.elements.sum.value);
      form.querySelector('output').textContent=n&&Number.isSafeInteger(n*count)?
        '船员 01 至 '+pad(count)+'　/　本批合计 '+format(n*count):'请核对代发金额。';
    };
    form.oninput=update;update();
  }
  return {title,orders,order,requests,request,application,business,credit,journal,networkBox,balances,pending,submit,click,init,
    payment:()=>billing('payment'),payroll:()=>billing('payroll'),stages:()=>billing('stages')};
}
