// Money: prices, leases, loans, salaries, bills and the accounts. Everything that moves cash goes through post().
const START_CASH = 10e6, LEASE_RATE = .005, DEPOSIT_WEEKS = 10, MIN_TERM = 14, LOAN_WEEKS = 104, DOWN = .1, DEALER = .92, GRACE = 14; // GRACE: days below zero before the airline closes
const week = (day=S.day) => Math.floor((day-1)/7);
const ACCOUNTS = {tickets:'Passenger tickets',cargo:'Cargo',fuel:'Fuel',landing:'Landing fees',atc:'Air traffic control',pax:'Passenger handling',ramp:'Aircraft handling',freight:'Cargo handling',service:'Onboard service',upkeep:'Maintenance',refunds:'Payments for cancelled flights',salaries:'Salaries',lease:'Aircraft leases',stations:'Unused stations',interest:'Loan interest',refits:'Cabins and transfer flights',planes:'Aircraft bought',sales:'Aircraft sold',deposits:'Lease deposits',loan:'Loans taken and repaid'};
const RUNNING = Object.keys(ACCOUNTS).slice(0,16), CAPITAL = Object.keys(ACCOUNTS).slice(16);
const sumOf = o => Object.values(o).reduce((s,x)=>s+x,0);
// Books one item: a flight, a bill or a purchase. lines holds an amount for each account. The bank statement keeps the last 300 items.
function post(text,lines,minute=S.clock){const l={};for(const k in lines){const n=Math.round(lines[k]);if(n)l[k]=n}if(!Object.keys(l).length)return;const w=week();
  if(!S.books[0]||S.books[0].w!==w){S.books.unshift({w});S.books.length=Math.min(S.books.length,26)}
  for(const k in l)S.books[0][k]=(S.books[0][k]||0)+l[k];S.cash+=sumOf(l);S.bank.unshift({d:S.day,m:minute,t:text,l,b:S.cash});if(S.bank.length>300)S.bank.length=300}
const pay = (kind,amount,text=ACCOUNTS[kind]) => post(text,{[kind]:amount});
const running = b => RUNNING.reduce((s,k)=>s+(b[k]||0),0);

// ---------- aircraft prices ----------
const newPrice = t => TYPES[t][13]*.45e6; // airlines pay well under list price
const worth = (t,years,cond) => newPrice(t)*Math.max(.1,.93**years)*(.55+.45*cond/100);
const planeValue = p => worth(p.t,ageOf(p),p.cond);
const orderPrice = (t,n=1) => Math.round((TYPES[t][18]?newPrice(t):worth(t,6,92))*(n>=10?.97:n>=5?.985:n>=3?.99:1));
const usedPrice = o => Math.round(worth(o.t,usedAge(o),o.cond)*o.f);
const usedAge = o => 3+(90-o.cond)*.35;
const leaseOf = price => ({rate:Math.round(price*LEASE_RATE),dep:Math.round(price*LEASE_RATE*DEPOSIT_WEEKS)});
// Weekly interest falls as your standing grows. Equal payments clear the loan in two years.
const loanRate = () => .0035-.0003*tier();
const loanOf = price => {const bal=Math.round(price*(1-DOWN)),rate=loanRate();return{bal,rate,pay:Math.round(bal*rate/(1-(1+rate)**-LOAN_WEEKS)),down:price-bal}};
const debt = () => S.fleet.reduce((s,p)=>s+(p.loan?p.loan.bal:0),0);
const deposits = () => S.fleet.reduce((s,p)=>s+(p.lease?p.lease.dep:0),0);
const owned = () => S.fleet.filter(p=>!p.lease).reduce((s,p)=>s+planeValue(p),0);
const equity = () => S.cash+deposits()+owned()-debt();
const creditLimit = () => Math.max(0,Math.round(equity()*(4+tier()*.5)/1e5)*1e5);
const HOWS = {lease:'Lease',loan:'Loan',buy:'Buy'};
const upfront = (price,how) => how==='buy'?price:how==='loan'?loanOf(price).down:leaseOf(price).dep;
// Returns why you can't get these aircraft, or '' when you can.
function afford(price,how,n=1){const need=upfront(price,how)*n;if(S.cash<need)return`You need ${money(need)} and have ${money(S.cash)}.`;
  if(how==='loan'&&debt()+loanOf(price).bal*n>creditLimit())return`The lenders say no. They lend you up to ${money(creditLimit())} in all and you would owe ${money(debt()+loanOf(price).bal*n)}.`;return''}
