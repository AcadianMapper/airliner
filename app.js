// Navigation, saving, and what each control does.
const KEY='skyledger1',OLD_KEY='slotbound1',$=id=>document.getElementById(id);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('This browser is not letting the game save.')}};
let toastTimer=0,world=null,armed='';
function toast(t){if(!t)return;$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('on'),4500)}
const NAV=[['Airline',[['Company',[['overview','Dashboard'],['company','Company page'],['options','Settings'],['updates','Updates'],['startover','Start over']]],['Finance',[['cash','Bills and staff'],['bank','Bank statement'],['accounts','Profit and loss'],['balance','Balance sheet'],['assets','Aircraft and leases'],['loans','Loans']]]]],
  ['Network',[['Planning',[['schedule','Scheduling'],['numbers','Flight numbers'],['route','Route evaluation'],['prices','Market analysis','market']]],['Ground',[['stations','Stations'],['airports','Countries']]]]],
  ['Fleet',[['Flight operations',[['fleet','Fleet management'],['maintenance','Maintenance'],['ops','Operations control']]],['Procurement',[['order','Aircraft catalog'],['used','Used aircraft']]]]],
  ['Sales',[['Capacity',[['cabins','Cabin configurations'],['loads','Load monitoring']]],['Fares and service',[['prices','Prices'],['service','Service profiles']]]]]];
for(const g of NAV)for(const x of g[1])x[1]=x[1].filter(([k])=>isLive(k));
const PARENT={country:'airports',airport:'airports',market:'route',plan:'fleet',type:'order',cabin:'cabins',profile:'service'};
const PAGES={cash:cashPage,bank:bankPage,balance:balancePage,startover:startOverPage,accounts:accountsPage,assets:assetsPage,loans:loansPage,options:()=>companyPage('settings'),updates:updatesPage,country:countryPage,overview:dashboardPage,company:companyPage,stations:stationsPage,schedule:(a,b)=>schedulePage(a,b),airports:airportsPage,route:routePage,numbers:numbersPage,fleet:fleetPage,order:orderPage,used:usedPage,loads:loadsPage,prices:pricesPage,ops:opsPage,maintenance:maintenancePage,cabins:cabinsPage,cabin:cabinPage,service:servicePage,profile:profilePage,
  airport:a=>C[a]?airportPage(a):airportsPage(),market:(a,b)=>marketPage(a,b),plan:id=>plannerPage(+id),type:i=>typePage(+i)};
let shown='';
function headerInfo(){$('who').innerHTML=`<b class="code">${esc(S.code)}</b><span><b>${esc(S.name)}</b><br>${DAYS[today()]}, day ${S.day}</span><span>Cash<br><b class="${S.cash<0?'bad':''}">${Math.abs(S.cash)>=1e5?`${S.cash<0?'−':''}$${(Math.abs(S.cash)/1e6).toFixed(S.cash>=1e8?0:2)}M`:money(S.cash)}</b></span><span>Reputation<br><b>${num(S.rep)}</b>${S.gain?` ${S.gain>0?'+':'−'}${Math.abs(S.gain)}`:''}</span>`;headClock()}
function render(){const[page,...args]=(location.hash.slice(1)||'overview').split('-'),name=PAGES[page]&&isLive(page)?page:'overview',view=$('view'),keep={},focus=document.activeElement&&document.activeElement.id;
  document.querySelectorAll('[id$=scroll]').forEach(e=>keep[e.id]=[e.scrollLeft,e.scrollTop]);
  if(!S){$('nav').innerHTML=$('fly').innerHTML=$('who').innerHTML='';clearInterval(timer);speed=0;fillLists();view.innerHTML=startPage();return}
  fillLists();const active=PARENT[name]||name,has=g=>g[1].some(s=>s[1].some(x=>x[2]?x[2]===name:x[0]===active&&name!=='market')),group=NAV.find(has);
  const busiest=ownPairs()[0]||S.base+'-'+firstStop();
  $('nav').innerHTML=NAV.map(g=>`<details name="menu"><summary${g===group?' aria-current="true"':''}>${g[0]}</summary><div class="menu">${g[1].map(([h,items])=>`<div><small>${h}</small>${items.map(([k,n,m])=>`<a href="#${m?'market-'+busiest:k}"${(m?m===name:k===active&&name!=='market')?' aria-current="page"':''}>${n}</a>`).join('')}</div>`).join('')}</div></details>`).join('');
  headerInfo();
  if(S.closed){view.innerHTML=closedPage();$('fly').innerHTML='';$('ver').textContent='Skyledger '+VERSION;return}
  view.innerHTML=PAGES[name](...args);$('ver').textContent='Skyledger '+VERSION;
  for(const id in keep)if($(id))[$(id).scrollLeft,$(id).scrollTop]=keep[id];
  opsTick();if($('map'))world=startMap($('map'),a=>{location.hash='airport-'+a});
  if(focus&&$(focus)&&!('place'in $(focus).dataset))$(focus).focus({preventScroll:true});
  if(shown!==location.hash){UI.sure=false;if(shown)scrollTo(0,0);shown=location.hash}}
