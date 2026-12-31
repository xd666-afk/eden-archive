/* 伊顿网站索引。政府馆网与独立商号分别维护各自的站内导航。 */
(()=>{
 'use strict';
 const $=s=>document.querySelector(s);
 const gov='/eden-archive/gov/',shop='/eden-archive/commerce/';
 // 路径、站名、服务、图记、检索词。
 const publicly=[
  ['services/','伊顿居民服务网','申领票证　/　求助与报修','services/mark.svg','居民卡 办事大厅 生活服务 居住凭证 借阅证 港区访客证 旁听票 夜校 参观票 住址登记 求助 报修 临时供水 失物招领 街角议事 办件 申请 services'],
  ['post/','伊顿邮政局','填写邮单　/　查询邮件','post/mark.svg','寄信 寄件 邮票 明信片 挂号 包裹 快邮 邮件查询 邮路 追踪 邮局网点 邮政代办所 南原站北邮局 水站街 邮递 投递 揽收 邮费 post'],
  ['bank/','伊顿中央银行','公众与企业银行　/　货币管理','bank/mark.svg','伊顿银行 模拟账户 个人网银 个人网上银行 公众银行 企业银行 结算 工资代发 货币管理 筹 权益保障 存折 实体银行卡 余额 资产 储蓄 交易流水 电子回单 网点 bank'],
  ['measure/','伊顿计量局','计量标准　/　统一授时','measure/mark.svg','波洛 潮汐 日历 时间 温度 长度 质量 容积 锭 格 量 保障温标 团体采购 器具 送检 EUT'],
  ['council/','伊顿议会','议会机构　/　公共事务','parliament.svg','政府 行政 议员 机构 部门 委员会 议案 委员厅 登陆城 parliament'],
  ['#0','伊顿文明档案馆','行星探索　/　自然与文明影像','','地理 世界 地图 城市 历史 地表 卫星 深空 生态 照片 档案馆 典藏 archive 北地 南地 西陆 登陆城 穗城 新港 铁岭 南原 西港'],
  ['memorial/','流浪时代纪念馆','方舟号遗址　/　远航史料','memorial/mark.svg','记忆圣殿 登陆城 北高地 历史年表 远航人物 船内生活 火星 史料 馆藏 方舟公约 天然降水 memorial '+Object.values(window.WanderingIndex||{}).flat().map(r=>[r.id,r.title,r.name,r.en,r.role,r.summary].join(' ')).join(' ')],
  ['library/','伊顿图书馆','阅读馆藏　/　地方文献','library/mark.svg','书 阅读 小说 水不等人 铁轨两端 穿山行记 越冰船 文学 书架 图书馆 登陆城 library'],
  ['radio/','伊顿联合广播电台','收听广播　/　生活短讯','radio/mark.svg','新闻 电台 声音 播送 节目 快讯 登陆城 radio'],
  ['transport/','伊顿公共交通网','查车次　/　票价与换乘','transport/mark.svg','交通 车票 公交 火车 车站 铁路 列车 时刻表 车次 票夹 运行图 北境线 南麓线 登陆城 新港 铁岭 南原 穗城 西港 灰湖 石台驿 北原镇 东门镇 西峡口 三号工棚 十九号水站 环山铁路 transport'],
  ['space/','伊顿太空探索总局','新太阳系　/　星历与观测','space/mark.svg','太空 观测 天体 行星 卫星 星历 新太阳系 天文 '+(window.NovaSol||[]).map(o=>[o.name,o.latin,o.tags].join(' ')).join(' ')]
 ];
 // 目录短句用于辨识业务。点击后直达各家独立门面。
 const trade=[
  ['','沿线商号','逛六城橱窗，查门店和价目','联合商号','六城 商品 名录 招贴 买东西 街道 价签 剪存夹 商业 广告'],
  ['store','站前百货','趁等车，逛逛南廊百货','登陆城','商场 早班包 钟楼 小窗 食品柜 杯 布 餐 旅行用品 station stores'],
  ['gorge','峡口饮品社','来杯冰镇瓶树汁','西港','饮品 饮料 杯 瓶 押金 退瓶 冰柜 箱 峡口 长峡 北岸 gorge'],
  ['silo','九仓食品厂','热饼蘸一口矿工豆汤','穗城','麦饼 九仓 罐头 豆 饭 食品 nine silos'],
  ['reef','三堤渔产','给船上捎箱青鱼罐头','新港','渔产 海味 鱼干 油浸 水产 食品 three piers'],
  ['field','穗河农社','赶早市，挑新麦和鲜菜','穗城','农产品 麦茶 燕麦 紫梗菜 蔬菜 粮食 北市 食品 sui river'],
  ['loom','双线织造','试背新织的绒草挎包','南原','箱包 旅行 毛毯 夜车 双线 背带 布 纺织 修补 twin stripe'],
  ['ridge','铁岭自行车厂','骑岭轮双速车试试坡','铁岭','车行 挂架 轮圈 校正 修车 骑行 自行车 试车 南原 ridgeline'],
  ['qin','秦记转运货栈','货到南原，先算仓租','南原','秦记 仓储 物流 转运 过磅 货运 机件 仓格 qin freight'],
  ['forge','铁岭机械制造厂','按货线选配蒸汽牵引车','铁岭','机车 工业 制造 轮修 衬套 检修 配件 engine works'],
  ['yard','新港造船厂','按航线订造客货船','新港','船舶 船台 舾装 港口 短驳船 工业 系缆桩 harbor yards']
 ];
 const pad=n=>String(n).padStart(2,'0');
 const arrow='<svg aria-hidden="true" class="open" viewBox="0 0 20 20"><path d="M3 17 17 3M4 3h13v13"/></svg>';
 const archive='<svg aria-hidden="true" viewBox="0 0 48 48" fill="currentColor"><path fill-rule="evenodd" d="M5 4h38v10H5zM8 18h32v25H8zm9 5v5h14v-5z"/></svg>';
 const rows=[publicly,trade].map((list,group)=>{
   const host=$(group?'.market':'.network');
   return list.map(([path,name,desc,symbol,keys],index)=>{
     const a=document.createElement('a');
     a.href=(group?shop:gov)+path+(group&&path?'/':'');
     if(group){a.target='_blank';a.rel='noopener noreferrer'}a.setAttribute('aria-label',name+'，'+desc+(group?'，新窗口打开':''));a.dataset.no=pad(index+1);
     const logo=group?shop+(path||'mark')+'.svg':symbol&&gov+'archive/'+symbol;
     a.innerHTML=`<div class="symbol">${logo?'<img alt="" src="'+logo+'">':archive}</div>
      <div class="identity"><strong>${name}</strong><span>${desc}</span></div>
      ${group?`<small>${symbol}</small>`:''}${arrow}`;
     host.append(a);
     return {a,key:[name,desc,path,group?symbol+' 非政府网站 独立 商业 品牌':'政府网站 公共',keys].join('').toLowerCase()};
   });
 });
 $('#gov-no').textContent=pad(publicly.length);$('#trade-no').textContent=pad(trade.length);
 const form=$('form'),input=$('input'),reset=$('form button');
 function refresh(){
   const terms=input.value.normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
   let total=0;
   rows.forEach((list,i)=>{
     const where=i?'#independent':'#public';let count=0;
     for(const {a,key} of list){
       a.hidden=!terms.every(word=>word==='政府'||word==='政府网站'?i===0:key.includes(word));
       if(!a.hidden)count++;
     }
     $(where).hidden=!count;$(where+' em').textContent=pad(count);
     $('.shortcuts a[href="'+where+'"]').hidden=!count;
     total+=count;
   });
   $('.absent').hidden=!!total;
   $('.a11y').textContent=`共 ${total} 个站点`;
   reset.hidden=!input.value;$('kbd').hidden=!reset.hidden;
   $('.groups').classList.toggle('solo',$('#public').hidden||$('#independent').hidden);
 }
 input.addEventListener('input',refresh);
 form.addEventListener('reset',()=>{input.value='';refresh();input.focus()});
 form.addEventListener('submit',e=>{
   e.preventDefault();const match=document.querySelectorAll('.groups a:not([hidden])');
   if(match.length===1)match[0].click();else match[0]?.focus();
 });
 $('.absent button').onclick=()=>form.reset();
 document.addEventListener('keydown',e=>{
   if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.key==='/'&&e.target!==input){e.preventDefault();input.focus();input.select()}
   if(e.key==='Escape'&&input.value)form.reset();
 });
 refresh();
})();
