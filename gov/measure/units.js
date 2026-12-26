const renderUnits=(()=>{
 const glyphs=[
 'M2 6h20v12H2zM6 6v6m4-6v3m4-3v6m4-6v3',
 'M8 9a4 4 0 1 1 8 0M5 9h14l3 12H2z',
 'M6 3h13l-2 18H7L5 3H2m9 5h7m-4 4h4m-7 4h6',
 'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M12 9v10m6-12h4m-4 4h3',
 'M12 2a10 10 0 1 0 .01 0M12 5v8l5 2',
 'M2 9l10-6 10 6zM5 11v8m5-8v8m4-8v8m5-8v8M2 21h20']
 const names=['长度','质量','容积','温度','时间','沿革']
 const keys=['length','mass','volume','temperature','time','history']
 const svg=(body,box='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+box+'" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">'+body+'</svg>'
 $('.units-nav').innerHTML=keys.map((k,i)=>'<a href="#standards/'+k+'">'+svg('<path d="'+glyphs[i]+'"/>')+names[i]+'</a>').join('')
 function eight(list){return list.split(' ').map((u,i)=>[u,8**(i-4)])}
 const data=[
 {title:'格　/　铺位与排架',units:eight('微刻 线 刻 分格 格 架 节 段 程'),uses:'精细加工 板材厚度 身高与细部尺寸 柜体与小构件 日常尺度 建筑柱距 桥梁分节 街区道路 城际里程',samples:[['一列铺位',1,5,4],['住宅层高',4,4,2],['东岸线约长',34.5,8,7]],lead:'一组排架宽一架，并列八个铺位。每个铺位宽一格、长三格。',origin:'复苏纪元初期，建设人员按八人配给组搭设寝室。拆船横梁先按排架定长，隔板再按单人铺位定位。门窗、储物柜和运输架随后沿用了相同的间距。',example:'身高 2 格 26 刻，相当于 154 刻。柱距一架的装配间，连续六跨共长 48 格。标注房间面积时采用平方格，一平方架等于 64 平方格。',check:'长度实验室沿导轨逐点比对反射镜位移和量具读数，并记录往返偏差。精密图纸可直接写成十进制小数，千分之一格与一微刻的长度不同。',note:'格的转写为 Gel，符号 gl。程用于长途运输，1 程等于 8 段。'},
 {title:'锭　/　干粮与砝码',units:eight('微锭 粒 分锭 块 锭 束 载 舱载 大载'),uses:'微量称样 试料称量 小包装净含量 食品分装 零售称量 整包物资 搬运装载 货舱配载 大型机械',samples:[['一组干粮',1,5,4],['矿工豆浓汤',7,3,4],['牵引车',36,8,6]],lead:'一束干粮按八人均分，每人一锭。图中每枚砝码代表一锭。',origin:'早期发粮簿将每人所得记作一份。市场恢复以后，商铺沿用粮站的金属锭形砝码。交易凭据逐步改用“锭”标明质量，“份”保留为件数或餐食份数。',example:'穗河整粒燕麦每包 2 锭，四包合 1 束。三堤油浸青鱼净含量 20 分锭，折合 2 块 4 分锭。包装上的“罐装”说明容器形式，净含量仍按质量标注。',check:'衡器先核对空载零位，再用标准砝码逐级加载、卸载。整箱交收时，从总质量扣除空箱和衬垫质量，再核对内装物净质量。',note:'一束是固定质量。不同物资的领取定额可随供应情况调整。'},
 {title:'量　/　公共饮水罐',units:eight('滴 微量 分量 杯 量 罐 箱量 舱量 大舱量'),uses:'精细定量 试液量取 小剂量分装 饮品分杯 日用容器 供水配给 储液箱 舱内储液 集中供水',samples:[['一罐饮水',1,5,4],['瓶树汁小瓶',5,3,4],['一立方格',843.75,4,5]],lead:'一只标准配给罐盛八量。刻线之间相差一量，一量可分八杯。',origin:'净化站按罐供水，八人配给组领回后依刻线分取。每罐是一次发放的容积，居民一日可领取多次。后来的供水表和储液箱沿用了这种刻度。',example:'峡口瓶树汁堂饮半量，折合 4 杯。家庭装 3 量，折合 24 杯。边长一格的立方容器，内腔容积为 843.75 量。',check:'量器按用途分别标定盛入量和量出量。检定员记录液温、读数时的液面位置及排液后的等待时间。检验带刻度的罐体时，应分段核对标线。',note:'一量纯水在适当条件下质量接近一锭。其他液体须按实际密度折算。“滴”是定量单位，滴管自然落下的液滴大小会变化。'},
 {title:'伊顿民用温标　/　保障线',units:[['保障度 °E',1,288],['开 K',1,0]],samples:[['保障线',0,0,1],['冬夜室温',284,1,0],['主轴承',358,1,0]],lead:'零保障度对应 288 开。温度每变化一度，绝对温度变化一开。',origin:'复苏纪元早期，供暖人员在寝室巡检簿上填写实测温度与保障线之间的差值。居民沿用差值描述室温，后又用于天气记录。旧称“保障温标”，口语中也称“炉温”。',example:'某住所实测 284 开，登记为负 4 度。升至 291 开后登记为正 3 度。两次测量相差 7 度。淡水冰点约在负 14.85 度附近。',check:'探头与读数器配套检定。温标实验室使用恒温槽，在工作温区内分别记录降温与回暖读数。计算温差时无需扣除 288。',note:'民用读数等于绝对温度的开数减去 288。绝对零度对应 −288 °E。'},
 {title:'伊顿统一时间　/　EUT',units:[['秒',1],['分',60],['时',3840],['日',92160],['周',737280],['月',3686400],['平年',44236800],['闰年',44328960]],uses:'计时基准 班次记录 生活作息 平太阳日 轮班周期 民用月份 十二个月 含校历日',samples:[['轮值一班',8,2,1],['一昼夜',1,3,1],['平年',1,6,4]],lead:'每时 64 分，每分 60 秒。每日从 00:00:00 开始，以 23:63:59 结束。',origin:'方舟号的秒与分沿用至今。登陆后，以当地平均昼夜为一日，等分为 24 时。八日周用于轮班，一个月包含五个完整周。',example:'从 18:58 到 19:06 共 12 分。平年 480 日，纪年可被 5 整除时，在 12 月 40 日后增加校历日，该日独立于月序和周序。',check:'各地站钟与广播时号采用同一时间。授时室比对独立钟组，接收站记录传输延迟和钟差。地方太阳时仅用于测绘、农业及天文观测。',note:'时长换算按连续秒数计算。闰年含 12 个民用月和 1 个校历日。'}
 ]
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const orange='#ff823e'
 function drawing(i){
 const a=[
 '<path d="M32 24v-8h336v8M32 141h336"/>'+repeat(8,n=>'<g transform="translate('+(32+42*n)+' 33)" stroke="'+(n?'#88a8bc':orange)+'"><rect width="42" height="100" fill="'+(n?'none':'#ff823e25')+'"/><rect x="6" y="7" width="30" height="17" rx="3"/><path d="M5 32h32v61H5z"/></g>')+'<text x="34" y="162">1 格</text><text x="305" y="162">1 架</text>',
 repeat(8,n=>'<g transform="translate('+(22+92*(n%4))+' '+(12+72*Math.floor(n/4))+')" stroke="'+(n?'#95b4c6':orange)+'"><path d="M0 49l8-30h54l8 30v9H0zM0 49h70M21 19V7h28v12M16 7h38V0H16z" fill="'+(n?'#2c4150':'#ff823e33')+'"/><path d="M28 33h14"/></g>')+'<text x="23" y="162">1 锭</text><text x="320" y="162">1 束</text>',
 '<path d="M90 23h116v122H90zM80 23h134v-9H80zM206 41h32v73h-32M120 14V6h54v8"/><path fill="#ff823e44" d="M91 129h114v15H91z"/>'+repeat(8,n=>'<path d="M98 '+(24+15*n)+'h100" stroke="#85b5c8"/>')+'<text x="255" y="29">8 量</text><text x="255" y="133">1 量</text>',
 '<path d="M70 100H330"/>'+repeat(31,n=>'<path d="M'+(80+n*8)+' 100v-'+(n%5?10:22)+'"/>')+'<path d="M200 41v80" stroke="#ff7630" stroke-width="4"/><text x="174" y="30">288 K</text><text x="60" y="133">−15</text><text x="180" y="133">0 °E</text><text x="306" y="133">+15</text>',
 repeat(64,n=>'<path transform="rotate('+(n*360/64)+' 200 85)" stroke="'+(n%8?'#a2becc':orange)+'" d="M200 10v'+(n%8?7:17)+'"/>')+'<text x="173" y="91">64 分</text>']
 return svg(a[i],'0 0 400 170')
 }
 const fmt=n=>String(Number(n.toPrecision(12)))
 function rows(d,i){
 if(i===3)return [['供暖不足','−4 °E','284 K'],['保障线','0 °E','288 K'],['客室下限示例','+6 °E','294 K'],['客室上限示例','+8 °E','296 K'],['轴承示例','+70 °E','358 K']]
 return d.units.map(([name,r],j)=>[name,i===4?['基准','60 秒','64 分','24 时','8 日','40 日','480 日','481 日'][j]:(r===1?'基准':(r<1?'1/'+1/r:r)+' '+d.units[4][0]),d.uses.split(' ')[j]])
 }
 function show(i){
 const d=data[i],labels=i===3?['记录','民用','绝对']:['单位',i===4?'时长':'折合基准量','常用场合']
 const opts=d.units.map(([u],j)=>'<option value="'+j+'">'+u+'</option>').join('')
 const field=n=>'<label><select aria-label="'+n+'单位">'+opts+'</select><input type="number" step="any" aria-label="'+n+'数值"></label>'
 $('#sheet').innerHTML='<div class="sheet"><div class="drawing"><h3>'+d.title+'</h3>'+drawing(i)+'<p>'+d.lead+'</p></div><div class="calc"><small>双向换算　/　'+names[i]+'</small><div class="unit-pair">'+field('左侧')+'<button aria-label="对调单位">⇄</button>'+field('右侧')+'</div><output aria-live="polite"></output><div class="samples">'+d.samples.map(([t])=>'<button>'+t+'</button>').join('')+'</div></div></div><div class="unit-ref"><div><h3>'+names[i]+'对照表</h3><table><thead><tr>'+labels.map(l=>'<th>'+l+'</th>').join('')+'</tr></thead><tbody>'+rows(d,i).map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="note">'+d.note+'</p></div><div><h3>标准沿革</h3><p>'+d.origin+'</p><h3>使用示例</h3><p>'+d.example+'</p><h3>检定与记录</h3><p>'+d.check+'</p><a href="#service">仪器送检 ↗</a><a href="#supply">团体采购 ↗</a></div></div>'
 const [a,b]=$('#sheet').querySelectorAll('select'),fields=$('#sheet').querySelectorAll('input'),result=$('.calc output')
 function convert(n){
 const [x,y]=[n,1-n].map(j=>d.units[[a,b][j].selectedIndex])
 const v=fields[n].valueAsNumber,base=v*x[1]+(x[2]||0),dest=fields[1-n]
 if(!Number.isFinite(base)||base<0){dest.value='';result.textContent=base<0?(i===3?'温度不可低于绝对零度':'请输入非负数'):'请输入有效数值';return}
 const val=(base-(y[2]||0))/y[1]
 if(!Number.isFinite(val)){dest.value='';result.textContent='数值超出换算范围';return}
 dest.value=fmt(val)
 result.textContent=fmt(v)+' '+x[0]+(Number(dest.value)===val?' = ':' ≈ ')+dest.value+' '+y[0]
 }
 fields.forEach((el,n)=>el.oninput=()=>convert(n))
 a.onchange=b.onchange=()=>convert(0)
 $('.unit-pair button').onclick=()=>{const old=a.value;a.value=b.value;b.value=old;fields[0].value=fields[1].value;convert(0)}
 $('#sheet').querySelectorAll('.samples button').forEach((btn,k)=>btn.onclick=()=>{const [,v,x,y]=d.samples[k];a.selectedIndex=x;b.selectedIndex=y;fields[0].value=v;convert(0)})
 $('.samples button').click()
 }
 return key=>{
 const i=Math.max(0,keys.indexOf(key))
 $('.units-nav').querySelectorAll('a').forEach((a,j)=>j===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 $('#duration').hidden=i!==4
 if(i!==5)return show(i)
 $('#sheet').innerHTML='<article class="museum"><small>登陆城　/　计量局藏</small><h3>第零号标准器组</h3><p>复苏纪元初期，八人配给组按架分配铺位，按束领取干粮，按罐汲水。供暖员逐室登记温度。配给簿上的四项记录，构成了早期登陆标准制的民用基础。</p></article><div class="objects">'+['寝室排架横梁','配粮金属砝码','公共饮水罐','机械温度表'].map((v,n)=>'<a href="#standards/'+keys[n]+'"><small>藏品　0'+(n+1)+'</small>'+drawing(n)+'<h3>'+v+' ↗</h3><p>'+['横梁分成八个等宽铺位，每个铺位长三格。','与单人干粮等质量。锭形砝码的名称后来沿用于交易。','罐口边缘磨损，八等分刻线仍可辨认。','表盘上的红线指向 288 开，标明集体住所最低供暖目标。'][n]+'</p></a>').join('')+'</div>'
 }
})()