// A contract starts on delivery day, and its bills come every seven days after that.
function payPlane(p,price,how){const what=`${TYPES[p.t][0]} ${p.reg}`,from=Math.max(S.day,p.due);if(how==='lease'){p.lease={...leaseOf(price),from};return pay('deposits',-p.lease.dep,`Lease deposit, ${what}`)}
  if(how==='loan'){const l=loanOf(price);p.loan={bal:l.bal,rate:l.rate,pay:l.pay,from};return post(`Bought with a loan, ${what}`,{planes:-price,loan:l.bal})}
  pay('planes',-price,`Bought, ${what}`)}
const buyoutPrice = p => Math.max(0,Math.round(planeValue(p)-p.lease.dep));
function buyOut(p){const c=buyoutPrice(p);if(S.cash<c)return`You need ${money(c)} and have ${money(S.cash)}.`;post(`Bought out of its lease, ${p.reg}`,{planes:-c-p.lease.dep,deposits:p.lease.dep});p.lease=null;return''}
function repay(p,amount){const n=Math.min(Math.round(amount),p.loan.bal);if(S.cash<n)return`You need ${money(n)} and have ${money(S.cash)}.`;pay('loan',-n,`Early repayment, ${p.reg}`);p.loan.bal-=n;if(p.loan.bal<1)p.loan=null;return''}
// What you get when an aircraft goes: the whole deposit, or its value less a dealer's cut and any loan.
const exitCash = p => Math.round(p.lease?p.lease.dep:planeValue(p)*DEALER-(p.loan?p.loan.bal:0));
function exitProblem(p){if(p.lease&&S.day<p.lease.from+MIN_TERM)return`The lease runs for at least two weeks. You can return it from day ${p.lease.from+MIN_TERM}.`;const n=exitCash(p);return n<0&&S.cash+n<0?`Its loan is bigger than its price. You need ${money(-n)} to clear it.`:''}
function letGo(p){if(p.lease)pay('deposits',p.lease.dep,`Lease ended, ${p.reg}`);else post(`Sold, ${p.reg}`,{sales:planeValue(p)*DEALER,loan:p.loan?-p.loan.bal:0})}
const refitPrice = (t,cab) => {const c=cabinsFor(t).find(c=>c.id===cab);return c?Math.round(8000+c.y.n*650+c.c.n*2400):0};
const ferryPrice = (p,d) => Math.round(fuelFor(p,d,0)*FUEL_PRICE+landingFee(p.t,S.base,d)+300*bulk(p.t));

// ---------- staff ----------
// Pay follows the average where you are based. Pilots of bigger aircraft earn more.
const WAGES = {'North America':1,Oceania:1,Europe:.95,'East Asia':.85,'Near East':.8,'South America':.75,'Central America':.75,Africa:.7};
const JOBS = {pilots:'Pilots',cabin:'Cabin crew',ground:'Ground staff'};
const pilotsFor = t => TYPES[t][1]<20?5:TYPES[t][9]===3?12:8;
const pilotPay = t => 800+5.4*TYPES[t][1];
function staff(){const f=WAGES[REGION[COUNTRY[S.base]]]||.8,o={pilots:{n:0,pay:0},cabin:{n:0,pay:0},ground:{n:0,pay:0}},here=S.fleet.filter(p=>p.due<=S.day);if(!here.length)return o;
  for(const p of here){const cab=cabinOf(p),n=pilotsFor(p.t),c=cab.y.n+cab.c.n<20?0:(attendants(cab)+(cab.crew||0))*4;o.pilots.n+=n;o.pilots.pay+=n*pilotPay(p.t)*f;o.cabin.n+=c;o.cabin.pay+=c*410*f}
  const legs=S.flights.reduce((s,x)=>s+x.days.reduce((q,y)=>{const p=y.ac&&plane(y.ac);return q+(p&&p.due<=S.day&&!p.paused?Math.min(1.6,.3+TYPES[p.t][1]/170):0)},0),0);
  o.ground.n=Math.round(8+here.length*2+legs*.55);o.ground.pay=o.ground.n*690*f;return o}

