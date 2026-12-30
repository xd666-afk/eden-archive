/* 公众资料与试算。全部可在没有账户时查阅。 */
'use strict';
function BankPublic({heading,section}){
  const {icon,pad}=Eden,{act,link,data,options,formData}=Life;
  const {format,parse,amount}=EdenLedger;
  const {provisional:p}=BankConfig,{rates,cash,boat}=p;
  const est=BankEstimates;
  const article=(title,paragraphs,links=[])=>`${section(title)}
    ${paragraphs.map(([k,v])=>`<h3>${k}</h3><p>${v}</p>`).join('')}
    <div class="actions">${links.map(([url,name],i)=>i?link(url,name):act(url,name)).join('')}</div>`;
  const pages={
    guide:['业务指南',[
      ['account','开户与账本',()=>article('开户与查账',[
        ['基础账户','所有合法居民都可持身份证明到柜台开户。无需提供劳动能力、历史缴费或网络设备证明。基础开户和账户管理免收费用。变更资料请携相关凭证。'],
        ['查账渠道','柜台可补登存折、打印账单。已开通网银的居民可查询余额、筛选流水、逐笔打印回单。电话银行可提供查询指引，电子邮件用于发送通知。涉及身份或授权变更时须另行核验。'],
        ['本机模拟说明','可直接使用访客样户，或在居民服务网登记伊顿化名。两套账本各自保存，切换居民卡不会转移余额。住址、卡号及真实金融资料均无需填写。'],
        ['记录保存','资料留在当前浏览器，不跨设备同步。无痕窗口关闭或站点数据被清除时记录可能丢失。账户总览可重置当前示例，请先保存账单。旧版记录单独保留。']
      ],[['#apply/open','预约开户'],['#apply/change','变更资料'],['#overview','账户总览'],['../services/#profile','居民卡服务']])],
      ['funds','转账与结算',()=>article('汇款凭条与到账回单',[
        ['提交指令','普通个人转账免费。柜台或网银受理时生成业务编号，保留相应额度。可用余额随之减少，账面余额在结算后变动。请保留编号，勿因回单尚未生成而重复汇款。'],
        ['核对与入账','同城业务在分行授权内处理。跨城汇款送交总行，在后续批次完成分行间对账。收款方入账后方可出具结算回单。企业工资和订单付款须先经授权复核。'],
        ['撤销和退回','个人指令尚未结算时可申请撤销。企业经办人仅可撤销尚未通过复核的指令。失败或退回时释放保留额度。已结算的争议款项须人工复核，错账另记冲正。'],
        ['本机试办','在业务凭条中可选择模拟分行批次结果。收款账户为样户，离开页面不会自动结算。']
      ],[['#transfer','办理转账'],['#orders','转账进度'],['#rights/dispute','交易争议']])],
      ['card','卡片与存折',()=>article('凭证的领用与挂失',[
        ['领用','请携本人身份证明及开户凭据到柜台申领实体卡、存折。使用实体卡可在支持的自动柜员机办理存取款，或在设有刷卡终端的商户付款。'],
        ['暂时找不到卡','可在网银暂停转账。确认卡片安全后，可自行恢复。网上选取的卡面只供预览，不含支付凭证。'],
        ['凭证遗失','可通过网银、电话或柜台申请挂失。实体卡挂失后停止新增转账，已受理的指令请另行核对。存折挂失仅限制该存折。解挂及补办须到柜台核验。']
      ],[['#card','卡片与挂失'],['#apply/book','申领存折'],['#branches/card','卡片服务网点']])],
      ['credit','储蓄与信贷',()=>article('存款与贷款办理',[
        ['活期与定期','日常备用与沿线旅行属于本人活期存款的分项，互转不改变总资产。定期储蓄可先提交意向，到柜台确认存期、支取条件和利率。'],
        ['居民贷款','首套自住房及消费贷款须核实用途、负担能力和相关凭证。受理后交信贷人员审核，结果另行通知。未签约放款前不会增加可用余额。'],
        ['生产融资','生产经营者可申请固定资产或短期周转贷款。大型合同可申请信用担保及分段拨款。分行核对履约能力、担保责任与交付节点，超出授权范围的事项送总行。']
      ],[['#apply/fixed','定期储蓄'],['#apply/house','住房贷款'],['#apply/consumer','消费贷款'],['#credit','企业融资']])],
      ['lines','线路与应急',()=>article('通信受限期间的办理办法',[
        ['正常营业','分行通过专用线路汇集账务。总行维护统一账簿，按批次核对。出现账实差异时先挂账复核，分行不得自行增加额度。'],
        ['通信受限','同城结算限于归属分行的预留额度。跨城业务等待同步，总行确认前请勿到另一网点重复办理。'],
        ['严重中断','网上资金业务暂停。指定营业点依存根限额付现，逐笔人工登记，交付纸质凭证。恢复后按原业务编号核对，再补登账簿。'],
        ['现金保障','分行维持应急现金库存并安排调运。偏远地区可联系流动营业服务。网点对外电话、自动柜员机位置和临时营业安排以当地公告为准。']
      ],[['#branches','查询分行'],['#orders','核对汇款'],['#business','企业对账']])],
      ['org','机构与职责',()=>article('伊顿中央银行',[
        ['议会与金融委员会','伊顿议会负责金融立法与最高监督。议会金融委员会负责货币政策、金融监管与独立审计监督。经营部门不得自行代替独立审计。'],
        ['总行与直属分行','全境由伊顿中央银行统一经营银行业务。总行统筹货币发行、储备、信贷政策、业务标准及中央结算。各城市直属分行在授权范围内审核办理，下设营业网点。'],
        ['两类营业服务','公众银行面向居民与家庭，企业银行面向企业与生产经营者。两类业务同属中央银行，账户与经办权限分别管理。商户直接向银行结算。'],
        ['经营目标','银行以稳定币值、平等服务、支持生产及保障财产与隐私为职责。发行、信贷、账务、风险及审计分工办理，分别核算并为经营损失保留准备。']
      ],[['#finance/audit','经营与审计'],['../council/#office/bank','议会机构名录']])]
    ]],
    rights:['权益保障',[
      ['benefit','生活保障金',()=>article('领取生活保障金',[
        ['领取与支配','基本生存保障不以劳动能力为前提。资格由有关公共服务机构认定，资金由公共财政按程序拨付。中央银行按清单入账，或核对凭据后在柜台给付。'],
        ['账户使用','资金由领取人自主支配，可用于日常消费或储蓄。基本医疗、长期护理及残障辅助另行保障。无网络设备或无既往缴费记录均不妨碍基础账户服务。'],
        ['新港一户的收支示例',`一位完全丧失劳动能力的独居成年居民领取一笔 ${format(p.income.benefit)} 的保障金。假定已取得保障性住房，这笔款项的安排如下。金额仅为示例，实际给付以核定凭据为准。`]
      ])+data([...est.budget.map(([k,v])=>[k,format(v)]),['可留作储蓄或应急',format(est.surplus)]],'eb-facts')+
        `<div class="actions">${act('#apply/benefit','预约领取咨询')}${link('#rights/access','无障碍办理')}</div>`],
      ['access','无障碍与代理',()=>article('无需网络也能办理',[
        ['柜台与上门','营业网点提供无障碍协助与语音指引。行动不便、住院的居民可预约上门核验。偏远聚落可经分行联系流动营业服务。'],
        ['监护与代理','未成年人由监护人按规定协助开户。受托人仅在授权事项和期限内办理业务，柜台核实双方身份及授权文件。'],
        ['遗产账户','持相关身份、死亡及继承关系凭证提交人工核验。权利归属有争议时保全原始记录，依正式决定办理。']
      ],[['#apply/visit','预约上门'],['#apply/accessible','无障碍柜台'],['#apply/proxy','监护与代理']])],
      ['privacy','隐私与冻结',()=>article('谁可以查阅账务',[
        ['按业务授权','居民查阅本人账户，商户查阅本方交易。职员只接触当前业务所需资料。敏感人工访问须登记，监管原则上使用汇总和审计资料。司法调查须依授权查阅指定记录。'],
        ['异常交易识别','开户核验居民身份和企业实际控制人。大额现金及异常转账接受规则筛查，高风险业务实行双人复核，重点企业接受财务审计。现金交易、诈骗和内部舞弊仍有风险。'],
        ['临时止付与冻结','异常提示仅供核查。长期冻结须履行法定程序，当事人可申请独立复核。合法存款受保护，不能以风险提示替代司法裁决。'],
        ['模拟服务的边界','本机居民卡及企业角色用于区分示例记录，不能核验真实身份。浏览器记录可被本机使用者修改，不具备正式审计效力。']
      ],[['#apply/appeal','提出独立申诉'],['#card','挂失止付']])],
      ['dispute','争议与申诉',()=>article('发现异常扣款时',[
        ['第一步　保护账户','发现盗刷或凭证遗失，请先挂失或止付，记下业务编号。重复扣款、错汇或柜员差错应保留存折页、回单及受理记录。'],
        ['第二步　提交复核','分行核对交易指令、分行记录和中央账簿。确认错账后另记冲正或补偿分录，原始流水继续保留。审批异议也可凭回执提出。'],
        ['第三步　独立申诉','对分行处理、冻结或授信决定有异议时，可凭原业务回执向独立渠道提出申诉。由原经办部门以外的人员复核并告知结果。']
      ],[['#apply/dispute','投诉与复核'],['#apply/appeal','独立申诉'],['#activity','查询回单']])],
      ['debt','偿债困难',()=>article('还款遇到困难',[
        ['申请评估','暂时失去收入的借款人可备妥支出及收入变化证明，申请延期。持续困难可协商重组。确实无力偿付时，依程序处理抵押物。'],
        ['必要生活费用','普通债务的处理须依法保护必要生存资金，不得任意扣尽合法存款。涉及犯罪所得的部分按法定程序另行处理。']
      ],[['#apply/relief','申请人工评估'],['#rights/benefit','基本生活保障']])]
    ]]
  };
  // 抽象票面仅用于区别面额。点击面额可带入换零试排，不产生任何资金指令。
  function denominations(){
    return ['notes','coins'].map((type,i)=>`<div class="cb-denoms ${type}">
      ${cash[type].map((n,j)=>`<button type="button" data-denom="${n}" aria-label="用 ${format(n)} 试排找零">
        <svg viewBox="0 0 ${i?92:176} 92" aria-hidden="true" fill="none" stroke="currentColor">
          ${i?'<circle cx="46" cy="46" r="43"/><circle cx="46" cy="46" r="36" stroke-dasharray="1 3"/>':
            `<path d="M1 1H175V91H1Z M9 15V9H20M156 83H167V77M119 0V92" />
             <g transform="translate(123 43) rotate(${j*18-48})">${Array.from({length:9},(_,k)=>`<ellipse rx="${14+k*3}" ry="45" opacity=".52" transform="rotate(${k*7})"/>`).join('')}</g>
             <path d="M15 76h53m4 0h3m4 0h10" stroke-width="3"/>`}
          <path d="M38 12l3-6 3 6-3 6z" fill="currentColor" transform="translate(${i?5:-21} ${i?3:6})"/>
        </svg><b>${Number(amount(n,false))}<small>筹</small></b></button>`).join('')}</div>`).join('');
  }
  function changeForm(){
    return `${section('面额与换零','<small>暂定面额 · 示意图</small>')}
      <p>图形仅作面额索引，不作为实物票样或验钞依据。选择任一面额，查看如何用较小的票币组合支付。</p>
      <h3>纸币</h3>${denominations().replace('<div class="cb-denoms coins">','<h3>硬币</h3><div class="cb-denoms coins">')}
      <form id="change-money" class="eb-form cb-change" novalidate>
        <label>试排金额（筹）<input name="sum" value="28.6" maxlength="12" inputmode="decimal" required></label>
        <button class="act">换零试排 ${icon('arrow')}</button>
        <output aria-live="polite"></output>
      </form>`;
  }
  function change(form,selected){
    if(selected)form.elements.sum.value=amount(Number(selected),false);
    const total=parse(form.elements.sum.value);
    let left=total;
    const parts=[];
    if(total)for(const n of [...cash.notes,...cash.coins].sort((a,b)=>b-a)){
      if(n===total)continue;
      const count=Math.floor(left/n);
      if(count>0){left-=count*n;parts.push(Number(amount(n,false))+' 筹 × '+count)}
    }
    form.querySelector('output').textContent=!total?'请输入正数，最多保留一位小数。':left?'已是最小面额。':parts.join('　+　');
  }
  pages.currency=['货币管理',[
    ['history','筹的沿革',()=>article('从粮食凭证到筹',[
      ['配给与流通','方舟号以配给维持船上生活。复苏纪元早期，粮站以凭证登记领取份额。兑换粮食的凭据在聚落间沿用，成为“筹”这一名称的由来。'],
      ['今日的筹','筹是伊顿的法定信用货币。票面记载金额，持有人可用它购买商品和服务。筹的价值不与固定数量的粮食、能源或贵金属挂钩。'],
      ['购买力与货币政策','伊顿中央银行定期调查生活物资价格、生产和信贷状况。金融委员会据此评估币值变化，银行相应调整信贷规模及融资条件。公共开支须经预算程序，不得要求银行无限增发。']
    ],[['#currency/atlas','查看面额'],['#finance/basket','生活物价调查']])],
    ['atlas','票币图鉴',changeForm],
    ['exchange','鉴别与兑换',()=>article('现金鉴别与柜台兑换',[
      ['收取现金','先核对面额及票币完整性。对来源或外观存疑时，请与其他现金分开保管，记录取得经过，交营业柜台鉴别。不要继续转交他人。'],
      ['破损现金','保留可辨认的票面和残片，交柜台清点。分行凭原件鉴定后通知持有人兑换结果。对结论有异议，可凭回执申请复核。'],
      ['防伪资料','本期尚未公布可供核验的正式票样与防伪细节。网上面额示意图不能用来确认真伪。']
    ],[['#branches','查询分行'],['#apply/dispute','申请复核']])],
    ['issue','发行与回收',()=>article('现金与存款如何流通',[
      ['现金发行','总行管理票币发行及储备，分行按需要调运现金。破损币随清点记录回收，应急库存用于保障通信受阻期间的柜台支取。'],
      ['账户结算','存取现金改变持有形式。普通汇款在两个账户间划转，不增加货币总量。发放贷款可同时形成存款，偿还本金则可减少相应存款货币。'],
      ['发行公告','本期暂无新版发行、旧版回收批次及流通总量公告。经办时请以正式公告和柜台鉴定结果为准。']
    ],[['#notice/cash','兑换公告'],['#finance/audit','信息公开']])]
  ]];
  const codes=loan=>Object.keys(rates).filter(k=>(rates[k][2]===undefined)===loan);
  const rateText='试算采用伊顿平均年长 '+EUT.year+' 日。存期按日折算，利率按相同期限内的有效收益换算，列示至小数点后三位。';
  function ratesPage(){
    return section('存贷款利率','<small>试算参考</small>')+
      `<p>本期暂无正式利率表。下列参考值仅供比较，柜台办理时以签约条件为准。${rateText}</p>
      <div class="cb-rates"><div><b>业务与期限</b><b>伊顿年有效利率</b></div>
        ${Object.keys(rates).map(code=>`<a href="#finance/${rates[code][2]===undefined?'loan':'savings'}/${code}"><span>${est.label(code)}</span><strong>${est.percent(code)} ${icon('go')}</strong></a>`).join('')}
      </div><p>普通个人转账、基础开户及账户管理免费。生产经营贷款列示基础利率，实际条件须结合期限、风险及担保材料人工核定。</p>
      <div class="actions">${act('#finance/savings','储蓄试算')}${link('#finance/loan','贷款试算')}</div>`;
  }
  function calculator(loan){
    const list=codes(loan),part=location.hash.split('/')[2],code=list.includes(part)?part:loan?'house':'fixed1';
    return `${section(loan?'等额还款试算':'储蓄本息试算','<small>本机试算</small>')}
      <form class="eb-form cb-calc" id="estimate" novalidate>
        <label class="cb-wide">业务品种<select name="code">${options(list.map(k=>[k,est.label(k)]),code)}</select></label>
        <label>本金（筹）<input required name="sum" inputmode="decimal" maxlength="14" value="${loan?'100000':'1000'}"></label>
        <label class="cb-term">期限（伊顿年）<input name="term" inputmode="numeric" maxlength="2" value="${loan?10:1}"></label>
        <button class="act">计算${icon('arrow')}</button>
        <output aria-live="polite"></output>
      </form>
      <p>${loan?'假定固定利率，每伊顿年末等额还款一次。未计额外费用及提前还款。':'假定存期内利率固定，按有效收益复利折算，到期一次计付。定期按所列存期，活期由本人选择试算年数。'}${rateText} 计算采用未截取利率，结果分别四舍五入至 0.1 筹，分项相加可能有尾差。试算不会修改账户。</p>
      <div class="actions" id="cb-est-link"></div>`;
  }
  function estimate(form){
    const f=formData(form),code=f.code,loan=rates[code][2]===undefined;
    const out=form.querySelector('output'),next=document.querySelector('#cb-est-link');
    const fixed=!!rates[code][2];
    form.querySelector('.cb-term').hidden=fixed;
    form.elements.term.disabled=fixed;
    const dest=loan?(code==='production'?'#file/production':'#apply/'+code):fixed?'#apply/fixed/'+code:'#savings';
    next.innerHTML=act(dest,loan?'申请人工审核':fixed?'预约定期储蓄':'管理活期储蓄')+link('#finance/rates','查看利率表');
    try{
      const result=est.estimate(code,parse(f.sum),/^\d+$/.test(f.term)?Number(f.term):NaN);
      out.innerHTML=data([['伊顿年有效利率',est.percent(code)],['试算期限',fixed?est.period(code):Number(f.term)+' 伊顿年'],
        loan&&['每年末还款',format(result.payment)],['利息合计',format(result.interest)],[loan?'还款总额':'到期本息',format(result.total)]],'eb-facts');
    }catch(e){out.textContent=e.message}
  }
  function ship(){
    const s=est.ship;
    return `${section('新港捕鱼船订单','<small>融资案例</small>')}
      <p>八名船员共同经营一艘 ${s.length} 格级近海捕鱼船。向新港造船厂下单时，作业组备有两成自筹款，余款拟申请固定资产贷款。</p>
      ${data([['订单金额',format(boat.order)],['自筹款',format(boat.capital)],['拟申请贷款',format(s.borrowed)]],'eb-facts')}
      <h3>一个完整作业周期</h3><p>本例每期约 ${est.days.toFixed(1)} 伊顿日。按每期捕捞 ${s.catchWeight.toLocaleString('en-US')} 锭、每锭收购价 ${format(s.perUnit)} 估算。以下为正常投产后的一个周期。</p>
      ${data([['渔获收入',format(s.turnover)],...s.expenses.map(([k,v])=>[k,'−'+format(v)]),['经营现金盈余',format(s.operating)]],'eb-facts')}
      <h3>每期末还款一次</h3><p>假定立即投产，以生产经营参考利率固定计息，分 ${boat.payments} 期等额还本付息。每期末约还 ${format(s.yearly)}，余 ${format(s.remainder)}。未计建造期现金流与额外资本支出，经营现金盈余与会计利润分列。</p>
      <p>以上为一笔模拟订单，不构成贷款承诺或行业统计。</p>
      <div class="actions">${act('#stages','查看分段拨付')}${link('#file/equipment','固定资产申请')}</div>`;
  }
  pages.finance=['金融信息',[
    ['rates','参考利率',ratesPage],['savings','储蓄试算',()=>calculator(false)],['loan','贷款试算',()=>calculator(true)],
    ['ship','船舶融资实例',ship],
    ['basket','生活物价',()=>article('基础生活物价调查',[
      ['调查范围','调查人员在各城市记录粮食、日常餐食、居住、能源及公共交通等基础支出。对不同包装的商品，先按统一计量标准折合，再比较相同规格与品质的价格。'],
      ['如何理解指数','指数反映一组基础生活项目的综合价格变化。单个港口的某次渔获报价不能代表全境物价。银行结合生产、库存和信贷信息，评估居民购买力的变化。'],
      ['本期发布','尚未公布基期、项目权重与正式指数。个人收支示例仅说明资金安排，不用于推算全境平均收入。']
    ],[['#rights/benefit','查看家庭收支示例'],['#currency/history','筹的沿革']])],
    ['audit','经营与审计',()=>article('年度经营与独立审计',[
      ['收支核算','存贷款业务、货币发行、风险与审计分别核算。贷款利息、合法资金运用收益、专项服务及公共财政拨款承担人员、柜台、通信、存款利息和坏账等成本。'],
      ['准备与备份','总行保有风险准备、损失吸收资金及应急现金，对账务实行异地备份。经营损失须如实列账，不得以增发货币弥补。'],
      ['报告目录','议会金融委员会负责独立审计监督，公开资料采用汇总口径。伊顿纪元 105 年度经营报告及审计意见尚未发布。当前没有可供查阅的往期正式报告。']
    ],[['#guide/org','机构与监督'],['#news/audit','审计公告']])]
  ]];
  function render(key,id){
    const [name,list]=pages[key],active=list.find(a=>a[0]===id)||list[0];
    return `${heading(name,active[1])}<div class="eb-side cb-public">
      <nav aria-label="${name}分栏" class="eb-guidenav subnav">${list.map(([k,label],i)=>`<a href="#${key}/${k}"${k===active[0]?' aria-current="page"':''}><span>${pad(i+1)}</span>${label}${icon('arrow')}</a>`).join('')}</nav>
      <section class="cb-article">${active[2]()}</section></div>`;
  }
  function init(){
    const calc=document.querySelector('#estimate'),coins=document.querySelector('#change-money');
    if(calc){
      calc.onsubmit=e=>{e.preventDefault();estimate(calc)};
      calc.oninput=()=>estimate(calc);estimate(calc);
    }
    if(coins){
      coins.onsubmit=e=>{e.preventDefault();change(coins)};
      coins.oninput=()=>change(coins);change(coins);
      for(const b of document.querySelectorAll('[data-denom]'))b.onclick=()=>{
        change(coins,b.dataset.denom);coins.elements.sum.focus();
      };
    }
  }
  return {render,init};
}
