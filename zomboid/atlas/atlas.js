'use strict';
if(typeof snapshot==='undefined')throw Error('Missing world.js');
const $=id=>document.getElementById(id), map=$('map'),order=Object.keys(palette),layers=[],W=19968,H=16128;
let x=10669,y=9735,z=1,w,h,frame,timer,cross,px,py;
function prepare(name,rows,labels){
 let l={name,rows,labels,visible:true,x0:Infinity,y0:Infinity,x1:-Infinity,y1:-Infinity};
 for(let a of rows){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,path=new Path2D();
  for(let r of a[2]){
   for(let i=0;i<r.length;i+=2){
    let u=r[i],v=r[i+1];x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v);
    if(i)path.lineTo(u,v);else path.moveTo(u,v)
   }if(!a[1])path.closePath()
  }
  a.push(path,x0,y0,x1,y1);l.x0=Math.min(l.x0,x0);l.y0=Math.min(l.y0,y0);l.x1=Math.max(l.x1,x1);l.y1=Math.max(l.y1,y1)
 }
 layers.push(l);return l
}
function townText(s){
 const out=[];
 const pattern=/add(?:Untranslated|Translated)Text\s*\(\s*(["'])(.*?)\1\s*,\s*["'](text-[\w-]+)["']\s*,\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*[,)]/g;
 const src=s.replace(/--\[\[[\s\S]*?\]\]/g,'').replace(/--[^\n]*/g,'');
 for(let match of src.matchAll(pattern)){
  let [,q,key,cls,a,b]=match;
  let name=(key.startsWith('MapLabel_')?key.slice(9).replace(/_Uni$/,'_University').replaceAll('_',' ').replace(/([a-z])([A-Z])/g,'$1 $2'):key).replace(/<br\s*\/?>/gi,'\n').trim();
  let angle=Number(src.slice(match.index+match[0].length).split('symbol =',1)[0].match(/setRotation\(([-.\d]+)\)/)?.[1])||0;
  let kind=cls.startsWith('text-water')?'water':cls==='text-forest'?'forest':cls==='text-town'?'town':cls==='text-building'?'building':'place';
  if(name&&Math.abs(+a)<1000000&&Math.abs(+b)<1000000)out.push([name,+a,+b,kind,angle])
 }
 return out
}
const tints={town:'#203e32',place:'#55452e',building:'#433c36',water:'#205e72',forest:'#345633',custom:'#8a4023'};
function showLabel(kind){return kind==='town'||kind==='custom'?$('town').checked:kind==='forest'||kind==='water'?$('nature').checked:$('poi').checked}
function displayName(t){return t[0].replaceAll('\n',' ')}
function labelSize(k){return k==='town'||k==='custom'?z<.08?13:18:k==='water'||k==='forest'?14:13}
// Return the interval of a street segment inside a rectangle.
function streetInterval(x,y,dx,dy,[a,b,r,t]){
 let lo=0,hi=1;
 if(dx===0){if(x<a||x>=a+r)return null}
 else {const p=(a-x)/dx,q=(a+r-x)/dx;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))}
 if(hi<=lo)return null;
 if(dy===0){if(y<b||y>=b+t)return null}
 else {const p=(b-y)/dy,q=(b+t-y)/dy;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))}
 return hi>lo?[lo,hi]:null
}
function streetPositions(view){
 const result=[],blocked=[];
 for(const l of [...layers].reverse()){
  if(!l.visible)continue;
  for(const [name,pts] of l.streets||[]){
   let longest=0,best;
   for(let n=1;n<pts.length;n++){
    const [x0,y0]=pts[n-1],dx=pts[n][0]-x0,dy=pts[n][1]-y0;
    const span=view?streetInterval(x0,y0,dx,dy,view):[0,1];
    if(!span)continue;
    const length=Math.hypot(dx,dy);
    if(length*(span[1]-span[0])<=longest)continue;
    let parts=[span];
    for(const rect of blocked){
     const cut=streetInterval(x0,y0,dx,dy,rect);
     if(!cut)continue;
     const next=[];
     for(const [u,v] of parts){
      if(cut[0]>=v||cut[1]<=u)next.push([u,v]);
      else {if(u<cut[0])next.push([u,cut[0]]);if(v>cut[1])next.push([cut[1],v])}
     }
     parts=next;if(!parts.length)break
    }
    for(const [u,v] of parts){
     const len=length*(v-u);if(len<=longest)continue;
     let a=Math.atan2(dy,dx);if(a>Math.PI/2)a-=Math.PI;if(a< -Math.PI/2)a+=Math.PI;
     const mid=(u+v)/2;
     best=[name,x0+dx*mid,y0+dy*mid,a,len];longest=len
    }
   }
   if(best)result.push(best)
  }
  if(l.mask)blocked.push(...l.areas)
 }
 return result.sort((a,b)=>b[4]-a[4])
}
// Display mod coverage from the same rectangles used to mask vanilla geography.
function highlightMods(c,a,b){
 const reserved=[];
 if(!$('highlight').checked)return reserved;
 c.save();
 const gold='#ffcb47',ink='#171827';
 for(const [index,l] of layers.slice(1).entries()){
  if(!l.visible)continue;
  for(const [i,j,r,t] of l.areas){
   const X=(i-a)*z,Y=(j-b)*z,W=r*z,H=t*z;
   if(W<95)reserved.push([X+W/2,Y+H/2,W/2+2,H/2+2]);
   if(X+W<0||Y+H<0||X>w||Y>h)continue;
   if(z<.35){
    c.fillStyle='rgba(255,185,12,'+(.18*(1-z/.35))+')';
    c.fillRect(X,Y,W,H)
   }
   c.strokeStyle=ink;c.lineWidth=4;c.strokeRect(X,Y,W,H);
   c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(X,Y,W,H)
  }
  if(!$('town').checked)continue;
  const town=l.labels.find(t=>t[0]===l.name);
  if(!town)continue;
  const x0=(town[1]-a)*z,y0=(town[2]-b)*z;
  if(x0<0||x0>w||y0<0||y0>h)continue;
  c.font='bold '+(z<.08?12:14)+'px Arial';
  const half=Math.ceil(c.measureText(l.name).width/2)+11;
  const [i,j,r,t]=l.areas[0];
  const below=index%2===0;
  let X=x0,Y=y0;
  if(r*z<half*2+16||t*z<56){
   X=(i+r/2-a)*z;Y=(j+(below?t:0)-b)*z+(below?22:-22)
  }
  X=Math.min(w-half-5,Math.max(half+5,X));Y=Math.min(h-18,Math.max(18,Y));
  c.strokeStyle=ink;c.fillStyle=gold;c.lineWidth=2;
  if(Math.abs(Y-y0)>14){
   c.beginPath();c.moveTo(X,Y);c.lineTo(x0,y0);c.stroke();
   c.beginPath();c.arc(x0,y0,3.5,0,Math.PI*2);c.fill();c.stroke()
  }
  c.fillRect(X-half,Y-12,half*2,24);c.strokeRect(X-half,Y-12,half*2,24);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(l.name,X,Y+1);
  reserved.push([X,Y,half+5,16])
 }
 c.restore();return reserved
}
$('highlight').onchange=update;
$('showMods').onclick=()=>{
 $('highlight').checked=$('town').checked=true;
 for(const el of document.querySelectorAll('#extra input'))if(!el.checked)el.click();
 const areas=layers.slice(1).flatMap(l=>l.areas);
 const left=Math.min(...areas.map(t=>t[0])),right=Math.max(...areas.map(t=>t[0]+t[2]));
 const top=Math.min(...areas.map(t=>t[1])),bottom=Math.max(...areas.map(t=>t[1]+t[3]));
 closeAll();go((left+right)/2,(top+bottom)/2,Math.min(w*.78/(right-left),h*.52/(bottom-top)))
};

