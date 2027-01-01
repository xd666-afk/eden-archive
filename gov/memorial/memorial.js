/* 流浪时代纪念馆 · 各条目以固定编号定位，路由在静态子目录内解析。 */
(()=>{
  'use strict'
  const E = window.Eden
  const {icon,esc,pad} = E
  const {people,events,items} = window.WanderingIndex
  const {records,documents,covenant,population,resources} = window.VoyageSources
  const {essays,studies,life,notices} = window.VoyageExhibitions
  const years = window.VoyageYears
  const periods = window.VoyagePeriods
  const lives = window.VoyageLives
  const main = document.querySelector('main')
  const first = document.querySelector('.skip')
  const $ = (selector,base=document) => base.querySelector(selector)
  const find = (list,id) => list.find(entry=>entry.id===id)
  const orderedPeople = [...people].sort((a,b)=>a.birth-b.birth)
  const order = {home:'首页',chronology:'历史年表',people:'远航人物',ark:'方舟遗址',collection:'历史馆藏',life:'船内生活',events:'重大事件',research:'研究档案',visit:'参观指南',notices:'公告中心'}
  const parents = {year:'chronology',person:'people',item:'collection',event:'events',study:'research',notice:'notices'}
  const types = ['文献','身份资料','工程资料','公共记录','影像','实物']
  const fm = n => 'FM-'+String(n).padStart(3,'0')
  const numberOf = item => Number(item.id.slice(3))
  const label = y => y==null?'流浪时代中后期':y<0?`启航前${-y}年`:y===0?'启航当年':y>198?`复苏纪元${y-198}年`:`流浪时代${y}年`
  const eventDate = entry => entry.start===entry.end?label(entry.start):`流浪时代${entry.start}至${entry.end}年`
  const periodOf = y => periods.find(p=>y>=p.start&&(y<p.end||y===198&&p.end===198))
  const spanOf = p => p.id==='before'?'启航前80年至启航前夕':(p.start||'启航')+' — '+p.end+'年'
  const caption = item => item.name||item.title
  const anchor = (href,title,kind='',arrow='arrow') => `<a href="${href}" class="${kind}">${title}${arrow?icon(arrow):''}</a>`
  const action = (href,title,ghost=false,external=false) => anchor(href,title,'button'+(ghost?' ghost':''),external?'go':'arrow')
  const jump = (href,title) => anchor(href,title,'jump')
  const info = pairs => `<dl class="docket">${pairs.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
  const sections = blocks => blocks.map(([name,body])=>`<section class="passage"><h2>${name}</h2><p>${body}</p></section>`).join('')
  const lead = (title,tag,summary='') => `<header class="page-lead"><p class="rubric">${tag}</p><h1>${title}</h1>${summary?`<p class="summary">${summary}</p>`:''}</header>`
  const titleRow = (title,href,name) => `<div class="heading-row"><h2>${title}</h2>${href?jump(href,name):''}</div>`
  const locations = new Map()
  const filtered = new Map()
  const backTo = key => filtered.get(key)||'#'+key
  const crumb = key => `<nav class="crumb" aria-label="当前位置"><a href="#home">纪念馆首页</a><span>/</span><a href="${backTo(key)}">${order[key]}</a></nav>`
  const page = (key,html) => `<div class="wrap inner" data-page="${key}">${html}</div>`
  const content = (body,side) => `<div class="reading-grid"><article class="prose">${body}</article><aside aria-label="关联资料" class="marginal">${side}</aside></div>`
  const mini = (href,txt,meta='') => `<a class="catalog-link" href="${href}"><span>${meta?`<small>${meta}</small>`:''}${txt}</span>${icon('arrow')}</a>`
  const group = (title,rows) => rows.length?`<section class="refs"><h2>${title}</h2>${rows.join('')}</section>`:''
  const unique = ids => [...new Set(ids)]
  function itemRows(indices){
    return unique(indices).map(n=>{
      const it=find(items,fm(n))
      return mini('#item/'+it.id,it.title,it.id+'　/　'+it.type)
    })
  }
  function refs({people:ids=[],events:topics=[],items:indices=[],years:times=[],studies:readings=[]},heading='相关馆藏'){
    return group('相关人物',unique(ids).map(id=>mini('#person/'+id,find(people,id).name)))+
      group('重大事件',unique(topics).map(id=>mini('#event/'+id,find(events,id).title,eventDate(find(events,id)))))+
      group(heading,itemRows(indices))+
      group('年表索引',unique(times).map(t=>mini('#year/'+t,years.find(row=>row.year===t).title,label(t))))+
      group('延伸阅读',unique(readings).map(id=>mini('#study/'+id,find(studies,id).title)))
  }
  const indexLinks = entries => entries.map(x=>x.id)
  function adjacent(key,list,current,route,display=caption){
    const pos=list.indexOf(current)
    const neighbour=(d)=>{
      const value=list[pos+d]
      return value?`<a href="#${route}/${value.id??value.year}">${icon(d<0?'back':'arrow')}<span><small>${d<0?'上一条':'下一条'}</small>${display(value)}</span></a>`:'<span></span>'
    }
    return `<nav class="pager" aria-label="相邻记录">${neighbour(-1)}<a href="${backTo(key)}">${icon('index')}<span>${order[key]}</span></a>${neighbour(1)}</nav>`
  }
  const heroImage = `<img class="site-art" loading="lazy" fetchpriority="high" src="keel.svg?v=2d70b308cc" width="1600" height="710" alt="北高地遗址示意。裸露的前部龙骨延伸至中段的承重骨架，尾部保留推进段。">`
  // 图版可独立加载。网络中断时沿用图下的构件说明，撤去失去参照的编号与图注。
  main.addEventListener('error',({target})=>{
    if(!target.matches?.('img.site-art'))return
    target.closest('.frontispiece,.arrival')?.classList.add('text-only')
    target.closest('figure')?.remove()
  },true)
  const artLabel = `<figcaption>方舟号遗址　/　形态示意</figcaption>`
  const locationName = '登陆城　·　北高地　·　记忆圣殿'

  const periodHref = p => '#chronology?stage='+p.id
  const eventLine = ev => `<a href="#event/${ev.id}" class="event-line"><span>${eventDate(ev)}</span><strong>${ev.title}</strong>${icon('arrow')}</a>`
  const noticeLine = n => `<a href="#notice/${n.id}" class="notice-line"><small>${n.type}</small><div><h3>${n.title}</h3><p>${n.summary}</p></div>${icon('arrow')}</a>`
  function home(){
    const periodsStrip=periods.slice(1).map((p,i)=>`<a href="${periodHref(p)}">
      <span class="phase-years">${i===0?'启航':p.start+'年'}<i></i>${p.end}年</span>
      <strong>${p.title}${icon('arrow')}</strong><span>${p.text}</span></a>`).join('')
    const quotes=[[26,'老师说地球上的雨是从云里落下来的，不是管道坏了。'],[37,'目前，我们尚未找到可以安全定居的行星。'],[43,'地表气象条件正在变化。现场人员报告出现天然降水。']]
    return `<div data-page="home">
      <section class="frontispiece">
        <figure>${heroImage}${artLabel}</figure>
        <div class="wrap opening">
          <p class="rubric">${locationName}</p>
          <h1><em>198</em>年的远航</h1>
          <p class="epigraph">在抵达之前，已经有数代人在此度过了一生。</p>
          <div class="actions">${action('#chronology','浏览历史年表')}${action('#ark','探访方舟遗址',true)}</div>
        </div>
      </section>
      <section class="wrap band epochs">
        ${titleRow('远航五期','#study/mars','启航以前 · 火星')}
        <div class="phases">${periodsStrip}</div>
      </section>
      <section class="wrap band two-columns shaded">
        <div>${titleRow('远航人物','#people',`${people.length} 位人物`)}
          <p class="intro-copy">约四万人从火星启航。第一代人带来了造船厂的手册和对故乡的记忆。接过他们工作的人，大多出生在船上。</p>
          <div class="feature-people">${['P03','P05','P09'].map(id=>{
            const person=find(people,id)
            return mini('#person/'+id,person.name,person.epithet)
          }).join('')}</div>
        </div>
        <div>${titleRow('重大事件','#events',`${events.length} 项专题`)}${events.map(eventLine).join('')}</div>
      </section>
      <section class="wrap band">
        ${titleRow('从课堂到地表','#collection',`本期馆藏 ${items.length} 项`)}
        <p class="intro-copy">一页课堂作业，一份百年纪念记录，一次地表勘测。写下第一份和最后一份记录的人，相隔159年。</p>
        <div class="excerpt-row">${quotes.map(([n,text])=>{
          const d=documents.find(r=>r.item===fm(n))
          return `<a class="excerpt" href="#item/${d.item}">${plateImage(d.item)}<small>${d.period}　/　${d.item}</small><blockquote>“${text}”</blockquote><span>${d.title}${icon('arrow')}</span></a>`
        }).join('')}</div>
        <div class="essays-link">${jump('#life','船内生活')}${jump('#research','研究档案')}${jump('#year/0','启航后的第一份公共广播')}</div>
      </section>
      <section class="wrap band two-columns shaded">
        <div>${titleRow('到访纪念馆','#visit','参观指南')}
          <p class="intro-copy">流浪时代纪念馆建于登陆城北高地的方舟号遗址。当地居民称这处遗址为记忆圣殿。馆方负责保护留在原地的舰船构件，收藏和研究远航史料，并为公众提供参观与追思空间。</p>
          <p class="location-mark">${icon('locate')}${locationName}</p>
        </div>
        <div>${titleRow('馆方公告','#notices','公告中心')}${notices.map(n=>mini('#notice/'+n.id,n.title)).join('')}</div>
      </section>
    </div>`
  }
  function yearView(entry){
    const period=periodOf(entry.year)
    const topics=unique([...entry.events,...events.filter(ev=>[ev.start,ev.end].includes(entry.year)).map(ev=>ev.id)])
    const studyIds=studies.filter(s=>s.years.includes(entry.year)).map(s=>s.id)
    const firstBroadcast=entry.year===0?documentView(documents.find(d=>d.id==='A002')):''
    const closing=entry.year===198?`<div class="actions">${action('#ark','登陆后的方舟号')}</div>`:''
    return page('year',crumb('chronology')+lead(entry.title,label(entry.year)+'　/　'+period.title)+
      content(`<p>${entry.body}</p><p>${entry.context}</p>${firstBroadcast}${closing}
        ${jump(periodHref(period),'查看本期年表 · '+period.title)}`,
        refs({...entry,events:topics,studies:studyIds}))+adjacent('chronology',years,entry,'year',e=>label(e.year)+' · '+e.title))
  }
  function filters(list,active,what){
    return `<div class="choices" role="group" aria-label="${what}">${list.map(([k,text])=>`<button type="button" data-key="${k}" aria-pressed="${k===active}">${text}</button>`).join('')}</div>`
  }
  function chronology(query){
    const stage=find(periods,query.get('stage'))?.id||''
    return page('chronology',lead('历史年表','远航编年　/　火星至伊顿','从水手大峡谷的船厂到北高地的登陆点。五段分期采用后世史学划分，交界时点的记录归入后一阶段。')+
      `<div class="timeline-tools">${filters([['','全部'],...periods.map(p=>[p.id,p.title])],stage,'选择历史分期')}
        <label class="year-choose"><span>跳至年份</span><select id="jump-year" aria-label="跳至年份"><option value="">选择年份</option>${years.map(y=>`<option value="${y.year}">${label(y.year)}</option>`).join('')}</select></label></div>
       <div class="results-bar"><span id="result-count" role="status"></span>${jump('#year/0','启航广播节录')}</div>
       <div id="timeline"></div>`)
  }
  function yearList(stage){
    let entries=years.filter(y=>!stage||periodOf(y.year).id===stage)
    $('#result-count').textContent=`${stage?find(periods,stage).title:'全期'}　/　${entries.length} 条记录`
    $('#timeline').innerHTML=periods.filter(p=>!stage||p.id===stage).map(p=>`<section class="era-block">
      <header><span>${spanOf(p)}</span><h2>${p.title}</h2><p>${p.text}</p></header>
      <ol>${entries.filter(y=>periodOf(y.year)===p).map(y=>{
        const related=[
          ...y.events.map(id=>`<a href="#event/${id}">${find(events,id).title}</a>`),
          ...y.people.map(id=>`<a href="#person/${id}">${find(people,id).name}</a>`),
          ...y.items.slice(0,2).map(n=>`<a href="#item/${fm(n)}" aria-label="${fm(n)} ${find(items,fm(n)).title}">${fm(n)}</a>`)
        ]
        return `<li data-year="${y.year}"><a class="year-row" href="#year/${y.year}"><span>${label(y.year)}</span><strong>${y.title}</strong>${icon('arrow')}</a><p>${y.body}</p>${related.length?`<div class="crosslinks">${related.join('')}</div>`:''}</li>`
      }).join('')}</ol>
    </section>`).join('')
  }

  const profileDates = p=>`${label(p.birth)} — ${label(p.death)}`
  function profiles(){
    return page('people',lead('远航人物','人物目录　/　依出生先后','从穹顶下的一代，到第一次站在伊顿地表的一代。传记与年表条目、公共记录及私人档案可相互参照。')+
      `<div class="profile-list">${orderedPeople.map(person=>`<a class="profile-entry" href="#person/${person.id}">
        <div><h2>${person.name}</h2><small lang="en">${person.en}</small></div>
        <div><span>${profileDates(person)}</span><p>${person.role}</p></div>
        <p>${person.summary}</p>${icon('arrow')}</a>`).join('')}</div>`)
  }
  function personView(person){
    const bio=lives[person.id], related=x=>x.people.includes(person.id)
    const connections={events:indexLinks(events.filter(related)),items:items.filter(related).map(numberOf),studies:indexLinks(studies.filter(s=>s.people?.includes(person.id)))}
    const lifeYears=bio.timeline.map(([y,what])=>{
      const stamp=label(y)
      return `<li>${years.some(entry=>entry.year===y)?`<a href="#year/${y}">${stamp}${icon('go')}</a>`:`<span>${stamp}</span>`}<p>${what}</p></li>`
    }).join('')
    return page('person',crumb('people')+lead(person.name,person.epithet,person.en)+content(
      `${info([['出生地',person.origin],['生卒',profileDates(person)],['享年',person.age+'岁'],['职业与职责',person.role]])}
      ${bio.body.map(t=>`<p>${t}</p>`).join('')}
      <section class="milestones"><h2>生平纪事</h2><ol>${lifeYears}</ol></section>`,
      refs(connections))+adjacent('people',orderedPeople,person,'person'))
  }
  function directory(rows,route){
    return `<div class="essay-dir">${rows.map((s,i)=>`<a href="#${route}/${s.id}">
      <span>${route==='event'?eventDate(s):pad(i+1)}</span><div><h2>${s.title}</h2><p>${s.summary}</p></div>${icon('arrow')}
    </a>`).join('')}</div>`
  }
  function eventList(){
    return page('events',lead('重大事件','专题　/　制度、生产与生活','六个专题从远航中居民遇到的具体问题出发。读者可沿资料编号查阅当时的公告、会议记录和工程资料。')+directory(events,'event')+
      `<div class="essays-link">${jump('#year/100','远航百年')}${jump('#year/152','再度放弃登陆')}${jump('#chronology?stage=dawn','从发现到登陆')}</div>`)
  }
  function eventView(ev){
    const linkedYears=years.filter(y=>y.events.includes(ev.id)||[ev.start,ev.end].includes(y.year)).map(y=>y.year)
    const relatedStudies=indexLinks(studies.filter(s=>s.events?.includes(ev.id)))
    return page('event',crumb('events')+lead(ev.title,'重大事件　/　'+eventDate(ev),ev.summary)+content(
      sections(essays[ev.id])+(ev.id==='E01'?principles():ev.id==='E05'?jump('#item/FM-029','查阅当时的供应公告'):ev.id==='E04'?jump('#year/152','另一次放弃登陆的决定'):''),
      refs({...ev,years:linkedYears,studies:relatedStudies}))+adjacent('events',events,ev,'event'))
  }
  const principles = () => `<section class="subsheet"><h2>《方舟公约》条款概要</h2><p class="note">馆方按主题归纳，原文次序及措辞待考。</p>${info(covenant)}</section>`
  function research(){
    return page('research',lead('研究档案','流浪史研究　/　史料与方法','公共档案、个人书信和工程记录保存了不同的经历。以下文章注明资料的适用范围，估算数据单独列示。')+directory(studies,'study'))
  }
  function estimate(){
    const [y0,n0]=population[0], [yn,nn]=population.at(-1)
    const rate=((Math.pow(nn/n0,1/(yn-y0))-1)*100).toFixed(3)
    const scaleX=y=>70+(y-y0)/(yn-y0)*515, scaleY=n=>234-(n-38000)*.024
    const count=n=>n.toLocaleString('en-US')
    return `<figure class="estimate">
      <figcaption>人口推演　/　估算值（人）</figcaption>
      <svg viewBox="-56 0 704 290" role="img" aria-label="十个时点的人口估算，远航中期下降，随后回升。完整数值列于图下。">
        ${[38000,40000,42000,44000,46000].map(n=>`<text class="${n%4000===0?'intermediate':''}" x="59" y="${scaleY(n)+5}" text-anchor="end">${count(n)}</text><path d="M70 ${scaleY(n)}h515" stroke="currentColor" opacity=".28"/>`).join('')}
        <polyline points="${population.map(([y,n])=>[scaleX(y),scaleY(n)].join(',')).join(' ')}" stroke="var(--eden)" stroke-width="3" fill="none"/>
        ${population.map(([y,n])=>`<circle cx="${scaleX(y)}" cy="${scaleY(n)}" r="5" fill="var(--ink)"/>`).join('')}
        ${[0,50,100,145,198].map(y=>`<text x="${scaleX(y)}" y="271" text-anchor="middle">${y===0?'启航':y+'年'}</text>`).join('')}
      </svg>
      <dl>${population.map(([y,n])=>`<div><dt>${y?y+'年':'启航'}</dt><dd>${count(n)}</dd></div>`).join('')}</dl>
    </figure>
    <p>按两端的估算值计算，平均年净增长率约为 ${rate}%。十个采样时点中，以流浪时代100年的估值最低，约为39,100人。实际最低点和登陆人口仍未知。</p>
    <p>中段回落综合考虑了出生率下降、年龄结构、生产事故和医疗条件。它不能用来推算某次事故的死亡人数。远航期间的生育安排以自愿、咨询和家庭支持为原则。各代人口结构、食物产能和生命保障系统的承载上限还缺乏足够数据。</p>`
  }
  function studyView(study){
    const appendix={
      population:estimate,
      charter:principles,
      resources:()=>`<section class="subsheet"><h2>十类资源的供应条件</h2>${info(resources)}</section>`,
      mars:()=>`<div class="actions">${action('#item/FM-045','宣传册复原版')}${action('#item/FM-001','查阅工作证',true)}</div>`,
      method:()=>jump('#notice/sources','查阅馆藏标识说明')
    }
    return page('study',crumb('research')+lead(study.title,'研究档案',study.summary)+content(sections(study.sections)+appendix[study.id](),refs(study))+adjacent('research',studies,study,'study'))
  }

  function documentView(doc){
    if(!doc)return ''
    if(doc.id==='A001'){
      const [issuer,brand,name,tagline,offering,foot]=doc.text
      return `<figure class="brochure">
        <figcaption>${doc.label}　/　${doc.title}</figcaption><div>
        <svg viewBox="0 0 540 460" aria-hidden="true" fill="none">
          <circle cx="376" cy="249" r="123" fill="#ff7139"/>
          <g stroke="#f4eddb" transform="rotate(-33 344 260)">
            ${Array.from({length:8},(_,i)=>`<ellipse cx="350" cy="267" rx="${265+i*9}" ry="${28+i*4}" opacity="${(9-i)*.096}"/>`).join('')}
          </g>
          <path fill="#f4eddb" d="M448 61l5 17 16 5-16 5-5 18-5-18-16-5 16-5zM253 260l2 8 8 2-8 2-2 8-2-8-8-2 8-2z"/>
        </svg>
        <small lang="en">${issuer}</small>
        <div><strong lang="en">${brand}</strong><b>${name}　/　${doc.by}</b></div>
        <p>${tagline}</p><span>${offering}</span><footer>${foot}</footer>
        </div>
      </figure>`
    }
    return `<figure class="paper-copy">
      <figcaption><span>${doc.period}</span><strong>${doc.label}</strong></figcaption>
      <h2>${doc.title}</h2>${doc.by?`<div class="signed-by">${doc.by}</div>`:''}
      <blockquote>${doc.text.map(t=>`<p>${t}</p>`).join('')}</blockquote>
      <div class="paper-foot"><span>流浪时代纪念馆</span>${doc.item||'启航记录　/　附录'}</div>
    </figure>`
  }
  function diagram(id){
    const diagrams={
      'FM-009':['航线选择原则示意',['选取多行星系统集中的区域','比较能源与可飞掠条件','优先勘测稳定恒星及其行星','保留观测记录，修订搜索方向'],'只示选择过程。没有复原星际距离或具体航迹。'],
      'FM-014':['原设计功能示意',['旅客起居　/　套房与观景大厅','公共服务　/　医疗设施','工业保障　/　制造与备件仓储','生物保存　/　低温设施'],'按用途归类，不表示舱室方位或面积。'],
      'FM-015':['改造前后功能对照',['私人套房　→　家庭住所','部分娱乐空间　→　农业设施','制造车间　→　加工与材料回收','保留的观景厅　→　公共活动空间'],'仅示功能变化。各项工程分期实施。'],
      'FM-039':['勘测目标关系示意',['新太阳　/　中心恒星','伊顿　/　第四行星','波洛与因特德　/　伊顿的两颗卫星'],'依现行名称整理，不表示当年的天体位置。']
    }
    if(id==='FM-031')return principles()
    const parts=diagrams[id]
    return parts?`<figure class="scheme"><figcaption>${parts[0]}</figcaption><ol>${parts[1].map((t,i)=>`<li><span>${pad(i+1)}</span>${t}</li>`).join('')}</ol><p class="note">${parts[2]}</p></figure>`:''
  }
  const combinations=items.map(item=>{
    const record=find(records,item.id),doc=documents.find(d=>d.item===item.id)
    const names=item.people.map(pid=>find(people,pid))
    const n=numberOf(item)
    const corpus=[item.id,item.id.replace('-',''),item.title,item.type,item.summary,record.period,record.medium,
      record.body,record.status,record.preservation,...names.flatMap(p=>[p.name,p.en]),
      ...events.filter(e=>e.items.includes(n)).map(e=>e.title),doc?.by,doc?.title,...(doc?.text||[])]
    return {item,record,doc,corpus:corpus.join(' ')}
  })
  // 复原图不改变档案的来源与保存状态。没有图版时仍可查阅全文和原有目录。
  const plates=window.VoyagePlates||{}
  const hasPlates=items.some(it=>plates[it.id])
  function plateImage(id,full=false){
    const plate=plates[id]
    if(!plate)return ''
    const {width,height,alt}=plate
    const src=`plates/${full?'':'thumbs/'}${id}.webp`
    const image=`<img class="museum-image" src="${src}" width="${width}" height="${height}" alt="复原示意。${esc(alt)}" loading="lazy" decoding="async"${full?' fetchpriority="high"':''}>`
    if(!full)return `<figure class="plate-thumb">${image}<figcaption>复原示意</figcaption></figure>`
    return `<figure class="plate-detail">
      <button type="button" id="inspect-plate" aria-haspopup="dialog">${image}
        <span>${icon('search')}查看大图</span>
      </button>
      <figcaption><strong>${id}　/　复原示意</strong>${jump('#notice/sources','馆藏标识说明')}</figcaption>
    </figure>`
  }
  function showPlate(trigger){
    const img=$('img',trigger)
    const viewer=document.createElement('dialog')
    viewer.className='plate-viewer'
    viewer.setAttribute('aria-labelledby','viewer-title')
    viewer.innerHTML=`<div class="viewer-head">
      <div><small>${esc($('.page-lead .rubric').textContent)}　/　复原示意</small><h2 id="viewer-title">${esc($('.page-lead h1').textContent)}</h2></div>
      <button type="button" id="plate-scale" aria-pressed="false" aria-controls="plate-window">放大</button>
      <button type="button" id="plate-close" aria-label="关闭大图" autofocus>${icon('close')}</button>
    </div><div tabindex="0" role="region" id="plate-window" aria-label="展品图版，放大后可用方向键、拖动或滑动查看"></div>`
    const frame=$('#plate-window',viewer),scale=$('#plate-scale',viewer)
    const image=img.cloneNode()
    image.loading='eager'
    image.draggable=false
    image.onerror=()=>viewer.close()
    frame.append(image)
    function zoom(x=.5,y=.5){
      const large=frame.classList.toggle('enlarged')
      scale.textContent=large?'还原':'放大'
      scale.setAttribute('aria-pressed',String(large))
      if(large){
        frame.scrollLeft=x*image.clientWidth-frame.clientWidth/2
        frame.scrollTop=y*image.clientHeight-frame.clientHeight/2
        frame.focus({preventScroll:true})
      }
    }
    scale.onclick=()=>zoom()
    let drag,moved=false
    image.onpointerdown=e=>{
      moved=false
      if(!frame.classList.contains('enlarged')||e.pointerType!=='mouse'||e.button!==0)return
      image.setPointerCapture(e.pointerId)
      drag={x:e.clientX,y:e.clientY,left:frame.scrollLeft,top:frame.scrollTop}
    }
    image.onpointermove=e=>{
      if(!drag)return
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      if(!moved&&Math.hypot(dx,dy)<4)return
      moved=true
      frame.scrollTo(drag.left-dx,drag.top-dy)
    }
    image.onlostpointercapture=()=>{drag=null}
    image.onclick=e=>{
      if(moved)return
      const r=image.getBoundingClientRect()
      zoom((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
    }
    frame.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom()}
    }
    $('#plate-close',viewer).onclick=()=>viewer.close()
    viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
    viewer.onclose=()=>viewer.remove()
    document.body.append(viewer)
    viewer.showModal()
  }
  main.addEventListener('error',({target})=>{
    if(target.matches?.('img.museum-image'))target.closest('figure')?.remove()
  },true)
  main.addEventListener('click',e=>{
    const button=e.target.closest('#inspect-plate')
    if(button)showPlate(button)
  })

  function collection(query){
    const key=query.get('type'), selected=types.includes(key)?key:''
    const list=query.get('view')==='list'||!hasPlates
    const modes=hasPlates?`<div class="catalog-modes" role="group" aria-label="馆藏视图">
      <button type="button" aria-controls="records" aria-pressed="${!list}" data-view="gallery">${icon('list')}图版</button>
      <button type="button" aria-controls="records" aria-pressed="${list}" data-view="list">${icon('index')}列表</button>
    </div>`:''
    return page('collection','<div class="collection-head">'+lead('历史馆藏','本期目录　/　'+items.length+' 项',hasPlates?'图版均为<a href="#notice/sources" class="source-key" aria-label="复原示意，查看馆藏标识说明">复原示意</a>。保存情况见各条目。':'可按馆藏编号、名称、人物或文中用语检索。')+
      `<form class="query-box" role="search">
        <label for="query">${icon('search')}<span>检索馆藏</span></label>
        <input type="search" id="query" aria-label="检索馆藏" maxlength="120" autocomplete="off" value="${esc(query.get('q')||'')}" placeholder="编号、人物或关键词">
        <button type="reset">重置</button>
      </form></div>
      <div class="catalog-tools">${filters([['','全部'],...types.map(t=>[t,t])],selected,'按类别筛选')}
      <div class="results-bar"><span id="result-count" role="status"></span>${hasPlates?modes:jump('#notice/sources','馆藏标识说明')}</div></div>
      <div id="records" class="${list?'':'plate-grid'}"></div>
      <section class="other-reads">${titleRow('六份展读资料')}
        <p class="note">首份公共广播附于启航记录，其余五份收录在本期馆藏目录内。</p>
        <div class="more-docs">${documents.map(d=>mini(d.item?'#item/'+d.item:'#year/0',d.title,d.period+'　/　'+d.label)).join('')}</div>
      </section>`)
  }
  function entry({item,record},gallery){
    if(gallery)return `<a class="plate-card" href="#item/${item.id}">
      ${plateImage(item.id)}
      <div class="plate-label">
        <div><small>${item.id}</small><span>${item.type}</span>${icon('arrow')}</div>
        <h2>${item.title}</h2>
        <div><span>${record.period}</span><span>${record.status}</span></div>
      </div>
    </a>`
    return `<a class="object-row" href="#item/${item.id}">
      <small>${item.id}</small><span>${item.type}</span><div><h2>${item.title}</h2><p>${item.summary}</p></div>
      <span>${record.period}</span><span>${record.status}</span>${icon('arrow')}</a>`
  }
  function updateResults(type,q){
    const matches=combinations.filter(({item,corpus})=>(!type||type===item.type)&&E.match(corpus,q))
    const box=$('#records'),gallery=box.classList.contains('plate-grid')
    $('#result-count').textContent=`匹配 ${matches.length} 项　/　共 ${items.length} 项`
    box.innerHTML=matches.length?matches.map(row=>entry(row,gallery)).join(''):
      `<div class="no-items"><h2>未找到匹配的馆藏</h2><p>可减少关键词或清除类别限制。</p><button class="button ghost" id="reset-empty" type="button">重置筛选</button></div>`
  }
  function itemView(item){
    const n=numberOf(item), {record,doc}=combinations.find(c=>c.item===item)
    const related=row=>row.items.includes(n)
    const reverse=records.filter(row=>row.also.includes(n)).map(numberOf)
    const toc=unique([...record.also,...reverse]).filter(other=>other!==n)
    const relatedYears=years.filter(related).map(y=>y.year)
    const photos=item.type==='影像'?'原始影像未在此展出。图版中的场景依据档案说明复原。':''
    const sheet=info([['所属时期',record.period],['资料载体',record.medium],['展示形式',record.status],['保存情况',record.preservation]])
    const side=refs({people:item.people,events:indexLinks(events.filter(related)),items:toc,years:relatedYears,studies:indexLinks(studies.filter(related))},'对照馆藏')
    const paired={26:[43,'159年后 · 地表勘测报告'],43:[26,'159年前 · 课堂里的雨'],45:[1,'同一座船厂 · 沃恩的工作证'],1:[45,'同一座船厂 · 方舟号宣传册']}
    const forward=paired[n]?jump('#item/'+fm(paired[n][0]),paired[n][1]):''
    const body=`${plateImage(item.id,true)}${documentView(doc)}<section class="interpretation"><h2>馆藏说明</h2><p>${record.body}</p>${photos?`<p class="note">${photos}</p>`:''}</section>${diagram(item.id)}${sheet}${forward}`
    return page('item',crumb('collection')+lead(item.title,item.id+'　/　'+item.type)+content(body,side)+adjacent('collection',items,item,'item',it=>it.id+' · '+it.title))
  }

  const areas=[
    ['遗址保护区','龙骨、承重骨架和推进段在原地保护，公众可沿开放步道观察。'],
    ['常设展馆','从火星工厂的工作证读起，沿船上几代人的生活记录走到登陆。'],
    ['公共追思区','供居民安静停留，追思远航途中离世的人。'],
    ['历史研究与修复中心','整理影像、手稿与口述资料，研究和维护遗存。']
  ]
  function ark(){
    const features=[['前部 · 龙骨','船首和前段在拆解后几乎只余龙骨。今日仍能从它的延伸方向辨认原舰体的轴线。'],['中部 · 承重骨架','舱室、管路和线缆陆续移往地面。只留下部分承重构件，空缺处可以望见高地背后的天空。'],['尾部 · 跃迁与推进','当时无法拆解的跃迁引擎和部分推进构件留在原地，是遗址现存的主要实物。']]
    return page('ark',lead('方舟遗址',locationName,'记忆圣殿是北高地这处遗址的名称。流浪时代纪念馆建于遗址旁，负责方舟号遗存的保护、研究和公共展示。')+
      `<figure class="ark-figure">${heroImage}<div aria-hidden="true"><b>01</b><b>02</b><b>03</b></div><figcaption>遗存位置示意　/　构件的形态、数量和相对大小仅供辨读</figcaption></figure>
      <div class="ark-parts">${features.map(([name,txt],i)=>`<section><small>${pad(i+1)}</small><h2>${name}</h2><p>${txt}</p></section>`).join('')}</div>`+
      content(sections([
        ['先有建材，后来才有遗址','方舟号登陆时，北高地没有现成的城市。居民一边在船内生活，一边把设备、金属、线缆和管路拆下，运往正在兴建的工厂、住所与公共设施。今天龙骨两侧的空处，曾经是几代人生活和工作的舱室。'],
        ['北高地的记忆','随着地面生产逐步建立，留下的构件逐渐受到保护。船上的生活已经退出家庭的直接记忆，遗址和存留下来的档案成为认识这段历史的重要依据。船体各段的拆解时间与最早的保护记录仍在考订。']
      ])+jump('#visit','参观北高地'),refs({years:[197,198],items:[14,15,44,45]})))
  }
  function shipLife(){
    return page('life',lead('船内生活','方舟号　/　居住与日常','在船上，能决定一户人家怎样过完一天的，往往是换班的时刻、一次检修、学校的课程和配给窗口的公告。')+
      `<div class="living">${life.map(([title,txt,n],i)=>`<section><small>${pad(i+1)}</small><div><h2>${title}</h2><p>${txt}</p></div>${mini('#item/'+fm(n),find(items,fm(n)).title,fm(n))}</section>`).join('')}</div>
      <div class="essays-link">${jump('#study/resources','船上能制造什么')}${jump('#events','改变生活的六件事')}${jump('#people','远航人物')}</div>`)
  }
  function visit(){
    return page('visit',lead('参观指南',locationName)+
      `<div class="arrival">
        <div><h2>${icon('locate')} 登陆城北高地</h2>
          <p>从铁木河南岸望向登陆城老城，方舟号遗存位于沿河台地上方。前往纪念馆，请以北高地的记忆圣殿为目的地。抵达登陆城后，依现场标识前往遗址开放区域。</p>
          <div class="actions">${action('../transport/#stations/landing','查询登陆城站',false,true)}${action('#ark','辨认遗址',true)}</div>
        </div>
        <figure class="arrival-art">${heroImage}${artLabel}</figure>
      </div>
      <section class="area-map">${titleRow('馆区功能示意')}<p class="note">按用途划分，不表示实际方位、距离或通行顺序。</p>
        <div>${areas.map(([a,b],i)=>`<div><span>${icon(['image','archive','sun','text'][i])}</span><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>
      </section>`+content(sections(notices.find(n=>n.id==='access').sections)+sections([['关于本馆','流浪时代纪念馆由公共财政出资建设与维护。常设展览涵盖火星反抗时期至方舟号正式登陆伊顿。馆方承担遗址保护、资料收藏与研究、公众教育和公共追思工作。']]),
        group('出发前阅读',notices.map(n=>mini('#notice/'+n.id,n.title)))+group('线上参观',[mini('#study/mars','火星的岁月'),mini('#year/0','离开火星'),mini('#life','几代人的日常'),mini('#item/FM-043','地表的第一次降水记录')])))
  }
  function bulletins(){
    return page('notices',lead('公告中心','馆务公开　/　伊顿纪元105年秋','查阅常设展览、馆藏资料使用和北高地遗址保护的相关说明。')+`<div class="notices">${notices.map(noticeLine).join('')}</div>`)
  }
  function noticeView(notice){
    const more=notice.id==='access'?jump('#visit','完整参观指南'):notice.id==='sources'?jump('#year/0','启航后的第一份公共广播'):jump('#life','船上的日常生活')
    return page('notice',crumb('notices')+lead(notice.title,notice.type,notice.summary)+content(sections(notice.sections)+more,refs(notice)+group('其他公告',notices.filter(n=>n!==notice).map(n=>mini('#notice/'+n.id,n.title))))+adjacent('notices',notices,notice,'notice'))
  }

  // Keep filtered lists addressable. Typing never adds entries to the Back stack.
  function wireLists(key){
    const isYears=key==='chronology'
    if(!isYears&&key!=='collection')return
    const box=$(isYears?'#timeline':'#records')
    const search=$('#query')
    const buttons=[...main.querySelectorAll('.choices button')]
    const active=()=>buttons.find(b=>b.getAttribute('aria-pressed')==='true').dataset.key
    function render(stage=active(),update=true){
      const q=search?.value.trim()||''
      if(isYears)yearList(stage)
      else updateResults(stage,q)
      if(update){
        const params=new URLSearchParams()
        if(stage)params.set(isYears?'stage':'type',stage)
        if(q)params.set('q',q)
        if(!isYears&&hasPlates&&!box.classList.contains('plate-grid'))params.set('view','list')
        history.replaceState(history.state,'','#'+key+(params.toString()?'?'+params:''))
      }
      filtered.set(key,location.hash)
    }
    function apply(button){
      if(button.dataset.key!==active())window.edsPanel?.(box,button)
      for(const b of buttons)b.setAttribute('aria-pressed',String(b===button))
      render()
    }
    buttons.forEach(b=>{b.onclick=()=>apply(b)})
    render(active(),false)
    if(isYears){
      $('#jump-year').onchange=e=>{
        const value=e.target.value
        if(!value)return
        const hit=years.find(y=>String(y.year)===value)
        if(!hit)return
        if(active()&&active()!==periodOf(hit.year).id)apply(buttons.find(b=>b.dataset.key===periodOf(hit.year).id))
        const target=$(`[data-year="${hit.year}"] .year-row`)
        target.focus({preventScroll:true})
        target.scrollIntoView({block:'start',behavior:'instant'})
        e.target.value=''
      }
    }else{
      const modes=[...main.querySelectorAll('.catalog-modes button')]
      modes.forEach(mode=>mode.onclick=()=>{
        if(mode.getAttribute('aria-pressed')==='true')return
        window.edsPanel?.(box,mode)
        modes.forEach(b=>b.setAttribute('aria-pressed',String(b===mode)))
        box.classList.toggle('plate-grid',mode.dataset.view==='gallery')
        render()
      })
      search.oninput=()=>render()
      search.form.onsubmit=e=>{
        e.preventDefault()
        render()
        $('a,button',box)?.focus()
      }
      search.form.onreset=e=>{
        e.preventDefault()
        search.value=''
        apply(buttons[0])
        search.focus()
      }
      box.onclick=e=>{if(e.target.id==='reset-empty')search.form.reset()}
    }
  }
  const views={home,chronology,people:profiles,ark,collection,life:shipLife,events:eventList,research,visit,notices:bulletins}
  const details={year:[years,yearView],person:[orderedPeople,personView],item:[items,itemView],event:[events,eventView],study:[studies,studyView],notice:[notices,noticeView]}
  const fullMenu=matchMedia('(min-width:1320px)')
  const compactMenu=matchMedia('(max-width:960px)')
  const smallMenu=matchMedia('(max-width:730px)')
  const has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k)
  let currentTab='home'
  E.header('memorial',[])
  const nav=$('.portal-header nav')
  $('.portal-logo').setAttribute('href','#home')
  function closeMenu(focus=false){
    const button=$('#more-tabs')
    if(!button)return
    $('#more-links').hidden=true
    button.setAttribute('aria-expanded','false')
    if(focus)button.focus()
  }
  function indicate(){
    E.tab(currentTab)
    const btn=$('#more-tabs')
    if(!btn)return
    const tab=$('#more-links [aria-current]')
    btn.classList.toggle('current-more',!!tab)
    btn.setAttribute('aria-label',tab?'更多栏目，当前为'+tab.textContent:'更多栏目')
  }
  function buildMenu(){
    const all=Object.keys(order)
    const primary=fullMenu.matches?all:compactMenu.matches?['home','chronology','people','collection']:all.slice(0,6)
    const brief={chronology:'年表',people:'人物',collection:'馆藏'}
    const link=(key,short=false)=>`<a href="#${key}">${short&&brief[key]?brief[key]:order[key]}</a>`
    const other=all.filter(key=>!primary.includes(key))
    nav.innerHTML=primary.map(k=>link(k,smallMenu.matches)).join('')+(other.length?`<button type="button" id="more-tabs" aria-expanded="false" aria-controls="more-links">更多${icon('down')}</button><div id="more-links" hidden>${other.map(k=>link(k)).join('')}</div>`:'')
    const btn=$('#more-tabs')
    if(btn)btn.onclick=()=>{
      const links=$('#more-links')
      if(!links.hidden)return closeMenu()
      links.hidden=false
      btn.setAttribute('aria-expanded','true')
    }
    indicate()
  }
  for(const m of [fullMenu,compactMenu,smallMenu])m.addEventListener('change',buildMenu)
  buildMenu()
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{if(!nav.contains(e.target))closeMenu()})
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&$('#more-tabs[aria-expanded="true"]'))closeMenu(true)
    if(e.key==='/'&&!e.isComposing&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&$('#query')&&!e.target.matches('input,select,textarea')){
      e.preventDefault()
      $('#query').focus()
    }
  })
  first.onclick=e=>{e.preventDefault();main.focus({preventScroll:true});scrollTo({top:0,behavior:'instant'})}
  let nextLink=''
  document.addEventListener('click',e=>{
    if(e.button||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.defaultPrevented)return
    const a=e.target.closest('a[href^="#"]')
    if(!a)return
    closeMenu()
    if(a.href===location.href){
      e.preventDefault()
      main.focus({preventScroll:true})
      scrollTo({top:0,behavior:'instant'})
    }else nextLink=a.href
  })
  history.scrollRestoration='manual'
  function route(event){
    $('.plate-viewer[open]')?.close()
    const fragment=location.hash.slice(1)
    const split=fragment.indexOf('?')
    const path=split===-1?fragment:fragment.slice(0,split)
    const query=new URLSearchParams(split===-1?'':fragment.slice(split+1))
    const [key,id,extra]=(path||'home').split('/')
    let markup='',title=''
    let tab='home'
    if(has(views,key)&&!id&&!extra){
      markup=views[key](query)
      tab=key
      title=order[key]
    }else if(has(details,key)&&id&&!extra){
      const [list,display]=details[key]
      const entry=list.find(it=>String(it.id??it.year)===id)
      if(entry){
        tab=parents[key]
        markup=display(entry)
        title=caption(entry)
      }
    }
    if(!markup){
      title='未找到这份记录'
      markup=page('missing',lead(title,'流浪时代纪念馆','可返回目录，按馆藏编号或关键词重新检索。')+action('#collection','历史馆藏'))
    }
    const oldURL=event?.oldURL
    if(oldURL)locations.set(oldURL,window.scrollY)
    const resume=oldURL&&(!nextLink||filtered.get(key)===location.hash&&parents[new URL(oldURL).hash.slice(1).split('/')[0]]===key)
    const y=resume?(locations.get(location.href)||0):0
    nextLink=''
    const paint=()=>{
      document.title=key==='home'?'流浪时代纪念馆 · 198年的远航':title+' · 流浪时代纪念馆'
      currentTab=tab
      closeMenu()
      indicate()
      main.innerHTML=markup
      if(tab===key)wireLists(key)
    }
    if(event)E.change(paint,'view',{y,from:oldURL})
    else paint()
  }
  addEventListener('hashchange',route)
  route()
})();
