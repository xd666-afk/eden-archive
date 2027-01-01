/* 伊顿中央银行 · 制度 V1.1。confirmed 为制度与时点，provisional 为演示假设。
   账本及案例金额均为整数，单位 0.1 筹。基点与参考周期只供试算，不能写入账本。 */
const BankConfig=(()=>{
  'use strict';
  const confirmed={name:'伊顿中央银行',english:'EDEN CENTRAL BANK',currency:'筹',year:105,season:'秋'};
  // EWS 适配点。用原网点公告的最后一期作阅览截面，时刻为样例。更换切片键可保留旧账。
  const snapshot={key:'105-autumn',version:2,day:351,hour:12,minute:0};
  snapshot.at=(EUT.start(confirmed.year)+snapshot.day)*EUT.day+(snapshot.hour*64+snapshot.minute)*60;
  const simulation={
    currency:confirmed.currency,digits:1,caption:'筹 · 本机模拟',transferLimit:30000,
    suggestions:[200,1000,5000],
    pockets:{reserve:{name:'日常备用',goal:20000},travel:{name:'沿线旅行',goal:12000}},
    contacts:{
      yun:{name:'周云桥',town:'plain',code:'EB-NY-Q6KH'},
      ke:{name:'柯宁',town:'ridge',code:'EB-TL-K4MX'},
      lin:{name:'林照',town:'harbor',code:'EB-XP-U7PL'},
      tang:{name:'唐未',town:'west',code:'EB-XG-T2HP'},
      lu:{name:'陆平',town:'landing',code:'EB-DL-P3JK'}
    },
    purposes:['日常往来','合付旅费','分摊餐费','归还垫款','赠礼'],
    // 距本期截面的伊顿分、业务、金额、对象、摘要。
    seed:[
      [12*1536,'opening',56000,'','上期结转'],
      [9*1536,'deposit',9200,'reserve','转入日常备用'],
      [7*1536+48,'payment',386,'','站前百货 · 日用品'],
      [6*1536+92,'income',3200,'','工坊材料费退回'],
      [5*1536,'deposit',5920,'travel','转入沿线旅行'],
      [4*1536+25,'transfer',600,'yun','合付旅费'],
      [3*1536,'payment',142,'','南原站 · 车票'],
      [2*1536+60,'income',80,'','柯宁 · 分摊餐费'],
      [1536+30,'payment',168,'','穗河农社 · 麦片']
    ],
    channels:['post','transport','services','commerce']
  };
  const provisional={
    cash:{notes:[50,100,200,500,1000,5000],coins:[1,5,10,20]},
    // 采用平均参考年作为试算约定。每期按有效利率换算，只在显示时四舍五入。
    referenceSeconds:365.2425*86400,rounding:'nearest',maxTerm:40,maxPrincipal:1000000000,
    rates:{
      current:['活期存款',20,0],fixed1:['定期存款',150,1],fixed3:['定期存款',200,3],
      fixed5:['定期存款',230,5],house:['首套自住房贷款',250],production:['生产经营贷款',300],consumer:['普通消费贷款',450]
    },
    income:{benefit:30000,service:45000,industry:65000,crew:75000,skilled:100000,professional:[120000,220000]},
    prices:{meal:80,grainPerKg:30,fishPerKg:200,bus:20,book:300,rent:8500,computer:35000},
    household:[['饮食',9000],['水电能源',1800],['交通与通信',2000],['衣物及日用品',2700],['文化与社交',3000]],
    boat:{order:32000000,capital:6400000,lengthM:24,workers:8,catchKg:180000,perKg:120,
      expenses:[['能源',4200000],['维修及设备更换',2400000],['港口、运输及物资',1800000],['保险、税费及其他',1200000]],
      payments:15,lifeYears:30,workDays:150,buildMonths:8,
      stages:[['签约备料',20],['船体合拢',30],['交船验收',50]]},
    company:{name:'新港近海作业组',town:'harbor',vendors:{yard:['新港造船厂','harbor'],parts:['铁岭机械制造厂','ridge'],grain:['穗河农社','grain']}},
    localQuota:{resident:10000,company:1000000}
  };
  const undecided=['利率与计息细则','工资税前税后口径','指数权重','发行总量','资产规模','损失准备比例','专项收费','补偿与冻结期限'];
  const network={
    normal:['正常','各分行汇集指令，按批次与总行对账。'],
    limited:['通信受限','跨城业务等待同步，同城仅可使用归属分行的预留额度。'],
    offline:['严重中断','网上资金业务暂停。指定网点限额付现，人工登记并留存纸质凭据。']
  };
  const states={received:'已受理',review:'人工审核',pending:'待结算',settled:'已结算',failed:'失败',returned:'已退回',cancelled:'已撤销',reversed:'已冲正'};
  const roles={reader:'查阅人',maker:'经办人',checker:'复核人'};
  const products={
    open:['基础开户','本人携身份证明到柜台核验。基础开户和账户管理免费。'],
    change:['资料变更','携身份证明及变更依据，柜台核对原登记资料。'],
    card:['实体卡申领与补办','到柜台核验本人身份及账户。补办时请带挂失凭据，新卡须到柜台领用。'],
    book:['存折申领与补办','请带身份证明及账户凭据。遗失存折须先办理挂失。'],
    fixed:['定期储蓄','请携账户凭据核实期限、利率与支取条件。预约不划转资金。','fixed'],
    house:['首套自住房贷款','备妥住房用途、交易凭证及偿付能力材料。柜台核对资料后交信贷部门人工审查。','loan'],
    consumer:['消费贷款','备妥用途及偿付能力材料。按个案审查，申请不构成授信。','loan'],
    visit:['上门与住院服务','行动不便或住院时可约请专员联系。身份与授权在办理时核实。'],
    accessible:['无障碍与语音协助','可预约无障碍柜台、口述核对或语音指引，无需自备网络设备。'],
    benefit:['生活保障金领取咨询','由有关公共服务机构核定资格，财政拨付。银行核对领取凭据，办理入账或柜台给付。'],
    proxy:['监护、代理与遗产','请备妥身份及监护、授权或继承关系证明。按授权范围或依法核定的权利办理。'],
    dispute:['交易争议复核','请保留回单、存折及相关凭据。柜台可受理盗刷、重扣、错汇、柜员差错和审批争议。'],
    appeal:['独立申诉','可携原决定或投诉回执请求独立复核，由原经办部门以外的渠道受理。'],
    relief:['偿债困难协商','可提交收入变化、必要生活支出及债务凭证，申请人工评估延期或重组。']
  };
  const businessProducts={
    register:['企业开户与授权','携登记材料、实际控制人资料及授权文件到分行。明确经办、复核和查询范围。'],
    production:['生产经营贷款','提交生产计划、用途、订单及还款来源，信贷部门核查现金流。','loan'],
    equipment:['固定资产贷款','携造船、设备或厂房合同及自筹证明，按建造进度核验用款。','loan'],
    working:['短期周转贷款','提交采购或工资清单、应收款凭证及周转安排。','loan'],
    guarantee:['订单信用担保','提交合同、担保责任范围与履约资料，银行逐项审查风险和追偿条件。','loan'],
    audit:['企业对账与差错复核','提交凭证编号、批次清单及差异记录。原账保留，待分行与总行核对。']
  };
  const windows=['上午','午后','由分行联系'];
  const issues=['卡片盗刷','重复扣款','错误转账','柜员差错','审批争议','冻结异议','隐私与服务'];
  const designs=[
    ['moons','双月','波洛与因特德','TWO MOONS'],
    ['rail','北线','灰湖岸的高架桥','NORTH LINE'],
    ['harbor','港灯','新港外堤灯塔','HARBOR LIGHT'],
    ['grain','麦浪','穗河岸的中央粮仓','HARVEST'],
    ['forge','炉火','铁岭谷地的浇铸工场','FOUNDRY'],
    ['ice','越冰','浮冰中的圣赫尔达号','ICE PASSAGE'],
    ['clock','钟楼','登陆城站与上层台地','STATION CLOCK'],
    ['caldera','西陆','西陆火山口等高线','CALDERA']
  ];
  const services={basic:'个人账户',card:'卡片服务',statement:'流水核对',saving:'储蓄咨询'};
  // V0.1 的名称和门牌未核定。按六座城市列出示例柜台能力及 EUT 时段。
  const branches={
    landing:{open:'07:32',close:'19:00',offers:['basic','card','statement','saving']},
    harbor:{open:'06:32',close:'18:32',offers:['basic','statement','saving']},
    grain:{open:'08:00',close:'17:32',offers:['basic','card','saving']},
    ridge:{open:'10:00',close:'21:32',offers:['basic','card','statement','saving']},
    plain:{open:'07:00',close:'18:32',offers:['basic','card','statement']},
    west:{open:'06:00',close:'17:00',offers:['basic','statement','saving']}
  };
  const period=EUT.date(snapshot.at).label;
  const news=[
    ['lost-pass',period,'服务','实体卡或存折遗失后的挂失指引',[
      '遗失实体卡或存折，可通过个人网银、电话或营业柜台申请挂失。在网银的“实体卡与存折”页，按遗失的凭证选择“挂失实体卡”或“挂失存折”。请核对凭证种类后再确认。',
      '实体卡挂失后，账户停止新增转账。挂失前已受理的汇款，请在“转账进度与撤销”中按业务编号核对。存折挂失只限制该本存折，实体卡状态不变。',
      '办理后请保存挂失回执。找回凭证需要解挂，或需补领新卡、新存折，请携身份证明和挂失凭据到营业柜台核验。'],'#card','前往实体卡与存折'],
    ['batch',period,'业务','跨城转账请按业务编号核对结算结果',[
      '柜台或网银受理指令后，付款账户将保留相应额度。收款分行核对中央账务后方可记入收款账户。受理凭条只能用于追查进度。',
      '通信受限时请保留原编号，勿重复汇款。已扣款但收款方未见记录时，可携凭条申请分行复核。'],'#orders','查询转账进度'],
    ['terms',period,'利率','存贷款利率查阅与期限说明',[
      '办理定期储蓄前，请先核对存期。利率栏分别列出折合年率和对应存期。定期存款及贷款须由柜台核实具体条件。',
      '现列数值仅供试算。基础开户、账户管理及普通个人转账免收费用。'],'#finance/rates','查阅利率'],
    ['access',period,'服务','行动不便居民可预约上门与柜台协助',[
      '本人或获授权的代理人可联系归属分行，说明需要的协助。住院期间可申请上门核验，亦可预约无障碍柜台及语音指引。',
      '领取基本生活保障金无需开通网银。请保留拨付凭据，便于核对。'],'#rights/access','办理指引'],
    ['cash',period,'政策','破损现金与存疑票币的受理办法',[
      '请将残片一并带到营业柜台，避免自行拼补或清洗。柜台清点后出具凭据，交鉴定人员复核。',
      '对鉴定结果有异议，可持凭据申请复核。旧版回收批次及期限以专门公告为准。'],'#currency/exchange','兑换与复核'],
    ['late',period,'服务','铁岭分行晚间到访指引',[
      '交班后到访的居民可先查询铁岭分行服务目录。示例开放时段按统一时列示，具体夜间窗口安排请在出发前向分行核实。'],'#branch/ridge','查询铁岭分行'],
    ['cards','105年 9月 26日','卡片','「伊顿风物」实体卡图样选览',[
      '「伊顿风物」收录双月、北线、港灯、麦浪、炉火、越冰、钟楼与西陆八款图案。「越冰」取材于《越冰船》，画面中的圣赫尔达号正驶过浮冰。',
      '可预选并保存图样，到柜台申领或换领实体卡。图样不具备支付效力。'],'#card','查看图样'],
    ['slip','105年 9月 20日','网银','个人网银可按笔查阅及打印回单',[
      '在交易流水中按收款方、摘要或回单号查找记录。本人储蓄划转会同时列明结算账户与储蓄账户的余额。',
      '同一时点的各笔业务按入账顺序排列。柜台可凭业务编号核对原始记录。'],'#activity','查阅流水'],
    ['wharf','105年 9月 12日','服务','新港分行临港对账服务须知',[
      '交船前请先核对合同节点、收款方和银行业务编号。企业经办人可持清单及授权资料，到营业厅申请对账。请勿仅凭付款受理单确认收货结算。'],'#branch/harbor','查询新港分行']
  ];
  return {confirmed,provisional,undecided,snapshot,simulation,designs,services,branches,news,
    network,states,products,businessProducts,windows,issues,roles};
})();
