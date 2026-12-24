(() => {
  "use strict";
  const gate = document.querySelector("#welcome-gate");
  const canvas = document.querySelector("#signal-sculpture");
  const motion = document.querySelector("#gate-motion");
  if (!gate || !canvas || !motion || typeof gate.showModal !== "function") return;
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const key = "ys-dossier-intro-v2";
  let paused = reduced.matches, frame = 0, last = 0, time = 0;
  let width = 0, height = 0, ratio = 1, pointerX = 0, pointerY = 0;
  const TAU = Math.PI * 2;
  const sub = (a,b) => a.map((v,i)=>v-b[i]);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => {const n=Math.hypot(...a)||1;return a.map(v=>v/n);};
  const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
  const center = t => [(2+0.72*Math.cos(3*t))*Math.cos(2*t),(2+0.72*Math.cos(3*t))*Math.sin(2*t),0.72*Math.sin(3*t)];
  const N=210, M=9, model=[];
  for (let i=0;i<N;i++) {
    const t=i/N*TAU, p=center(t), tangent=unit(sub(center(t+.001),center(t-.001)));
    const normal=unit(cross(tangent,[0,0,1])), binormal=unit(cross(tangent,normal));
    const row=[];
    for(let j=0;j<M;j++){
      const a=j/M*TAU, r=.18;
      row.push(p.map((v,k)=>v+r*(normal[k]*Math.cos(a)+binormal[k]*Math.sin(a))));
    }
    model.push(row);
  }
  function rotate(p) {
    let [x,y,z]=p;
    const a=.62+pointerY*.45,b=-.3+time*.12+pointerX*.5,c=-.35+Math.sin(time*.32)*.13;
    [y,z]=[y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];
    [x,z]=[x*Math.cos(b)+z*Math.sin(b),-x*Math.sin(b)+z*Math.cos(b)];
    return [x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c),z];
  }
  function draw(){
    if(!ctx || !width || !height) return;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
    const cx=width*.5,cy=height*.5,r=Math.min(width,height)*.39;
    ctx.save();ctx.translate(cx,cy);
    ctx.strokeStyle="rgba(190,228,135,.23)";ctx.lineWidth=1;
    for(const radius of [r*.75,r,r*1.12]){
      ctx.beginPath();ctx.arc(0,0,radius,0,TAU);ctx.stroke();
    }
    for(let i=0;i<120;i++){
      const a=i/120*TAU, major=i%10===0;
      ctx.strokeStyle=major?"rgba(208,255,112,.65)":"rgba(166,205,119,.27)";
      ctx.beginPath();ctx.moveTo(Math.cos(a)*r*1.12,Math.sin(a)*r*1.12);
      ctx.lineTo(Math.cos(a)*(r*1.12-(major?9:3)),Math.sin(a)*(r*1.12-(major?9:3)));ctx.stroke();
    }
    ctx.strokeStyle="rgba(173,216,126,.18)";ctx.beginPath();
    ctx.moveTo(-r*1.22,0);ctx.lineTo(r*1.22,0);ctx.moveTo(0,-r*1.22);ctx.lineTo(0,r*1.22);ctx.stroke();
    ctx.restore();
    const scale=Math.min(width/7.3,height/7.3), points=model.map(row=>row.map(rotate));
    const project=p=>{const f=11/(11-p[2]);return [cx+p[0]*scale*f,cy-p[1]*scale*f];};
    const faces=[];
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){
      const p=[points[i][j],points[(i+1)%N][j],points[(i+1)%N][(j+1)%M],points[i][(j+1)%M]];
      const n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));
      const light=Math.abs(dot(n,[-.32,.51,.8]));
      const lum=23+light*34+Math.pow(light,12)*20;
      faces.push({p,z:p.reduce((s,v)=>s+v[2],0)/4,l:lum,i,j});
    }
    faces.sort((a,b)=>a.z-b.z);
    for(const f of faces){
      const p=f.p.map(project);ctx.beginPath();ctx.moveTo(...p[0]);
      for(let k=1;k<4;k++)ctx.lineTo(...p[k]);ctx.closePath();
      const hue=76+f.j*2;
      ctx.fillStyle="hsl("+hue+" 72% "+f.l+"%)";ctx.fill();
      ctx.strokeStyle="hsla("+hue+",85%,72%,.34)";ctx.lineWidth=.65;ctx.stroke();
    }
  }
  function resize(){
    const b=canvas.getBoundingClientRect();width=b.width;height=b.height;
    ratio=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);draw();
  }
  function tick(t){
    if(!gate.open || paused || document.hidden){frame=0;last=0;return;}
    if(!last || t-last>=33){if(last)time+=Math.min(t-last,80)/1000;last=t;draw();}
    frame=requestAnimationFrame(tick);
  }
  function schedule(){if(!frame && gate.open && !paused && !document.hidden)frame=requestAnimationFrame(tick);}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
  function updateMotion(){
    motion.textContent=paused?"Play motion":"Pause motion";
    motion.setAttribute("aria-pressed",String(paused));
    stop();draw();schedule();
  }
  function remember(){try{sessionStorage.setItem(key,"1");}catch{}}
  function close(target){
    remember();gate.close();
    if(target){location.hash=target;const heading=document.querySelector("#"+target+" h2");if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}}
  }
  function open(){gate.showModal();resize();schedule();}
  document.querySelector("#gate-close").addEventListener("click",()=>close());
  document.querySelector("#gate-explore").addEventListener("click",()=>close());
  document.querySelector("#gate-experience").addEventListener("click",()=>close("experience"));
  document.querySelector("#reopen-gate").addEventListener("click",open);
  gate.addEventListener("cancel",remember);
  gate.addEventListener("close",stop);
  motion.addEventListener("click",()=>{paused=!paused;updateMotion();});
  canvas.addEventListener("pointermove",e=>{
    if(paused || reduced.matches || e.pointerType==="touch")return;
    const b=canvas.getBoundingClientRect();
    pointerX=((e.clientX-b.left)/b.width-.5)*2;pointerY=((e.clientY-b.top)/b.height-.5)*2;
  });
  canvas.addEventListener("pointerleave",()=>{pointerX=0;pointerY=0;});
  if("ResizeObserver" in window)new ResizeObserver(()=>{if(gate.open)resize();}).observe(canvas);
  else addEventListener("resize",()=>{if(gate.open)resize();});
  document.addEventListener("visibilitychange",()=>{stop();schedule();});
  reduced.addEventListener("change",()=>{paused=reduced.matches;updateMotion();});
  updateMotion();
  let seen=false;try{seen=sessionStorage.getItem(key)==="1";}catch{}
  if(!seen)open();
})();