// ---------- the clock ----------
const SPEEDS=[0,15,60,240]; // game minutes per second
let speed=0,lastTick=0,timer=0;
function headClock(){$('fly').innerHTML=`<b id="clock">${hm(S.clock)}</b><div class="speeds" role="group" aria-label="Clock speed">${[['Pause','<path d="M4 3h4v14H4zM12 3h4v14h-4z"/>'],['Play','<path d="M5 3l12 7-12 7z"/>'],['Fast','<path d="M2 3l8 7-8 7zM10 3l8 7-8 7z"/>'],['Fastest','<path d="M1 4l6 6-6 6zM7 4l6 6-6 6zM13 4l6 6-6 6z"/>']].map(([n,p],i)=>`<button data-act="speed" data-v="${i}" aria-pressed="${speed===i}" aria-label="${n}" title="${n}"><svg viewBox="0 0 20 20" width="18" height="18">${p}</svg></button>`).join('')}</div><button class="p" data-act="fly">Tomorrow</button><button data-act="skip" data-v="7">7 days</button><button data-act="skip" data-v="28">4 weeks</button>${(d=>d?`<button data-act="skip" data-v="${d-S.day}" title="Skip to your next delivery">To delivery, day ${d}</button>`:'')(nextDelivery())}`}
const nextDelivery=()=>Math.min(...S.fleet.filter(p=>p.due>S.day).map(p=>p.due),1e9)%1e9;
function setSpeed(n){if(S&&S.closed)n=0;speed=n;clearInterval(timer);if(n){lastTick=performance.now();timer=setInterval(tick,200)}else if(S)save();if(S)headClock()}
const typing=()=>{const e=document.activeElement;return e&&$('view').contains(e)&&/INPUT|SELECT|TEXTAREA/.test(e.tagName)};
function tick(){if(!S)return setSpeed(0);const t=performance.now(),by=SPEEDS[speed]*Math.min(1,(t-lastTick)/1000);lastTick=t;const to=S.clock+by,hour=S.clock/60|0,shut=S.now?S.now.cancelled.length:0;runTo(Math.min(DAY,to));
  if(to>=DAY){endDay();S.clock=0;save();if(typing())headerInfo();else render();if(S.news.length)toast(S.news[0]);return}
  if((S.clock/60|0)!==hour)save();$('clock').textContent=hm(S.clock);if($('map'))world.draw();
  if(S.now.cancelled.length>shut){const x=S.now.cancelled[S.now.cancelled.length-1];if(!x.quiet)toast(`${flightNo(x.no)} was cancelled. ${x.why}`);if($('opsscroll'))render()}
  if($('live'))$('live').innerHTML=liveLine();opsTick()}