function paintLabels(c,a,b,full){
 let occupied=highlightMods(c,a,b);
 for(let t of visibleLabels().sort((i,j)=>rank(i)-rank(j))){
  const [name,i,j,k='town',angle=0]=t;
  if(!showLabel(k))continue;
  if(k==='town'&&$('highlight').checked&&layers.slice(1).some(l=>l.visible&&l.name===name))continue;
  const X=(i-a)*z,Y=(j-b)*z;
  if(X< -200||X>w+200||Y< -200||Y>h+200)continue;
  if(!full&&((k==='building'&&z<.42)||(k==='place'&&z<.21)||((k==='forest'||k==='water')&&z<.088)))continue;
  let size=labelSize(k),lines=name.split('\n'),theta=angle*Math.PI/180;
  c.font=(k==='water'?'italic bold ':'bold ')+size+'px '+(['building','place'].includes(k)?'Arial':'Georgia');
  const tw=Math.max(...lines.map(str=>c.measureText(str).width))+8,th=lines.length*(size+2)+5;
  let dx=(Math.abs(Math.cos(theta))*tw+Math.abs(Math.sin(theta))*th)/2,dy=(Math.abs(Math.sin(theta))*tw+Math.abs(Math.cos(theta))*th)/2;
  if(!full&&occupied.some(([x,y,u,v])=>Math.abs(X-x)<dx+u&&Math.abs(Y-y)<dy+v))continue;
  occupied.push([X,Y,dx,dy]);c.save();c.translate(X,Y);c.rotate(theta);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=k==='town'?4:3;c.strokeStyle=k==='water'?'#d9f0ed':'#fff9e5';c.fillStyle=tints[k];
  lines.forEach((v,n)=>{let r=(n-(lines.length-1)/2)*(size+2);c.strokeText(v,0,r);c.fillText(v,0,r)});c.restore();
 }
 if($('roads').checked&&z>=.68){
  c.save();c.font='bold 11px Arial';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#faf5e8';c.fillStyle='#484a43';
  for(let [name,i,j,theta,len] of streetPositions([a,b,w/z,h/z])){
   const X=(i-a)*z,Y=(j-b)*z,tw=c.measureText(name).width+8;
   if(X<0||X>w||Y<0||Y>h||tw>len*z)continue;
   let dx=(Math.abs(Math.cos(theta))*tw+Math.abs(Math.sin(theta))*18)/2,dy=(Math.abs(Math.sin(theta))*tw+Math.abs(Math.cos(theta))*18)/2;
   if(X<dx||Y<dy||X>w-dx||Y>h-dy)continue;
   if(occupied.some(([x,y,u,v])=>Math.abs(X-x)<dx+u&&Math.abs(Y-y)<dy+v))continue;
   occupied.push([X,Y,dx,dy]);c.save();c.translate(X,Y);c.rotate(theta);c.strokeText(name,0,0);c.fillText(name,0,0);c.restore()
  }
  c.restore()
 }
}
function rank(t){return ['custom','town','forest','water','place','building'].indexOf(t[3]||'town')}
// The same drawing order and mod masks apply to both the overview and close-ups.
// Only background work yields. A foreground frame always finishes in one pass.
function* geography(c,a,b,u,v,scale,d,trees,building=false){
 const cover=$('woods').checked;
 c.lineJoin=c.lineCap='round';
 const active=layers.filter(l=>l.visible);
 for(const l of active){
  if(l===layers[0]&&cover&&trees){
   c.fillStyle=c.strokeStyle=palette.wood;c.lineWidth=.48/(scale*d);
   let count=0;
   for(const item of forestCells){
    const [i,j,path]=item;
    if(i>u+4||i+304<a||j>v+4||j+304<b)continue;
    const p=item[3]??new Path2D(path);
    if(!building)item[3]=p;
    c.save();c.translate(i,j);c.fill(p,'evenodd');c.stroke(p);c.restore();
    if(building&&++count%8===0)yield
   }
  }
  if(l.mask){
   c.fillStyle=palette.land;c.beginPath();
   for(const [i,j,r,t] of l.areas)c.rect(i,j,r,t);
   c.fill()
  }
  for(let n=0;n<l.rows.length;n++){
   if(building&&n%128===0)yield;
   const [k,line,,p,x0,y0,x1,y1]=l.rows[n];
   if(k==='wood'&&!cover)continue;
   if(x0>u+6||x1<a-6||y0>v+6||y1<b-6)continue;
   c.fillStyle=c.strokeStyle=palette[k];
   if(!line)c.fill(p,'evenodd');
   c.lineWidth=line?(k==='trail'?3:6):(order.indexOf(k)<=8?.52:.11)/scale;
   c.stroke(p)
  }
 }
}

