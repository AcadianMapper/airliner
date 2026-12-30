// Game rules. No page code in here, so it can be tested on its own.
// All times are minutes in home time (the time at your base). A week is 10,080 minutes, starting Monday 00:00.
const DAY = 1440, WEEK = 10080;
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const TYPES = [
  // Published figures, rounded. They vary by version and by source.
  // name, seats with one class, range km, cruise km/h, turnaround min, maintenance need, tier, noise 1-4, cargo t, class, maker, delivery days, runway needed in m, list price in millions, seats across, certified seats, length m, shape, still built
  ['Dash 8-300',50,1711,528,25,4,0,1,1,0,'De Havilland Canada',1,1180,17,4,56,25.7,'hp',0],
  ['E190',104,4537,829,40,4,1,2,3,1,'Embraer',2,2100,45,4,114,36.3,'w2',0],
  ['A320neo',180,6500,833,45,5,2,2,4,2,'Airbus',3,1951,110,6,195,37.6,'w2',1],
  ['A321XLR',220,8700,833,55,5,2,2,5,2,'Airbus',4,2400,142,6,244,44.5,'w2',1],
  ['787-9',330,14010,903,85,6,3,2,20,3,'Boeing',4,2900,292,9,420,62.8,'w2',1],
  ['A350-1000',430,17000,903,95,6,4,2,26,3,'Airbus',5,2700,366,9,480,73.8,'w2',1],
  ['Jetstream 31',19,1260,430,20,3,0,1,.4,0,'British Aerospace',1,1440,4,3,19,14.4,'lp',0],
  ['Dash 8-400',78,2040,667,30,4,1,1,2,0,'De Havilland Canada',2,1425,33,4,90,32.8,'hp',0],
  ['E175',78,4074,797,35,4,1,2,2,1,'Embraer',2,2244,48,4,88,31.7,'w2',1],
  ['A220-100',120,6300,829,40,4,2,1,3,1,'Airbus',3,1463,81,5,133,35,'w2',1],
  ['A319',150,6940,829,45,5,2,2,4,2,'Airbus',2,1850,89,6,156,33.8,'w2',0],
  ['787-8',290,13529,903,80,6,3,2,16,3,'Boeing',4,2600,248,9,381,56.7,'w2',1],
  ['767-300ER',260,11070,851,75,6,3,3,15,3,'Boeing',3,2650,217,7,351,54.9,'w2',0],
  ['A350-900ULR',320,17964,903,90,7,4,2,18,3,'Airbus',6,2700,340,9,440,66.8,'w2',1],
  ['Grand Caravan EX',12,1070,343,15,2,0,1,.3,0,'Cessna',1,660,3,3,14,12.7,'c1',1],
  ['Twin Otter 400',19,1050,337,15,3,0,1,.4,0,'De Havilland Canada',1,455,7,3,19,15.8,'hs',1],
  ['Saab 340B',34,1350,524,20,4,0,1,.6,0,'Saab',1,1285,10,3,36,19.7,'lp',0],
  ['ATR 42-600',48,1302,556,20,4,0,1,.8,0,'ATR',1,1107,22,4,50,22.7,'hp',1],
  ['ATR 72-600',72,1404,510,25,4,1,1,1.5,0,'ATR',1,1279,27,4,78,27.2,'hp',1],
  ['CRJ200',50,2491,786,25,4,1,2,.7,1,'Bombardier',1,1770,24,4,50,26.8,'t2',0],
  ['ERJ 145XR',50,3700,830,25,4,1,2,.7,1,'Embraer',1,2000,22,3,50,29.9,'t2',0],
  ['CRJ700',70,2656,829,30,4,1,2,1.2,1,'Bombardier',2,1605,37,4,78,32.3,'t2',0],
  ['CRJ900',88,2871,829,35,4,1,2,1.6,1,'Bombardier',2,1770,46,4,90,36.2,'t2',0],
  ['CRJ1000',100,3004,829,35,4,1,2,1.8,1,'Bombardier',2,2120,50,4,104,39.1,'t2',0],
  ['E170',72,3982,797,30,4,1,2,1.8,1,'Embraer',2,1644,41,4,78,29.9,'w2',0],
  ['E195',118,4260,829,40,4,1,2,3,1,'Embraer',2,2179,52,4,124,38.7,'w2',0],
  ['E190-E2',106,5460,833,35,4,1,1,3,1,'Embraer',3,1615,59,4,114,36.3,'w2',1],
  ['E195-E2',136,5600,833,40,4,2,1,3.5,1,'Embraer',3,1840,69,4,146,41.5,'w2',1],
  ['A220-300',145,6570,829,45,4,2,1,4,1,'Airbus',3,1890,91,5,160,38.7,'w2',1],
  ['A319neo',150,6950,833,45,5,2,2,4,2,'Airbus',3,1829,101,6,160,33.8,'w2',1],
  ['A320',180,6200,829,45,5,2,2,4,2,'Airbus',2,2100,98,6,186,37.6,'w2',0],
  ['A321',220,5900,829,50,5,2,2,5,2,'Airbus',2,2210,114,6,236,44.5,'w2',0],
  ['A321neo',232,7400,833,50,5,2,2,5,2,'Airbus',3,1988,129,6,244,44.5,'w2',1],
  ['737-700',144,5570,837,40,5,2,2,3.5,2,'Boeing',2,2042,85,6,149,33.6,'w2',0],
  ['737-800',184,5436,837,45,5,2,2,4,2,'Boeing',2,2316,102,6,189,39.5,'w2',0],
  ['737-900ER',210,5460,837,50,5,2,2,4.5,2,'Boeing',2,3000,108,6,220,42.1,'w2',0],
  ['737 MAX 8',184,6500,839,45,5,2,2,4,2,'Boeing',3,2500,121,6,210,39.5,'w2',1],
  ['737 MAX 9',210,6100,839,50,5,2,2,4.5,2,'Boeing',3,2600,128,6,220,42.2,'w2',1],
  ['757-200',220,7250,858,55,5,2,3,5,2,'Boeing',2,2070,80,6,239,47.3,'w2',0],
  ['A330-200',300,13450,871,80,6,3,3,18,3,'Airbus',3,2770,238,8,406,58.8,'w2',0],
  ['A330-300',350,11750,871,85,6,3,3,20,3,'Airbus',3,2770,264,8,440,63.7,'w2',0],
  ['A330-900',350,13600,871,85,6,3,2,20,3,'Airbus',4,2770,296,8,480,63.7,'w2',1],
  ['A350-900',360,15742,903,85,6,3,2,20,3,'Airbus',5,2600,317,9,440,66.8,'w2',1],
  ['777-200ER',370,13080,892,90,6,3,3,22,3,'Boeing',3,3380,306,9,440,63.7,'w2',0],
  ['777-300ER',440,13649,892,95,6,3,3,28,3,'Boeing',4,3050,375,10,550,73.9,'w2',0],
  ['787-10',390,11720,903,90,6,3,2,22,3,'Boeing',4,2800,338,9,440,68.3,'w2',1],
  ['747-400',500,13490,910,105,7,3,4,26,3,'Boeing',4,2955,265,10,660,70.7,'h4',0],
  ['747-8',540,14320,908,110,7,4,3,30,3,'Boeing',5,3100,418,10,605,76.3,'h4',0],
  ['A380-800',650,14800,903,120,7,4,3,24,3,'Airbus',6,3000,445,10,853,72.7,'d4',0],
  ['Fokker 100',105,3170,780,30,4,1,2,1.8,1,'Fokker',1,1621,20,5,122,35.5,'t2',0]];
