function supply(root){
 const items=[
 ['L08','折叠排架尺','长度','展开 1 架，分度 1 刻','建筑组复核柱距、铺位和墙板。','把','length'],
 ['L01','精密刻线尺','长度','尺长 1 格，分度 1 线','装配工位比对小型构件。','把','length'],
 ['M08','配组砝码盒','质量','每盒 8 枚，每枚 1 锭','粮站与商行核查台秤，整盒砝码合 1 束。','盒','mass'],
 ['M64','平台衡器','质量','上限 1 载，分度 1 块','仓储队逐箱复核入库物资。','台','mass'],
 ['V08','刻线配给罐','容积','容量 1 罐，分度 1 量','供水站分配定额，按盛入量标定。','只','volume'],
 ['V01','分注量器','容积','容量 1 量，分度 1 分量','加工组按量出量复核饮料灌装。','只','volume'],
 ['T02','双温标探头组','温度','−48 至 +64 °E，配读数器','温室及冷库交接巡检，可切换绝对温标。','套','temperature'],
 ['C24','统一时号接收钟','时间','24 时制，每时 64 分','车站、库区与轮班室核对统一时号。','台','time']
 ]
 root.insertAdjacentHTML('beforeend','<p>计量局向作业团队、研究团队及企业供应计量器具。由采购单位统一登记、领用和送检，不办理个人零售。</p><div class="order"><section><div id="sfilters"></div><div id="products"></div></section><aside><small>申购清单　/　单位采购</small><form id="request"><label>采购主体<select required><option value="">请选择</option><option>团队</option><option>企业</option></select></label><label>单位全称<input required maxlength="60" placeholder="团队或企业登记名称"></label><div id="basket"></div><button id="saveOrder">导出申购单 ↓</button><p role="status" id="status"></p></form><p>数量在本标签页内保留，切换栏目后请重填单位信息。导出文件供单位内部核对，不代表已提交。供货价格、交付批次及检定要求由计量局按单核定。</p><a href="#service">送检与复核 ↗</a></aside></div>')
 const qty=items.map(()=>0),form=$('#request'),status=$('#status')
 const basketKey='eden.measure.request'
 try{
   const saved=JSON.parse(sessionStorage.getItem(basketKey)||'{}')
   items.forEach(([id],i)=>{if(Number.isSafeInteger(saved[id])&&saved[id]>0)qty[i]=saved[id]})
 }catch{}
 const filters=['全部',...new Set(items.map(it=>it[2]))]
 $('#sfilters').innerHTML=filters.map(v=>'<button>'+v+'</button>').join('')
 const buttons=root.querySelectorAll('#sfilters button')
 buttons.forEach((b,k)=>b.onclick=()=>{
 buttons.forEach((el,j)=>el.classList.toggle('active',k===j))
 $('#products').innerHTML=items.map(([id,name,cat,spec,use,unit,link],i)=>!k||cat===filters[k]?'<section><a href="#standards/'+link+'">'+cat+'　/　'+id+' ↗</a><h3>'+name+'</h3><p>'+spec+'<br>'+use+'</p><button data-i="'+i+'">＋ 加入清单</button></section>':'').join('')
 measureMotion.sequence(root,'#products section')
 $('#products').querySelectorAll('button').forEach(el=>el.onclick=()=>{const n=Number(el.dataset.i);qty[n]++;draw();measureMotion.accent(el.closest('section'));measureMotion.accent($('#basket'));status.textContent=items[n][1]+'已加入'})
 })
 function draw(){
 try{sessionStorage.setItem(basketKey,JSON.stringify(Object.fromEntries(items.map(([id],i)=>[id,qty[i]]))))}catch{}
 $('#basket').innerHTML=qty.some(Boolean)?qty.map((q,i)=>q?'<div class="count"><span>'+items[i][1]+'</span><button type="button" aria-label="减少'+items[i][1]+'" data-i="'+i+'">−</button>'+q+items[i][5]+'<button type="button" aria-label="增加'+items[i][1]+'" data-i="'+i+'">＋</button></div>':'').join(''):'<p>请从目录选取器具。</p>'
 $('#basket').querySelectorAll('button').forEach(b=>b.onclick=()=>{qty[b.dataset.i]+=b.textContent==='−'?-1:1;draw();measureMotion.accent($('#basket'))})
 $('#saveOrder').disabled=!qty.some(Boolean)
 status.textContent=''
 }
 buttons[0].click();draw()
 form.oninput=()=>status.textContent=''
 form.onsubmit=e=>{
 e.preventDefault()
 const type=form.querySelector('select').value,org=form.querySelector('input').value.trim()
 if(!org||!['团队','企业'].includes(type)||!qty.some(Boolean)){status.textContent='请选择器具并填写采购单位全称';return}
 const t=EUT.date(EUT.now())
 const lines=['伊顿计量局　计量器具申购单（未提交）',type+'　'+org,'伊顿纪元 '+t.label+' '+t.clock+' EUT','',...items.map(([id,name,,spec,,u],i)=>qty[i]?id+'　'+name+'　'+spec+'　× '+qty[i]+u:'').filter(Boolean)]
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));a.download='伊顿计量局-申购单.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 status.textContent='已生成申购单，尚未提交。'
 }
}