// ---------- bills ----------
const idleStation = a => !S.flights.some(f=>f.from===a||f.to===a);
const stationFee = a => idleStation(a)?500+150*sizeOf(a):0; // a station with flights is run by your ground staff
const sundayBills = () => ({salaries:sumOf(Object.values(staff()).map(x=>x.pay)),stations:S.stations.reduce((s,a)=>s+stationFee(a),0)});
// The weekly cost of everything that is due even when nothing flies.
const weeklyBills = () => ({...sundayBills(),lease:S.fleet.reduce((s,p)=>s+(p.lease&&p.due<=S.day?p.lease.rate:0),0),interest:S.fleet.reduce((s,p)=>s+(p.loan?p.loan.bal*p.loan.rate:0),0)});
const isDue = (c,day) => c&&day>c.from&&(day-c.from)%7===0;
function planeBill(p){if(p.lease)return{text:`Lease, ${TYPES[p.t][0]} ${p.reg}`,lines:{lease:-p.lease.rate}};const L=p.loan,i=Math.round(L.bal*L.rate),n=Math.min(L.bal,L.pay-i);return{text:`Loan payment, ${TYPES[p.t][0]} ${p.reg}`,lines:{interest:-i,loan:-n}}}
// Bills that fall due in the next days, oldest first. Salaries go out as Sunday ends, aircraft bills as their day begins.
function upcoming(days){const out=[];for(let k=0;k<=days;k++){const day=S.day+k;if(k)for(const p of S.fleet)if(isDue(p.lease||p.loan,day)){const b=planeBill(p);out.push({day,t:0,text:b.text,amount:sumOf(b.lines)})}
    if((day-1)%7===6&&k<days){const b=sundayBills();for(const q in b)if(b[q])out.push({day,t:1439,text:ACCOUNTS[q],amount:-Math.round(b[q])})}}
  return out}
// What must be paid before you could act again if you skip to tomorrow.
const dueTonight = () => -upcoming(1).reduce((s,x)=>s+x.amount,0)-Math.max(0,S.last?S.last.profit:0); // less what a normal day earns

// ---------- what a flight costs ----------
const FUEL_PRICE = .35, SERVE = 6.2; // dollars per liter, and per passenger for loading and serving
const bulk = t => (TYPES[t][1]+15)/135; // 1 for an A220-100
const ageCost = p => 1+Math.min(25,ageOf(p))*.01;
// Taking off and climbing burns a lot, however short the flight. Older designs and older aircraft burn more.
const fuelFor = (p,d,load,speed=1) => (1950*bulk(p.t)**1.2+3*bulk(p.t)*d*(.6+.4*speed*speed))*(TYPES[p.t][18]?1:1.1)*ageCost(p)*(.8+.25*load);
const landingFee = (t,a,d) => (d<380?560+3.3*d:1814+(d-380)*.15)*bulk(t)**.95*(.6+.05*sizeOf(a));
const flightCosts = (f,p,l,y,c,k) => costsAt(f,p,l,y,c,k,km(f.from,f.to));
function costsAt(f,p,l,y,c,k,d){const T=TYPES[p.t],B=bulk(p.t),hours=l.b/60,pf=profile(f.svc),s=seats(p);
  return{fuel:fuelFor(p,d,(y+c)/Math.max(1,s.y+s.c),cruise(d,l.b)/T[3])*FUEL_PRICE,landing:landingFee(p.t,f.to,d),atc:.57*d*Math.sqrt(B),pax:11*(y+c),ramp:280*B**.8,freight:100*k,service:y*(SERVE+serviceCost(pf,'y',d))+c*(SERVE+serviceCost(pf,'c',d)),
    upkeep:(400+690*hours)*B*(1+Math.min(25,ageOf(p))*.03)*(1.3-contractor()[1]*.1)}}
// Tickets and costs reach the bank when the flight lands.
function bookLandings(now){if(!S.air.length)return;const down=S.air.filter(x=>x.z<=now).sort((a,b)=>a.z-b.z);if(!down.length)return;S.air=S.air.filter(x=>x.z>now);for(const x of down)post(x.t,x.l,mod(x.z))}

// ---------- the end of the day ----------
function payWeek(notes){if(today()!==6)return;const b=sundayBills();for(const k in b)pay(k,-b[k]);if(sumOf(b))notes.push(`Salaries and stations for the week: ${money(sumOf(b))}.`)}
function settle(notes){let n=0,sum=0;for(const p of S.fleet)if(isDue(p.lease||p.loan,S.day)){const b=planeBill(p);post(b.text,b.lines);n++;sum-=sumOf(b.lines);if(p.loan){p.loan.bal+=b.lines.loan;if(p.loan.bal<1){p.loan=null;notes.push(`${p.reg} is paid off. It is all yours.`)}}}
  if(n)notes.push(`Lease and loan bills today: ${money(sum)}.`);
  if(S.cash<0){S.low=(S.low||0)+1;if(S.low>=GRACE){S.closed=S.day;notes.unshift('The airline ran out of money and has closed.')}else notes.unshift(`You are ${money(-S.cash)} below zero. The airline closes in ${GRACE-S.low} day${GRACE-S.low===1?'':'s'} unless you get back above it. Return a lease or sell an aircraft.`)}else S.low=0;
  const h=S.history[S.history.length-1];if(h){h.cash=S.cash;h.eq=Math.round(equity())}}
