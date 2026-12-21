/* 北地交通委员会 · 穗城换装剖面。图中高差只说明交接关系。 */
Eden.transfer=host=>{
  const E=Eden;
  let river=true,high=true,active=0;
  const icon=E.icon;
  host.innerHTML=`<section class="transfer" aria-label="穗城粮食换装示意">
    <div class="tf-title"><span>穗城　/　换装剖面</span><h2>粮食从哪边出仓</h2></div>
    <div class="tf-pick">
      <div role="group" aria-label="发运去向"><button data-way="river">南侧河港</button><button data-way="rail">东侧铁路</button></div>
      <div role="group" aria-label="河面水位" id="water"><button data-tide="high">高水位</button><button data-tide="low">低水位</button></div>
    </div>
    <div id="tf-scene"></div>
    <div class="tf-points" role="group" aria-label="查看交接点"></div>
    <div id="tf-note" aria-live="polite"></div>
    <footer><span>图示仅表示交接顺序与相对高差</span><a href="${E.bookURL('cities',4)}">《伊顿六大城市城建志》 ${icon('go')}</a></footer>
  </section>`;
  const root=host.firstElementChild, $=q=>root.querySelector(q);
  const node=(i,x,y)=>`<g class="stop-point${active===i?' now':''}" data-spot="${i}" transform="translate(${x} ${y})">
    <circle r="27" stroke-width="0" fill="transparent"/><circle class="marker" r="18"/>
    <text y="7" text-anchor="middle">${i+1}</text></g>`;
  function paint(){
    const y=high?207:259;
    const places=[
      ['筒仓','粮食运到仓场，先由提升设备送入筒仓顶部。装运时打开仓底的卸粮口，粮食靠自重落进下方通道。'],
      ['输粮通道',river?'去河港的粮食沿低位通道向南，直达岸边的转运栈桥。':'去铁路货场的粮食沿通道向东，接入与货车并列的装车台。'],
      river?['转运栈桥',high?'水位较高，船舷随河面上升，栈桥接船的一端抬起，坡度较缓。':'水位下降，船舷随之降低。栈桥靠岸的一端高度不变，接船的一端向下倾斜。']:['装车台','货场和仓场建在相接的高台上。货车沿装车台停靠，交接处的高差由站台与车厢的相对位置决定。'],
      river?['船舱','粮食经过栈桥送入船舱。沿岸转运时，水位和装载量都会改变船舷与栈桥的高度差。']:['货车','装车台与东侧货线平行。货车装载完毕后，在货场编组发运。']
    ];
    for(const b of root.querySelectorAll('[data-way]'))b.setAttribute('aria-pressed',String((b.dataset.way==='river')===river));
    for(const b of root.querySelectorAll('[data-tide]'))b.setAttribute('aria-pressed',String((b.dataset.tide==='high')===high));
    $('#water').hidden=!river;
    const flow=river?`M94 169V58h57v130H428L618 ${y-10}H663`:'M94 169V58h57v130H502L555 160H672';
    const end=river?
      `<path d="M434 ${y+29}H792v${320-y-29}H434z" fill="#254250" stroke="none"/>
        <path d="M434 ${y+29}H792" stroke="#94bdc8" stroke-width="3"/>
        <g transform="translate(0 ${y})" fill="#394b55">
          <path d="M565 0h176l35-14-20 48H594z" stroke="#b5c4c9" stroke-width="2"/>
          <path d="M690 0v-36h47V0m-51-36h56m-37 0v-21" stroke="#b5c4c9" stroke-width="3"/>
          <path d="M698-28h31v10h-31z" fill="#11191f"/>
          <path d="M487 49h78m80 3h45m-184 20h105m92-26h62" stroke="#82a8b5" stroke-width="2"/>
        </g>
        <path d="M428 198 618 ${y}" stroke="#718088" stroke-width="13"/>
        <path d="M428 198 618 ${y}" stroke="#bcc2c5" stroke-width="2"/>
        <circle cx="428" cy="198" r="7" fill="#e5ece8"/>`:
      `<path d="M434 209h85v36h273v75H434Z" fill="#323b43"/>
        <path d="M518 239h274" stroke="#95a5b0" stroke-width="6"/>
        <path d="M533 168h220v43H533z" fill="#3b505d" stroke="#b1c3cf" stroke-width="3"/>
        <path d="M548 174v31m48 0v-31m48 0v31m48 0v-31m48 0v31" stroke="#83919a" stroke-width="3"/>
        <path d="M438 198h71l47-29" stroke="#becbd1" stroke-width="9" fill="none"/>
        <g fill="#12212b" stroke="#aac2d1" stroke-width="4"><circle cx="562" cy="224" r="12"/><circle cx="595" cy="224" r="12"/><circle cx="690" cy="224" r="12"/><circle cx="723" cy="224" r="12"/></g>`;
    $('#tf-scene').innerHTML=`<svg viewBox="0 0 792 320" role="img" aria-label="${river?'粮食由筒仓经转运栈桥运到南侧河港，'+(high?'河面较高，栈桥平缓':'河面较低，栈桥坡度增大'):'粮食由筒仓向东，经装车台运至铁路货车'}">
      <defs>
        <pattern id="tf-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" stroke="#92b4cd" fill="none" stroke-opacity=".18"/></pattern>
        <pattern id="tf-stone" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 10L10 0" stroke="#becfd8" stroke-opacity=".25"/></pattern>
      </defs>
      <rect width="792" height="320" fill="#141c22"/><rect width="792" height="320" fill="url(#tf-grid)"/>
      <path d="M0 212h434v108H0z" fill="#2e383f"/><path d="M0 212h434v108H0z" fill="url(#tf-stone)"/>
      <g fill="none" stroke="#9fb1bd" stroke-width="3">
        <path d="M0 211h434v109M74 210V44h90v54H77" fill="#33434e"/>
        <path d="M107 211V74l44-17 46 17v137M113 80h78v72l-31 23h-18l-29-23Z" fill="#2f414d"/>
        <path d="M118 111h68v38l-28 20h-12l-28-20Z" fill="#925033" stroke="none"/>
        <path d="M107 74h90M125 80v71m50 0V80" opacity=".68"/>
        <path d="M141 198h288M200 210v-34h214v34m-183 0v-34m49 0v34m48 0v-34m48 0v34"/>
        <path d="M96 133H18m54-6H25" stroke-width="2"/>
      </g>
      ${end}
      <path d="${flow}" class="grain-stream"/>
      <path d="M89 90l5-9 5 9m47 47 5 9 5-9m198 46 9 5-9 5" fill="none" stroke="#ff9a62" stroke-width="4"/>
      ${node(0,151,99)}${node(1,294,188)}${node(2,river?496:482,river?188+(y-198)*.36:188)}${node(3,660,river?y-11:161)}
    </svg>`;
    const points=$('.tf-points');
    if(!points.children.length)points.innerHTML=places.map((_,i)=>'<button data-spot="'+i+'"></button>').join('');
    places.forEach(([label],i)=>{
      points.children[i].innerHTML='<span>'+E.pad(i+1)+'</span>'+label;
      points.children[i].setAttribute('aria-pressed',String(i===active));
    });
    $('#tf-note').innerHTML='<p>'+places[active][1]+'</p>';
  }
  root.onclick=e=>{
    const b=e.target.closest('[data-way],[data-tide],[data-spot]');
    if(!b)return;
    if(b.hasAttribute('data-way')){river=b.dataset.way==='river';active=2}
    if(b.hasAttribute('data-tide')){high=b.dataset.tide==='high';active=2}
    if(b.hasAttribute('data-spot'))active=Number(b.dataset.spot);
    paint();
  };
  paint();
};
