/* The directory, archive search and bureau use the same object names and identifiers.
   The main belt is a region. Stygia is catalogued once, with both primaries. */
window.NovaSol = [
  ['sol','新太阳','Nova Sol','star','','F8V 型黄白色主序星','光球 黑子 日冕 恒星风 耀斑'],
  ['charred','夏尔德','Charred','planet','sol','近恒星熔岩行星','岩浆海 等离子尾 潮汐锁定 焦灼者'],
  ['pared','派尔德','Pared','planet','sol','巨型撞击盆地岩质行星','赛克洛普斯大盆地 撞击坑 地幔 削剥之星'],
  ['gaelus','盖洛斯','Gaelus','planet','sol','富金属小型行星','铁镍 金属裸核 反照率'],
  ['eden','伊顿','Eden','planet','sol','陆海行星','气候 海洋 磁场 宜居带 双月'],
  ['polo','波洛','Polo','moon','eden','原生岩质卫星','朔望月 月相 潮汐 月海'],
  ['interd','因特德','Interd','moon','eden','逆行俘获卫星','维里塔斯脊 山系 逆行'],
  ['neomeris','新水星','Neomeris','planet','sol','全球海洋行星','高压冰 风暴 温室 超级气旋'],
  ['bregi','布雷吉','Bregi','moon','neomeris','不规则俘获卫星','撞击坑 捕获'],
  ['belt','稀疏主小行星带','Main Asteroid Belt','belt','sol','内外行星分界带','主带 共振空隙 碳质小行星'],
  ['aish','艾希','Aish','planet','sol','蓝白色气态巨行星','氨冰 白色风暴 共振链'],
  ['tecton','泰克顿','Tecton','moon','aish','岩质内卫星','赤道裂谷 南北二分'],
  ['lint','林特','Lint','moon','aish','条纹山系冰岩卫星','纵向 褶皱 南极 瓜纹'],
  ['mora','莫拉','Mora','moon','aish','冰壳卫星','黑色山脉 感应磁场 极光'],
  ['fasnet','法斯内特','Fasnet','planet','sol','带环气态巨行星','主环 黄色环带 红斑 砖红巨涡'],
  ['custos','库斯托斯','Custos','moon','fasnet','环外牧羊卫星','牧羊人卫星 环缘 守卫'],
  ['ignis','伊格尼斯','Ignis','moon','fasnet','火山活动卫星','潮汐加热 熔岩湖 硫'],
  ['titanis','泰塔尼斯','Titanis','moon','fasnet','冰岩大卫星','棕色划痕 地堑 地下海'],
  ['etna','埃特纳','Etna','moon','fasnet','古老冰质卫星','撞击坑 古老冰壳'],
  ['umbra','乌姆布拉','Umbra','moon','fasnet','暗色高密度卫星','极低反照率 铁 黑色物质 暗影'],
  ['blaire','布莱瑞','Blairé','planet','sol','红带气态巨行星','螺旋云带 风切变'],
  ['oceania','奥克尼西亚','Oceania','moon','blaire','低温海洋卫星','孤陆 液态水 海洋 潮汐加热'],
  ['keres','克瑞斯','Keres','planet','sol','外缘双行星 · 富冰伴星','双同步锁定 冰岩 共同质心'],
  ['hema','赫玛','Hema','planet','sol','外缘双行星 · 富岩伴星','双同步锁定 断裂高原 共同质心'],
  ['stygia','斯蒂吉亚','Stygia','moon','keres hema','环双行星卫星','外缘 共有卫星 混沌自转']
].map(([id,name,latin,kind,host,type,tags])=>({id,name,latin,kind,host,type,tags}));