// One bounded canvas replaces the old forest-only overview. Include outlying mods.
let overview;
function scheduleSlice(work){
 if(window.requestIdleCallback)window.requestIdleCallback(work,{timeout:80});
 else setTimeout(work,16)
}
function prepareOverview(){
 const key=[$('woods').checked,...layers.map(l=>l.visible)].join();
 if(overview?.key===key)return overview;
 if(overview?.canvas)overview.canvas.width=0;
 const [left,top,right,bottom]=extent(),width=right-left,height=bottom-top;
 // About 13 MiB of raw pixels on phones and lower-memory devices, 34 MiB otherwise.
 const small=navigator.deviceMemory<=4||Math.min(screen.width,screen.height)<600;
 const limit=small?2048:3328;
 const scale=Math.min(1/6,limit/Math.max(width,height));
 const job=overview={key,ready:false,left,top,scale};
 scheduleSlice(()=>buildOverview(job,right,bottom));
 return job
}
function buildOverview(job,right,bottom){
 if(overview!==job)return;
 const {left,top,scale}=job;
 const canvas=document.createElement('canvas');
 canvas.width=Math.ceil((right-left)*scale);canvas.height=Math.ceil((bottom-top)*scale);
 const ctx=canvas.getContext('2d',{alpha:false});
 function fallback(){
  if(overview!==job)return;
  job.ready=false;job.canvas=null;job.scale=0;update()
 }
 if(!ctx)return fallback();
 job.canvas=canvas;
 canvas.oncontextlost=fallback;
 ctx.fillStyle=palette.land;ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.scale(scale,scale);ctx.translate(-left,-top);
 const work=geography(ctx,left,top,right,bottom,scale,1,true,true);
 function step(deadline){
  if(overview!==job||!job.canvas)return;
  // Hand control back to the browser between short batches, even on a timeout.
  const end=performance.now()+6;
  do{
   if(work.next().done){
    job.ready=true;
    if(z<=previewLimit(job))update();
    return
   }
  }while(performance.now()<end&&(!deadline||deadline.timeRemaining()>1));
  scheduleSlice(step)
 }
 scheduleSlice(step);
}

