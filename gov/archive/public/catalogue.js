/* 图书馆版本登记。图号使用 files.json 的原始编号。 */
(() => {
  const E=Eden;
  E.books=[
    {id:'ice',novel:true,name:'越冰船',type:'纪实小说',shelf:'探险',by:'玛尔塔·沈',year:103,edition:'公共阅览全本',cover:68,accent:'#8bc0d6',
      desc:'一艘跑了二十年近海的旧货轮，载着十九个人驶离新港。南纬七十二度，制图师在冰崖前写下了最后一笔。次年初，十三人随船归来。',
      note:'新港海事学院历史文献研究员玛尔塔·沈据幸存者口述、日志残页及听证记录写成。全书十二章，另收尾声《议会与冰》和附录《登陆城读书会》。对话及人物叙述属文学作品。此次航行为民间发起。',
      record:'ice',org:'polar',entry:'voyage',peer:'pass',
      plates:[
        [31,'新港港池。防波堤内的泊位与坡地街区之间，沿岸分布着仓库与船厂。'],
        [62,'新港修船厂的干船坞。坞内排水后，船底由支墩承托。'],
        [53,'港区北侧低丘上的新港海事学院观测台。'],null,null,null,
        [68,'插图复原　圣赫尔达号驶近冰缘。海图记有冰崖，未记有登陆点。'],
        null,null,null,null,
        [41,'新港外海的防波堤。回港船只通过堤间航道进入港池。'],null,
        [67,'登陆城公共图书馆阅览室。']
      ]},
    {id:'pass',novel:true,name:'穿山行记',type:'勘路手记',shelf:'探险',by:'伊莱亚斯·铁木',year:101,edition:'行记全本',cover:69,accent:'#c2cda0',
      desc:'春末，南原制图师伊莱亚斯·铁木与五名队友沿铁木河溯流而上。穿过雾线、垭口和断层谷后，六人在旧图留白处画出了一条通往北境的路。',
      note:'据南原地理测绘局制图师的行记整理。全队由铁木河上游入山，第十日抵北出山口，第十四日抵灰湖镇。行记按日序编为七节，附后记《十四页地图》。十四页工作图另藏议会地理信息局。',
      record:'pass',org:'survey',entry:'fault',peer:'ice',
      plates:[[42,'铁木河谷林下。沿河源入山后，谷底逐渐收窄。'],[57,'雾线附近，垫状植被贴着石面生长。'],null,[69,'据勘路记录复原的断层谷。队伍沿谷壁高处通行。'],null,[26,'北境低丘与针叶林。'],[51,'灰湖支沟口的融水与残冰。'],null]},
    {id:'shores',novel:true,name:'水不等人',type:'地方纪实',shelf:'建设',by:'伊顿图书馆编',year:105,edition:'东岸纪事全本',cover:76,accent:'#d2ad86',
      desc:'盐坎老码头被海水冲走后，第一批淡水靠小艇运上岸。三年后风暴再次登陆，从前的渔镇在高地上多了一座黑色水塔。',
      note:'据伊顿纪元53年东海岸灾情统计、盐坎来电、居民口述和沿海工程档案编叙。前五节记53年，末节记56年。失踪者人数按6月20日的后续清点修订。',
      record:'storm',org:'relief',entry:'saltbank',peer:'tracks',
      plateAt:[46,0,17,6,18,0],
      plates:[[83,'现场复原　盐坎街心的旧井。海水退去后，井里仍留有咸水。'],null,[71,'现场复原　旧栈桥损毁，食物和淡水改用小艇分批转运。'],[82,'现场复原　晒网坪的铁皮喇叭。六月十二日，盐坎恢复公共广播。'],[76,'盐坎高地上的蓄水塔。下方为重建后的码头和防波堤。'],[41,'新港的沉箱防波堤工程。重建沿线在港池外设置护岸。']]},
    {id:'tracks',novel:true,name:'铁轨两端',type:'工程纪事',shelf:'建设',by:'伊顿图书馆编',year:105,edition:'环线纪事全本',cover:70,accent:'#d8a376',
      desc:'从登陆城进站口的一块地砖，到南原市政广场的一截旧钢轨。绕山一周的铁路花了十年才接通，沿线的城镇又用十余年改变了货运表。',
      note:'全书六节。从登陆城车站进站口的题字写起，记述勘线、通车、环行与南原建市。列车首次沿全线环行用时二十八天。书中所列里程为工程约数。',
      record:'rail',org:'traffic',entry:'rail',peer:'cities',
      plateAt:[1,0,2,0,6,3],
      plates:[[81,'站房钟楼校时复原。站务室依照广播报时调整钟面。'],null,[45,'铁岭轧钢厂。钢轨和民用钢材使用同一地区的轧制产能。'],[70,'北线列车通过林带中的河桥。'],[43,'南原站房装配。车站先于周围的城区建成。'],[35,'南原站和站前编组场。']]},
    {id:'cities',name:'伊顿六大城市城建志',type:'城建志',shelf:'图志',by:'议会城市规划委员会',year:105,edition:'专阶教材选编',cover:75,accent:'#dfb777',
      desc:'货物在哪里换车，水往哪一层台地流，站在什么地方能看见钟面。由六座城市的街巷、工场和码头，读出聚落的形状。',
      note:'据城市规划专阶课程用本选编。统一取伊顿纪元105年的城建断面与人口约数。城市章节可分别查阅，后附各城位置和建筑影像索引。',
      record:'cities',org:'planning',entry:'terraces',peer:'surface',
      plates:[[30,'铁木河南岸所见的登陆城。由上至下可辨认记忆圣殿、坡地住区与车站。'],[75,'登陆城。坡道折返处留出宽台，饮水点靠墙设置。'],[53,'新港。海事学院的高地可俯瞰港池。'],[77,'穗城。试验田与灌渠相邻，远处可见中央粮仓。'],[78,'铁岭。工人文化宫入口保留八十年代的玻璃拼贴画。'],[79,'西港。主街北端的站前广场。'],[55,'南原。站北街区的预制板缝与短跨支承。']]},
    {id:'surface',name:'伊顿地表考察图志',type:'行星科学',shelf:'图志',by:'伊顿图书馆编',year:105,edition:'地理分册',cover:74,accent:'#75c9bc',
      desc:'从南地西岸一条没有干涸的河，到铁木河回湾里最后一窝幼螺。七处考察断面，追踪水在伊顿地表的去向。',
      note:'据陆地水系、海底地形、潮汐、物种档案及盐湖材料记录整理。文中区域估计与理想断面用于解释地貌。实测记录、推断和图解分别标明。',
      record:'pass',org:'geo',entry:'river',peer:'cities',
      plates:[[73,'南地西岸。干坡上裸岩出露，植被沿常年河延伸至河口。'],[74,'西陆东坡。云雾沿山腰分布，短溪逐级下泄。'],[72,'内陆盐滩。白色盐壳下可见一条断续的深色湿线。'],[44,'穗河三角洲的退潮滩面，可与铁木河各支汊比较。'],[51,'灰湖。林间融水进入尚未完全开冻的浅湾。'],[29,'东大洋近岸。水面流向和深层交换需分别考察。'],[22,'两河河口湿地，潮沟与岸边植丛。']]}
  ];
  E.book = id=>E.books.find(b=>b.id===id);
  E.bookURL = (id,n)=>'/eden-archive/gov/library/#'+(n?'read/'+id+'/'+n:'book/'+id);
  E.orgURL = id=>'/eden-archive/gov/council/#office/'+id;
  E.caseURL = id=>'/eden-archive/gov/council/#record/'+id;
  E.link = (href,label,note='')=>'<a class="related-link" href="'+href+'"><span>'+(note?'<small>'+note+'</small>':'')+label+'</span>'+E.icon('go')+'</a>';
  E.loadBooks=()=>{
    if(!E.reading) E.reading=Promise.all(E.books.map(async b=>{
      try {
        const response=await fetch('/eden-archive/gov/archive/editions/'+b.id+'.md');
        if(!response.ok)throw Error(b.id);
        const md=(await response.text()).replaceAll('\r','');
        const [title,...parts]=md.trim().split(/^## /m);
        if(title.trim()!=='# '+b.name||parts.length!==b.plates.length)throw Error(b.id);
        b.chapters=parts.map((txt,i)=>{
          const [head,...lines]=txt.trim().split(/\n+/);
          const bold={};
          const body=lines.map((line,j)=>{
            // Keep the plain text used for lookup and anchors separate from inline emphasis.
            if(line.includes('**')){
              bold[j]=line.replace(/^> /,'').split(/\*\*([^*]+?)\*\*/g);
              return line.replace(/\*\*([^*]+?)\*\*/g,'$1');
            }
            return line;
          });
          const [label,name]=head.split('　');
          return {head,label,name,body,bold,plate:b.plates[i],plateAt:b.plateAt?.[i]||0};
        });
        b.chars=b.chapters.map(c=>c.body.join('')).join('').replace(/[\s>]/g,'').length;
      }catch(err){b.chapters=[];b.unavailable=true;window.edsError?.()}
    }));
    return E.reading;
  };
})();
