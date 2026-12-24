/* Perspective-projected gimbal assembly. All geometry is generated locally. */
(() => {
  "use strict";
  const canvas = document.getElementById("reactor");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const pause = document.getElementById("rotation-toggle");
  const mesh = document.getElementById("mesh-toggle");
  const readout = document.getElementById("reactor-readout");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let running = !reduced.matches, wire = false, angle = .3, pitch = -.18, yaw = .2;
  let width = 0, height = 0, ratio = 1, frame = 0, last = 0, visible = true;
  let drag = null, faces = [], scale = 1;
  const TAU = Math.PI * 2;
  const rz = (p, a) => [p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a),p[2]];
  const rx = (p, a) => [p[0],p[1]*Math.cos(a)-p[2]*Math.sin(a),p[1]*Math.sin(a)+p[2]*Math.cos(a)];
  const ry = (p, a) => [p[0]*Math.cos(a)+p[2]*Math.sin(a),p[1],-p[0]*Math.sin(a)+p[2]*Math.cos(a)];
  const sub = (a,b) => a.map((v,i)=>v-b[i]);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm = (v) => {const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
  const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
  const light = norm([-.65,.8,1.2]), half = norm([-.3,.45,1.5]);
  const world = (p) => ry(rx(p, .16+pitch), -.22+yaw);
  const project = (p) => {
    const perspective=680/(680-p[2]);
    return [width/2+p[0]*scale*perspective,height/2-p[1]*scale*perspective];
  };
  function face(points, material="steel", tint=0) {
    const n=norm(cross(sub(points[1],points[0]),sub(points[2],points[0])));
    const diffuse=Math.max(0,dot(n,light));
    const spec=Math.pow(Math.max(0,dot(n,half)),16);
    const z=points.reduce((s,p)=>s+p[2],0)/points.length;
    faces.push({points,z,material,shade:diffuse,spec,tint});
  }
  function ring(radius, inner, thick, teeth, orient, spin, material) {
    const transform = p => world(orient(rz(p,spin)));
    const count=teeth ? teeth*4 : 128;
    const pt=(r,a,z)=>transform([r*Math.cos(a),r*Math.sin(a),z]);
    const radiusAt=i=>radius+(teeth && (i%4===1||i%4===2) ? 4.5 : 0);
    for(let i=0;i<count;i++){
      const j=(i+1)%count,a=i/count*TAU,b=(i+1)/count*TAU;
      const r=radiusAt(i),s=radiusAt(j),z=thick/2;
      const ot=pt(r,a,z),nt=pt(s,b,z),ob=pt(r,a,-z),nb=pt(s,b,-z);
      const it=pt(inner,a,z),jt=pt(inner,b,z),ib=pt(inner,a,-z),jb=pt(inner,b,-z);
      face([it,ot,nt,jt],material);
      face([ib,jb,nb,ob],"dark");
      face([ot,ob,nb,nt],"steel");
      face([it,jt,jb,ib],"dark");
    }
    // Machined circular grooves and index marks on the front surface.
    if(teeth) {
      for(let i=0;i<96;i++){
        const a=i/96*TAU,b=(i+.72)/96*TAU,z=thick/2+.12;
        face([pt(radius-2.2,a,z),pt(radius-1.4,a,z),pt(radius-1.4,b,z),pt(radius-2.2,b,z)],"edge");
        if(i%2===0){
          const r0=inner+2,r1=r0+(i%8===0?5:2.2);
          face([pt(r0,a,z+.1),pt(r1,a,z+.1),pt(r1,a+.009,z+.1),pt(r0,a+.009,z+.1)],i%8===0?"lime":"edge");
        }
      }
      // Hexagonal fasteners embedded around the front face.
      for(let i=0;i<12;i++){
        const a=i/12*TAU,r=(radius+inner)/2,cx=r*Math.cos(a),cy=r*Math.sin(a),z=thick/2+.35;
        const hex=[];
        for(let k=0;k<6;k++)hex.push(transform([cx+2.1*Math.cos(k/6*TAU),cy+2.1*Math.sin(k/6*TAU),z]));
        face(hex,"dark");
      }
    }
  }
  function core() {
    const r=27,lat=12,lon=24;
    const point=(i,j)=>{
      const a=i/lat*Math.PI-Math.PI/2,b=j/lon*TAU+angle*.55;
      return world([r*Math.cos(a)*Math.cos(b),r*Math.sin(a),r*Math.cos(a)*Math.sin(b)]);
    };
    for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){
      face([point(i,j),point(i+1,j+1),point(i,j+1)],"core",(i+j)%3);
      face([point(i,j),point(i+1,j),point(i+1,j+1)],"core",(i+j+1)%3);
    }
  }
  function color(f) {
    if(f.material==="lime") return "#d6ff52";
    if(f.material==="core"){
      const l=28+f.shade*38+f.spec*20+f.tint*2;
      return `hsl(${76+f.tint*3} 88% ${Math.min(82,l)}%)`;
    }
    if(f.material==="edge")return `hsl(190 20% ${30+f.shade*26+f.spec*15}%)`;
    const base=f.material==="dark"?13:22;
    const l=base+f.shade*26+f.spec*38;
    return `hsl(210 ${f.material==="dark"?12:15}% ${l}%)`;
  }
  function draw() {
    if(!width||!height)return;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    scale=Math.min(width/295,height/265);
    // Stationary calibration dial behind the moving assembly.
    const cx=width/2,cy=height/2,rad=Math.min(width,height)*.43;
    ctx.save();ctx.translate(cx,cy);
    ctx.strokeStyle="rgba(160,188,133,.18)";ctx.lineWidth=1;
    ctx.beginPath();ctx.arc(0,0,rad,0,TAU);ctx.stroke();
    ctx.setLineDash([2,5]);ctx.beginPath();ctx.arc(0,0,rad+9,0,TAU);ctx.stroke();ctx.setLineDash([]);
    for(let i=0;i<120;i++){
      const a=i/120*TAU,major=i%10===0;
      ctx.strokeStyle=major?"rgba(199,237,144,.5)":"rgba(160,188,133,.23)";
      ctx.beginPath();ctx.moveTo(Math.cos(a)*rad,Math.sin(a)*rad);
      ctx.lineTo(Math.cos(a)*(rad-(major?8:3)),Math.sin(a)*(rad-(major?8:3)));ctx.stroke();
    }
    ctx.restore();
    const glow=ctx.createRadialGradient(width/2,height/2,4,width/2,height/2,Math.min(width,height)*.42);
    glow.addColorStop(0,"rgba(193,255,68,.22)");glow.addColorStop(.35,"rgba(126,190,37,.07)");glow.addColorStop(1,"rgba(100,160,30,0)");
    ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    faces=[];
    ring(130,113,10,48,p=>rx(ry(p,-.24),.88),angle*.18,"steel");
    ring(103,91,8,32,p=>rz(rx(p,1.05),-.55),-angle*.34,"steel");
    ring(73,64,7,0,p=>ry(rx(p,.4),1.15),angle*.51,"steel");
    core();
    faces.sort((a,b)=>a.z-b.z);
    for(const f of faces){
      const ps=f.points.map(project);
      ctx.beginPath();ctx.moveTo(...ps[0]);for(let i=1;i<ps.length;i++)ctx.lineTo(...ps[i]);ctx.closePath();
      if(!wire){ctx.fillStyle=color(f);ctx.fill();}
      if(wire||f.material==="core"){
        ctx.strokeStyle=wire?"rgba(189,236,94,.7)":"rgba(215,255,130,.22)";
        ctx.lineWidth=wire?.65:.5;ctx.stroke();
      }
    }
    ctx.font="10px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillStyle="rgba(185,208,169,.65)";
    ctx.fillText("DRAG TO ROTATE",12,height-12);
  }
  function resize(){
    const r=canvas.getBoundingClientRect();width=r.width;height=r.height;
    ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);draw();
  }
  function updateControls(){
    pause.textContent=running?"Pause":"Play";
    pause.setAttribute("aria-pressed",String(running));
    mesh.setAttribute("aria-pressed",String(wire));
    readout.textContent=running?"ROTATION / ACTIVE":"ROTATION / PAUSED";
  }
  function tick(t){
    frame=requestAnimationFrame(tick);
    if(!running||!visible||document.hidden){last=0;return;}
    if(last && t-last<28)return;
    if(last)angle+=Math.min(80,t-last)*.00065;
    last=t;draw();
  }
  pause.addEventListener("click",()=>{running=!running;last=0;updateControls();draw();});
  mesh.addEventListener("click",()=>{wire=!wire;updateControls();draw();});
  canvas.addEventListener("pointerdown",e=>{
    drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if(!drag)return;
    yaw+=(e.clientX-drag[0])*.009;pitch+=(e.clientY-drag[1])*.009;
    drag=[e.clientX,e.clientY];draw();
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>{drag=null;});
  canvas.addEventListener("keydown",e=>{
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
    e.preventDefault();
    yaw+=e.key==="ArrowLeft"?-.15:e.key==="ArrowRight"?.15:0;
    pitch+=e.key==="ArrowUp"?-.15:e.key==="ArrowDown"?.15:0;draw();
  });
  if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas);
  else addEventListener("resize",resize);
  if("IntersectionObserver" in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;}).observe(canvas);
  reduced.addEventListener("change",()=>{running=!reduced.matches;last=0;updateControls();draw();});
  resize();updateControls();frame=requestAnimationFrame(tick);
})();