towns.splice(0,towns.length,...townText(annotations));
prepare('Vanilla',original,towns).streets=streets;
function visibleLabels(){
 const used=new Set(),out=[],blocked=[];
 for(const l of [...layers].reverse()){
  if(!l.visible)continue;
  for(const t of l.labels){
   const key=displayName(t).toLowerCase().trim()+(t[3]==='water'?' '+t[1]+' '+t[2]:'');
   if(used.has(key)||blocked.some(([a,b,w,h])=>t[1]>=a&&t[2]>=b&&t[1]<a+w&&t[2]<b+h))continue;
   used.add(key);out.push(t)
  }
  if(l.mask)blocked.push(...l.areas)
 }
 return out
}
// Build destinations only when the picker is open. The map can label a river
// more than once, but it should have just one entry here.
function setupFinder(){
 const jump=$('jump'),panel=$('finder'),input=$('where'),list=$('locations');
 const filters=$('filters'),category=$('category'),status=$('matches');
 const titles=new Map([
  ['town','Towns & Cities'],['place','Points of Interest'],['building','Buildings'],
  ['water','Lakes & Rivers'],['forest','Forests'],['custom','Custom']
 ]);
 const normalize=s=>s.toLowerCase().replace(/['’.-]/g,'').trim();
 let origin='all',results=[],selected=-1;

 function refresh(){
  if(panel.hidden)return;
  const mods=new Map();
  for(const layer of layers.slice(1)){
   if(layer.visible)for(const label of layer.labels)mods.set(label,layer.name)
  }
  const groups=new Map(),seen=new Set(),words=normalize(input.value).split(/\s+/);
  for(const label of visibleLabels()){
   const name=displayName(label),kind=label[3]||'town',mod=mods.get(label);
   const key=normalize(name);
   if(seen.has(key))continue;
   seen.add(key);
   if(!groups.has(kind))groups.set(kind,[]);
   if(!titles.has(kind))titles.set(kind,kind);
   const source=mod?'modded':'vanilla';
   if(origin!=='all'&&origin!==source)continue;
   const text=normalize([name,titles.get(kind),mod,source].join(' '));
   if(words.every(word=>text.includes(word)))groups.get(kind).push({name,label,mod})
  }

  // Count matches before applying the type so switching origin never silently
  // resets the user's category, even if the combination has no results.
  const type=groups.has(category.value)?category.value:'';
  const total=Array.from(groups.values()).reduce((sum,items)=>sum+items.length,0);
  const options=[new Option('All locations ('+total+')','')];
  const fragment=document.createDocumentFragment();
  results=[];selected=-1;input.removeAttribute('aria-activedescendant');
  for(const [kind,title] of titles){
   const items=groups.get(kind);
   if(!items)continue;
   options.push(new Option(title+' ('+items.length+')',kind));
   if(!items.length||(type&&type!==kind))continue;
   const group=document.createElement('div'),heading=document.createElement('div');
   group.setAttribute('role','group');group.setAttribute('aria-label',title);
   const count=document.createElement('span');count.textContent=items.length;
   heading.textContent=title;heading.setAttribute('aria-hidden','true');heading.append(count);
   if(!type)group.append(heading);
   for(const {name,label,mod} of items.sort((a,b)=>a.name.localeCompare(b.name))){
    const item=document.createElement('div');
    item.textContent=name;item.setAttribute('role','option');item.setAttribute('aria-selected','false');
    item.dataset.index=results.length;item.id='destination-'+results.length;
    if(mod){
     const tag=document.createElement('small');tag.textContent='MOD';tag.title=mod;
     item.setAttribute('aria-label',name+', map mod, '+mod);item.append(tag)
    }
    results.push(label);group.append(item)
   }
   fragment.append(group)
  }
  category.replaceChildren(...options);category.value=type;
  list.replaceChildren(fragment);list.scrollTop=0;
  status.classList.toggle('quiet',!!results.length);
  status.textContent=results.length?results.length+(results.length===1?' location':' locations'):
   seen.size?'No matches. Try another name or filter.':'Enable a map in Layers to see locations.';
  if(input.value.trim()&&results.length)activate(0)
 }
 function activate(i){
  if(!results.length)return;
  if(selected>=0)$('destination-'+selected).setAttribute('aria-selected','false');
  selected=(i+results.length)%results.length;
  const item=$('destination-'+selected);
  item.setAttribute('aria-selected','true');input.setAttribute('aria-activedescendant',item.id);
  if(!selected)list.scrollTop=0;
  else item.scrollIntoView({block:'nearest'})
 }
 function dismiss(){
  panel.hidden=true;jump.setAttribute('aria-expanded','false');
  input.removeAttribute('aria-activedescendant')
 }
 function choose(i){
  const t=results[i];if(!t)return;
  const kind=t[3]||'town';
  $(kind==='town'||kind==='custom'?'town':kind==='forest'||kind==='water'?'nature':'poi').checked=true;
  dismiss();go(t[1],t[2],Math.max(.7,Math.min(w/800,h/610)));
  mark();map.focus({preventScroll:true})
 }
 function setOrigin(value){
  origin=value;
  for(const btn of filters.children)btn.setAttribute('aria-pressed',String(btn.dataset.origin===origin));
  refresh()
 }
 jump.onclick=()=>{
  if(!panel.hidden){dismiss();return}
  closeAll();input.value='';category.value='';
  panel.hidden=false;jump.setAttribute('aria-expanded','true');
  setOrigin('all');
  if(!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true})
 };
 $('dismissFinder').onclick=()=>{dismiss();jump.focus()};
 filters.onclick=e=>{if(e.target.dataset.origin)setOrigin(e.target.dataset.origin)};
 category.onchange=refresh;
 input.oninput=refresh;
 panel.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){
   e.preventDefault();dismiss();jump.focus();return
  }
  if(e.target===category)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();input.focus({preventScroll:true});
   activate(e.key==='ArrowDown'?selected+1:selected<0?results.length-1:selected-1)
  }else if(e.key==='Enter'&&e.target===input){
   e.preventDefault();choose(Math.max(0,selected))
  }
 };
 list.onclick=e=>{const option=e.target.closest('[role=option]');if(option)choose(+option.dataset.index)};
 for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
  if(!panel.hidden&&!panel.contains(e.target)&&!jump.contains(e.target))dismiss()
 });
 if(window.visualViewport){
  const adjust=()=>{
   const height=window.visualViewport.height;
   panel.style.setProperty('--usable',height+'px');
   panel.classList.toggle('compact',height<=460)
  };
  window.visualViewport.addEventListener('resize',adjust);adjust()
 }
 return {refresh,dismiss}
}
const finder=setupFinder();
function extent(){return layers.filter(l=>l.visible).reduce((a,l)=>[Math.min(a[0],l.x0),Math.min(a[1],l.y0),Math.max(a[2],l.x1),Math.max(a[3],l.y1)],[0,0,W,H])}
// Temporarily allow a scaled preview during gestures. Restore detail after settling.
let moving=false,settle;
function previewLimit(job){
 return job.scale*(moving?2.25:1/Math.min(2,devicePixelRatio))
}
function render(c,d,full=false){
 c.textAlign='left';
 c.setTransform(d,0,0,d,0,0);c.fillStyle=palette.land;c.fillRect(0,0,w,h);
 const a=x-w/(2*z),b=y-h/(2*z),u=a+w/z,v=b+h/z;
 const job=prepareOverview();
 c.save();c.scale(z,z);c.translate(-a,-b);
 const preview=z<=previewLimit(job);
 if(preview&&job.ready){
  if(!moving&&z*d<job.scale/2)c.imageSmoothingQuality='medium';
  c.drawImage(job.canvas,job.left,job.top,job.canvas.width/job.scale,job.canvas.height/job.scale)
 }else{
  // On a cold overview, show the roads and buildings immediately. Dense forest
  // cells arrive with the finished preview instead of blocking the first frame.
  geography(c,a,b,u,v,z,d,!preview).next()
 }
 c.restore();
 if($('cells').checked){
 let step=256;c.fillStyle='#153729a6';c.strokeStyle='#15372944';c.lineWidth=1;c.font='11px monospace';c.beginPath();
 for(let i=Math.ceil(a/step);i*step<u;i++){let X=(i*step-a)*z;c.moveTo(X,0);c.lineTo(X,h);
 for(let j=Math.ceil(b/step);j*step<v;j++)if(z>.31)c.fillText(i+', '+j,X+5,(j*step-b)*z+14)}
 for(let j=Math.ceil(b/step);j*step<v;j++){let Y=(j*step-b)*z;c.moveTo(0,Y);c.lineTo(w,Y)}c.stroke()
 }
 paintLabels(c,a,b,full);
}
function pos(X=w/2,Y=h/2){let i=Math.floor(x+(X-w/2)/z),j=Math.floor(y+(Y-h/2)/z);$('coord').textContent='X '+i+'   Y '+j+'  ·  Cell '+Math.floor(i/256)+', '+Math.floor(j/256)}
function update(){
 cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
 if(!w||!h)return;
 const d=Math.min(moving?1:2,devicePixelRatio);
 const width=Math.round(w*d),height=Math.round(h*d);
 if(map.width!==width)map.width=width;
 if(map.height!==height)map.height=height;
 render(map.getContext('2d'),map.width/w);pos();
 let n=10**Math.floor(Math.log10(145/z));if(n*5*z<=145)n*=5;else if(n*2.5*z<=145)n*=2.5;else if(n*2*z<=145)n*=2;
 $('scale').textContent=n+' sq';$('scale').style.width=(n*z)+'px'
 })
}
function resize(){w=map.clientWidth;h=map.clientHeight;update()}
function motion(){
 moving=true;clearTimeout(settle);
 settle=setTimeout(()=>{moving=false;update()},150)
}
function go(i,j,q){x=i;y=j;z=Math.min(40,Math.max(.003,q));$('focus').hidden=true;update()}
function fit([a,b,u,v]){go((a+u)/2,(b+v)/2,.91*Math.min(w/Math.max(1,u-a),h/Math.max(1,v-b)))}
function zoom(f,i=w/2,j=h/2){let q=Math.min(40,Math.max(.003,z*f));go(x+(i-w/2)*(1/z-1/q),y+(j-h/2)*(1/z-1/q),q)}