// The first 14 took the place of invented types. Their old speeds and turnarounds keep the timetables of older saves intact.
const OLD_SPEED = [520,780,820,830,880,900,430,540,790,810,820,885,850,890], OLD_TURN = [25,40,50,60,90,105];
const CLASSES = ['Propeller','Regional jet','Narrow-body','Wide-body'];
const TIERS = [{n:'Local operator',at:0},{n:'Regional airline',at:150},{n:'National airline',at:700},{n:'Intercontinental',at:2500},{n:'Global carrier',at:7000}]; // standing, earned with reputation
const CURFEW = new Set('LHR ZRH FRA MUC SYD ADL DCA SAN HND ORY LGA BNE BER HAM YUL LCY ITM NRT SNA TSA WLG'.split(' '));
const QUIET = new Set([...CURFEW, ...'CDG AMS BRU ARN CPH VIE NRT KIX TPE HKG BOS JFK LAX SFO SEA YYZ YVR MEL AKL MAD BCN'.split(' ')]);
// Flights sell from three days ahead. Cheap ones go at once, dear ones wait for late buyers, and the change is sharp around the default price.
const SALE_DAYS = 3, saleSpeed = pr => .15+.7/(1+Math.exp((pr-1)*14));
const soldBy = (pr,ahead) => ahead<=0?1:ahead>SALE_DAYS?0:1-(1-saleSpeed(pr))**(SALE_DAYS+1-ahead); // share of the demand that has booked once the day 'ahead' days before departure is over
const saleShare = (pr,ahead) => soldBy(pr,ahead)-soldBy(pr,ahead+1);
const CARGO_RATE = 2, BUSINESS_RATE = 2.6; // times the economy fare, per tonne and per seat
const DEMAND_DAY = [1.05,.95,.95,1,1.1,.9,1.05], BUSINESS_DAY = [1.25,1.15,1.15,1.15,1.1,.4,.8];
let S = null; // the saved game