addEventListener('pagehide',()=>{if(S)save()});
const commit=msg=>{save();render();toast(msg)};
const val=id=>{const e=$(id);return!e?'':'place'in e.dataset?findPlace(e.value||e.dataset.was):e.value};
// Destructive buttons ask for a second press.
function confirmPress(el,key){if(armed===key){armed='';return true}armed=key;const t=el.textContent;el.textContent='Press again to confirm';setTimeout(()=>{if(armed===key){armed='';if(el.isConnected)el.textContent=t}},3500);return false}
function openPlan(id,from,to){newDraft(id,from,to);if(location.hash==='#plan-'+id)render();else location.hash='plan-'+id}
const pickPlane=(a,b)=>{const d=km(a,b),ok=S.fleet.filter(p=>TYPES[p.t][2]>=d);return(ok.find(p=>!legsOf(p.id).length)||ok.sort((x,y)=>(upkeep(y.id)||{idle:0}).idle-(upkeep(x.id)||{idle:0}).idle)[0]||S.fleet[0]).id};
const cleanName=(n,d)=>(n||'').trim().slice(0,30)||d,cleanCode=c=>{c=(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,3);return c.length<2||/^\d+$/.test(c)?'':c};
function findTime(pair){const m=nextFree({...D,dep:D.dep},planFor,pair);if(m<0)return toast(pair?'No departure leaves room for the return as well. Try fewer days, another airport or another aircraft.':'No time of day passes every check on the chosen days.');D.dep=m;D.days.forEach(x=>x.off=0);UI.hr={};render()}

