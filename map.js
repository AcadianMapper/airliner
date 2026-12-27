// The world map: pan, zoom, your routes, and clickable airports.
let LAND=null,mapState=null;
// Small airports appear as you zoom in.
const shownAt = (a,z) => C[a][3]>=(z<1.6?2:z<3?1:z<5?.4:z<8?.15:0);
// Flights in the air right now, including those that left before midnight.
const airborne=()=>[...(S.now?S.now.flights:[]),...(S.last?S.last.flights.map(f=>({...f,m:f.m-DAY,z:f.z-DAY})):[])].filter(f=>S.clock>=f.m&&S.clock<f.z);
function startMap(cv,onPick){
  const ctx=cv.getContext('2d'),m=mapState=mapState||{view:{x:0,y:0,z:1},to:{x:0,y:0,z:1},fitted:''};let proj,land,W=0,H=0,raf=0,moved=0,pts=new Map,gap=0;
  function size(){const w=cv.clientWidth,h=Math.round(w*(w<600?.75:.46));if(!w||!LAND)return false;W=w;H=h;const q=Math.min(2,devicePixelRatio||1);cv.width=W*q;cv.height=H*q;cv.style.height=H+'px';
    proj=d3.geoEquirectangular().rotate([-20,0]).precision(.05).scale(W/6.2832).translate([W/2,H/2]);land=new Path2D(d3.geoPath(proj)(LAND));return true}
  const flat=a=>proj([C[a][1],C[a][2]]),scr=a=>{const p=flat(a);return[p[0]*m.view.z+m.view.x,p[1]*m.view.z+m.view.y]};
  function draw(){if(!S||!proj||!cv.isConnected)return;const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim(),q=cv.width/W,V=m.view;
    ctx.setTransform(q,0,0,q,0,0);ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(V.x,V.y);ctx.scale(V.z,V.z);ctx.fillStyle=v('--land');ctx.strokeStyle=v('--line');ctx.lineWidth=1/V.z;ctx.fill(land);ctx.stroke(land);
    const path=d3.geoPath(proj,ctx),pairs=new Set(S.flights.map(f=>pairKey(f.from,f.to))),used=new Set(S.flights.flatMap(f=>[f.from,f.to]));
    for(const k of pairs){const[a,b]=k.split('-'),r=S.last&&S.last.routes[k];ctx.beginPath();path({type:'LineString',coordinates:[[C[a][1],C[a][2]],[C[b][1],C[b][2]]]});ctx.strokeStyle=r&&r.profit<0?v('--bad'):'#5b9bd5';ctx.lineWidth=2/V.z;ctx.stroke()}
    ctx.restore();const open=new Set(reachable());ctx.font="600 13px 'Barlow Semi Condensed',system-ui";ctx.textAlign='center';
    const boxes=[],order=[S.base,...[...used].filter(a=>a!==S.base),...BY_SIZE.filter(a=>a!==S.base&&!used.has(a)&&shownAt(a,V.z))];for(const a of order){const[x,y]=scr(a);if(x<0||y<0||x>W||y>H)continue;const on=used.has(a)||a===S.base;
      ctx.globalAlpha=on||open.has(a)?1:.2;ctx.fillStyle=on?v('--acc'):v('--ink');ctx.beginPath();ctx.arc(x,y,a===S.base?6:on?4.5:C[a][3]<1?1.8:2.5,0,7);ctx.fill();
      if(on||open.has(a)&&V.z>(C[a][3]>5?2.5:C[a][3]>=1?5:9)){if(boxes.some(b=>Math.abs(b[0]-x)<27&&Math.abs(b[1]-y)<13))continue;boxes.push([x,y]);ctx.fillStyle=v('--ink');ctx.fillText(a,x,y-8)}}ctx.globalAlpha=1;
    for(const f of airborne()){const u=(S.clock-f.m)/(f.z-f.m),g=d3.geoInterpolate([C[f.from][1],C[f.from][2]],[C[f.to][1],C[f.to][2]]),at=u=>{const p=proj(g(u));return[p[0]*V.z+V.x,p[1]*V.z+V.y]},[x,y]=at(u),[x2,y2]=at(Math.min(1,u+.01)),[x1,y1]=at(Math.max(0,u-.01));
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y2-y1,x2-x1));ctx.fillStyle=v('--hot');ctx.strokeStyle=v('--ink');ctx.lineWidth=1;ctx.beginPath();for(const[a,b]of[[10,0],[3,2],[-2,9],[-4,9],[-2,2],[-7,1.5],[-9,4],[-10,4],[-9,0],[-10,-4],[-9,-4],[-7,-1.5],[-2,-2],[-4,-9],[-2,-9],[3,-2]])ctx.lineTo(a,b);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}
  const clamp=o=>{o.z=Math.max(1,Math.min(40,o.z));o.x=Math.min(0,Math.max(W*(1-o.z),o.x));o.y=Math.min(0,Math.max(H*(1-o.z),o.y))};
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function anim(){raf=0;let done=true;for(const k of['x','y','z']){m.view[k]+=(m.to[k]-m.view[k])*(still?1:.22);if(Math.abs(m.to[k]-m.view[k])>.02)done=false;else m.view[k]=m.to[k]}draw();if(!done)raf=requestAnimationFrame(anim)}
  const go=()=>{clamp(m.to);raf=raf||requestAnimationFrame(anim)};
  function zoom(f,x=W/2,y=H/2){const z=Math.max(1,Math.min(40,m.to.z*f)),k=z/m.to.z;m.to={z,x:x-(x-m.to.x)*k,y:y-(y-m.to.y)*k};go()}
  function fit(){const used=S.flights.flatMap(f=>[f.from,f.to]),ap=[S.base,...(used.length?used:reachable())].map(flat),xs=ap.map(p=>p[0]),ys=ap.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),z=Math.max(1,Math.min(10,.82*Math.min(W/(x1-x0+1),H/(y1-y0+1))));
    m.to={z,x:W/2-(x0+x1)/2*z,y:H/2-(y0+y1)/2*z};go()}
  const at=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  cv.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0018),...at(e))};
  cv.onpointerdown=e=>{if(!pts.size)moved=0;pts.set(e.pointerId,at(e));gap=0;cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{const was=pts.get(e.pointerId);if(!was)return;const p=at(e);pts.set(e.pointerId,p);
    if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)zoom(d/gap,(a[0]+b[0])/2,(a[1]+b[1])/2);gap=d;moved=99;return}
    const x=p[0]-was[0],y=p[1]-was[1];moved+=Math.hypot(x,y);m.to.x+=x;m.to.y+=y;clamp(m.to);m.view={...m.to};draw()};
  cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);gap=0;if(moved>5||e.type!=='pointerup')return;const[x,y]=at(e);let best,bd=16;const mine=new Set([S.base,...S.flights.flatMap(f=>[f.from,f.to])]);for(const a in C){if(!mine.has(a)&&!shownAt(a,m.view.z))continue;const p=scr(a),d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=a}}if(best)onPick(best)};
  if(size()){const key=S.base+W;if(m.fitted!==key){m.fitted=key;m.view={x:0,y:0,z:1};m.to={...m.view};fit()}else draw()}
  return{zoom,fit,draw,resize(){if(cv.isConnected&&cv.clientWidth!==W&&size()){m.view={x:0,y:0,z:1};m.to={...m.view};fit()}}}}