// Airlines from before version 0.5.0 had endless money. They keep their aircraft, fully paid, and get starting cash.
function useRealMoney(){if(S.cash!==null&&S.cash!==undefined)return;Object.assign(S,{cash:START_CASH,books:[],bank:[],air:[]});for(const p of S.fleet){p.lease=null;p.loan=null}
  S.news=[`Skyledger now has real money. You start with ${money(S.cash)} and own all your aircraft. Salaries are due every Sunday.`,...(S.news||[])].slice(0,6)}
// Each rating is 0 to 10.
function financeRatings(){const bills=sumOf(weeklyBills()),B=S.books.slice(0,4),rev=B.reduce((s,b)=>s+(b.tickets||0)+(b.cargo||0),0);if(!rev)return null;const D=debt(),E=equity(),H=S.history.filter(h=>h.eq!==undefined),old=H[Math.max(0,H.length-28)];
  return{'Cash in hand':S.cash<0?0:Math.min(10,S.cash/Math.max(1,bills)*1.6),'Debt':E<=0?0:10-Math.min(10,D/E*2.4),'Margin after all bills':3+B.reduce((s,b)=>s+running(b),0)/rev*35,'Growth in value':old&&old.eq>0?5+(E/old.eq-1)*30:5}}

// ---------- markets ----------
// Past and present weeks of one route, both directions. Rival flights follow from the route and the week, so history stays the same.
const RIVAL_SEATS = {y:.86,c:.1};
function rivalSold(r,D,n,day,mine=0){const want=D*(1-mine)*DEMAND_DAY[mod(day-1,7)]*n/(n+.7)/n*(.75+hash(r.no+day)*.5)*r.f**-1.2;const T=TYPES[r.t],y=T[1]*RIVAL_SEATS.y|0,c=T[1]*RIVAL_SEATS.c|0;
  return{sy:y,sc:c,sk:T[8],y:want,c:want*.12*BUSINESS_DAY[mod(day-1,7)],k:want*.015}}
const marketMemo = {};
function marketWeek(key,w){const[a,b]=key.split('-'),x=S.rival[key]||{},now=week(),mem=key+w+'|'+S.base+S.code+(x.n||0)+(x.cut||0)+(w>=now-1?S.day:'');if(marketMemo[mem])return marketMemo[mem];
  const own=(S.pairs[key]||[]).filter(h=>week(h.d)===w),days=w===now?Math.max(1,(S.day-1)%7):7,sum=k=>own.reduce((s,h)=>s+(h[k]||0),0),D=demand(a,b),list=rivalFlights(a,b,w),n=list.length,by={};let seats=sum('s'),fares=own.reduce((s,h)=>s+h.p*h.s,0);
  const mine=Math.min(.9,sum('sold')/Math.max(1,2*days*D));
  for(const r of list)for(let d=1;d<=days;d++){const q=rivalSold(r,D,n,w*7+d,mine),o=by[r.name]=by[r.name]||{p:0,k:0};o.p+=2*(Math.min(q.sy,q.y)+Math.min(q.sc,q.c));o.k+=2*Math.min(q.sk,q.k);seats+=2*(q.sy+q.sc);fares+=2*(q.sy+q.sc)*r.price}
  if(own.length)by['*']={p:sum('sold'),k:sum('k')};
  return marketMemo[mem]={seats:Math.round(seats/days*7),fare:seats?fares/seats:0,by}}
// Rows of [name, share, change in points, place, change in places], biggest first.
function shareRows(now,was,k){const rank=o=>{const t=Object.values(o).reduce((s,x)=>s+x[k],0);return Object.entries(o).filter(([,x])=>x[k]>0).map(([n,x])=>[n,100*x[k]/t]).sort((x,y)=>y[1]-x[1])},A=rank(now),B=rank(was);
  return A.map(([n,v],i)=>{const j=B.findIndex(x=>x[0]===n);return{n,v,d:j<0?null:v-B[j][1],i:i+1,j:j<0?null:j-i}})}
// What changed on your routes since last week.
function rivalNews(){const w=week(),out=[];for(const k of new Set(S.flights.map(f=>pairKey(f.from,f.to)))){const[a,b]=k.split('-'),now=rivalFlights(a,b,w),was=rivalFlights(a,b,w-1),name=C[a][0]+'–'+C[b][0],say=t=>{out.push(t);addNews(a,t);addNews(b,t)};
    for(const r of now)if(!was.some(q=>q.i===r.i))say(`${r.name} started a flight on ${name}.`);for(const r of was)if(!now.some(q=>q.i===r.i))say(`${r.name} dropped a flight on ${name}.`);
    const p=now.find(r=>{const q=was.find(q=>q.i===r.i);return q&&Math.abs(r.price/q.price-1)>.045});if(p){const q=was.find(q=>q.i===p.i);say(`${p.name} ${p.price>q.price?'raised':'cut'} its fare on ${name} to ${money(p.price)}.`)}}
  return out}