const ACT={
  found(){if(!val('s-base'))return toast('Choose a home base from the suggestions.');const home=val('s-base');const code=cleanCode(val('s-code'));if(!code)return toast('The code needs 2 or 3 letters or digits, and not only digits.');S=newAirline(val('s-base'),cleanName(val('s-name'),'My airline'),code);S.real=S.zones=true;S.seen=VERSION;mapState=null;D=K=V=null;UI.stops=null;UI.clock=1440;UI.region=UI.country='';location.hash='overview';commit()},
  rename(){const code=cleanCode(val('set-code'));if(!code)return toast('The code needs 2 or 3 letters or digits, and not only digits.');S.name=cleanName(val('set-name'),S.name);S.code=code;commit('Saved.')},
  reset(){if(!UI.sure)return;UI.sure=false;setSpeed(0);S=null;D=null;mapState=null;try{localStorage.removeItem(KEY);localStorage.removeItem(OLD_KEY)}catch(e){}if(location.hash)location.hash='';render()},
  billdays(v){UI.billDays=+v;render()},bank(v){UI.bank=v;UI.more=0;render()},morebank(){UI.more=(UI.more||30)+60;render()},
  region(v){UI.region=v;render()},maker(v){UI.maker=v;render()},seen(){S.seen=VERSION;save();render()},speed(v){setSpeed(+v)},notes(){},
  fly(){flyDay();const L=S.last;commit(`${DAYS[(L.day-1)%7]}: ${num(L.pax)} passengers, flights earned ${money(L.profit)}${L.cancelled.length?`, ${L.cancelled.length} cancelled`:''}.`)},
  // Skips days in one go. It stops before a bill that the cash can't cover, and pressing again goes on.
  skip(v){let news=[],pax=0,days=0,stop='';const from=S.cash,poor=S.cash<0;setSpeed(0);while(days<+v&&!stop){const due=dueTonight();if(!poor&&due>S.cash&&!(days===0&&S.warned===S.day)){S.warned=S.day;stop=`Stopped with ${money(S.cash)} left, because the next bills would take you below zero. Skip again to go on anyway.`;break}
      flyDay();days++;news=news.concat(S.news);pax+=S.last.pax;if(S.closed)stop='The airline has closed.';else if(S.cash<0&&!poor)stop='Stopped, because you are below zero.';else if(poor&&S.cash>=0)stop='You are above zero again.';else if(S.cash<0&&GRACE-S.low<=3&&days<+v)stop=`Stopped, because the airline closes in ${GRACE-S.low} day${GRACE-S.low===1?'':'s'}.`}
    if(news.length)S.news=[...new Set(news)].slice(-8);commit(`${stop?stop+' ':''}${days?`${days} day${days===1?'':'s'}: ${num(pax)} passengers, cash ${S.cash>=from?'up':'down'} ${money(Math.abs(S.cash-from))}.`:''}`)},
  mkweek(v){UI.mkw=+v;render()},
  repay(v){const[id,q]=v.split(',').map(Number),p=plane(id),n=Math.ceil(p.loan.bal*q),e=repay(p,n);commit(e||(p.loan?`You paid back ${money(n)}. ${money(p.loan.bal)} is left.`:`${p.reg} is paid off.`))},
  buyout(v){const p=plane(+v);commit(buyOut(p)||`${p.reg} is yours now.`)},
  letgo(v,el){const p=plane(+v),e=exitProblem(p);if(e)return toast(e);if(inAir(p))return toast('It is in the air. Wait until it lands.');if(!confirmPress(el,'go'+v))return;const n=exitCash(p),back=p.lease;sell(p);D=null;commit(back?`${p.reg} went back and you got ${money(n)}.`:`${p.reg} was sold. That leaves you ${money(n)}.`)},
  restart(){S=null;D=null;mapState=null;try{localStorage.removeItem(KEY)}catch(e){}location.hash='';render()},
  slothour(v){UI.slotHour=UI.slotHour===+v?null:+v;render()},hour(v){const[a,h]=v.split(',');UI.hr[a]=+h;render()},
  slot(v){const[side,step]=v.split(','),p=plane(planFor),d=Math.max(0,D.days.findIndex(x=>x.ac===planFor)),l=leg(D,d,p.t),now=side==='D'?slotOf(D.from,l.dep):slotOf(D.to,l.arr);let by=(+step-now.step)*5;if(by>720)by-=DAY;if(by<-720)by+=DAY;D.dep=mod(D.dep+by);UI.hr={};render()},
  cotab(v){UI.coTab=v;if(location.hash==='#company')render();else location.hash='company'},schedtab(v){UI.schedTab=v;render()},conn(v){UI.conn=v;render()},rday(v){UI.ratingDay=+v;render()},
  openst(){const a=val('st-new');if(!a)return toast('Choose an airport first.');const e=openStation(a);commit(e||`Your station at ${C[a][0]} is open.`)},
  closest(a){if(S.flights.some(f=>f.from===a||f.to===a))return toast('Flights still use this station.');S.stations=S.stations.filter(x=>x!==a);commit(`The station at ${C[a][0]} is closed.`)},
  schedno(v){const f=S.flights.find(f=>f.no===+v);editDraft(f.no,f.days.find(x=>x.ac).ac);UI.hr={};render()},
  zoomin(){world.zoom(1.6)},zoomout(){world.zoom(1/1.6)},fit(){world.fit()},
  aptab(v){UI.apTab=v;UI.more=0;render()},more(){UI.more=(UI.more||60)+200;render()},loadtab(v){UI.loadTab=v;render()},
  planto(a){openPlan(pickPlane(S.base,a),S.base,a)},planpair(v){const[a,b]=v.split('-');openPlan(pickPlane(a,b),a,b)},
  editno(v){const[n,id]=v.split(',').map(Number);editDraft(n,id);location.hash='plan-'+id},
  addstop(){UI.stops.push(S.base);render()},delstop(v){UI.stops.splice(+v,1);render()},revstops(){UI.stops.reverse();render()},
  // planner
  new(){fresh();render()},edit(v){if(D&&D.no===+v)return;editDraft(+v,planFor);UI.hr={};if(onSched())location.hash=`schedule-${D.from}-${D.to}`;render()},reverse(){[D.from,D.to]=[D.to||S.base,D.from];render()},
  find(){findTime(false)},findpair(){findTime(true)},
  days(v){D.days.forEach(x=>{x.ac=v==='all'?planFor:v==='none'?0:x.ac===planFor?0:planFor});render()},
  adj(v){const[i,by]=v.split(',');D.days.forEach((x,d)=>{if(i!=='all'&&+i!==d)return;if(+by===0){x.adj=0;return}const t=plane(planFor).t,k=km(D.from,D.to),b=block(t,k),[lo,hi]=blockLimits(t,k);x.adj=Math.max(lo-b,Math.min(hi-b,x.adj+ +by))});render()},
  dropbad(){const ctx=context(planFor,D);const bad=D.days.map((x,d)=>x.ac===planFor&&!!failure(check(D,d,planFor,ctx)));D.days.forEach((x,d)=>{if(bad[d])x.ac=0});render()},
  apply(){const e=saveDraft();if(e)return toast(e);const no=D.no,wait=D.fresh&&S.sold===S.day;if(onSched())editDraft(no,planFor);else fresh();commit(`${flightNo(no)} is in the plan.${wait?' It flies from tomorrow.':''}${tired()}`)},
  applyback(){const e=saveDraft();if(e)return toast(e);const f=D,l=leg(f,f.days.findIndex(x=>x.ac===planFor),plane(planFor).t),days=f.days.map(x=>({ac:x.ac===planFor?planFor:0,off:0,adj:0})),over=l.ready>=(l.d+1)*DAY;
    newDraft(planFor,f.to,f.from);D.days=over?days.map((_,d)=>days[(d+6)%7]):days;D.dep=mod(l.ready);const m=nextFree(D,planFor);if(m>=0)D.dep=m;UI.hr={};if(onSched())location.hash=`schedule-${D.from}-${D.to}`;commit(m>=0?`${flightNo(f.no)} is in the plan. Here is the return flight.`:`${flightNo(f.no)} is in the plan, but no return time passes every check. Try another aircraft or fewer days.`)},
  delflight(){const f=S.flights.find(f=>f.no===D.no);f.days.forEach(x=>{if(x.ac===planFor)x.ac=0});putFlight(f);if(onSched())D=null;else newDraft(planFor);commit(`${flightNo(f.no)} was removed.`)},
  connect(){const r=connectPlan(planFor),n=r.added.length,g=r.left[0];newDraft(planFor);commit(`${n?`Added ${r.added.map(f=>`${flightNo(f.no)} ${f.from}–${f.to}`).slice(0,3).join(', ')}${n>3?` and ${n-3} more`:''}.`:''}${g?` ${n?'One gap is':'No flight fits'}${n?' still open':''} from ${C[g.have][0]} to ${C[g.at.from][0]}. ${r.why||'Leave more time there, or choose another aircraft.'}`:''}${tired()}`.trim()||'There are no gaps.')},
  op(v,el){const o=val('op');if(!o)return;if(o==='clear'&&!confirmPress(el,'clear'))return;const e=planOp(planFor,o);newDraft(planFor);commit(e||'Done.')},
  transferplan(){const to=+val('tgt'),e=movePlan(planFor,to,$('tadj').checked,$('tsafe').checked);if(e)return toast(e);D=null;save();toast('The plan moved.');location.hash='plan-'+to},
  cabin(){const p=plane(planFor),e=refit(p,+val('cab'));commit(e||'The cabin is being changed.')},
  ferry(){const p=plane(planFor),to=val('ferry'),e=to?ferry(p,to):'Choose an airport first.';if(!e)D=null;commit(e||`${p.reg} is on its way to ${C[p.loc][0]}.`)},
  sell(v,el){const no=exitProblem(plane(planFor));if(no)return toast(no);if(inAir(plane(planFor)))return toast('It is in the air. Wait until it lands.');if(!confirmPress(el,'sell'))return;const p=plane(planFor);sell(p);D=null;save();location.hash='fleet';toast(`${p.reg} is gone. Cash is now ${money(S.cash)}.`)},
  // fleet
  selall(v){const ids=S.fleet.map(p=>p.id);UI.fleetSel=v==='all'?ids:v==='none'?[]:ids.filter(i=>!UI.fleetSel.includes(i));render()},
  bulk(v,el){const cab=val('b-cab'),to=val('b-to'),pl=val('b-plan'),notes=[];if(pl==='clear'&&!confirmPress(el,'bulk'))return;
    for(const id of UI.fleetSel){const p=plane(id);if(cab!=='')refit(p,+cab);if(to){const e=ferry(p,to);if(e)notes.push(`${p.reg}: ${e}`)}if(pl==='on')p.paused=false;if(pl==='off')p.paused=true;if(pl==='clear')planOp(id,'clear')}
    D=null;commit(notes[0]||'Done.')},
  order(v){const[i,how]=v.split(','),t=+i,n=+val('qty'),price=orderPrice(t,n),e=afford(price,how,n);if(e)return toast(e);let first;for(let k=0;k<n;k++){const p=orderPlane(t,+val('ocab'),deliveryDay(t));S.fleet.push(p);payPlane(p,price,how);first=first||p}UI.qty=1;commit(`${how==='lease'?'Leased':'Bought'} ${n} ${TYPES[t][0]}. ${n>1?'The first arrives':'It arrives'} on day ${first.due}. You can plan ${n>1?'their weeks':'its week'} now, from the Fleet page.`)},
  buyused(v){const[id,how]=v.split(','),o=usedOffers().find(o=>o.id===id);if(!o)return commit('Another airline was faster.');const price=usedPrice(o),e=afford(price,how);if(e)return toast(e);const p=newPlane(o.t,0);p.cond=o.cond;p.born=S.day-Math.round(365*usedAge(o));p.loc=o.loc;S.fleet.push(p);payPlane(p,price,how);S.used=[...S.used,id].slice(-30);save();location.hash='plan-'+p.id;toast(`${p.reg} is yours. Book a transfer flight from ${C[o.loc][0]}.`)},
  // operations and maintenance
  opsday(v){UI.ops=v;UI.clock=1440;render()},opsflight(v){ACT.editno(v)},
  hire(){const r=document.querySelector('[name=con]:checked');if(!r||+r.value===S.contractor)return toast('Choose a different contractor first.');S.contractor=+r.value;S.hired=S.day;commit(`${contractor()[0]} starts today.`)},
  // cabins and service
  newcab(){const t=+val('cab-t');K={...preset(t,1),id:newId(),name:'My cabin'};location.hash='cabin'},
  editcab(v){const[t,id]=v.split(',').map(Number),c=JSON.parse(JSON.stringify(cabinsFor(t).find(c=>c.id===id)));K=id>99?c:{...c,id:newId(),name:c.name+' 2'};location.hash='cabin'},
  delcab(v,el){const id=+v;if(S.fleet.some(p=>p.cab===id))return toast('Some aircraft still fly with this cabin. Refit them first.');if(!confirmPress(el,'cab'+id))return;S.cabins=S.cabins.filter(c=>c.id!==id);commit('Deleted.')},
  kfill(c){const o=c==='y'?'c':'y',free=deck(K.t)-classLength(K.t,o,K[o]);K[c].n=Math.min(fits(K.t,c,K[c].seat,K[c].extra,free),certified(K.t)-K[o].n);render()},
  savecab(){if(cabinProblem(K))return;S.cabins=[...S.cabins.filter(c=>c.id!==K.id),JSON.parse(JSON.stringify(K))];save();location.hash='cabins';toast(`${K.name} is saved. Choose it on an aircraft's page.`)},
  editsvc(v){V=JSON.parse(JSON.stringify(profile(+v)));location.hash='profile'},copysvc(v){const p=JSON.parse(JSON.stringify(profile(+v)));V={...p,id:newId(),name:p.name+' 2'};location.hash='profile'},
  delsvc(v,el){if(S.flights.some(f=>f.svc===+v))return toast('Some flights still use this profile.');if(!confirmPress(el,'svc'+v))return;S.profiles=S.profiles.filter(p=>p.id!==+v);commit('Deleted.')},
  savesvc(){const old=S.profiles,okBefore=new Set(S.flights.filter(f=>!flightProblem(f)).map(f=>f.no));S.profiles=[...old.filter(p=>p.id!==V.id),JSON.parse(JSON.stringify(V))].sort((a,b)=>a.id-b.id);
    const hit=S.flights.find(f=>okBefore.has(f.no)&&flightProblem(f));if(hit){S.profiles=old;return toast(`Not saved. The longer turnaround would break ${flightNo(hit.no)}. Give it more ground time, or save a copy instead.`)}
    save();location.hash='service';toast(`${V.name} is saved.`)},
  // prices
  defprice(k){if(isAuto(k))return;S.fare[k]={y:100,c:100,k:100};commit('Default prices are back.')},
  bulkprice(){const a=val('k-ap'),by=+val('k-by'),base=val('k-base');let n=0,skip=0;UI.bulk={by,base};for(const k of ownPairs()){if(a&&!k.split('-').includes(a))continue;if(isAuto(k)){skip++;continue}const f=fareOf(k);for(const c of['y','c','k'])if($('k-'+c).checked)f[c]=Math.max(50,Math.min(200,Math.round((base==='now'?f[c]:100)*(1+by/100))));n++}commit(n?`Changed prices on ${n} route${n===1?'':'s'}, for flights from ${dayName(firstOpenDay())}.${skip?` ${skip} with automatic prices stayed as they were.`:''}`:'Nothing changed. These routes have automatic prices. Turn that off first.')}};