const hash = s => {let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>15;h=Math.imul(h,2246822519);return((h^h>>>13)>>>0)/4294967296};
const mod = (m, n=DAY) => ((m%n)+n)%n;
const hm = m => {m=mod(Math.round(m));return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const kmMemo = {}, km = (a,b) => kmMemo[a+b]??(kmMemo[a+b]=distance(a,b));
const distance = (a,b) => {const r=Math.PI/180,[,x1,y1]=C[a],[,x2,y2]=C[b],s=Math.sin((y2-y1)*r/2)**2+Math.cos(y1*r)*Math.cos(y2*r)*Math.sin((x2-x1)*r/2)**2;return Math.round(12742*Math.asin(Math.sqrt(Math.min(1,s))))};
const zone = a => ZONE[a]; // hours from UTC in standard time
const toLocal = (a,m) => mod(m+(zone(a)-zone(S.base))*60, WEEK);
const tier = () => TIERS.reduce((t,x,i)=>S.rep>=x.at?i:t,0);
const plane = id => S.fleet.find(p=>p.id===id);
const flightNo = no => S.code+' '+no;
const today = () => (S.day-1)%7;

// ---------- flight times ----------
const block = (t,d) => Math.round((d/TYPES[t][3]*60+25)/5)*5; // gate to gate at the best cruise speed
const cruise = (d,mins) => Math.round(d/((mins-25)/60));
function blockLimits(t,d){const b=block(t,d);return[Math.min(b,Math.ceil((d/(TYPES[t][3]*1.06)*60+25)/5)*5),Math.max(b,Math.floor((d/(TYPES[t][3]*.72)*60+25)/5)*5)]}
// A flight is {no,from,to,dep,px,svc,days:[7 x {ac,off,adj}]}: ac is the aircraft id or 0, off moves that day's departure, adj that day's arrival.
function leg(f,d,t){const x=f.days[d],dep=d*DAY+f.dep+x.off,b=block(t,km(f.from,f.to))+x.adj,arr=dep+b;return{f,no:f.no,d,from:f.from,to:f.to,dep,arr,ready:arr+TYPES[t][4]+restock(f.svc),b}}
function legsOf(id,draft){const t=plane(id).t,out=[];
  for(const f of flightsWith(draft))f.days.forEach((x,d)=>{if(x.ac===id)out.push(leg(f,d,t))});
  return out.sort((a,b)=>a.dep-b.dep)}
const flightsWith = draft => draft?[...S.flights.filter(f=>f.no!==draft.no),draft]:S.flights;

const sizeOf = a => Math.min(10,Math.round(3.2*Math.log2(1+C[a][3]))); // 0 to 10

// ---------- slots ----------
// Every airport hands out slots in 5-minute steps. Most are held by other airlines, so an hour can look open while single steps are full.
const STEPS = 288; // steps in a day
const units = a => {const p=C[a][3];return p>=15?14:p>=6?10:p>=2?8:p>=.3||FIRST.has(a)?6:3};
const closed = (a,h) => CURFEW.has(a)&&(h>=23||h<6);
const slotMemo = {};
// Slots that other airlines leave free, for every step of the week. Rivals that expand at an airport take some of them.
function leftOver(a){const press=S.press[a]||0,key=a+press;if(slotMemo[key])return slotMemo[key];
  const p=C[a][3],U=units(a),out=new Int8Array(7*STEPS);
  for(let i=0;i<STEPS;i++){const h=i/12|0,peak=(h>=6&&h<=9)||(h>=16&&h<=19),q=Math.min(.93,.15+p/22+(peak?.28:0))*(h<5||h===23?.45:h===5||h===22?.8:1),n=U*(1-q)**1.15*2*hash(a+i)-(hash(a+'p'+i)<press*.03?1:0);
    for(let d=0;d<7;d++)out[d*STEPS+i]=Math.max(0,Math.min(U,Math.floor(n+(hash(a+d+'.'+i)-.5)*.8)))}
  return slotMemo[key]=out}
const slotOf = (a,m) => {const l=toLocal(a,m),i=l/5|0;return{i,day:i/STEPS|0,step:i%STEPS,hour:(i%STEPS)/12|0}};
const useKey = (a,m) => a+slotOf(a,m).i;
function slotUse(skipNo){const use={};
  for(const f of S.flights)if(f.no!==skipNo)f.days.forEach((x,d)=>{const p=x.ac&&plane(x.ac);if(!p)return;const l=leg(f,d,p.t);
    for(const[a,m]of[[f.from,l.dep],[f.to,l.arr]]){const k=useKey(a,m);use[k]=(use[k]||0)+1}});
  return use}
const freeSlots = (a,i,use) => leftOver(a)[i]-(use[a+i]||0);
const stepLoad = (a,i,use) => Math.min(1,1-freeSlots(a,i,use)/units(a));
function hourLoad(a,day,h,use){let s=0,open=0;for(let k=0;k<12;k++){const i=day*STEPS+h*12+k;s+=stepLoad(a,i,use);if(freeSlots(a,i,use)>0)open++}return{load:s/12,open}}
// Share of all open hours' steps where you could still get a slot.
function openShare(a,use={}){let n=0,all=0;for(let i=0;i<7*STEPS;i++)if(!closed(a,(i%STEPS)/12|0)){all++;if(freeSlots(a,i,use)>0)n++}return n/all}
function nearestSlot(a,i,use){for(let k=1;k<=36;k++)for(const j of[i+k,i-k]){const q=mod(j,7*STEPS);if(!closed(a,(q%STEPS)/12|0)&&freeSlots(a,q,use)>0)return hm(q%STEPS*5)}return''}
// Slots you were given stay yours for as long as the flight keeps its times.
function stamp(f){const ctx={};f.days.forEach((x,d)=>{if(!x.ac){delete x.k;return}const r=check(f,d,x.ac,ctx[x.ac]=ctx[x.ac]||context(x.ac,f)),l=leg(f,d,plane(x.ac).t);if(!r.slotD&&!r.slotA&&!r.nightD&&!r.nightA&&!r.noiseD&&!r.noiseA)x.k=[l.dep,l.arr]})}

// ---------- checks ----------
const CHECKS = [['time','Time window'],['perf','Aircraft performance'],['route','Route restrictions'],['slotD','Departure slot'],['nightD','Night departure'],['noiseD','Noise limit, departure'],['slotA','Arrival slot'],['nightA','Night arrival'],['noiseA','Noise limit, arrival']];
// Market access is relaxed. Most countries are open; a few ask for a permit that you earn with reputation, and a station you already have keeps its rights.
const permitFor = country => {const h=hash(country+' permit');return h<.2?100+Math.round(h*70)*50:0};
const hasAccess = country => country===COUNTRY[S.base]||S.rep>=permitFor(country)||S.stations.some(a=>COUNTRY[a]===country);
// Airports this close to each other serve one city, so nobody flies between them. Hops to and between islands are real routes.
const ISLES = new Set('VQS CPX FUE ACE ZNZ KOI SOY FIE LSI ILY ISC RFP BOB HUH MOZ SAB EUX MQS MQC ZTH EFL CZM YYJ RTB PMV BVC SID BCD DGT TAG GSM ESD'.split(' '));
const sameCity = (a,b) => km(a,b)<70&&COUNTRY[a]===COUNTRY[b]&&!ISLES.has(a)&&!ISLES.has(b);
const FOREIGN_DOMESTIC = 2; // tier index from which you may fly inside another country
function routeRule(from,to){const home=COUNTRY[S.base];
  for(const a of[from,to])if(!hasAccess(COUNTRY[a]))return`${COUNTRY[a]} asks for a permit. You get it at ${permitFor(COUNTRY[a])} reputation and have ${Math.round(S.rep)}.`;
  if(from!==to&&sameCity(from,to))return`${C[from][0]} and ${C[to][0]} are ${km(from,to)} km apart and serve the same city, so nobody flies between them.`;
  if(COUNTRY[from]===COUNTRY[to]&&COUNTRY[from]!==home&&tier()<FOREIGN_DOMESTIC)return`Flights inside ${COUNTRY[from]} open at ${TIERS[FOREIGN_DOMESTIC].at} reputation.`;
  return''}
// Returns {time:'',perf:'',...}: an empty string means that check passed.
function check(f,d,id,ctx){const p=plane(id),T=TYPES[p.t],l=leg(f,d,p.t),dist=km(f.from,f.to),r={},[lo,hi]=blockLimits(p.t,dist);
  const others=ctx.legs,dayMin=f.dep+f.days[d].off;
  r.time=dayMin<0||dayMin>=DAY?'This offset moves the departure to another day.':'';
  if(!r.time)for(const o of others){if(o.no===f.no&&o.d===d)continue;
    for(const k of[-WEEK,0,WEEK])if(l.dep<o.ready+k&&o.dep+k<l.ready){r.time=`The aircraft is busy with ${flightNo(o.no)} from ${hm(o.dep)} until ${hm(o.ready)}.`;break}
    if(r.time)break}
  r.perf=dist>T[2]&&!f.old?`${dist} km is too far. This aircraft flies ${T[2]} km.`:l.b<lo||l.b>hi?`That needs ${cruise(dist,l.b)} km/h, which this aircraft can't cruise at.`:!f.old&&Math.min(RUNWAY[f.from],RUNWAY[f.to])<T[12]?(a=>`The ${T[0]} needs ${T[12]} m of runway and ${C[a][0]} has ${RUNWAY[a]} m.`)(RUNWAY[f.from]<RUNWAY[f.to]?f.from:f.to):'';
  r.route=routeRule(f.from,f.to);
  for(const[side,a,m,word]of[['D',f.from,l.dep,'leaves'],['A',f.to,l.arr,'arrives']]){const s=slotOf(a,m),at=hm(toLocal(a,m)),h=s.hour;
    const held=f.days[d].k&&f.days[d].k[side==='D'?0:1]===m,full=!held&&freeSlots(a,s.i,ctx.use)<1,near=full&&nearestSlot(a,s.i,ctx.use);
    r['slot'+side]=full?`${a} has no free slot at ${at} local.${near?` The nearest is ${near}.`:''}`:'';
    r['night'+side]=!held&&CURFEW.has(a)&&(h>=23||h<6)?`${a} is closed 23:00–06:00 and this ${word} at ${at} local.`:'';
    r['noise'+side]=!f.old&&!held&&T[7]>=3&&QUIET.has(a)&&(h>=21||h<7)?`${a} bans loud aircraft 21:00–07:00 and this ${word} at ${at} local.`:''}
  return r}
const context = (id,f) => ({use:slotUse(f.no),legs:legsOf(id,f)});
const failure = r => CHECKS.map(([k])=>r[k]).find(Boolean)||'';
// First problem with any day of a flight, for whichever aircraft flies it.
function flightProblem(f){const ctx={};
  for(let d=0;d<7;d++){const id=f.days[d].ac;if(!id)continue;const e=failure(check(f,d,id,ctx[id]=ctx[id]||context(id,f)));if(e)return`${DAYS[d]}: ${e}`}
  return''}
// Places where the aircraft would have to leave from an airport it isn't at.
function breaks(legs){return legs.map((l,i)=>{const prev=legs[(i+legs.length-1)%legs.length];return prev.to===l.from?null:{at:l,have:prev.to}}).filter(Boolean)}
// Earliest departure from f.dep onwards that passes on every chosen day, preferring times when the aircraft is already there.
// With pair set, only times that also leave room for a return flight within three hours of landing count.
function nextFree(f,id,pair){const ctx=context(id,f),others=ctx.legs.filter(l=>l.no!==f.no),days=[0,1,2,3,4,5,6].filter(d=>f.days[d].ac===id),t=plane(id).t;if(!days.length)return-1;
  let any=-1;const start=Math.ceil(f.dep/5)*5;
  const passes=(g,extra)=>{if(g.dep>=DAY)return false;const days=[0,1,2,3,4,5,6].filter(d=>g.days[d].ac===id);const use={...ctx.use};for(const l of extra)for(const[a,m]of[[l.from,l.dep],[l.to,l.arr]]){const key=useKey(a,m);use[key]=(use[key]||0)+1}
    const c={use,legs:[...others,...extra,...days.map(d=>leg(g,d,t))]};return days.every(d=>!failure(check(g,d,id,c)))};
  for(let k=0;k<288;k++){const g={...f,dep:mod(start+k*5)};if(!passes(g,[]))continue;
    if(pair){const out=days.map(d=>leg(g,d,t)),turn=mod(out[0].ready-days[0]*DAY),shift=out[0].ready-days[0]*DAY>=DAY?1:0;let ok=false;
      for(let j=0;j<37&&!ok;j++)ok=passes({...f,no:-1,from:f.to,to:f.from,dep:turn+j*5,days:f.days.map((x,d)=>({ac:f.days[(d+7-shift)%7].ac===id?id:0,off:0,adj:0}))},out);
      if(!ok)continue}
    if(any<0)any=g.dep;
    if(!others.length||days.every(d=>{const m=d*DAY+g.dep;let prev=others[others.length-1];for(const o of others)if(o.dep<m)prev=o;return prev.to===g.from}))return g.dep}
  return any}

// ---------- maintenance ----------
function upkeep(id,draft){const L=legsOf(id,draft);if(!L.length)return null;const T=TYPES[plane(id).t];let fly=0,idle=0;
  L.forEach((l,i)=>{fly+=l.b;const next=i+1<L.length?L[i+1].dep:L[0].dep+WEEK,gap=next-l.ready;if(gap>=60)idle+=gap});
  return{ratio:idle*(.7+contractor()[3]*.1)/(fly*T[5]/16*(1+Math.min(25,ageOf(plane(id)))*.015)),fly,idle}}

// ---------- cabins ----------
// A cabin is {y:{seat,n,extra},c:{seat,n,extra}}: seat model, number of seats, extra legroom in inches. Deck length is the limit.
const SEATS = {y:[['Slimline',28,3],['Classic',30,5],['Easy Chair',33,7]], // name, pitch in inches, comfort
  c:[['Lounge',36,5,2/3],['Lounge Long',44,7,2/3],['Nightbed',62,10,1/2]]}; // business seats also have a width factor
const abreast = t => TYPES[t][14];
const across = (t,c,seat) => c==='y'?abreast(t):Math.max(2,Math.round(abreast(t)*SEATS.c[seat][3]));
const deck = t => TYPES[t][1]/abreast(t)*30;
const classLength = (t,c,x) => x.n/across(t,c,x.seat)*(SEATS[c][x.seat][1]+x.extra);
const certified = t => TYPES[t][15];
const attendants = cab => Math.max(1,Math.ceil((cab.y.n+cab.c.n)/50))+(cab.c.n>12?1:0); // the legal minimum
const cabinLength = cab => classLength(cab.t,'y',cab.y)+classLength(cab.t,'c',cab.c)+(cab.crew||0)/abreast(cab.t)*30; // each extra attendant takes a seat
const fits = (t,c,seat,extra,free) => Math.max(0,Math.floor(free/(SEATS[c][seat][1]+extra)*across(t,c,seat)+1e-6));
function preset(t,i){const c={seat:0,extra:0,n:Math.floor(fits(t,'c',0,0,deck(t)*[0,.14,.34][i])/across(t,'c',0)+.5)*across(t,'c',0)},y={seat:1,extra:0,n:0};
  y.n=fits(t,'y',1,0,deck(t)-classLength(t,'c',c));return{id:i,t,name:['All economy','Standard','Business heavy'][i],y,c}}
const cabinsFor = t => [0,1,2].map(i=>preset(t,i)).concat(S?S.cabins.filter(c=>c.t===t):[]);
const cabinOf = p => cabinsFor(p.t).find(c=>c.id===p.cab)||preset(p.t,1);
const seats = p => {const c=cabinOf(p);return{y:c.y.n,c:c.c.n,k:TYPES[p.t][8]}};
function cabinProblem(cab){const L=cabinLength(cab);if(cab.y.n+cab.c.n<1)return'Add at least one seat.';if(L>deck(cab.t)+.01)return`The seats need ${Math.ceil(L)} inches and the deck has ${Math.floor(deck(cab.t))}.`;if(cab.y.n+cab.c.n>certified(cab.t))return`This aircraft is certified for ${certified(cab.t)} passengers.`;return''}
const clampTo = (n,a,b) => Math.max(a,Math.min(b,n));
// Comfort score against what passengers expect on a flight this long: 1 is neutral.
const comfort = (cab,c) => SEATS[c][cab[c].seat][2]+cab[c].extra*.4;
const comfortWanted = (c,d) => c==='y'?4.6+Math.min(2.4,d/5000):4.5+Math.min(5,d/2400);
const cabinAppeal = (cab,c,d) => clampTo(1+.07*(comfort(cab,c)-comfortWanted(c,d)),.6,1.35);

// ---------- service ----------
// Item: name, points, cost per passenger, restocking effort, shortest flight in km, classes that offer it.
const MENU = {
  drink:['Drinks',[['Water',0,0,0,0,'yc'],['Juice and soda',1,.6,1,0,'yc'],['Coffee cart',1.6,1.4,2,0,'yc'],['Beer and wine',2.2,4,3,0,'yc'],['Bar trolley with cocktails',3,11,5,0,'c']]],
  snack:['Snacks',[['Nothing',0,0,0,0,'yc'],['Pretzels',.6,.4,0,0,'yc'],['Baker’s pastry',1.2,1.6,1,0,'yc'],['Cheese and fruit box',2,4.5,2,0,'yc'],['Tasting plate',2.6,8,4,0,'c']]],
  meal:['Main meal',[['No meal',0,0,0,0,'yc'],['Filled roll',1.4,3.2,2,400,'yc'],['Salad bowl',2,5.5,3,700,'yc'],['Hot tray',3,8,5,1000,'yc'],['Two-course hot meal',3.8,14,7,1500,'yc'],['Chef’s menu',5,24,10,2500,'c']]],
  audio:['Entertainment',[['None',0,0,0,0,'yc'],['Earbuds and music',.6,.8,0,0,'yc'],['Headset and films',1.6,2.2,2,1200,'yc'],['Noise-cancelling headset',2.4,4.5,3,1200,'c']]],
  ware:['Tableware',[['Paper',0,.2,0,0,'yc'],['Reusable tray',.4,1.1,2,0,'yc'],['China and linen',1.2,4,5,0,'c']]],
  comfort:['Extras',[['None',0,0,0,0,'yc'],['Magazine',.3,.9,0,0,'yc'],['Pillow and blanket',.9,2,3,2000,'yc'],['Overnight kit',1.8,7,4,4000,'yc']]]};
const PARTS = Object.keys(MENU);
const PROFILE_DEFAULTS = [{id:0,name:'Light',y:[1,0,0,0,0,0],c:[2,1,0,0,0,0]},{id:1,name:'Standard',y:[1,1,0,1,0,0],c:[3,2,1,1,1,0]},{id:2,name:'Full service',y:[3,1,3,2,1,2],c:[4,3,4,3,2,3]}];
const profile = id => S.profiles.find(p=>p.id===id)||S.profiles[1]||S.profiles[0];
const served = (pr,c,d) => PARTS.map((k,i)=>MENU[k][1][pr[c][i]]).filter(x=>d>=x[4]);
const servicePoints = (pr,c,d) => served(pr,c,d).reduce((s,x)=>s+x[1],0);
const serviceCost = (pr,c,d=1e5) => served(pr,c,d).reduce((s,x)=>s+x[2],0);
const serviceWanted = (c,d) => c==='y'?Math.min(7.5,1+d/1100):Math.min(12,3.6+d/900);
const serviceAppeal = (pr,c,d) => clampTo(1+.06*(servicePoints(pr,c,d)-serviceWanted(c,d)),.7,1.3);
// Better service takes longer to load. The first 14 points of effort fit in the normal turnaround.
const restockOf = pr => {const e=['y','c'].reduce((s,c)=>s+served(pr,c,1e5).reduce((q,x)=>q+x[3],0),0);return e<6?-5:Math.max(0,Math.round((e-14)*.8/5)*5)};
const restock = id => restockOf(profile(id));

// ---------- maintenance contractors ----------
const GRADES = ['very poor','poor','fair','good','excellent'];
const CONTRACTORS = [['Harbour & Finch Engineering',3,3,3],['Boltwright',5,2,2],['Precision Nine',1,5,3],['Quickhangar',3,1,5],['Old Mill Aeroworks',4,4,1],['Lindqvist Technics',2,4,3],['Red Spanner Co.',4,2,3],['Nightshift Line Care',2,2,5]]; // name, price, quality, efficiency: 5 is best
const contractor = () => CONTRACTORS[S.contractor];

// ---------- product ratings and image ----------
// Every score runs from -5 to 5. Image is your name with passengers: it follows these factors slowly, week by week.
const score = x => clampTo(Math.round(x),-5,5);
const ageOf = p => Math.max(0,(S.day-(p.born??p.due))/365);
function imageFactors(p,c,d){const T=TYPES[p.t],cab=cabinOf(p),have=attendants(cab)+(cab.crew||0),people=cab.y.n+cab.c.n;
  return{space:c==='k'?null:score((comfort(cab,c)-comfortWanted(c,d))*1.7),type:score([d<900?0:-2,0,1,3][T[9]]+(T[3]>=880?1:0)),age:score(5-ageOf(p)*.7),cond:score((p.cond-72)/5.5),
    crew:c==='k'?null:score((have/(people/(c==='y'?42:32)+.35)-1)*7),mood:score((S.mood-50)/9)}}
const IMAGE_FACTORS = {space:'Seat space',type:'Aircraft type',age:'Aircraft age',cond:'Aircraft condition',crew:'Cabin crew',mood:'Staff mood'};
const mean = o => {const v=Object.values(o).filter(x=>x!==null);return v.reduce((s,x)=>s+x,0)/v.length};
function productFactors(f,p,c){const d=km(f.from,f.to),fare=fareOf(pairKey(f.from,f.to)),R=rival(f.from,f.to),paid=fare[c]/100*(c==='k'?1:f.px),k=c==='k';
  const o={price:score((1-paid/(R.n?R.price:1))*14),service:k?null:score((serviceAppeal(profile(f.svc),c,d)-1)*17),seats:k?null:score((cabinAppeal(cabinOf(p),c,d)-1)*15),airports:score((Math.min(sizeOf(f.from),sizeOf(f.to))-5)*.7),image:score((S.img[c]-50)/7)};
  const {price,...rest}=o;return{...o,overall:score(mean(rest)),value:score(mean(rest)+price*.6)}}
const PRODUCT_FACTORS = {price:'Price',service:'Onboard service',seats:'Seats',airports:'Airports',image:'Image',overall:'Product overall',value:'Value for money'};
const imageEffect = c => .7+S.img[c]*.006; // 1 when the image is 50
function moveImage(flown,missed,hours){const planes=Math.max(1,new Set(flown.map(f=>f.id)).size);
  S.mood=clampTo(S.mood+(clampTo(72-missed*6-Math.max(0,hours/planes-13)*9,5,90)-S.mood)*.12,0,100);if(!flown.length)return;
  for(const c of['y','c','k']){let t=0,n=0;for(const f of flown){const p=plane(f.id);if(c==='c'&&!f.sc)continue;t+=mean(imageFactors(p,c,km(f.from,f.to)));n++}if(n)S.img[c]+=(clampTo(50+t/n*10-missed*2,0,100)-S.img[c])*.07}}

// ---------- connections ----------
const minConnect = a => Math.round((28+sizeOf(a)*3)/5)*5; // minutes a passenger needs to change flights
const MAX_CONNECT = 360;
// Your own flights that passengers could change to or from. side is 'in' or 'out'.
function connections(f,side){const out={};f.days.forEach((x,d)=>{const p=x.ac&&plane(x.ac);if(!p)return;const l=leg(f,d,p.t);
  for(const g of S.flights){if(g.no===f.no||(side==='in'?g.to!==f.from||g.from===f.to:g.from!==f.to||g.to===f.from))continue;
    g.days.forEach((y,e)=>{const q=y.ac&&plane(y.ac);if(!q)return;const m=leg(g,e,q.t),gap=mod(side==='in'?l.dep-m.arr:m.dep-l.arr,WEEK);if(gap>720)return;const r=out[g.no]=out[g.no]||{g,gap,dep:m.dep,arr:m.arr,days:new Set};r.days.add(e);if(gap<r.gap)Object.assign(r,{gap,dep:m.dep,arr:m.arr})})}});
  return Object.values(out).sort((a,b)=>a.gap-b.gap)}
function sellConnections(ahead){const day=S.day+ahead,first=planned(day),abs=(x,n)=>x.l.dep-x.l.d*DAY+n*DAY,later={};
  for(const n of[0,1])for(const x of n?planned(day+1):first)(later[x.f.from]=later[x.f.from]||[]).push({x,dep:abs(x,n),day:day+n});
  for(const v of Object.values(later))v.sort((a,b)=>a.dep-b.dep);
  const room=(x,dy)=>{const b=S.book[bookKey(x.f.no,dy)]=S.book[bookKey(x.f.no,dy)]||{y:0,c:0,k:0,rev:0,share:0};return[b,x.seat.y-b.y]};
  for(const x of first){const land=abs(x,0)+x.l.b,seen=new Set,min=minConnect(x.f.to);
    for(const o of later[x.f.to]||[]){const gap=o.dep-land,to=o.x.f.to;if(gap<min||gap>MAX_CONNECT||to===x.f.from||seen.has(to))continue;seen.add(to);
      const from=x.f.from,d=km(from,to),d1=km(from,x.f.to),d2=km(x.f.to,to);if(d1+d2>d*1.5+250)continue;
      const[b1,r1]=room(x,day),[b2,r2]=room(o.x,o.day),p1=market(d1)*priceOf(x.f,day).y,p2=market(d2)*priceOf(o.x.f,o.day).y,pr=(p1+p2)/market(d);
      const n=Math.min(r1,r2,Math.floor(demand(from,to)*.3*saleShare(pr,ahead)/(1+rival(from,to).n*.6)*(1.2-gap/600)*pr**-2*imageEffect('y')+hash(from+to+x.f.no+day)));if(n<1)continue;
      b1.y+=n;b2.y+=n;b1.t=(b1.t||0)+n;b2.t=(b2.t||0)+n;b1.rev+=n*p1;b2.rev+=n*p2}}}

// ---------- stations ----------
const stationFlights = a => S.flights.reduce((n,f)=>n+(f.from===a?f.days.filter(x=>x.ac).length:0),0);
function openStation(a){if(a===S.base||S.stations.includes(a))return'';if(!hasAccess(COUNTRY[a]))return`${COUNTRY[a]} asks for a permit. You get it at ${permitFor(COUNTRY[a])} reputation.`;
  S.stations.push(a);addNews(a,`${S.name} opened a station at ${C[a][0]}.`);return''}

// ---------- market ----------
const pairKey = (a,b) => [a,b].sort().join('-');
function demand(a,b){const d=km(a,b);return sameCity(a,b)?0: Math.round(46*Math.sqrt(C[a][3]*C[b][3])*(d<250?.3:d<800?1.1:d<2500?.9:d<6000?.8:.65))}
const businessDemand = (a,b) => Math.round(demand(a,b)*.12);
const cargoDemand = (a,b) => Math.round(demand(a,b)*.15)/10;
// Rivals come and go. Each route has a few places for rival flights, and each place is open for some weeks and empty for others.
const rivalMemo = {};
function rivalPlaces(k,w){const x=S.rival[k]||{n:0,cut:0},mem=k+w+'|'+x.n+'|'+x.cut;if(rivalMemo[mem])return rivalMemo[mem];const[a,b]=k.split('-'),h=hash(k),D=demand(a,b),none=FIRST.has(a)&&FIRST.has(b)?.22:D<60?1:D<150?.75:D<400?.45:.15; // small markets often have no rivals
  const n=h<none?0:Math.max(1,Math.round(D/170*(.3+hash(k+'n')*.9))),places=D<60?0:n?Math.min(16,Math.ceil(n*1.3)):1,out=[],base=.92+hash(k+'p')*.2;
  for(let i=0;i<places;i++){const g=s=>hash(k+i+s),span=12+(g('span')*28|0),open=n?.6+g('open')*.42:.25;if(mod(w+(g('from')*span|0),span)/span>=open)continue;const e=Math.floor((w+g('e')*9)/(4+(g('q')*6|0)));out.push({i,f:base*(1+(hash(k+i+'f'+e)-.5)*.2)-x.cut})}
  if(x.n&&w>=(x.since??-99))for(let i=0;i<x.n;i++)out.push({i:places+i,f:base-x.cut});
  return rivalMemo[mem]={places:places+x.n,out}}
function rival(a,b,w=week()){const o=rivalPlaces(pairKey(a,b),w).out;return{n:o.length,price:o.length?+(o.reduce((s,x)=>s+x.f,0)/o.length).toFixed(2):1}}
// Rivals fly types that suit the distance and the size of the market.
const RIVAL_TYPES = [[700,['Twin Otter 400','ATR 42-600','ATR 72-600','Dash 8-400','E175','A320']],[5200,['CRJ900','E190','A220-300','A320','737-800','A321neo']],[1e9,['787-8','A330-900','787-9','A350-900','A350-1000']]].map(([d,l])=>[d,l.map(n=>TYPES.findIndex(T=>T[0]===n))]);
function rivalType(k,i,d,D){const l=RIVAL_TYPES.find(x=>d<x[0])[1],at=clampTo(Math.floor(Math.log2(Math.max(1,D/60))*l.length/6+(hash(k+i+'t')-.5)*2),0,l.length-1);let t=l[at];return TYPES[t][2]>=d?t:13}
const market = d => Math.round(5+4.6*Math.sqrt(d)+.012*d); // the default economy fare
const timeQ = h => h>=6&&h<10?1.35:h>=16&&h<20?1.3:h>=10&&h<16?1:h>=20&&h<23?.75:.35;

// Rival airlines are invented. Which of them flies a route, when and for how much follows from the route itself, so it stays the same between visits.
const AIRLINES = {
  'North America':['Bluebonnet Air','Northway','Copperline','Great Lakes Express','Pacific Crest'],'Central America':['Aero Quetzal','Tradewind','Costa Azul Air','Volcán'],'South America':['Andina Sur','Rio Branco Air','Pampa Jet','Condoro'],
  Europe:['Alpenflug','Meridian Air','Nordsjö','Vela Mare','Castellan','Baltic Arrow'],'Near East':['Saffron Air','Gulf Pearl','Silk Road Air','Monsoon Jet'],Africa:['Savanna Air','Baobab','Atlas & Nile','Cape Swift'],
  'East Asia':['Lantern Air','Jade Crane','Archipelago','Mikan Air','Southern Reef'],Oceania:['Coral Hop','Kōwhai Air','Tasman Link']};
const codeOf = n => {const w=n.replace(/[^A-Za-z ]/g,'').split(' ').filter(Boolean);return(w[1]?w[0][0]+w[1][0]:n.slice(0,2)).toUpperCase()};
function rivalFlights(from,to,w=week()){const k=pairKey(from,to),[a,b]=k.split('-'),{places,out:open}=rivalPlaces(k,w);if(!open.length)return[];const d=km(a,b),D=demand(a,b),out=[];
  const pool=[...new Set([...AIRLINES[REGION[COUNTRY[a]]],...AIRLINES[REGION[COUNTRY[b]]]])],who=hash(k+'who')*pool.length;
  for(const{i,f}of open){const name=pool[(who+(i>>1))%pool.length|0],t=rivalType(k,i,d,D),mins=block(t,d),dep=300+Math.round((1080*(i+hash(from+to+i))/places)/5)*5;
    out.push({i,name,t,f,no:codeOf(name)+' '+(100+(hash(k+i)*800|0)+(from===a?0:1)),from,to,dep,arr:dep+mins+(zone(to)-zone(from))*60,mins,price:Math.round(market(d)*f)})}
  return out.sort((x,y)=>x.dep-y.dep)} // dep and arr are local times at each airport
// Weekly departures by rival airline at one airport.
const atMemo = {};
function rivalsAt(a,w=week()){const mem=a+w+'|'+S.base+(S.press[a]||0);if(atMemo[mem])return atMemo[mem];const n={},to={};for(const b in C)if(b!==a&&demand(a,b)>=60)for(const f of rivalFlights(a,b,w)){n[f.name]=(n[f.name]||0)+7;(to[f.name]=to[f.name]||new Set).add(b)}
  return atMemo[mem]=Object.keys(n).map(name=>({name,n:n[name],to:[...to[name]]})).sort((x,y)=>y.n-x.n)}

// ---------- bookings ----------
const fareOf = key => S.fare[key]=S.fare[key]||{y:100,c:100,k:100};
const flying = (p,day) => p&&!p.paused&&p.due<=day;
// Every flight planned for one calendar day.
function planned(day){const d=(day-1)%7,out=[];for(const f of S.flights){const p=f.days[d].ac&&plane(f.days[d].ac);if(flying(p,day))out.push({f,p,l:leg(f,d,p.t),seat:seats(p)})}return out}
const bookKey = (no,day) => no+'@'+day;
// A flight's prices are fixed when it goes on sale, three days before it leaves. New prices reach the flights after that.
const firstOpenDay = () => S.day+(S.sold===S.day?4:3);
const priceOf = (f,day) => {const b=S.book[bookKey(f.no,day)],q=S.fare[pairKey(f.from,f.to)]||{y:100,c:100,k:100};return b&&b.fx||{y:q.y/100*f.px,c:q.c/100*f.px,k:q.k/100}};
// Automatic prices. A route follows the switch for all routes unless it has its own. After each change the game waits until flights
// sold at the new price have flown, then moves the price of each class a small step towards nearly full aircraft.
const isAuto = key => S.auto.routes[key]??S.auto.all;
const autoFrom = (key,from) => S.auto.log[key]={from,days:0,y:[0,0],c:[0,0],k:[0,0]}; // counts flights from that day on
const AUTO_MIN = 80, AUTO_MAX = 160;
const autoStep = load => load>=.98?5:load>=.94?2:load>=.8?0:load>=.6?-3:-5;
function autoPrices(flights){const seen=new Set;for(const f of flights){const key=pairKey(f.from,f.to);if(!isAuto(key))continue;const A=S.auto.log[key]||autoFrom(key,0);if(S.day<A.from)continue;
    if(!seen.has(key)){seen.add(key);A.days++}for(const c of['y','c','k']){A[c][0]+=f[c];A[c][1]+=f['s'+c]}}
  for(const key of seen){const A=S.auto.log[key];if(A.days<2)continue;const fare=fareOf(key);let moved=false;
    for(const c of['y','c','k']){const[sold,room]=A[c],was=fare[c],step=room?autoStep(sold/room):0;if(step)fare[c]=step>0?Math.max(was,Math.min(AUTO_MAX,was+step)):Math.min(was,Math.max(AUTO_MIN,was+step));if(fare[c]!==was)moved=true}
    autoFrom(key,moved?S.day+4:0)}}
// Sells one day's worth of bookings for flights leaving 0 to 3 days from now.
function sellDay(){for(let ahead=0;ahead<=SALE_DAYS;ahead++){const day=S.day+ahead,dow=(day-1)%7,groups={};
    for(const x of planned(day))(groups[x.f.from+x.f.to]=groups[x.f.from+x.f.to]||[]).push(x);
    for(const g of Object.values(groups)){const{from,to}=g[0].f,key=pairKey(from,to),R=rival(from,to),mk=market(km(from,to)),repF=.85+tier()*.08,rest=R.n*R.price**-3+.7;
      const D=demand(from,to)*DEMAND_DAY[dow],want={y:D,c:businessDemand(from,to)*BUSINESS_DAY[dow],k:cargoDemand(from,to)};let prev=-999;
      g.sort((a,b)=>a.l.dep-b.l.dep);
      for(const x of g){const t=toLocal(from,x.l.dep)%DAY,w=timeQ(t/60|0)*(x.l.dep-prev<120?.55:1)*repF*(.75+x.p.cond/400),dist=km(from,to),cab=cabinOf(x.p),pf=profile(x.f.svc),like=c=>serviceAppeal(pf,c,dist)*cabinAppeal(cab,c,dist)*imageEffect(c);prev=x.l.dep;
        x.pr=priceOf(x.f,day);x.w={y:w*like('y')*x.pr.y**-3,c:w*like('c')*x.pr.c**-2,k:w*imageEffect('k')*x.pr.k**-2}}
      for(const x of g){const id=bookKey(x.f.no,day),b=S.book[id]=S.book[id]||{y:0,c:0,k:0,rev:0,share:0};b.fx=x.pr;
        for(const[c,rate,el]of[['y',1,1.5],['c',BUSINESS_RATE,.7],['k',CARGO_RATE,.8]]){const total=g.reduce((s,q)=>s+q.w[c],0)+rest,luck=.92+hash(from+to+x.f.no+S.day+c+ahead)*.16;
          let n=want[c]*x.pr[c]**-el*Math.exp(-Math.max(0,x.pr[c]-1)*(c==='c'?1:2))*x.w[c]/total*luck*saleShare(x.pr[c],ahead);n=c==='k'?Math.round(n*10)/10:Math.floor(n+hash(x.f.no+c+day+ahead));
          n=Math.max(0,Math.min(n,x.seat[c]-b[c]));b[c]=Math.round((b[c]+n)*10)/10;b.rev+=n*mk*rate*x.pr[c];if(c==='k')b.cr=(b.cr||0)+n*mk*rate*x.pr[c];
          if(c==='y')b.share=(total-rest)/total}}}
    sellConnections(ahead)}}

// ---------- flying ----------
// The day runs on a clock. runTo sends off every flight that leaves before that minute; endDay adds the day up.
const nowAbs = () => (S.day-1)*DAY+S.clock;
const inAir = p => p.busy>nowAbs()&&!p.why;
function beginDay(){if(S.sold===S.day)return;S.sold=S.day;sellDay();S.now={flights:[],cancelled:[],done:[],list:planned(S.day).map(x=>x.f.no),moved:[]};for(const p of S.fleet)bringOver(p)}
// An aircraft that is not where its next flight leaves flies there empty, if it can get there in time. It waits when a flight from where it is comes first.
function bringOver(p,at=nowAbs()){if(!S.rescue||p.paused||p.due>S.day||p.why&&p.busy>at)return;const start=Math.max(at,p.busy),legs=legsOf(p.id),now=mod(start,WEEK),T=TYPES[p.t];
  const next=legs.map(l=>{const w=mod(l.dep-now,WEEK);return{l,wait:w||(S.now.done.includes(l.no)?WEEK:0)}}).sort((a,b)=>a.wait-b.wait);
  for(const{l,wait}of next){if(l.from===p.loc)return;const d=km(p.loc,l.from);if(d>T[2]||RUNWAY[l.from]<T[12]||block(p.t,d)+T[4]>wait)continue;const cost=ferryPrice(p,d);if(S.cash<cost)return;
    pay('refits',-cost,`Transfer flight, ${p.reg}`);(S.now.moved=S.now.moved||[]).push({reg:p.reg,from:p.loc,to:l.from});p.busy=start+block(p.t,d)+T[4];p.why='transfer';p.loc=l.from;return}}
function runTo(clock){beginDay();const d=today(),N=S.now,due=[];
  for(const x of planned(S.day)){const m=x.l.dep-d*DAY;if(m<clock&&N.list.includes(x.f.no)&&!N.done.includes(x.f.no))due.push({...x,m})}
  due.sort((a,b)=>a.m-b.m);for(const x of due){N.done.push(x.f.no);depart(x,d,N);bringOver(x.p,(S.day-1)*DAY+x.m)}
  S.clock=clock;bookLandings(nowAbs());return due.length}
function depart({f,p,l,m},d,N){const dep=(S.day-1)*DAY+m,fresh=S.day-(f.since||-9)<=1,stop=(why,quiet)=>{const b=S.book[bookKey(f.no,S.day)];if(b&&!quiet)pay('refunds',-40*(b.y+b.c),`${flightNo(f.no)} was cancelled`);N.cancelled.push({no:f.no,from:f.from,to:f.to,m,z:m+l.b,id:p.id,reg:p.reg,why,quiet:!!quiet})};
  if(m<S.clock)return stop('Its departure time had already passed when the plan changed.',true);
  if(dep<p.busy)return stop(p.why==='refit'?'The cabin was being refitted.':p.why==='transfer'?'The aircraft was on its transfer flight.':'The aircraft was still busy.',p.why);
  if(p.loc!==f.from)return stop(`The aircraft was in ${C[p.loc][0]}.`,fresh);
  const bad=failure(check(f,d,p.id,{use:slotUse(f.no),legs:[]}));if(bad)return stop(bad);
  if(p.cond<30)return stop('The aircraft is in too poor a condition to fly.');
  if(p.cond<60&&hash(p.reg+f.no+S.day)<(60-p.cond)/100*(1.6-contractor()[2]*.2))return stop('Technical fault: the aircraft needs more maintenance time.');
  p.loc=f.to;p.busy=dep+l.ready-l.dep;p.why='';
  const T=TYPES[p.t],seat=seats(p),b=S.book[bookKey(f.no,S.day)]||{y:0,c:0,k:0,rev:0,share:0},y=Math.min(b.y,seat.y),c=Math.min(b.c,seat.c),k=Math.min(b.k,seat.k);
  const cost=flightCosts(f,p,l,y,c,k),total=sumOf(cost),lines={tickets:b.rev-(b.cr||0),cargo:b.cr||0};for(const q in cost)lines[q]=-cost[q];
  S.air.push({z:dep+l.b,t:`${flightNo(f.no)} ${f.from}–${f.to}, ${y+c} passengers`,l:lines});
  N.flights.push({pr:Math.round(market(km(f.from,f.to))*priceOf(f,S.day).y),no:f.no,from:f.from,to:f.to,m,z:m+l.b,id:p.id,reg:p.reg,y,c,k,t:Math.min(b.t||0,y),sy:seat.y,sc:seat.c,sk:seat.k,rev:Math.round(b.rev),cr:Math.round(b.cr||0),share:b.share,profit:Math.round(b.rev-total)})}
const FIGURES = ['flights','missed','rev','cr','profit','seats','pax','transfer','sko','skt','ct','co','fko','fkt'];
function endDay(){const before=tier(),notes=[],{flights,cancelled}=S.now,routes={};let pax=0,profit=0,space=0,gain=0,hours=0;
  const w=(S.day-1)/7|0;if(!S.weeks[0]||S.weeks[0].w!==w){S.weeks.unshift({w,ap:[],...Object.fromEntries(FIGURES.map(k=>[k,0]))});S.weeks.length=Math.min(S.weeks.length,8);S.imgWas={...S.img}}const W=S.weeks[0];
  for(const f of flights){const sold=f.y+f.c,seat=f.sy+f.sc,d=km(f.from,f.to),key=pairKey(f.from,f.to),r=routes[key]=routes[key]||{sold:0,seats:0,profit:0,share:0,k:0,sk:0,fare:0};
    r.sold+=sold;r.seats+=seat;r.fare+=seat*f.pr;r.profit+=f.profit;r.share=Math.max(r.share,f.share);r.k+=f.k;r.sk+=f.sk;pax+=sold;space+=seat;profit+=f.profit;hours+=(f.z-f.m)/60;
    for(const[k,v]of Object.entries({flights:1,rev:f.rev,cr:f.cr,profit:f.profit,seats:seat,pax:sold,transfer:f.t,sko:seat*d,skt:sold*d,ct:f.sk,co:f.k,fko:f.sk*d,fkt:f.k*d}))W[k]+=v;
    for(const a of[f.from,f.to])if(!W.ap.includes(a))W.ap.push(a)}
  const load=space?pax/space:0,fail=cancelled.filter(x=>!x.quiet),missed=fail.length;W.missed+=missed;moveImage(flights,missed,hours);
  if(flights.length)gain=profit>0?Math.round(Math.sqrt(pax)*(.25+load)*.8):-Math.min(40,Math.round(5+Math.sqrt(-profit)/20));
  gain-=Math.min(20,missed*2);S.rep=Math.max(TIERS[before].at,S.rep+gain);S.gain=gain;S.last={day:S.day,flights,cancelled,routes,pax,profit,load};
  for(const[k,r]of Object.entries(routes)){const h=S.pairs[k]=S.pairs[k]||[];h.push({d:S.day,s:r.seats,p:Math.round(r.fare/r.seats),sold:r.sold,sh:Math.round(r.share*1000)/10,k:r.k,sk:r.sk});if(h.length>91)h.shift()}
  S.history=[...S.history,{day:S.day,pax,profit}].slice(-60);
  autoPrices(flights);
  const M=S.now.moved||[];if(M.length)notes.push(`${M[0].reg} flew empty from ${C[M[0].from][0]} to ${C[M[0].to][0]} for its next flight.${M.length>1?` ${M.length-1} more transfer flight${M.length>2?'s':''} that day.`:''}`);
  if(missed)notes.push(`${flightNo(fail[0].no)} ${missed>1?`and ${missed-1} more were`:'was'} cancelled. ${fail[0].why}`);
  for(const p of S.fleet){if(p.due>S.day)continue;const u=p.paused||!flights.some(f=>f.id===p.id)?null:upkeep(p.id),old=p.cond;p.cond=Math.round(10*Math.max(5,Math.min(100,p.cond+(!u?3:u.ratio<1?-(1-u.ratio)*12:Math.min(3,.5+(u.ratio-1)*3)*(.4+contractor()[2]*.2)))))/10;
    if(old>=60&&p.cond<60)notes.push(`${p.reg} is down to ${Math.round(p.cond)}% condition and may start missing flights. Give it more time on the ground.`)}
  for(const[k,r]of Object.entries(routes)){const x=S.rival[k]=S.rival[k]||{n:0,cut:0,hot:0},[a,b]=k.split('-'),name=C[a][0]+'–'+C[b][0];x.hot=r.share>.45?(x.hot||0)+1:0;
    if(x.hot>=8){x.hot=0;const add=(hash(k+S.day)<.5||!rival(a,b).n)&&x.n<6;if(!add&&x.cut>=.2)continue;if(add){x.n++;x.since=x.since??week();for(const q of[a,b])S.press[q]=Math.min(12,(S.press[q]||0)+1)}else x.cut+=.05;
      const all=rivalFlights(a,b),who=all.length?all[all.length-1].name:'A rival',text=add?`${who} added a flight on ${name}.`:`${who} cut its fares on ${name}.`;notes.push(text);addNews(a,text);addNews(b,text)}}
  for(const id in S.book)if(+id.split('@')[1]<=S.day)delete S.book[id];
  payWeek(notes);S.day++;S.clock=0;S.now=null;
  if((S.day-1)%7===0){for(const x of Object.values(S.rival)){if(x.cut)x.cut=Math.max(0,+(x.cut-.02).toFixed(2));if(x.n&&hash(S.day+'leave'+x.n+x.hot)<.2)x.n--}notes.push(...rivalNews())}
  for(const p of S.fleet)if(p.due===S.day)notes.push(`${p.reg}, your new ${TYPES[p.t][0]}, was delivered to ${C[p.loc][0]}.`);
  if(tier()>before)notes.unshift(`Your airline is now a ${TIERS[tier()].n}. A better standing sells more seats and gets you better loans.`);
  settle(notes);
  S.news=notes.slice(0,8)}
function flyDay(){if(S.closed)return;runTo(DAY);endDay()}
const addNews = (a,text) => {S.wire.unshift({day:S.day,a,text});S.wire.length=Math.min(S.wire.length,200)};

// ---------- airline ----------
const letters = n => String.fromCharCode(65+(n/676|0)%26,65+(n/26|0)%26,65+n%26);
function newPlane(t,cab=1,due=S.day){const id=S.nextId++;return{id,reg:'SB-'+letters(id-1),nick:'',t,cab,cond:100,loc:S.base,busy:0,why:'',due,born:due,paused:false,lease:null,loan:null}}
function newAirline(base,name,code){return{v:2,base,name,code,day:1,rep:0,fleet:[],flights:[],fare:{},rival:{},book:{},wire:[],used:[],cabins:[],profiles:JSON.parse(JSON.stringify(PROFILE_DEFAULTS)),contractor:0,hired:-99,clock:0,sold:0,now:null,press:{},stations:[],img:{y:50,c:50,k:50},imgWas:null,mood:60,weeks:[],notes:'',history:[],pairs:{},nextId:1,last:null,gain:0,cash:START_CASH,books:[],bank:[],air:[],low:0,closed:0,auto:{all:false,routes:{},log:{}},rescue:true,news:['Get your first aircraft, plan its week, then move time forward.']}}
// New aircraft come off each production line one at a time, behind other airlines' orders.
function deliveryDay(t){const wait=TYPES[t][11],queue=S.fleet.filter(p=>p.t===t&&p.due>S.day).map(p=>p.due),others=Math.round(hash(t+'line'+(S.day/7|0))*wait);
  return queue.length?Math.max(...queue)+wait:S.day+wait+others}
// Eight used aircraft a week: here today, but worn, and parked somewhere else. Rivals look too, and good offers go first.
function usedOffers(){const w=(S.day-1)/7|0,types=TYPES.map((x,i)=>i);
  return[0,1,2,3,4,5,6,7].map(i=>{const h=n=>hash('used'+S.base+w+'-'+i+n);const t=types[h('t')**1.6*types.length|0],f=.93+h('f')*.2,near=BY_SIZE.slice(0,500).filter(a=>a!==S.base&&RUNWAY[a]>=TYPES[t][12]&&km(S.base,a)<=TYPES[t][2]);
    return{id:w+'-'+i,t,f,good:f<.99,gone:f<.99?2+(h('g')*4|0):h('g')<.4?3+(h('g')*10|0):9,cond:55+(h('c')*35|0),loc:near.length?near[h('l')*near.length|0]:S.base}}).filter(o=>!S.used.includes(o.id)&&today()<o.gone)}
const nextNo = () => {const used=new Set(S.flights.map(f=>f.no));let n=1;while(used.has(n))n++;return n};
const emptyDays = (id=0) => DAYS.map(()=>({ac:id,off:0,adj:0}));
// Aircraft from before version 0.3.0 become real types. Arrival times stay as they were, and the flights keep their rights.
const oldBlock = (t,d) => Math.round((d/OLD_SPEED[t]*60+25)/5)*5;
function useRealAircraft(){if(S.real)return;S.real=true;for(const f of S.flights){f.old=true;f.days.forEach((x,d)=>{const p=x.ac&&plane(x.ac);if(!p)return;const D=km(f.from,f.to),b=block(p.t,D),[lo,hi]=blockLimits(p.t,D);x.adj=clampTo(oldBlock(p.t,D)+x.adj,lo,hi)-b;const l=leg(f,d,p.t);x.k=[l.dep,l.arr]})}
  S.cabins=S.cabins.filter(c=>!cabinProblem(c));S.book={};S.sold=S.clock?S.sold:0}
// Types that are no longer built come refurbished: six years old and a little worn.
function orderPlane(t,cab,due){const p=newPlane(t,cab,due);if(!TYPES[t][18]){p.born=due-2190;p.cond=92}return p}
// Before version 0.4.0 time zones were guessed from the map. Flights planned then keep their home times and their slots.
function useRealZones(){if(S.zones)return;S.zones=true;for(const f of S.flights)f.days.forEach((x,d)=>{const p=x.ac&&plane(x.ac);if(p){const l=leg(f,d,p.t);x.k=[l.dep,l.arr]}else delete x.k})}
// Saves from the first version held daily round trips. Turn each into two flight numbers flown every day.
function migrate(o){S=newAirline(o.base,'My airline','SB');Object.assign(S,{day:o.day,rep:o.rep,rival:o.rival||{},gain:o.gain||0});
  for(const[c,v]of Object.entries(o.fare||{}))S.fare[pairKey(o.base,c)]={y:v,c:v,k:100};
  for(const q of o.fleet){const p=newPlane(q.t,0);S.fleet.push(p);
    for(const r of q.trips){const b=oldBlock(q.t,km(S.base,r.to));
      S.flights.push({no:r.no,from:S.base,to:r.to,dep:mod(r.dep),px:1,svc:1,old:true,days:emptyDays(p.id)},{no:r.no+1,from:r.to,to:S.base,dep:mod(r.dep+b+OLD_TURN[q.t]),px:1,svc:1,old:true,days:emptyDays(p.id)})}}
  useRealAircraft();useRealZones();S.stations=[...new Set(S.flights.flatMap(f=>[f.from,f.to]))].filter(a=>a!==S.base);
  // Start each aircraft where its first flight of the day leaves from.
  for(const p of S.fleet){const l=legsOf(p.id)[0];if(l)p.loc=l.from}
  S.news=['Your airline moved to the new flight planner. Every round trip is now two flight numbers that you can edit by day.'];return S}
// A small type that suits the runway at home.
const starter = a => [0,14,15].find(t=>RUNWAY[a]>=TYPES[t][12])??-1;
const ORDERED = TYPES.map((T,i)=>i).sort((a,b)=>TYPES[a][1]-TYPES[b][1]);
let reachMemo=['',[]];
const BY_NAME = Object.keys(C).sort((a,b)=>C[a][0].localeCompare(C[b][0])), BY_SIZE = [...BY_NAME].sort((a,b)=>C[b][3]-C[a][3]);
const inReach = () => {const k=S.base;if(reachMemo[0]!==k)reachMemo=[k,BY_NAME.filter(a=>a!==S.base)];return reachMemo[1]};
const reachable = () => {const open={};return inReach().filter(a=>open[COUNTRY[a]]??(open[COUNTRY[a]]=hasAccess(COUNTRY[a])))};