function closeAll(){finder.dismiss();$('panel').hidden=true;$('layers').setAttribute('aria-expanded','false')}
$('layers').onclick=()=>{
 if(!$('panel').hidden)return closeAll();
 $('panel').hidden=false;$('layers').setAttribute('aria-expanded','true');
 $('panel').scrollTop=0;document.querySelector('.close').focus()
};
document.querySelector('.close').onclick=()=>{closeAll();$('layers').focus()};
$('all').onclick=()=>{fit(extent());closeAll()};$('plus').onclick=()=>zoom(1.6);$('minus').onclick=()=>zoom(1/1.6);
$('grid').onclick=()=>$('cells').click();$('base').onchange=()=>{layers[0].visible=$('base').checked;finder.refresh();update()};for(let id of ['town','cells','nature','woods','poi','roads'])$(id).onchange=update;
$('loc').onsubmit=e=>{e.preventDefault();go(+$('xx').value,+$('yy').value,3);closeAll();$('focus').hidden=false;clearTimeout(cross);cross=setTimeout(()=>$('focus').hidden=true,3500)};
map.onwheel=e=>{e.preventDefault();motion();px=e.offsetX;py=e.offsetY;zoom(Math.exp(-Math.max(-450,Math.min(450,e.deltaY*(e.deltaMode?20:1)))*.002),e.offsetX,e.offsetY)};
let fingers=new Map();
map.onpointerdown=e=>{closeAll();map.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.offsetX,e.offsetY])};
map.onpointermove=e=>{px=e.offsetX;py=e.offsetY;pos();let prev=fingers.get(e.pointerId);if(!prev)return;motion();
 if(fingers.size===1)go(x-(px-prev[0])/z,y-(py-prev[1])/z,z);
 else {let [i,j]=[...fingers].find(t=>t[0]!==e.pointerId)[1];zoom(Math.hypot(i-px,j-py)/Math.max(1,Math.hypot(i-prev[0],j-prev[1])),i,j)}
 fingers.set(e.pointerId,[px,py])};
