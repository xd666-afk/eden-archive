/* 跨馆题录、公共站点导览与地表图文。 */
const Editorial = (() => {
  const E=Eden;
  const article=k=>entries.findIndex(e=>e.title===E.entryName(k));
  const pic=id=>id>40?id+6:id;
  const tag=(n,...keywords)=>{entries[n].keywords=keywords};
  function init(){
    const pub=document.createElement('div');
    pub.className='site-actions';
    document.querySelector('header').append(pub);
    pub.append(E.net('archive'),$('#search'),$('#menu'));
    // The seasonal landing series, map positions, original six entry IDs and document rack are unchanged.
    const populations=E.towns.map(t=>t.pop);
    const citiesPlus=[
      '老城临近记忆圣殿的巷道有些仅容两辆手推车交错。坡道折返处设饮水点和停车宽台，棚下小铺逐渐围成街角。下层新城平坦，车站广场周围设邮局、电报局、百货商店和公共食堂。九十年代起，蒸汽公共汽车沿新城主街和坡道行驶。',
      '港口占据东侧海岸，客运、远洋货运、近海渔船和修船作业各有岸段。小型蒸汽牵引车把平板车从泊位运到仓库。由市中心车站沿候船廊步行可达客运码头。退到西侧缓坡后，住宅开窗逐渐增大。',
      '以中央粮仓为中心，东侧接铁路货场，南侧接河港，西侧为农具制造和修理区，北侧为住宅。西郊的农业试验站建有温室、试验田和独立灌渠，记录各地块的作物生长和排水条件。',
      '工业带沿谷底延伸，长度超过宽度的五倍。西北端为井架与堆场，东南端集中冶炼，轧钢与制造位于中段。货线顺谷底走，工人从厂门沿石阶或缓坡回家。工人文化宫入口的彩色玻璃拼贴画作于八十年代。',
      '沿海主街贯穿狭长的岸带，街长超过岸带最大宽度的五倍。南端木构与混凝土码头接入长峡河口，北端一层站房前的广场是沿岸最开阔的公共空间。木材与皮革须经过这段主街换装。',
      '伊顿纪元82年南原建市，当时人口已逾十二万。站北的预制住宅多为三至四层。站南的纺织厂与仓场由支路接入铁路，编组场和轻工业用电由联合调度站协调。'
    ];
    citiesPlus.forEach((txt,i)=>{
      entries[i].p.push(txt);
      entries[i].fact='伊顿纪元 105 年　·　人口约 '+populations[i]+' 万';
    });
    const extra=(cat,key,art,refs,...body)=>add(cat,E.entryName(key),pic(art),refs,...body);
    Object.assign(entries[article('voyage')],{pic:pic(68),p:[
      '伊顿纪元101年秋，奥德里奇·林购入圣赫尔达号。这艘货轮曾在新港与石滩之间运送干货。船首加装铁岭特种钢，船舷增设破冰带，动力系统和燃料舱同时改装。',
      '102年南半球春季，十九人从新港出发。船只在南纬六十一度附近受困七日，脱困后继续南行。制图师约拿·铁木在南纬七十二度附近画下临海陡立的冰崖，未发现登陆点。',
      '向西寻找登陆地点期间，船只遭遇风暴。奥德里奇·林等六人遇难，大副桑塔·奥列格率十三名幸存者返抵新港。103年，议会安排将遇难者安葬于迎风丘，设立极地航行安全委员会。',
      '新港海事学院历史文献研究员玛尔塔·沈据幸存者口述、日志残页、听证记录及港务档案写成长篇纪实小说《越冰船》。本次航行为民间发起。'
    ]});
    entries[article('rail')].p.push('伊顿纪元61年开工，65年因预算争议停工四个多月。70年夏，北线与东线合龙。环山铁路首次全程运行用时二十八天。运量随沿线定居点扩大而上升，南原于82年建市。');
    entries[article('lagoon')].p.push('盐膏带的宽度与积存量取决于水位停留的时间。水退得过快，胶层会在盐壳成形以前先行收缩。水长期不退，活席仍能生长，岸上可见的软膏却很少。');
    entries[article('lake')].p.push('林间融水进入尚有薄冰的浅湾，带来有色溶解物与细粒泥沙。沟口的褐色水舌随水量、风向和沉降改变形状。湖水淹没湿草后，湖鱼随浅水进入滩地。各处水体连通的时长影响取食范围。');
    entries[article('seabed')].p.push('脊段间的深层通道受最浅门槛限制。处于门槛以下的深水，须先抬升或混合才能越过。等深线能限定可能的去路，实际交换方向仍须对照两侧的温度、盐度和流速剖面。');
    extra(3,'governance',66,[12,2],
      '伊顿议会审议法律、预算与重大公共工程。执行委员会由议会选举产生，七名委员分别负责农业、工业、卫生、教育、防务、外交和内务。议长从执行委员中选出，任期十年。',
      '议会在登陆城老城议事。议会大厅、执行委员会办公楼和最高法院都位于上层台地。街角议事保留在各地聚落，居民可就水井、道路和公用房舍的使用提出意见。',
      '限期设立的机构按项目分别归档。复苏纪元末的议会建设委员会负责前期方案。伊顿纪元53年的东海岸风暴救灾委员会获授权一百二十日，同年开始的五年重建工程由国家建设委员会统筹。');
    extra(3,'terraces',75,[2,12],
      '城市调查同时记录建筑层数和货物进入建筑的标高。登陆城坡地住宅前后两条巷道高低不同，同一栋楼可以有两个直接接地的入口。西港坡屋把临海低层留给店铺与库房，住户从后坡短廊进入上层。',
      '穗城把粮仓、货场与河港放在高于浅滩的同一平台。粮食入筒集中提升，出仓借自重放料。铁岭把往返矿车留在谷底，住宅上坡另设石阶与折返道。',
      '新港以岸线分开客运、货运和修船。南原则以编组场为界，站北通向住宅，站南接工厂与仓场。铁路与城市的相对位置决定了哪些路口要承担换装。');
    extra(3,'saltbank',76,[1,4],
      '伊顿纪元53年6月，气旋在新港以南登陆。风暴潮穿过盐坎港区，海水灌入浅井。街上的积水退了，井水依然带咸味。码头被毁，淡水从新港运到近岸，再由小艇分批送进镇内。重建时，镇上在高处另设蓄水塔。',
      '新水塔设在聚落高处，黑色储水罐由混凝土底座托起。储水点与低地积水分开。新井改取更深处的水源，井口增设密封，井水和备用蓄水分别管理。',
      '蓄水塔、港口护岸、通信中继站分属不同专项。高处的储备可供沿海公路或泊位中断期间使用，常规补水与运送仍依赖井、路和港池。');
    extra(3,'culture',78,[2,12],
      '铁岭谷底的厂房在相邻班次之间交接，坡地夜校的上课时间随之安排。厂区到住宅的石阶在途中经过学校和公共活动场所，夜间照明供交班工人与学员共同使用。',
      '位于城区中段的工人文化宫共四层，设剧院、图书馆、活动室和公共食堂。八十年代制作的彩色玻璃拼贴画镶在入口一侧。画中井架、矿车和作业人员按坑道方向排列。',
      '夜校和文化宫分别保留工场培训与公共阅览的功能。前者提供机器、工序与材料课程，后者的馆藏与活动室也向工人家属开放。');
    extra(3,'plaza',67,[2,12],
      '登陆城公共图书馆收藏本地出版物、地方文献和技术课程读本。阅览室可查阅公开版本。工作图、船舶原始日志和受限听证材料分藏于各资料接收单位。',
      '图书馆按原始记录、整理本和文学作品标注来源。公共阅览本由议会教育席核录，列明编纂者和选载范围。读书会发言另作口述材料保存。',
      '《穿山行记》记录了南原至灰湖镇的十四日行程。《越冰船》据新港出航的圣赫尔达号相关记录写成，十二章正文和尾声后附《登陆城读书会》。');
    extra(2,'fault',69,[4,10],
      '伊顿纪元101年春末，议会派出的六人勘路队沿铁木河上游进入朱庇特山系。第三日，队员在绝壁上找到一条狭窄台阶。较软岩层后退较快，较硬的一层沿崖壁突出，形成只容一人经过的平台。',
      '第四日翻越主脊垭口后，北坡出现近南北向的深谷。谷壁高而平直，溪流沿谷底延伸。随队地质人员据此推测岩体受断裂控制，断层的延伸范围仍需测定。',
      '雷暴使谷底水位迅速上升。队员在高处等待退水，第十日到达北出山口，第十四日抵达灰湖镇。制图师伊莱亚斯·铁木移交十四页工作图，通道仍列为长期评估对象。');
    extra(2,'river',73,[4,1,8],
      '南地西岸的海雾常在干坡下方停留。主河在干季仍能入海，邻近的支沟却可能只留下浅色砾石。两类河沟的差别可以从山脊另一面的集水范围找到。',
      '西南湿丘的降水经淡水湖向西流出。高水期蓄入湖盆和风化岩裂隙的水，在降雨间歇期继续补给下游。西岸冷流带来的雾能湿润岩面，供水量难以维持整条干流。',
      '入海口以南另有一条来自湿丘的短溪。两条水路分别入海。辨认常年水流时，测点须越过潮水影响的上界，以排除涨潮倒灌和洼地残水。');
    extra(2,'cloud',74,[4,7],
      '西陆主岛的坡面同属一座巨大的火山。东侧海风沿坡抬升，水汽凝结成贴近山腰的云雾。滴水汇入陡短的谷道，部分溪流沿熔岩台阶全年下泄。',
      '熔岩层的裂隙可使坡面水下渗。较致密的下层阻碍水分继续向下移动时，水会沿接触面流出谷壁。同一高度上的两条沟，水源条件仍可能不同。',
      '气流越过分水岭后下沉增温，西坡低地雨影明显，季节性冲沟增多。外圈岛礁分布在彼此分开的浅台，淡水情况须逐岛考察。');
    extra(2,'tide',44,[1,4],
      '潮位尺记录的是水面升降的高度。泥滩露出多少，另取决于坡度。新港开敞岸段的潮差通常小于西大洋北缘的湾顶。在铁木河三角洲，坡度为百分之一的平滩上，水线的水平退程可达潮位落差的一百倍。',
      '支汊的长度、水深以及沙脊分布会改变进退水的时刻。外侧礁滩已经露出时，内河支汊仍可能涨水。河口测记需同时列出观测点和读数时刻。',
      '盐坎风暴以后留下的最高湿痕还包含风暴增水与波浪越堤的影响，不能直接用作普通潮差。');
    extra(2,'snail',22,[6,8],
      '铁木河短须螺曾在登陆城旧址下方两处半咸水回湾繁殖。潮水定时进入草根之间，浅水保留的碎屑为幼体提供食物。',
      '回湾被隔在储粮地的堤内以后，淹水时间、盐度与底质改变。幼体与新生成体的记录先行中断，沟里仍能找到较老的成螺。',
      '旧址、相邻回湾和近岸水面经过持续复查，物种档案将短须螺列为灭绝。其他只在一处旧栖息地消失的物种，须结合全部已知繁殖地另行评定。');
    tag(article('voyage'),'越冰船','奥德里奇·林','约拿·铁木');
    tag(article('fault'),'穿山行记','勘路','探险');
    tag(article('governance'),'政府机构','机构名录','议长');
    Object.assign(groundArt,{
      '登陆城':[81,65,86,87,71,53,30],'新港':[68,59,31,47],'穗城':[83,66,54,32],'铁岭':[84,69,60,33,51],
      '西港':[85,67,55,34],'议会与建设委员会':[71,72,53],'议会与执行七席':[72,71],
      '六城的标高与换装':[81,54,55],'公共图书馆与地方文献':[73,60],
      '盐坎的高地水塔':[82,89,77,88],'工人文化宫与夜校':[84,60],'环线铁路与地区供电':[76,49,35],
      '圣赫尔达号南极航行':[74,68,31],'沿岸风暴与交通建设':[77,47,82],
      '南地西岸的常年河':[79],'西陆火山的两面':[80,52],'黑膏与季节性盐湖':[78,24],
      '朱庇特山系断层谷':[75,63,57],'潮位与滩面水线':[50,58],'铁木河短须螺的消失':[22,50]
    });
    opticalSets[2].push(78,79,80);
    opticalSets[3].push(71,72,73,81,82,83,84,85,86,87);
    opticalSets.push([74,75,76,77,88,89]);opticalPosition.push(0);
    Object.assign(imageNotes,{
      71:'议会大厦的厅室沿上层台地展开。广场一侧是缓坡入口，右上方可见记忆圣殿的方舟号遗存。',
      72:'半环形议席沿阶梯排布。上方的高窗为席间提供侧光，较低的平台面向各排座席。',
      73:'登陆城公共图书馆的阅览长桌沿窗设置。书架退入内侧，临窗一带可展开大幅图志。',
      74:'据《越冰船》复原。圣赫尔达号驶近南极冰崖，残存海图上未记有登陆点。',
      75:'据《穿山行记》复原。穿过垭口后，勘路队沿断层谷高处向北行进。',
      76:'北线在针叶林带跨过河道。短跨钢梁由石墩支承，北境冬季曾限制路基施工的时段。',
      77:'据盐坎救灾记录复原。码头损毁后，小艇在岸边转运饮水、药品和食物。',
      78:'初旱时，浅滩仍有地下水渗入。灰白盐壳与细泥之间可见一条湿亮的黑膏带。',
      79:'西南湿丘供水的河道在干坡间延伸。沿河植被一直通到受冷流影响的海岸。',
      80:'西陆主岛东侧的云雾带。溪流在熔岩台阶间汇集，向下流入近海。',
      81:'台地之间的长坡设有停车宽台与饮水点。向下可见河滨新城的站房钟楼。',
      82:'风暴重建期间，盐坎在高处设立蓄水塔。备用水源与容易积水的低地分开。',
      83:'穗城西郊的温室与试验田。田块由浅渠分隔，远处为中央粮仓群。',
      84:'工人文化宫入口保留伊顿纪元八十年代的彩色玻璃拼贴画。画面表现井下作业。',
      85:'西港主街北端的一层站房。广场是港区与铁路交接处少有的开阔场地。',
      86:'伊顿纪元105年，登陆城。联合广播播音室面向站前广场。钟楼上方露出北高地的方舟号遗存。',
      87:'登陆城站房钟楼校时复原。钟面背后是传动轴与齿轮，窗下的收音机接收整点报时。',
      88:'伊顿纪元53年6月12日，盐坎晒网坪。木杆上的铁皮喇叭恢复播音。依《水不等人》第四节复原。',
      89:'伊顿纪元53年6月，盐坎街心井。海水越堤后，井内仍有积水。依《水不等人》第一节复原。'
    });
  }
  const refMap={
    landing:['cities',2,'planning','cities','grade'],harbor:['cities',3,'port','cities'],grain:['cities',4,'station','cities'],
    ridge:['cities',5,'industry','cities'],west:['cities',6,'traffic','cities'],plain:['cities',7,'traffic','rail'],
    rail:['tracks',1,'traffic','rail'],voyage:['ice',1,'polar','ice','ice'],governance:['cities',2,'house','charter'],
    terraces:['cities',1,'planning','cities','grade'],saltbank:['shores',1,'health','storm'],
    culture:['cities',5,'education','cities'],plaza:['ice',14,'library','ice'],
    fault:['pass',1,'survey','pass','pass'],river:['surface',1,'geo',null,'river'],cloud:['surface',2,'geo',null,'cloud'],
    tide:['surface',4,'geo','storm','tide'],lagoon:['surface',3,'geo',null,'basin'],lake:['surface',5,'survey','pass','lake'],
    snail:['surface',7,'geo',null,'snail'],seabed:['surface',6,'geo',null,'sill']
  };
  const linksByName={
    '重力与建筑':['cities',1,'planning','cities','grade'],
    '沿岸风暴与交通建设':['shores',1,'relief','storm'],
    '议会与建设委员会':['cities',2,'construction','charter'],
    '舱语与公共生活':['ice',14,'corner','cities'],
    '气候与陆地水系':['surface',1,'geo',null,'river'],
    '环境改造与物种更替':['surface',7,'geo'],
    '两河河口湿地':['surface',4,'geo',null,'tide'],
    '铁岭与内陆干盆地':['surface',3,'geo',null,'basin'],
    '中央高地山谷':['pass',2,'survey','pass'],
    '伊顿历史年表':['tracks',4,'house','charter'],
    '伊顿双月潮汐与洋流':['surface',4,'geo'],
    '伊顿陆地水系与分水岭':['surface',1,'geo'],
    '伊顿城市天际线':['cities',1,'planning','cities'],
    '北地生态分区报告':['surface',5,'geo'],
    '伊顿环境改造与原生生态':['surface',7,'geo'],
    '伊顿自然生态总录':['surface',1,'geo']
  };
  const action=(href,label,tag)=>`<a class="row press-link" href="${href}"><span><small>${tag}</small>${label}</span>${E.icon('go')}</a>`;
  function additions(t,onlyLinks=false){
    const match=Object.keys(E.topics).find(k=>E.entryName(k)===t);
    if(t==='方舟号与两个纪元')return '<div class="pub-links"><h3>关联查阅</h3>'+
      action('/eden-archive/gov/memorial/#chronology','方舟号远航年表','流浪时代纪念馆')+
      action('/eden-archive/gov/memorial/#ark','记忆圣殿的方舟号遗存','流浪时代纪念馆')+'</div>';
    const ref=refMap[match]||linksByName[t];if(!ref)return '';
    const [b,n,who,caseId,fig]=ref;
    const volume=E.book(b);
    return (!onlyLinks&&fig?E.figures.make(fig):'')+
      '<div class="pub-links"><h3>关联查阅</h3>'+
      action(E.bookURL(b,n),'《'+volume.name+'》'+(volume.chapters?.[n-1]?'　'+volume.chapters[n-1].name:''),'伊顿图书馆　/　'+volume.edition)+
      (caseId?action(E.caseURL(caseId),E.record(caseId).name,'议事档案'):'')+
      (who?action(E.orgURL(who),E.org(who).name,'伊顿议会　/　机构名录'):'')+
      (match==='saltbank'?action(E.entryURL('tide'),'潮位与滩面水线','自然档案　/　风暴增水')+action('/eden-archive/gov/library/#passage/shores/4/'+encodeURIComponent('高音喇叭'),'《水不等人》　听见镇名','图书馆　/　晒网坪'):'')+
      (match==='landing'||t==='伊顿历史年表'?action('/eden-archive/gov/memorial/'+(match==='landing'?'#ark':'#chronology'),'流浪时代纪念馆','记忆圣殿　/　方舟号远航史'):'')+
      (match==='rail'?action('/eden-archive/gov/transport/#map','环山铁路运行图','伊顿公共交通网'):'')+
      (E.towns.some(t=>t.key===match)?action('/eden-archive/gov/transport/#stations/'+match,t+'站换乘与发车时刻','伊顿公共交通网'):'')+
      (match==='landing'?action('/eden-archive/gov/radio/#listen/1050917-1200/2','站钟校时，午后复走','联合广播　/　午间短讯'):'')+
      (E.towns.some(t=>t.key===match)||match==='saltbank'?action('/eden-archive/gov/radio/#search?city='+match,(match==='saltbank'?'盐坎':t)+'生活短讯','伊顿联合广播电台'):'')+
      (match==='plaza'?action(E.bookURL('pass'),'《穿山行记》','伊顿图书馆　/　勘路手记'):'')+'</div>';
  }
  function overview(){
    const stats=[['planet','78%','海洋覆盖率'],['map','3','主要陆地'],['city','6','主要城市']];
    panel(`<article class="overview"><div class="kicker"><i></i> EDEN　 /　 04</div>
      <h2>伊顿概览</h2><div class="city-fact">伊顿纪元 105 年　 /　 登陆城</div>
      <button class="cover" onclick="photo(30)"><img src="${E.image(30)}" alt="铁木河南岸所见的登陆城"></button>
      <div class="fact-strip">${stats.map(([g,v,n])=>`<div>${E.symbol(g)}<strong>${v}</strong><small>${n}</small></div>`).join('')}</div>
      <p>伊顿是新太阳的第四颗行星。北地、南地和西陆分布在相连的海洋之间。北地东岸，铁木河在入海前分成数条支汊，登陆城就坐落在三角洲北岸的台地上。</p>
      <p>方舟号在这里降落，复苏纪元由此开始。三百一十六年后，新的纪年启用。如今老城上方仍保留着方舟号的部分骨架，议会大厦与记忆圣殿隔着广场相望。</p>
      <div class="atlas-doors">${[['#1','planet','行星探索'],['#2','nature','自然档案'],['#3','city','文明档案'],['#5','photo','馆藏影像']].map(([url,s,n])=>`<a href="${url}">${E.symbol(s)}${n}${E.icon('go')}</a>`).join('')}</div>
      ${action('/eden-archive/gov/memorial/','流浪时代纪念馆','北高地　/　方舟号遗址')}
      ${action(referenceURL(12),'伊顿历史年表','图书馆　/　历史')}</article>`);
  }
  function entryView(i){
    const {title:t,pic:id,refs,p,cat,fact}=entries[i];
    const credit=[74,75,77,88,89].includes(id)?'插图复原　/　':'';
    const primary=(groundArt[t]||[]).find(k=>k>=21&&!satellite(k))||id;
    const candidates=[id,...groundArt[t]||[],...refs.filter(k=>k>12)];
    if(t==='三大陆与南极冰盖')candidates.push(15,41,42,43,44,45,46);
    const images=[...new Set(candidates)].filter(k=>k!==primary&&f[k]);
    const docs=refs.filter(k=>k<=12);
    const top=`<div class="kicker"><i></i>${nav[cat]}　/　${pad(i+1)}</div><h2>${t}</h2>${fact?'<div class="city-fact">'+fact+'</div>':''}`;
    const pins=i<6?btn(E.symbol('planet')+' 在行星上定位　↗','locate('+i+')','cta'):'';
    const full=primary>20&&!satellite(primary)?E.image(primary>46?primary-6:primary):thumb(primary);
    const series=t===E.entryName('saltbank')?1:t===E.entryName('landing')?2:0;
    const strip=images.length?`<div class="plate-strip">${images.map(k=>`<button type="button" onclick="photo(${k},true,${series})" aria-label="展开${title(k)}">${img(k)}<span>${title(k)}</span></button>`).join('')}</div>`:'';
    const reading=docs.map(k=>action(referenceURL(k),title(k),'图书馆　/　专题文献')).join('');
    if(cat===4){
      const dual=t==='波洛与因特德',agency='伊顿太空探索总局';
      const related=dual?[['ephemeris','双月轨道与引潮作用'],['ephemeris/sky','从伊顿看日环食']]:[['objects','新太阳系天体名录'],['history/formation','星系演化六阶段']];
      return `<article class="exhibit">${top}${stellarPlate(t)}<div class="art-credit">${dual?'波洛与因特德':'新太阳与夏尔德'}　/　着色示意，大小与间距不按比例</div>
        <p>${p.join('</p><p>')}</p><div class="exhibit-links"><h3>关联查阅</h3>${related.map(([key,text])=>action('/eden-archive/gov/space/#'+key,text,agency)).join('')}${reading}</div></article>`;
    }
    const more=additions(t,true);
    return `<article class="exhibit">${top}<button class="cover" onclick="photo(${primary},true,${series})"><img src="${full}" alt="${title(primary)}"><span>${E.icon('image')}</span></button>
      <div class="art-credit">${credit+title(primary)}</div><p>${p[0]}</p>${strip}${pins}
      ${more||reading?`<div class="exhibit-links">${more||'<h3>关联查阅</h3>'}${reading}</div>`:''}</article>`;
  }
  function resultsFor(q){
    const row=(href,t,note)=>`<a class="row portal-hit" href="${href}"><span>${t}</span><small>${note}　↗</small></a>`;
    if(!q)return row('/eden-archive/gov/#0/overview','伊顿概览','文明档案馆')+row('/eden-archive/gov/library/#rack','馆藏书架与专题文献','伊顿图书馆')+row('/eden-archive/gov/council/','议会机构与议事档案','伊顿议会')+row('/eden-archive/gov/radio/','生活短讯与往期回听','伊顿联合广播电台')+row('/eden-archive/gov/transport/','列车时刻与车票','伊顿公共交通网')+row('/eden-archive/gov/measure/','计量标准与历表','伊顿计量局')+row('/eden-archive/gov/space/','新太阳系天体名录','伊顿太空探索总局')+row('/eden-archive/gov/services/','居民登记、票证与求助','伊顿居民服务网')+row('/eden-archive/gov/post/','收寄邮件与查询邮路','伊顿邮政局')+row('/eden-archive/gov/bank/','个人网银与服务网点','伊顿中央银行')+row('/eden-archive/gov/memorial/','流浪时代纪念馆','方舟号遗址与远航史料');
    const items=[];
    for(const [href,label,org,terms] of [
      ['services/','伊顿居民服务网','服务大厅','生活服务 办事 居民登记 居民卡'],
      ['services/#permits','票证申领','伊顿居民服务网','申请 居住凭证 借阅证 港区访客 通行证 旁听票 听课票 参观票'],
      ['services/#help','求助与报修','伊顿居民服务网','设施 临时用水 失物招领 邻里协助 邮件查找'],
      ['post/','伊顿邮政局','北地邮路','邮单 邮票 邮件查询 邮局网点 南原站北邮局 水站街'],
      ['post/#send','填写邮单','伊顿邮政局','寄信 寄件 包裹 明信片 挂号 快邮 投递 揽收'],
      ['memorial/','流浪时代纪念馆','北高地 · 记忆圣殿','方舟号遗址 远航 火星 北高地 记忆圣殿 登陆城 历史年表 船内生活 远航人物 航行史料 历史馆藏 天然降水 memorial'],
      ['bank/','伊顿中央银行','公众与企业金融服务','伊顿银行 公众银行 企业银行 工资代发 货币管理 权益保障 筹 个人网银 个人网上银行 模拟账户 银行卡 金融 余额 资产 转账 储蓄 交易流水 电子回单 银行网点']
    ])if(E.match(label+' '+terms,q))items.push(row('/eden-archive/gov/'+href,label,org));
    const memorial=window.WanderingIndex;
    if(memorial){
      const url='/eden-archive/gov/memorial/', name='流浪时代纪念馆';
      const hits=[];
      for(const [group,kind] of [['people','person'],['events','event'],['items','item']]){
        for(const entry of memorial[group]){
          const title=entry.name||entry.title, code=kind==='item'?entry.id:'';
          if(E.match([code,title,entry.en,entry.epithet,entry.role,entry.type,entry.summary].join(' '),q))
            hits.push(row(url+'#'+kind+'/'+entry.id,E.esc(title),name+(code?'　/　'+code:'')));
        }
      }
      items.push(...hits.slice(0,6));
      if(hits.length>6)items.push(row(url+'#collection?q='+encodeURIComponent(q),'在馆藏目录中检索',name));
    }
    if(E.match('伊顿太空探索总局 天文 新太阳系 星历 观测',q))items.push(row('/eden-archive/gov/space/','伊顿太空探索总局','新太阳系 · 天体观测与星历'));
    for(const o of window.NovaSol||[])if(E.match([o.name,o.latin,o.type,o.tags].join(' '),q))items.push(row('/eden-archive/gov/space/#body/'+o.id,o.name,'伊顿太空探索总局　/　'+o.type));
    if(E.match('伊顿计量局 计量标准 统一授时 长度 质量 容积 温度 历表 送检 采购',q))items.push(row('/eden-archive/gov/measure/','伊顿计量局','计量标准 · 统一授时'));
    if('伊顿概览'.includes(q))items.push(row('/eden-archive/gov/#0/overview','伊顿概览','文明档案馆'));
    for(const b of E.books){
      const subject=E.match([b.name,b.type,b.by,b.desc,b.edition,b.note,b.novel?'小说':'','书籍 图书馆 读物'].join(' '),q);
      const ci=b.chapters?.findIndex(c=>E.match(c.head+c.body.join(''),q))??-1;
      if(subject||ci!==-1)items.push(row(subject?E.bookURL(b.id):'/eden-archive/gov/library/#hit/'+b.id+'/'+(ci+1)+'/'+encodeURIComponent(q),'《'+b.name+'》'+(subject?'':'　'+b.chapters[ci].name),'图书馆'));
    }
    for(const o of E.orgs){
      if(E.match([o.name,o.duty,o.label,E.group(o.group)[1],o.intro].join(' '),q))items.push(row(E.orgURL(o.id),o.name,'议会名录'));
    }
    for(const r of E.records)if(E.match([r.name,r.kind,r.year,r.lead,r.result].join(' '),q))items.push(row(E.caseURL(r.id),r.name,'议事档案'));
    if(E.match('伊顿公共交通网 环山铁路 公交 出行查询 客运 票价 电子车票 车次 列车时刻表 运行图 车站 换乘',q))items.unshift(row('/eden-archive/gov/transport/','伊顿公共交通网','环山铁路 · 乘车查询'));
    if(E.match('伊顿联合广播电台 广播电台 生活短讯 往期回听',q))items.unshift(row('/eden-archive/gov/radio/','伊顿联合广播电台','生活短讯'));
    const clips=[];
    for(const issue of E.broadcasts||[])issue.tracks.forEach((t,i)=>{
      if(E.match([t.title,t.place,t.tag,t.body,issue.name].join(' '),q))
        clips.push(row('/eden-archive/gov/radio/#listen/'+issue.id+'/'+(i+1),E.esc(t.title),'联合广播　/　'+t.place));
    });
    items.push(...clips.slice(0,4));
    if(clips.length>4)items.push(row('/eden-archive/gov/radio/#search?q='+encodeURIComponent(q),'全部相关短讯','联合广播　/　'+clips.length+' 条'));
    return items.join('');
  }
  function searchAll(){
    query=$('#q').value.trim();
    const q=query.toLowerCase();
    const found=entries.map(({cat,title:t,p,keywords},i)=>E.match([t,p.join(''),...(keywords||[])].join(' '),q)?btn('<span>'+t+'</span><small>'+nav[cat]+'</small>','entry('+i+')','row'):'').join('');
    const files=f.map((s,i)=>{
      if(satellite(i)||i>36&&i<=39)return '';
      if(i===36){
        const j=[...'春夏秋冬'].findIndex(c=>q.includes(c));
        return '登陆城四季春夏秋冬'.includes(q)||j>=0&&q.includes('登陆城')?btn('<span>登陆城四季</span><small>组图 · 4 幅</small>','openFile('+(36+Math.max(0,j))+')','row'):'';
      }
      if(i<=12){
        if(!q||!E.match(s+' '+db[s],q))return '';
        return `<a class="row portal-hit" href="${referenceURL(i,q)}"><span>${title(i)}</span><small>图书馆文献　↗</small></a>`;
      }
      return s.toLowerCase().includes(q)?btn('<span>'+title(i)+'</span><small>图像</small>','openFile('+i+')','row'):'';
    }).join('');
    $('#results').innerHTML=(q?found+resultsFor(q):resultsFor(q)+found)+files||'<p>未找到匹配的档案</p>';
  }
  const features={
    2:[
      ['river','南地西岸的常年河','穿过冷流沿岸的干旱丘陵，河道两侧只有一线植被。枯水期的水从哪里来？',73],
      ['cloud','西陆火山的两面','沿主分水岭观察迎风坡的常年溪与背风坡的季节沟。',74],
      ['lagoon','盐壳下的黑膏','水位退去后，湖缘的软膏沿上一季的湿边形成一条断续黑线。',72],
      ['fault','朱庇特山系断层谷','对照勘路队的十四日记录，查阅雾线、垭口与谷底的洪水。',69]
    ],
    3:[
      ['governance','议会与执行七席','从登陆城老城的议会厅，查阅各地代表与七名执行委员的分工。',66],
      ['terraces','六城的标高与换装','坡道、仓门与站台，连接着从河岸到老城的货运路线。',75],
      ['saltbank','盐坎的高地水塔','风暴过后，东岸居民把备用淡水储存在港镇高处。',76],
      ['voyage','圣赫尔达号南极航行','伊顿纪元103年初，十三名幸存者随船返回新港。',68]
    ]
  };
  function labels(cat){
    return cat===2?['全部','行星科学','区域生态','生物与材料']:['全部','六城','城建与交通','议会与公共生活','勘察与纪实'];
  }
  function category(cat,entryIndex){
    const t=entries[entryIndex].title;
    if(cat===2){
      if(['环境改造与物种更替','海洋生命的分化','六足动物与林下生境','黑膏与季节性盐湖','铁木河短须螺的消失'].includes(t))return 3;
      if(['东岸绒草原','两河河口湿地','登陆山脉铁木林','铁岭与内陆干盆地','中央高地山谷','北境针叶林与灰湖','北地南部低纬河谷','西港半岛与海湾','东大洋近岸浅海'].includes(t))return 2;
      return 1;
    }
    if(entryIndex<6)return 1;
    if(['圣赫尔达号南极航行','方舟号与两个纪元','公共图书馆与地方文献'].includes(t))return 4;
    return ['议会与执行七席','议会与建设委员会','舱语与公共生活','工人文化宫与夜校'].includes(t)?3:2;
  }
  function guide(cat,grid){
    const slides=features[cat],sectionNode=grid.parentElement;
    sectionNode.classList.add('index-page');
    const all=entries.map((e,i)=>e.cat===cat?i:null).filter(i=>i!==null);
    const node=document.createElement('div');
    node.className='briefing';
    const stage=`<div class="special-strip"><div class="special-plate"></div><div class="strip-picks">
      ${slides.map(([_,name],i)=>`<button data-feature="${i}"><small>${pad(i+1)}</small><span>${name}</span>${E.icon('arrow')}</button>`).join('')}</div></div>`;
    const short=cat===2?['全部','行星科学','区域生态','生物材料']:['全部','六城','城建交通','公共事务','勘察纪实'];
    const filters=labels(cat).map((s,j)=>{
      const count=j?all.filter(i=>category(cat,i)===j).length:all.length;
      return `<button type="button" aria-label="${s}，${count} 篇" aria-pressed="${!j}" data-choice="${j}" data-compact="${short[j]}"><span>${s}</span><sup>${pad(count)}</sup></button>`;
    }).join('');
    node.innerHTML=`<div class="open-portals">${cat===2?`<a href="${E.bookURL('surface')}">地表考察图志 ${E.icon('go')}</a>`:`<a href="/eden-archive/gov/council/">议会名录 ${E.icon('go')}</a><a href="/eden-archive/gov/library/">伊顿图书馆 ${E.icon('go')}</a>`}</div>${stage}<div class="group-control" role="group" aria-label="按专题浏览">${filters}</div>`;
    grid.before(node);
    let active=-1;
    function display(n){
      if(n===active)return;
      active=n;
      const [key,name,note,art]=slides[n];
      const i=article(key);
      node.querySelector('.special-plate').innerHTML=`<button onclick="entry(${i})" aria-label="查阅${name}"><img src="${E.image(art)}" alt="${E.artTitle(art)}">
       <span class="field-tag"><i></i>${[68,69].includes(art)?'插图复原':cat===2?'地表考察':'公共记录'}　/　${pad(n+1)}</span>
       <span class="field-label"><b>${name} ${E.icon('go')}</b><em>${note}</em></span></button>`;
      node.querySelectorAll('[data-feature]').forEach((b,j)=>b.setAttribute('aria-pressed',String(n===j)));
    }
    display(0);
    node.querySelectorAll('[data-feature]').forEach(b=>b.onclick=()=>{
      window.edsPanel?.(node.querySelector('.special-plate'),b);
      display(+b.dataset.feature);
    });
    node.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{
      if(b.getAttribute('aria-pressed')==='true')return;
      window.edsPanel?.(grid,b);
      const group=+b.dataset.choice;
      node.querySelectorAll('[data-choice]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      [...grid.children].forEach((el,j)=>{
        el.hidden=group>0&&category(cat,all[j])!==group;
      });
    });
  }
  function homeLinks(){
    $('.hero').insertAdjacentHTML('beforeend',`<div class="field-links"><a class="overview-link" href="#0/overview">${E.symbol('map')}伊顿概览</a><i></i><a href="/eden-archive/gov/council/">伊顿议会 ${E.icon('go')}</a><i></i><a href="/eden-archive/gov/library/">伊顿图书馆 ${E.icon('go')}</a><i></i><a class="air-link" href="/eden-archive/gov/radio/" aria-label="伊顿联合广播电台">${E.symbol('radio')}联合广播</a></div>`);
  }
  function point(k,cat){
    if(k==='overview'&&cat===0)return overview();
    if(!E.topics[k]||E.topics[k][0]!==cat)return;
    const i=article(k);
    if(i>=0)entry(i);
  }
  return {init,entryView,additions,searchAll,homeLinks,guide,point};
})();