const onSched=()=>location.hash.startsWith('#schedule');
const fresh=()=>{UI.hr={};if(onSched())newDraft(planFor,D.from,D.to);else newDraft(planFor)};
// A warning when the aircraft has too little time on the ground.
const tired=()=>{const u=upkeep(planFor);return u&&u.ratio<1?` ${plane(planFor).reg} now gets only ${Math.round(u.ratio*100)}% of the maintenance time it needs.`:''};
const newId=()=>Math.max(99,...S.cabins.map(c=>c.id),...S.profiles.map(p=>p.id))+1;
const INPUT={
  sure(v,k,el){UI.sure=el.checked},  qty(v){UI.qty=+v},mk(v,k,el){UI.mk={...UI.mk,[k]:el.checked}},
  findap(v){location.hash='airport-'+v},
  clock(v){UI.clock=+v},kcrew(v){K.crew=+v},notes(v){S.notes=v.slice(0,2000);save()},coltime(v){UI.local=v==='local'},stc(v){UI.stCountry=v},
  ac(v){const id=+v;if(D.fresh)D.days.forEach(x=>{if(x.ac)x.ac=id});planFor=id},org(v){D=null;location.hash='schedule-'+v},dst(v,o){D=null;location.hash=`schedule-${o}-${v}`},kname(v){K.name=v.trim()||'My cabin'},kn(v,c){K[c].n=clampTo(Math.round(+v)||0,0,certified(K.t))},kseat(v,c){K[c].seat=+v},kextra(v,c){K[c].extra=+v},
  vname(v){V.name=v.trim()||'My service'},vpick(v,x){const[c,i,j]=x.split(',');V[c][i]=+j},
  no(v){D.no=Math.max(1,Math.min(9999,Math.round(+v)||nextNo()))},from(v){D.from=v},to(v){D.to=v},dep(v){UI.hr={};const[h,m]=(v||'07:00').split(':');D.dep=+h*60+ +m},px(v){D.px=+v},svc(v){D.svc=+v},
  existing(v){if(v){editDraft(+v,planFor);D.days.forEach(x=>{if(!x.ac)x.ac=planFor})}},day(v,i,el){D.days[i].ac=el.checked?planFor:0},off(v,i){D.days[i].off=+v},
  nick(v){plane(planFor).nick=v.trim();save()},stop(v,i){UI.stops[i]=v},
  sel(v,i,el){UI.fleetSel=el.checked?[...UI.fleetSel,+i]:UI.fleetSel.filter(x=>x!==+i)},price(v,k){const[key,c]=k.split(',');if(isAuto(key))return;fareOf(key)[c]=+v;save()},
  rescue(v,k,el){S.rescue=el.checked;save()},
  autoall(v,k,el){S.auto={all:el.checked,routes:{},log:{}};for(const q of ownPairs())autoFrom(q,firstOpenDay());save();toast(el.checked?'Prices on every route now adjust themselves.':'Prices stay where they are until you change them.')},
  auto(v,key,el){S.auto.routes[key]=el.checked;autoFrom(key,firstOpenDay());save();toast(`${routeName(key)}: ${el.checked?'prices now adjust themselves.':'you set the prices.'}`)}};