map.onpointerup=map.onpointercancel=map.onlostpointercapture=e=>fingers.delete(e.pointerId);
map.onpointerleave=()=>{px=py=undefined;pos()};
window.onkeydown=e=>{if(e.key==='Escape'&&!$('panel').hidden){closeAll();$('layers').focus();return}if(e.defaultPrevented||e.ctrlKey||e.metaKey||!$('panel').hidden||!$('finder').hidden)return;if(['INPUT','SELECT'].includes(e.target.tagName))return;let k=e.key;if(e.repeat&&(k.startsWith('Arrow')||['+','=','-'].includes(k)))motion();if(k==='Home')fit(extent());if(k==='+'||k==='=')zoom(1.5);if(k==='-')zoom(1/1.5);if(k.startsWith('Arrow'))go(x+((k==='ArrowRight')-(k==='ArrowLeft'))*80/z,y+((k==='ArrowDown')-(k==='ArrowUp'))*80/z,z)};
window.onresize=resize;resize();go(10754,9926,Math.min(w/1530,h/1270));
function notice(msg){$('note').textContent=msg;$('note').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('note').hidden=true,5500)}
function refresh(){finder.refresh();update()}
function addLayer({name,rows,labels,cells=[],mask=cells.length>0,visible=true,size=0,areas=cells.map(([i,j])=>[i*256,j*256,256,256]),streets=[],legacy=false},focus=true){
 let l=prepare(name,rows,labels);Object.assign(l,{cells,mask,visible,size,areas,streets,legacy});
 if(!rows.length){
  for(const [,i,j] of labels){l.x0=Math.min(l.x0,i-280);l.y0=Math.min(l.y0,j-220);l.x1=Math.max(l.x1,i+280);l.y1=Math.max(l.y1,j+220)}
 }
 let group=document.createElement('div'),row=document.createElement('div'),info=document.createElement('small');group.className='mod';row.className='row';
 function toggle(txt,state,fn){
  const lab=document.createElement('label'),cb=document.createElement('input');cb.type='checkbox';cb.checked=state;cb.onchange=()=>{fn(cb.checked);refresh()};lab.append(cb,document.createTextNode(txt));return lab
 }
 function button(label,title,fn){
  let b=document.createElement('button');b.textContent=label;b.title=title;b.setAttribute('aria-label',title);b.onclick=fn;return b
 }
 function show(){if(!l.visible)row.querySelector('input').click();closeAll();fit([l.x0,l.y0,l.x1,l.y1])}

 row.append(toggle(l.name,visible,v=>l.visible=v),button('Fit','Show '+l.name,show));
 group.append(row);$('extra').append(group);refresh()
}
if(snapshot.layers){
 for(let id of ['woods','nature','poi','roads'])$(id).checked=snapshot[id]??true;
 for(const l of snapshot.layers)addLayer(l,false);
 $('base').checked=layers[0].visible=snapshot.base;$('town').checked=snapshot.town;$('cells').checked=snapshot.grid;
 if(snapshot.initial){const start=visibleLabels().find(t=>t[0]==='West Point');if(start)go(start[1],start[2],Math.max(1,Math.min(w/800,h/610)));else fit(extent())}else go(...snapshot.camera);refresh()
}
for(const [key,label] of Object.entries({Residential:'Residential',RetailAndCommercial:'Shops & offices',Industrial:'Industrial',CommunityServices:'Public services',RestaurantsAndEntertainment:'Food & leisure',Hospitality:'Hospitality',Medical:'Medical',yes:'Other buildings'})){
 const item=document.createElement('span'),chip=document.createElement('i');
 chip.style.background=palette[key];item.append(chip,label);$('key').append(item)
}
$('cells').addEventListener('change',()=>{
 $('grid').classList.toggle('active',$('cells').checked);
 $('grid').setAttribute('aria-pressed',String($('cells').checked))
});
$('cells').dispatchEvent(new Event('change'));
if(document.fullscreenEnabled){
 $('screen').hidden=false;
 $('screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('Fullscreen is unavailable in this browser.')}}
 document.onfullscreenchange=()=>{const t=document.fullscreenElement?'Exit fullscreen':'Fullscreen';$('screen').title=t;$('screen').setAttribute('aria-label',t);resize()}
}
function mark(){
 $('focus').hidden=false;clearTimeout(cross);cross=setTimeout(()=>$('focus').hidden=true,6000)
}
$('share').onclick=async()=>{
 const url=new URL(location.href);
 url.hash='';url.pathname=url.pathname.replace(/index\.html$/,'');url.search=new URLSearchParams({x:Math.floor(x),y:Math.floor(y),zoom:+z.toFixed(5)});
 if(url.protocol==='file:')url.href='https://www.project-sophie.com/zomboid/atlas/'+url.search;
 mark();
 try{await navigator.clipboard.writeText(url.href);notice('Link copied to map centre · X '+Math.floor(x)+'  Y '+Math.floor(y))}
 catch{prompt('Copy this link to the map centre',url.href)}
};
const query=new URLSearchParams(location.search);
if(['x','y'].every(k=>/^-?\d{1,6}$/.test(query.get(k)))){
 go(+query.get('x'),+query.get('y'),Number(query.get('zoom'))||3);mark()
}
$('load').hidden=true;
