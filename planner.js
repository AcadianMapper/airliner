// The flight planning page for one aircraft. D is the flight being edited; nothing counts until it is applied.
let D=null,planFor=0;
const esc = s => String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const opt = (v,t,on) => `<option value="${v}"${on?' selected':''}>${t}</option>`;
const money = n => (n<0?'−$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
const pips = n => `<span class="pips" role="img" aria-label="${n} of 10">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(10-n)}</span>`;
const linkA = a => `<a href="#airport-${a}">${C[a][0]}</a> (${a})`;
// Airports are typed, not picked from a list of two thousand. The browser suggests matches by name, code or country.
const placeName = a => C[a]?`${C[a][0]} (${a})`:'';
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function findPlace(text){const t=(text||'').trim(),m=t.match(/\(([A-Z]{3})\)$/),code=t.toUpperCase();if(m&&C[m[1]])return m[1];if(C[code])return code;const q=plain(t);if(q.length<3)return'';
  return BY_SIZE.find(a=>plain(C[a][0])===q)||BY_SIZE.find(a=>plain(C[a][0]).startsWith(q))||BY_SIZE.find(a=>plain(C[a][0]).includes(q))||''}
const picker = (id,sel,attrs='',list='reach') => `<input id="${id}" class="place" list="list-${list}" value="${esc(placeName(sel))}" placeholder="City or code" data-place autocomplete="off" spellcheck="false" ${attrs}>`;
let listKey='';
// Suggestions run from the airport nearest your base to the farthest. The lists stay in the page and are only rebuilt when your reach or your permits change.
function fillLists(){const all=$('list-all'),reach=$('list-reach');if(!all.firstChild)all.innerHTML=BY_SIZE.map(a=>`<option value="${esc(placeName(a))}">${COUNTRY[a]}</option>`).join('');
  if(!S)return;const open=new Set(reachable()),k=S.base+open.size;if(k===listKey)return;listKey=k;reach.innerHTML=[S.base,...[...inReach()].sort((a,b)=>sameCity(S.base,a)-sameCity(S.base,b)||km(S.base,a)-km(S.base,b))].map(a=>`<option value="${esc(placeName(a))}">${COUNTRY[a]}${a===S.base?', your base':`, ${km(S.base,a)} km${sameCity(S.base,a)?', same city as your base':open.has(a)?'':', needs a permit'}`}</option>`).join('')}
const pct = (n,lo,hi) => `<span class="${n<lo?'bad':n<hi?'warn':'good'}">${Math.round(n)}%</span>`;
const cabinTags = p => {const s=seats(p);return`<span class="tag y">Y ${s.y}</span> <span class="tag c">C ${s.c}</span>`};
const cabinOptions = (t,sel) => cabinsFor(t).map(c=>opt(c.id,`${esc(c.name)} (Y ${c.y.n}, C ${c.c.n})`,c.id===sel)).join('');
const upText = u => u?pct(u.ratio*100,100,130):'<span class="mut">–</span>';

// Destinations this type can fly, the best markets first.
const bestFrom = (from,t) => reachable().filter(a=>a!==from&&km(from,a)<=TYPES[t][2]&&km(from,a)>150&&RUNWAY[a]>=TYPES[t][12]&&!routeRule(from,a)).map(a=>[a,demand(from,a)/(1+rival(from,a).n)]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
function newDraft(id,from,to){const p=plane(id),L=legsOf(id),last=L.filter(l=>l.d===0).pop(),at=last?last.to:p.loc;from=from||at;
  to=to&&to!==from?to:from!==S.base?S.base:bestFrom(from,p.t)[0]||firstStop();
  D={no:nextNo(),from,to,dep:last?mod(last.ready):420,px:1,svc:1,days:emptyDays(id),fresh:true};planFor=id;if(D.to){const m=nextFree(D,id);if(m>=0)D.dep=m}}
const editDraft = (no,id) => {D=JSON.parse(JSON.stringify(S.flights.find(f=>f.no===no)));D.fresh=false;planFor=id};

function plannerPage(id){const p=plane(id);if(!p)return fleetPage();const T=TYPES[p.t];if(!D||planFor!==id)newDraft(id);
  if(D.from===D.to)D.to='';
  const ctx=D.to?context(id,D):null,checks=D.to?D.days.map((x,d)=>x.ac===id?check(D,d,id,ctx):null):null,legs=D.to?legsOf(id,D):legsOf(id),i=S.fleet.indexOf(p),n=S.fleet.length,u=upkeep(id);
  return`<div class="row" style="justify-content:space-between"><h1>${p.reg} · ${T[0]}${p.nick?` “${esc(p.nick)}”`:''}</h1><div class="row"><a class="btn" href="#fleet">Back to fleet</a>${n>1?`<a class="btn" href="#plan-${S.fleet[(i+1)%n].id}">Next aircraft</a>`:''}</div></div>
  ${p.due>S.day?`<p class="warn">This aircraft arrives on day ${p.due}. You can plan its week now.</p>`:''}${p.paused?'<p class="warn">Its flight plan is paused. Turn it back on from the Fleet page.</p>':''}
  <div class="split"><div>${flightForm(id,p)}${D.to?dayGrid(id,p,checks,ctx):''}${weekView(id,legs)}${planTools(id)}</div><aside>${sidebar(id,p,T,u)}</aside></div>`}

function flightForm(id,p,fixed){const other=S.flights.filter(f=>f.no!==D.no);
  return`<section class="card"><div class="row" style="justify-content:space-between"><h2>${D.fresh?'Assign a new flight':'Edit flight '+flightNo(D.no)}</h2>${D.fresh?'':'<button class="s" data-act="new">New flight number</button>'}</div>
  <div class="row end"><label>Flight number<span class="row"><b>${esc(S.code)}</b><input id="f-no" type="number" min="1" max="9999" value="${D.no}" style="width:90px" data-in="no"${D.fresh?'':' disabled'}></span></label>
  ${fixed?`<label>Aircraft<select id="f-ac" data-in="ac">${S.fleet.map(q=>opt(q.id,`${q.reg} · ${TYPES[q.t][0]}`,q.id===id)).join('')}</select></label></div>`:`<label>From${picker('f-from',D.from,`data-in="from"${D.fresh?'':' disabled'}`)}</label>
  <label>To${picker('f-to',D.to,`data-in="to"${D.fresh?'':' disabled'}`)}</label>
  <button data-act="reverse"${D.fresh?'':' disabled'}>Reverse</button></div>`}
  <div class="row end" style="margin-top:8px"><label>Departure (home time)<input id="f-dep" type="time" step="300" value="${hm(D.dep)}" data-in="dep"></label>
  <label>Price<select id="f-px" data-in="px">${[[.8,'Route price −20%'],[.9,'Route price −10%'],[1,'Route price'],[1.1,'Route price +10%'],[1.25,'Route price +25%']].map(([v,t])=>opt(v,t,v===D.px)).join('')}</select></label>
  <label>Service<select id="f-svc" data-in="svc">${S.profiles.map(s=>opt(s.id,esc(s.name),s.id===D.svc)).join('')}</select></label>
  <button data-act="find"${D.to?'':' disabled'}>Next free time</button><button data-act="findpair"${D.to?'':' disabled'} title="Finds a departure that also leaves room for a return flight">Next free round trip</button></div>
  ${other.length&&D.fresh&&!fixed?`<div class="row end" style="margin-top:8px"><label>Or use a flight number you already have<select id="f-old" data-in="existing">${opt('','Choose one')}${other.sort((a,b)=>a.no-b.no).map(f=>opt(f.no,`${flightNo(f.no)} ${f.from}–${f.to} ${hm(f.dep)}`)).join('')}</select></label></div>`:''}
  ${D.to?marketLine(D.from,D.to):''}</section>`}
function marketLine(a,b){const R=rival(a,b);return`<p style="margin-top:10px"><a href="#market-${a}-${b}"><b>${C[a][0]}–${C[b][0]}</b></a>, ${km(a,b)} km: about ${demand(a,b)} economy and ${businessDemand(a,b)} business passengers a day each way. ${R.n?`${R.n} rival flight${R.n>1?'s':''} a day`:'<span class="good">No rival airlines</span>'}. Default fare ${money(market(km(a,b)))}.</p>`}

function dayGrid(id,p,checks,ctx){const d=km(D.from,D.to),best=cruise(d,block(p.t,d)),legs=D.days.map((x,i)=>leg(D,i,p.t)),on=D.days.map(x=>x.ac===id),anyOn=on.some(Boolean);
  const row=(name,cell,cls='')=>`<tr class="${cls}"><td>${name}</td>${DAYS.map((_,i)=>`<td class="${on[i]?'':'off'}">${cell(i)}</td>`).join('')}</tr>`;
  const tick=k=>i=>!on[i]?'–':checks[i][k]?`<span class="bad" title="${esc(checks[i][k])}" aria-label="${esc(checks[i][k])}">✕</span>`:'<span class="good" aria-label="ok">✓</span>';
  const label=k=>CHECKS.find(c=>c[0]===k)[1],fails=on.map((x,i)=>x?failure(checks[i]):''),bad=fails.findIndex(Boolean),same=bad>=0&&fails.filter(Boolean).length;
  const all=legsOf(id,D),gaps=breaks(all).filter(b=>b.at.no===D.no||all[(all.indexOf(b.at)+all.length-1)%all.length].no===D.no);
  const showDay=Math.max(0,on.indexOf(true)),L=legs[showDay],marks=[[D.from,L.dep],[D.to,L.arr]];
  return`<section class="card"><h2>Flight planning</h2><div class="scroll" id="gridscroll"><table class="grid"><thead><tr><th>${D.from}–${D.to}</th>${DAYS.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>
  ${row('Now flown by',i=>{const f=S.flights.find(f=>f.no===D.no),q=f&&f.days[i].ac&&plane(f.days[i].ac);return q?q.reg:'–'})}
  <tr><td>Fly on <button class="s" data-act="days" data-v="all">all</button> <button class="s" data-act="days" data-v="none">none</button> <button class="s" data-act="days" data-v="invert">invert</button></td>${on.map((x,i)=>`<td><input type="checkbox" id="on${i}" data-in="day" data-v="${i}" aria-label="${DAYS[i]}"${x?' checked':''}></td>`).join('')}</tr>
  ${row('Departure offset',i=>`<select data-in="off" data-v="${i}" id="off${i}" aria-label="Offset ${DAYS[i]}">${Array.from({length:49},(_,k)=>(k-24)*5).map(m=>opt(m,(m>0?'+':'')+m,m===D.days[i].off)).join('')}</select>`)}
  ${row('Departure',i=>hm(legs[i].dep))}
  ${row(`Arrival <button class="s" data-act="adj" data-v="all,-5" aria-label="All days 5 minutes earlier">−</button> <button class="s" data-act="adj" data-v="all,0">reset</button> <button class="s" data-act="adj" data-v="all,5" aria-label="All days 5 minutes later">+</button>`,i=>`<button class="s" data-act="adj" data-v="${i},-5" aria-label="${DAYS[i]} earlier">−</button> ${hm(legs[i].arr)} <button class="s" data-act="adj" data-v="${i},5" aria-label="${DAYS[i]} later">+</button>`)}
  ${row(`Arrival, ${D.to} local`,i=>hm(toLocal(D.to,legs[i].arr)))}${row('Ready for departure',i=>hm(legs[i].ready))}
  ${row(`Cruise speed <small>(best ${best})</small>`,i=>cruise(d,legs[i].b)+' km/h')}
  ${row(label('time'),tick('time'))}${row(label('perf'),tick('perf'))}${row(label('route'),tick('route'))}
  <tr class="g"><td>${C[D.from][0]} (${D.from})</td><td colspan="7"></td></tr>${row('Departure slot',tick('slotD'))}${row('Night departure',tick('nightD'))}${row('Noise limit',tick('noiseD'))}
  <tr class="g"><td>${C[D.to][0]} (${D.to})</td><td colspan="7"></td></tr>${row('Arrival slot',tick('slotA'))}${row('Night arrival',tick('nightA'))}${row('Noise limit',tick('noiseA'))}
  </tbody></table></div>
  <div role="status" style="margin:10px 0">${!anyOn?'<span class="mut">Choose at least one day.</span>':bad>=0?`<b class="bad">${DAYS[bad]}: ${esc(fails[bad])}</b>${same>1?` <span class="bad">${same} days have a problem.</span>`:''}`:'<b class="good">Every check passes.</b>'}
  ${gaps.length&&anyOn?`<div class="warn">The aircraft would be in ${C[gaps[0].have][0]} when ${flightNo(gaps[0].at.no)} leaves ${C[gaps[0].at.from][0]}. ${D.fresh?'Add the flight that connects them next.':'That flight will be cancelled unless you connect them.'}</div>`:''}</div>
  <div class="row">${D.fresh?'<button class="p" data-act="applyback">Apply and plan the return</button><button data-act="apply">Apply</button>':'<button class="p" data-act="apply">Apply schedule</button><button class="d" data-act="delflight">Remove from this aircraft</button>'}${same&&same<on.filter(Boolean).length?'<button data-act="dropbad">Untick days with problems</button>':''}<button data-act="new">Cancel</button></div>
  </section><section class="card"><h2>Airport slots on ${DAYS[showDay]}</h2>${marks.map(([a,m],i)=>strip(a,m,ctx.use,i?'A':'D')).join('')}</section>`}
// Free slots around one end of the flight: 24 hours, then the chosen hour in 5-minute steps. Clicking a step moves the flight there.
const heat = (load,full) => full?'':` style="background:color-mix(in srgb,var(--busy) ${Math.round(load*100)}%,var(--free))"`;
function strip(a,m,use,side){const s=slotOf(a,m),h=UI.hr[side]??s.hour,name=side==='D'?'Departure':'Arrival',two=n=>String(n).padStart(2,'0');
  return`<p><b>${name} at ${C[a][0]}</b>, local time. <small>Choose an hour, then a 5-minute step.</small></p><div class="slots">${Array.from({length:24},(_,k)=>{const x=closed(a,k),q=hourLoad(a,s.day,k,use);return`<button class="${x?'xc':q.open?'':'x0'}${k===h?' s':''}" data-act="hour" data-v="${side},${k}" title="${two(k)}:00, ${x?'closed':q.open+' of 12 steps free'}"${x?' disabled':''}${x?'':heat(q.load,!q.open)}>${two(k)}<small>${x?'–':Math.round(q.load*100)+'%'}</small></button>`}).join('')}</div>
  <div class="slots twelve">${Array.from({length:12},(_,k)=>{const step=h*12+k,i=s.day*STEPS+step,n=freeSlots(a,i,use),me=step===s.step,x=closed(a,h);return`<button class="${x?'xc':n>0?'':'x0'}${me?' s':''}" data-act="slot" data-v="${side},${step}" title="${n>0?n+' free':'full'}"${x||n<1?' disabled':''}${x?'':heat(stepLoad(a,i,use),n<1)}>${two(h)}:${two(k*5)}<small>${n>0?n+' free':'full'}</small></button>`}).join('')}</div>`}

function weekView(id,legs){const T=TYPES[plane(id).t],rows=DAYS.map(()=>''),br=new Set(breaks(legs).map(b=>b.at)),err=new Set;
  for(const l of legs)if(S.flights.some(f=>f.no===l.no)&&l.no!==(D&&D.no)&&failure(check(l.f,l.d,id,{use:slotUse(l.no),legs})))err.add(l);
  const put=(a,b,fn)=>{for(let d=Math.floor(a/DAY);d*DAY<b;d++){const x=Math.max(a,d*DAY)-d*DAY,y=Math.min(b,(d+1)*DAY)-d*DAY;if(y>x)rows[mod(d,7)]+=fn(`left:${x/14.4}%;width:${(y-x)/14.4}%`,a>=d*DAY)}};
  legs.forEach((l,i)=>{const next=i+1<legs.length?legs[i+1]:legs[0],nd=i+1<legs.length?next.dep:next.dep+WEEK;
    put(l.arr,Math.min(l.ready,Math.max(nd,l.arr)),s=>`<i class="t" style="${s}"></i>`);if(nd-l.ready>=60)put(l.ready,nd,s=>`<i class="m" style="${s}" title="Maintenance time"></i>`);
    if(nd>l.arr)put(l.arr,nd,(s,first)=>`<i class="at${br.has(next)?' x':''}" style="${s}">${first||nd-l.arr>DAY?l.to+(br.has(next)?' ≠ '+next.from:''):''}</i>`)});
  legs.forEach(l=>put(l.dep,l.arr,(s,first)=>`<button class="${l.no===(D&&D.no)?'on':''}${err.has(l)?' x':''}" style="${s}" data-act="edit" data-v="${l.no}" title="${flightNo(l.no)} ${l.from}–${l.to} ${hm(l.dep)}–${hm(l.arr)}">${first?flightNo(l.no)+`<span>${hm(l.dep)}${l.b>=110?`<em>${hm(l.arr)}</em>`:''}</span>`:'…'}</button>`));
  return`<section class="card"><h2>Weekly flight plan</h2><div class="scroll" id="weekscroll"><div class="week"><div class="hours">${Array.from({length:24},(_,h)=>`<span>${h}</span>`).join('')}</div>${rows.map((r,d)=>`<div class="dayrow"><b>${DAYS[d].slice(0,3)}</b><div class="lane">${r}</div></div>`).join('')}</div></div>
  <p><small>Click a flight to edit it. The highlighted flight is the one above. Hatched is turnaround, blue is maintenance time. Red marks a flight that will be cancelled.</small></p>
  ${(g=>g.length?`<div class="warn"><p>${plane(id).reg} is in ${C[g[0].have][0]} when ${flightNo(g[0].at.no)} leaves ${C[g[0].at.from][0]} on ${DAYS[g[0].at.d]}.${g.length>1?` There are ${g.length} gaps like this a week.`:''}</p><button class="p" data-act="connect">Add the missing flights</button></div>`:'')(breaks(legsOf(id)))}
  ${S.flights.some(f=>f.days.some(x=>x.ac===id))?`<div class="row"><select id="op" aria-label="Flight plan operation">${opt('','Choose an operation')}${opt('copy','Copy Monday to every day')}${opt('weekend','Remove weekend flights')}${opt('later','Move everything 15 minutes later')}${opt('earlier','Move everything 15 minutes earlier')}${opt('clear','Clear the whole plan')}</select><button data-act="op">Run</button></div>`:''}</section>`}
function planTools(id){const targets=S.fleet.filter(p=>p.id!==id);if(!targets.length||!S.flights.some(f=>f.days.some(x=>x.ac===id)))return'';
  return`<section class="card"><h2>Transfer flight plan</h2><div class="row end"><label>Target aircraft<select id="tgt">${targets.map(p=>opt(p.id,`${p.reg} · ${TYPES[p.t][0]}`)).join('')}</select></label><label class="in"><input type="checkbox" id="tadj" checked>Use the target's best cruise speed</label><label class="in"><input type="checkbox" id="tsafe" checked>Only transfer without errors</label><button data-act="transferplan">Transfer</button></div><small>Without the last option the plan moves even if flights no longer fit. Those are marked red and get cancelled until you fix them.</small></section>`}
function sidebar(id,p,T,u){return`<section class="card"><h2>Aircraft</h2><dl><dt>Maintenance ratio</dt><dd>${upText(u)}</dd><dt>Condition</dt><dd>${pct(p.cond,60,85)}</dd><dt>${inAir(p)?'Flying to':'Location'}</dt><dd>${linkA(p.loc)}</dd><dt>Age</dt><dd>${ageOf(p).toFixed(1)} years</dd><dt>${p.lease?'Lease, weekly':p.loan?'Loan, weekly':'Value'}</dt><dd>${money(p.lease?p.lease.rate:p.loan?p.loan.pay:planeValue(p))}</dd><dt>Range</dt><dd>${T[2].toLocaleString('en-US')} km</dd><dt>Turnaround</dt><dd>${T[4]} min + restocking</dd><dt>Weekly flying</dt><dd>${u?Math.round(u.fly/60)+' h':'0 h'}</dd></dl><p><small>Below 100% maintenance the condition falls. Under 60% condition, flights start to fail.</small></p></section>
  <section class="card"><h2>Cabin</h2><p><b>${esc(cabinOf(p).name)}</b><br>${cabinTags(p)} · ${T[8]} t cargo</p><div class="row"><select id="cab" aria-label="Cabin">${cabinOptions(p.t,p.cab)}</select><button data-act="cabin">Change</button></div><small>A new cabin costs about ${money(refitPrice(p.t,p.cab))} and takes the aircraft out for one day.${isLive('cabins')?' <a href="#cabins">Edit cabins</a>':''}</small></section>
  <section class="card"><h2>Transfer flight</h2><p>Move the empty aircraft from ${C[p.loc][0]}.</p><div class="row">${picker('ferry',S.base===p.loc?'':S.base,'aria-label="Transfer to"')}<button data-act="ferry">Book</button></div></section>
  <section class="card"><h2>Settings</h2><label class="field">Nickname<input id="nick" maxlength="24" value="${esc(p.nick)}" data-in="nick"></label><p></p><p>${p.lease?`Leased for ${money(p.lease.rate)} a week. ${exitProblem(p)||`Returning it gives you the whole deposit back, ${money(exitCash(p))}.`}`:p.loan?`You owe ${money(p.loan.bal)} on it. A dealer pays ${money(planeValue(p)*DEALER)}, which leaves you ${money(exitCash(p))}.`:`You own it. A dealer pays ${money(exitCash(p))}.`}</p><button class="d" data-act="sell">${p.lease?'Return aircraft':'Sell aircraft'}</button></section>`}

// ---------- changes ----------
const putFlight = f => {S.flights=S.flights.filter(x=>x.no!==f.no);if(f.days.some(x=>x.ac))S.flights.push(f)};
function saveDraft(){const{fresh,...f}=JSON.parse(JSON.stringify(D));
  if(fresh&&S.flights.some(x=>x.no===f.no))return`${flightNo(f.no)} is already in use. Pick another number.`;
  if(!f.to)return'Choose a destination.';if(!f.days.some(x=>x.ac===planFor))return'Choose at least one day.';
  const e=flightProblem(f);if(e)return e;
  const st=openStation(f.to)||openStation(f.from);if(st)return st;
  const was=S.flights.find(x=>x.no===f.no);f.since=was?was.since:S.sold===S.day?S.day+1:S.day;stamp(f);
  putFlight(f);return''}
// Runs a change on this aircraft's flights and undoes it if anything stops fitting.
function tryPlan(id,change){const before=JSON.stringify(S.flights);change();S.flights=S.flights.filter(f=>f.days.some(x=>x.ac));
  for(const f of S.flights)if(f.days.some(x=>x.ac===id)){const e=flightProblem(f);if(e){S.flights=JSON.parse(before);return`Nothing changed. ${flightNo(f.no)}, ${e}`}}
  S.flights.forEach(f=>{if(f.days.some(x=>x.ac===id))stamp(f)});return''}
function planOp(id,op){const mine=()=>S.flights.filter(f=>f.days.some(x=>x.ac===id));
  if(op==='clear'){mine().forEach(f=>f.days.forEach(x=>{if(x.ac===id)x.ac=0}));S.flights=S.flights.filter(f=>f.days.some(x=>x.ac));return''}
  if(op==='weekend')return tryPlan(id,()=>mine().forEach(f=>[5,6].forEach(d=>{if(f.days[d].ac===id)f.days[d].ac=0})));
  if(op==='copy')return tryPlan(id,()=>mine().forEach(f=>{const m=f.days[0];for(let d=1;d<7;d++)if(m.ac===id)f.days[d]={...m};else if(f.days[d].ac===id)f.days[d].ac=0}));
  const by=op==='later'?15:-15;return tryPlan(id,()=>mine().forEach(f=>{const own=f.days.every(x=>!x.ac||x.ac===id);if(own&&f.dep+by>=0&&f.dep+by<DAY)f.dep+=by;else f.days.forEach(x=>{if(x.ac===id)x.off+=by})}))}
// Adds the flights that are missing where the aircraft is not at the airport its next flight leaves from.
function connectPlan(id){const t=plane(id).t,gaps=()=>breaks(legsOf(id));let added=[],why='';const tried=new Set;
  for(let g=gaps();g.length;g=gaps()){const b=g.find(x=>!tried.has(x.have+x.at.from+x.at.d));if(!b)break;const same=g.filter(x=>x.have===b.have&&x.at.from===b.at.from);let done=false;why=routeRule(b.have,b.at.from)||why;
    for(const set of same.length>1?[same,[b]]:[[b]]){const L=legsOf(id),starts=set.map(x=>L[(L.findIndex(l=>l.no===x.at.no&&l.d===x.at.d)+L.length-1)%L.length].ready);
      for(const add of[0,1]){const f={no:nextNo(),from:b.have,to:b.at.from,dep:add?0:Math.max(...starts.map(m=>mod(m,DAY))),px:1,svc:1,days:emptyDays(),since:S.sold===S.day?S.day+1:S.day};starts.forEach(m=>f.days[mod(Math.floor(m/DAY)+add,7)].ac=id);
        const dep=nextFree(f,id);if(dep<0)continue;f.dep=dep;S.flights.push(f);if(!flightProblem(f)&&gaps().length<g.length){stamp(f);added.push(f);done=true;break}S.flights.pop()}
      if(done)break}
    if(!done)tried.add(b.have+b.at.from+b.at.d)}
  return{added,left:gaps(),why}}
function movePlan(id,to,adjust,safe){const before=JSON.stringify(S.flights),mine=S.flights.filter(f=>f.days.some(x=>x.ac===id));
  mine.forEach(f=>f.days.forEach(x=>{if(x.ac===id){x.ac=to;if(adjust)x.adj=0}}));
  if(safe)for(const f of mine){const e=flightProblem(f);if(e){S.flights=JSON.parse(before);return`Nothing moved. ${flightNo(f.no)}, ${e}`}}
  mine.forEach(stamp);return''}
function ferry(p,to){const d=km(p.loc,to);if(to===p.loc)return'It is already there.';if(RUNWAY[to]<TYPES[p.t][12])return`The runway at ${C[to][0]} is too short for it.`;if(p.due>S.day)return'It has not been delivered yet.';if(p.busy>nowAbs())return'It is busy. Wait until it is back on the ground.';if(d>TYPES[p.t][2])return`${d} km is out of range.`;
  const cost=ferryPrice(p,d);if(S.cash<cost)return`The flight costs ${money(cost)} and you have ${money(S.cash)}.`;pay('refits',-cost,`Transfer flight, ${p.reg}`);
  p.busy=nowAbs()+block(p.t,d)+TYPES[p.t][4];p.why='transfer';p.loc=to;return''}
function refit(p,cab){if(cab===p.cab)return'It already has that cabin.';const cost=refitPrice(p.t,cab);if(S.cash<cost)return`The refit costs ${money(cost)} and you have ${money(S.cash)}.`;pay('refits',-cost,`New cabin, ${p.reg}`);p.cab=cab;if(p.due<=S.day&&S.flights.some(f=>f.days.some(x=>x.ac===p.id))){p.busy=Math.max(p.busy,S.day*DAY);p.why='refit'}return''}
function sell(p){letGo(p);S.fleet=S.fleet.filter(x=>x!==p);S.flights.forEach(f=>f.days.forEach(x=>{if(x.ac===p.id)x.ac=0}));S.flights=S.flights.filter(f=>f.days.some(x=>x.ac))}