document.addEventListener('click',e=>{for(const m of document.querySelectorAll('nav details[open]'))if(!m.contains(e.target)||e.target.closest('.menu a'))m.open=false;const b=e.target.closest('[data-act]');if(b&&!b.disabled)ACT[b.dataset.act](b.dataset.v,b)});
document.addEventListener('change',e=>{const f=INPUT[e.target.dataset.in];if(!f)return;let v=e.target.value;if('place'in e.target.dataset){if(!v)return;v=findPlace(v);if(!v){toast(`No airport matches “${e.target.value}”.`);render();return}}f(v,e.target.dataset.v,e.target);render()});
// An airport field empties when you enter it, so that the browser suggests every match, and fills again if you leave it unchanged.
document.addEventListener('focusin',e=>{const d=e.target.dataset;if(d&&'place'in d){d.was=e.target.value;if(d.was)e.target.placeholder=d.was;e.target.value=''}});
document.addEventListener('focusout',e=>{const d=e.target.dataset;if(d&&'place'in d&&!e.target.value)e.target.value=d.was||''});
document.addEventListener('input',e=>{if(e.target.dataset.in!=='price')return;const[k,c]=e.target.dataset.v.split(','),b=market(km(...k.split('-')))*(c==='c'?BUSINESS_RATE:c==='k'?CARGO_RATE:1);$('o-'+c).textContent=money(b*e.target.value/100)});
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('nav details[open]').forEach(m=>m.open=false)});
addEventListener('hashchange',()=>{if(location.hash.startsWith('#plan-')&&+location.hash.slice(6)!==planFor)D=null;render()});
addEventListener('resize',()=>world&&world.resize());
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>world&&world.draw());
new MutationObserver(()=>world&&world.draw()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
try{const s=JSON.parse((localStorage.getItem(KEY)||'null').replace(/(?<!SB-)\bRMO\b/g,'KIV').replace(/(?<!SB-)\bBSZ\b/g,'FRU')); // two airports were listed twice in 0.4.0
if(s&&C[s.base]){S=Object.assign(newAirline(s.base,s.name,s.code),{real:false,zones:false,cash:null},s);useRealAircraft();useRealZones();useRealMoney()}else{const o=JSON.parse(localStorage.getItem(OLD_KEY));if(o&&C[o.base]){migrate(o);S.cash=null;useRealMoney();save()}}}catch(e){S=null}
render();
fetch('land.json').then(r=>r.json()).then(t=>{LAND=topojson.feature(t,t.objects.land);if($('map'))render()}).catch(()=>toast('The map could not load. The rest of the game still works.'));
