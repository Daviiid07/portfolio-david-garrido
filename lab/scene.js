/* NEXUS Lab — small self-contained 3D scene renderer.
   World geometry is three-dimensional; all faces are projected onto a Canvas 2D
   using a camera with yaw, pitch, target and zoom. No external model or CDN. */
(() => {
  'use strict';
  const canvas = document.getElementById('lab-canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const wrap = document.getElementById('scene-wrap');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const stations = [
    {id:'projects', x:-5.5,z:-3.2, a:.16,c:'#65e7f2',h:3.18},
    {id:'skills', x:0,z:-5.75,a:0,c:'#b39bff',h:3.25},
    {id:'education',x:5.5,z:-3.2,a:-.16,c:'#f6c57f',h:3.22},
    {id:'profile',x:-5.9,z:2.2,a:.1,c:'#74c6ff',h:2.7},
    {id:'experience',x:5.9,z:2.2,a:-.1,c:'#8ce7a8',h:2.7},
    {id:'contact',x:0,z:5.2,a:0,c:'#ff9fb7',h:2.15}
  ];
  const labels = new Map([...document.querySelectorAll('[data-station]')].map(e=>[e.dataset.station,e]));
  const meshes = [], staticLines = [], circles = [];
  const hex = (color) => {
    const n=parseInt(color.slice(1),16);
    return [(n>>16)&255,(n>>8)&255,n&255];
  };
  function tint(color, k) { const rgb=hex(color);return 'rgb('+rgb.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+')'; }
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function vertex(x,y,z){return {x,y,z};}
  function face(points,fill,edge='#24495e',alpha=1){meshes.push({points,fill,edge,alpha});}
  function line(points,color,width=1,alpha=1){staticLines.push({points,color,width,alpha});}
  function local(s,x,y,z){const c=Math.cos(s.a||0),n=Math.sin(s.a||0);return vertex(s.x+c*x+n*z,y,s.z-n*x+c*z);}
  function box(s,x,y,z,w,h,d, color,edge='#28485d'){
    const v=[
      local(s,x-w/2,y,z-d/2),local(s,x+w/2,y,z-d/2),local(s,x+w/2,y,z+d/2),local(s,x-w/2,y,z+d/2),
      local(s,x-w/2,y+h,z-d/2),local(s,x+w/2,y+h,z-d/2),local(s,x+w/2,y+h,z+d/2),local(s,x-w/2,y+h,z+d/2)
    ];
    [[0,1,5,4,.65],[1,2,6,5,.78],[2,3,7,6,1],[3,0,4,7,.55],[4,5,6,7,1.35],[0,3,2,1,.48]].forEach(([a,b,c,d,k])=>face([v[a],v[b],v[c],v[d]],tint(color,k),edge));
  }
  function cylinder(s,x,y,z,r,h,color,segments=12,edge='#254e63',r2=r){
    let bottom=[],top=[];
    for(let i=0;i<segments;i++){let a=TAU*i/segments; bottom.push(local(s,x+Math.cos(a)*r,y,z+Math.sin(a)*r));top.push(local(s,x+Math.cos(a)*r2,y+h,z+Math.sin(a)*r2));}
    for(let i=0;i<segments;i++){let j=(i+1)%segments;face([bottom[i],bottom[j],top[j],top[i]],tint(color,.65+.35*(Math.sin(TAU*(i+.5)/segments)+1)/2),edge);}
    face(top,tint(color,1.25),edge);
  }
  function ring(s,x,y,z,r,c,width=1,alpha=1,segments=48){circles.push({s,x,y,z,r,c,width,alpha,segments});}
  function frontLine(s,points,c,w=1,a=1){line(points.map(p=>local(s,...p)),c,w,a);}
  const origin={x:0,z:0,a:0};
  // Octagonal laboratory platform, with raised layers, trims and peripheral lights.
  cylinder(origin,0,-.52,0,8.35,.20,'#14283b',12,'#233a4a',8.55);
  cylinder(origin,0,-.32,0,8.55,.13,'#153e51',12,'#32687d',8.55);
  cylinder(origin,0,-.19,0,8.55,.19,'#13283a',12,'#3b6275',8.7);
  const baseMeshes=meshes.splice(0);
  ring(origin,0,.015,0,8.26,'#5596b0',1.2,.7,12);
  ring(origin,0,.025,0,7.92,'#1b778f',1.1,.65,48);
  ring(origin,0,.035,0,3.8,'#276b82',1,.65,48);
  ring(origin,0,.04,0,3.45,'#174457',1,.8,48);
  for(let i=-8;i<=8;i++){
    const d=Math.sqrt(8.06*8.06-i*i);
    line([vertex(i,.018,-d),vertex(i,.018,d)],'#386078',.55,.32);
    line([vertex(-d,.02,i),vertex(d,.02,i)],'#386078',.55,.32);
  }
  const floorRings=circles.splice(0), floorLines=staticLines.splice(0);
  for(let i=0;i<24;i++){
    const a=TAU*i/24, s={x:Math.cos(a)*8.15,z:Math.sin(a)*8.15,a:-a};
    box(s,0,.015,0,.13,.06,.36,'#55baca','#5aa9b6');
  }
  // Traces radiating from the central node to individual stations.
  stations.forEach(s=>{
    const d=Math.hypot(s.x,s.z), x=s.x/d,z=s.z/d;
    const points=[vertex(x*2.35,.06,z*2.35),vertex(x*3.5,.06,z*3.5),vertex(s.x*.73,.06,s.z*.73),vertex(s.x,.06,s.z)];
    line(points,s.c,1.7,.67);
    line(points.map(p=>vertex(p.x+.13,p.y,p.z+.13)),s.c,.65,.3);
    for(let k=0;k<3;k++){
      const n=(2.7+k*.75)/d;box({x:s.x*n,z:s.z*n,a:Math.atan2(x,z)},0,.04,0,.16,.045,.30,'#1a4c5c',s.c);
    }
    cylinder(s,0,.015,0,1.65,.12,'#162c40',8,'#376279',1.73);
    cylinder(s,0,.135,0,1.62,.08,'#24445a',8,s.c,1.55);
    ring(s,0,.225,0,1.36,s.c,1.5,.8,48);
    ring(s,0,.227,0,1.47,s.c,.7,.45,8);
    for(let j=0;j<4;j++){let a=TAU*j/4+Math.PI/4;box(s,Math.cos(a)*1.27,.23,Math.sin(a)*1.27,.20,.045,.20,'#467d8f',s.c);}
  });
  // Original station designs: project workspace, server array, knowledge archive,
  // identity display, mission console and communications dish.
  function screen(s,x,y,z,w,h,c,kind='code'){
    box(s,x,y,z,w,h,.14,'#183648','#3b6a80');
    const f=z+.078;
    face([local(s,x-w*.45,y+h*.09,f),local(s,x+w*.45,y+h*.09,f),local(s,x+w*.45,y+h*.90,f),local(s,x-w*.45,y+h*.90,f)],'#0b2637',c,.98);
    frontLine(s,[[x-w*.44,y+h*.77,f+.004],[x+w*.44,y+h*.77,f+.004]],c,1,.75);
    for(let i=0;i<3;i++){let xx=x-w*.37+i*w*.08;frontLine(s,[[xx,y+h*.84,f+.006],[xx+w*.035,y+h*.84,f+.006]],c,1.4,.8);}
    if(kind==='code'){
      for(let j=0;j<5;j++){const yy=y+h*(.64-j*.11),xx=x-w*.36+(j%3)*w*.07;frontLine(s,[[xx,yy,f+.008],[x+w*(.11+(j%3)*.10),yy,f+.008]],j%2? '#7699be':c,1.4,.9);}
    } else if(kind==='chart'){
      for(let j=0;j<5;j++){const xx=x-w*.35+j*w*.15;frontLine(s,[[xx,y+h*.18,f+.008],[xx,y+h*(.26+(j%3)*.14+j*.025),f+.008]],c,Math.max(1,w*1.6),.85);}
    } else if(kind==='identity') {
      const cy=y+h*.50, rr=h*.16;
      let pts=[];for(let i=0;i<=30;i++)pts.push([x-w*.19+Math.cos(i*TAU/30)*rr,cy+Math.sin(i*TAU/30)*rr,f+.008]);frontLine(s,pts,c,1.5,.95);
      for(let j=0;j<4;j++)frontLine(s,[[x+w*.03,y+h*(.64-j*.12),f+.008],[x+w*.34,y+h*(.64-j*.12),f+.008]],c,1.2,.75);
    } else {
      for(let j=0;j<3;j++){const yy=y+h*(.63-j*.17);frontLine(s,[[x-w*.36,yy,f+.008],[x-w*.30,yy,f+.008],[x-w*.26,yy+h*.035,f+.008],[x-w*.22,yy-h*.04,f+.008],[x-w*.18,yy,f+.008],[x+w*.35,yy,f+.008]],c,1.2,.85);}
    }
  }
  function desk(s,c){
    box(s,0,.23,0,2.38,.22,1.32,'#2b485d','#49768a');
    box(s,-.88,.45,-.08,.22,.59,.65,'#203c4d');
    box(s,.88,.45,-.08,.22,.59,.65,'#203c4d');
    box(s,0,1.04,-.05,2.55,.16,1.5,'#294a60',c);
    box(s,0,1.2,.45,.88,.05,.38,'#304d61','#4c7f8e');
    for(let n=0;n<6;n++)frontLine(s,[[-.36+n*.14,1.254,.34],[-.36+n*.14,1.254,.57]],c,.6,.65);
  }
  const pr=stations[0];desk(pr,pr.c);
  box(pr,0,1.2,-.26,.24,.34,.23,'#29475d');
  screen(pr,0,1.52,-.30,1.52,.98,pr.c,'code');
  screen(pr,-1.02,1.40,-.02,.54,.79,pr.c,'chart');
  screen(pr,1.02,1.40,-.02,.54,.79,pr.c,'signal');
  box(pr,1.02,1.2,.53,.28,.07,.29,'#315269',pr.c);
  const sk=stations[1];
  for(let j=0;j<3;j++){const x=(j-1)*.84;box(sk,x,.26,-.20,.72,2.18-(j===1?0:.28),.87,'#293350','#675c9b');
    for(let n=0;n<6;n++){const y=.42+n*.255;box(sk,x,y,.26,.56,.14,.08,'#3b4b6c','#726ba5');frontLine(sk,[[x-.17,y+.07,.310],[x+.07,y+.07,.310]],sk.c,1,.85);frontLine(sk,[[x+.18,y+.07,.312],[x+.20,y+.07,.312]],'#8be6c4',2,1);}
    box(sk,x,.3,.43,.46,.075,.22,'#4e4e6f',sk.c);
  }
  const ed=stations[2];desk(ed,ed.c);
  box(ed,0,1.2,-.35,.23,.27,.25,'#4b453f');
  screen(ed,0,1.46,-.35,1.85,1.05,ed.c,'chart');
  for(let i=0;i<3;i++)box(ed,-.92+i*.22,1.2,.29,.17,.19+i*.04,.57,'#625649',ed.c);
  const pf=stations[3];
  cylinder(pf,0,.23,0,.98,.30,'#253c52',10,'#4a7a9c',.85);
  cylinder(pf,0,.53,0,.80,.24,'#1f3b51',10,pf.c,.7);
  box(pf,0,.76,0,.52,.70,.28,'#284358',pf.c);
  screen(pf,0,1.43,0,2.12,1.04,pf.c,'identity');
  const ex=stations[4];desk(ex,ex.c);
  screen(ex,0,1.44,-.33,1.98,.91,ex.c,'signal');
  box(ex,-.88,1.2,.38,.35,.15,.34,'#3c6357',ex.c);
  box(ex,.85,1.2,.32,.38,.12,.46,'#3d6155',ex.c);
  const co=stations[5];
  cylinder(co,0,.23,0,.88,.26,'#34334b',10,'#6c596a',.72);
  cylinder(co,0,.49,0,.26,.62,'#393b54',10,'#70627d');
  // polygonal antenna dish facing slightly upward, with illuminated rim
  const rim=[],center=local(co,0,1.04,0);
  for(let i=0;i<24;i++){let t=TAU*i/24;rim.push(local(co,Math.cos(t)*.95,1.42+Math.sin(t)*.38,Math.sin(t)*.66));}
  for(let i=0;i<24;i++)face([center,rim[i],rim[(i+1)%24]],i%2?'#344459':'#425064','#a07891');
  line([...rim,rim[0]],co.c,2,.95);
  box(co,0,1.2,.07,.15,.62,.15,'#486071',co.c);
  cylinder(co,0,1.82,.07,.10,.10,'#d491a9',8,co.c);
  // Central reactor, illuminated concentric ring and suspended hologram.
  cylinder(origin,0,.06,0,2.08,.23,'#213d51',16,'#3c7488',1.91);
  cylinder(origin,0,.29,0,1.89,.23,'#2a5465',16,'#64c0ce',1.70);
  cylinder(origin,0,.52,0,1.67,.24,'#173242',16,'#416c83',1.47);
  cylinder(origin,0,.76,0,1.43,.11,'#327c90',20,'#75eaf5',1.41);
  cylinder(origin,0,.87,0,1.37,.04,'#1a4558',24,'#59c0d2',1.34);
  ring(origin,0,.925,0,1.17,'#78f6ff',2.4,.94);
  ring(origin,0,.93,0,.86,'#5adbe7',1.2,.75);
  for(let i=0;i<12;i++){const a=TAU*i/12;const s={x:Math.cos(a)*1.76,z:Math.sin(a)*1.76,a:-a};box(s,0,.58,0,.13,.12,.17,'#72bcca','#6bd9e7');}
  // Four small peripheral power modules and perimeter columns.
  for(const [x,z] of [[-7.5,-.5],[7.5,-.5],[-3.4,6.6],[3.4,6.6]]){
    const s={x,z,a:0};cylinder(s,0,.03,0,.31,.52,'#284255',8,'#3b7488');cylinder(s,0,.55,0,.25,.06,'#5caec1',8,'#89e9f1');
  }
  const camera={yaw:.10,pitch:.68,x:0,y:.30,z:0,zoom:1};
  const target={...camera};
  let active=null,hover=null,W=0,H=0,dpr=1,scale=1,lastTime=0,frame=0,drag=null;
  const anchorMap=new Map();
  function resize(){
    const rect=wrap.getBoundingClientRect();W=rect.width;H=rect.height;if(W<=0||H<=0)return;
    dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  const ro=new ResizeObserver(resize);ro.observe(wrap);resize();
  function project(v){
    const x=v.x-camera.x,y=v.y-camera.y,z=v.z-camera.z;
    const cos=Math.cos(camera.yaw),sin=Math.sin(camera.yaw);
    const xx=cos*x-sin*z, zz=sin*x+cos*z;
    const yy=y*Math.cos(camera.pitch)-zz*Math.sin(camera.pitch);
    const depth=zz*Math.cos(camera.pitch)+y*Math.sin(camera.pitch);
    const f=scale*camera.zoom*(1+depth*.013);
    return {x:W*.5+xx*f,y:H*.53-yy*f,depth};
  }
  function path(points){
    if(!points.length)return;
    ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);
  }
  function poly(points,fill,edge,alpha=1,w=.65){
    path(points);ctx.closePath();ctx.globalAlpha=alpha;if(fill){ctx.fillStyle=fill;ctx.fill();}if(edge){ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke();}ctx.globalAlpha=1;
  }
  function stroke(points,c,w=1,a=1){path(points);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.globalAlpha=a;ctx.stroke();ctx.globalAlpha=1;}
  function glow(x,y,r,c,a=.14){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1;
  }
  function circlePoints(s,x,y,z,r,n=48){const points=[];for(let i=0;i<=n;i++){const a=i*TAU/n;points.push(local(s,x+r*Math.cos(a),y,z+r*Math.sin(a)));}return points;}
  function render(time){
    requestAnimationFrame(render);
    if(document.hidden||W===0||H===0||time-lastTime<29)return;
    const dt=time-lastTime;lastTime=time;
    const ease=reduced.matches?1:Math.min(.16,dt/180);
    for(const k in camera)camera[k]+=(target[k]-camera[k])*ease;
    const t=reduced.matches?0:time/1000;
    scale=Math.min(W/20.3,H/14.45);
    if(W<540)scale=Math.min(W/19.4,H/14.45);
    ctx.clearRect(0,0,W,H);
    const isLight=document.documentElement.dataset.theme==='light';
    const bg=ctx.createRadialGradient(W*.5,H*.47,12,W*.5,H*.47,Math.max(W,H)*.65);
    bg.addColorStop(0,isLight?'#24495b':'#163348');bg.addColorStop(.55,isLight?'#153248':'#0a1a2a');bg.addColorStop(1,'#050d17');
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    // Ambient floor grid extending beyond the platform.
    for(let i=-18;i<=18;i+=2){
      stroke([project(vertex(i,-.58,-21)),project(vertex(i,-.58,21))],'#39617a',.6,.24);
      stroke([project(vertex(-21,-.58,i)),project(vertex(21,-.58,i))],'#39617a',.6,.24);
    }
    const base=project(vertex(0,-.5,0));
    ctx.save();ctx.translate(base.x,base.y);ctx.scale(1,.55);glow(0,0,scale*10,'#02080d',.8);ctx.restore();
    // The foundation is drawn before the furniture so the large floor cannot
    // accidentally cover stations in the depth-sorted queue.
    // Each layer has a continuous top surface; draw bottom to top.
    for(let i=0;i<baseMeshes.length;i+=13){const part=baseMeshes.slice(i,i+13).map(m=>({m,p:m.points.map(project)}));part.slice(0,12).sort((a,b)=>a.p.reduce((s,p)=>s+p.depth,0)-b.p.reduce((s,p)=>s+p.depth,0)).forEach(({m,p})=>poly(p,m.fill,m.edge,m.alpha));if(part[12])poly(part[12].p,part[12].m.fill,part[12].m.edge,1);}
    floorLines.forEach(m=>stroke(m.points.map(project),m.color,m.width,m.alpha));
    floorRings.forEach(m=>stroke(circlePoints(m.s,m.x,m.y,m.z,m.r,m.segments).map(project),m.c,m.width,m.alpha));
    // A depth-sorted queue makes geometry occlude naturally as the camera rotates.
    const queue=[];
    meshes.forEach(m=>{const p=m.points.map(project);queue.push({depth:p.reduce((a,b)=>a+b.depth,0)/p.length,type:0,p,m});});
    staticLines.forEach(m=>{
      // split into segments to match nearby faces more precisely
      for(let i=1;i<m.points.length;i++){const p=[project(m.points[i-1]),project(m.points[i])];queue.push({depth:(p[0].depth+p[1].depth)/2+.035,type:1,p,m});}
    });
    circles.forEach(m=>{
      const pts=circlePoints(m.s,m.x,m.y,m.z,m.r,m.segments).map(project);
      for(let i=1;i<pts.length;i++){const p=[pts[i-1],pts[i]];queue.push({depth:(p[0].depth+p[1].depth)/2+.036,type:1,p,m:{color:m.c,width:m.width,alpha:m.alpha}});}
    });
    queue.sort((a,b)=>a.depth-b.depth);
    for(const item of queue){const {p,m}=item;if(item.type===0)poly(p,m.fill,m.edge,m.alpha,.64);else stroke(p,m.color,m.width,m.alpha);}
    // Animated translucent energy core, a rotating wireframe double pyramid.
    const core=project(vertex(0,2.5,0));glow(core.x,core.y,scale*2.7,'#42dff8',.22);
    const bob=Math.sin(t*1.4)*.11;
    const centerY=2.35+bob;
    const vertices=[vertex(0,centerY+1.23,0),vertex(0,centerY-1.10,0)];
    for(let i=0;i<6;i++){const a=t*.22+i*TAU/6;vertices.push(vertex(Math.cos(a)*1.06,centerY,Math.sin(a)*1.06));}
    const hologram=[];
    for(let i=0;i<6;i++){const j=2+i,k=2+(i+1)%6;for(const top of [0,1]){const p=[project(vertices[top]),project(vertices[j]),project(vertices[k])];hologram.push({p,d:p.reduce((a,b)=>a+b.depth,0)/3});}}
    hologram.sort((a,b)=>a.d-b.d);for(let i=0;i<hologram.length;i++)poly(hologram[i].p,i%2?'#54e6fa':'#7ceffd','#8af1ff',.10+i*.019,1.4);
    for(let i=0;i<3;i++){const angle=t*(i===0?.35:-.25)+i*Math.PI/3, points=[];for(let j=0;j<=54;j++){const a=j*TAU/54, r=1.27+i*.21;const xx=Math.cos(a)*r,zz=Math.sin(a)*r;const tilt=.24+i*.2;const yy=zz*Math.sin(tilt);const z0=zz*Math.cos(tilt);points.push(project(vertex(xx*Math.cos(angle)+z0*Math.sin(angle),centerY+yy,-xx*Math.sin(angle)+z0*Math.cos(angle))));}stroke(points,i===1?'#7cefff':'#46a7c6',i===1?1.6:1,.7);}
    // Data particles travel in the connecting rails.
    stations.forEach((s,i)=>{
      const pulse=reduced.matches?.52:(t*.22+i*.147)%1;
      const f=.28+pulse*.62;
      const p=project(vertex(s.x*f,.16,s.z*f));glow(p.x,p.y,scale*.33,s.c,.72);ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,TAU);ctx.fill();
      if(active===s.id||hover===s.id){const p=project(vertex(s.x,.3,s.z));glow(p.x,p.y,scale*1.65,s.c,.22);stroke(circlePoints(s,0,.32,0,1.55,48).map(project),s.c,2,.9);}
    });
    // Floating dust adds spatial depth without distracting from station labels.
    for(let i=0;i<29;i++){let a=i*2.39996;let r=2+(i%9)*.69;const p=project(vertex(Math.cos(a+t*.012)*r,.6+(i%6)*.52+Math.sin(t+i)*.15,Math.sin(a+t*.012)*r));ctx.globalAlpha=.18+(i%4)*.09;ctx.fillStyle='#92ddec';ctx.fillRect(p.x,p.y,1.3,1.3);}
    ctx.globalAlpha=1;
    updateLabels();
    frame++;
  }
  function updateLabels(){
    const entries=stations.map(s=>({id:s.id,anchor:project(vertex(s.x,s.h,s.z))}));
    entries.push({id:'terminal',anchor:project(vertex(0,3.9,0))});
    // Position badges in screen-space, keeping them legible and within bounds.
    const laid=[];
    entries.sort((a,b)=>a.anchor.y-b.anchor.y);
    for(const e of entries){
      const label=labels.get(e.id);if(!label)continue;
      const w=label.offsetWidth,h=label.offsetHeight;
      let x=clamp(e.anchor.x,w/2+7,W-w/2-7),y=clamp(e.anchor.y-18,h/2+27,H-h/2-42);
      for(let i=0;i<laid.length;i++){
        const a=laid[i];
        if(Math.abs(x-a.x)<(w+a.w)/2+7&&Math.abs(y-a.y)<(h+a.h)/2+7){
          const right=a.x+(a.w+w)/2+9,left=a.x-(a.w+w)/2-9;
          if(right<=W-w/2-7&&left>=w/2+7)x=Math.abs(right-e.anchor.x)<Math.abs(left-e.anchor.x)?right:left;
          else if(right<=W-w/2-7)x=right;else if(left>=w/2+7)x=left;
          else y=clamp(a.y+(h+a.h)/2+12,h/2+27,H-h/2-42);
        }
      }
      laid.push({x,y,w,h});anchorMap.set(e.id,{...e.anchor});
      if(Math.hypot(x-e.anchor.x,y+18-e.anchor.y)>18){
        const c=stations.find(s=>s.id===e.id)?.c||'#65e7f2';
        stroke([{x,y:y+h/2+12},{x:e.anchor.x,y:e.anchor.y+5}],c,.8,.55);
      }
      label.style.left=x+'px';label.style.top=y+'px';label.classList.toggle('active',active===e.id);
    }
  }
  function setFocus(id){
    active=id||null;
    const s=stations.find(s=>s.id===id);
    if(s){target.x=s.x*.18;target.z=s.z*.18;target.y=.45;target.zoom=1.07;}
    else if(id==='terminal'){target.x=0;target.z=0;target.y=.6;target.zoom=1.08;}
    else {target.x=0;target.z=0;target.y=.3;target.zoom=1;}
    document.getElementById('scene-mode').textContent=id?'CÁMARA / ENFOQUE':'CÁMARA / LIBRE';
  }
  function reset(){Object.assign(target,{yaw:.10,pitch:.68,x:0,y:.30,z:0,zoom:1});active=null;document.getElementById('scene-mode').textContent='CÁMARA / LIBRE';}
  function orbit(dir){target.yaw+=dir*Math.PI/7;}
  function pick(x,y){
    let min=Infinity,id=null;
    for(const [key,p] of anchorMap){
      const center=key==='terminal'?project(vertex(0,2.3,0)):project(vertex(stations.find(s=>s.id===key).x,1.05,stations.find(s=>s.id===key).z));
      const d=Math.hypot(x-center.x,y-center.y);
      if(d<scale*1.7&&d<min){min=d;id=key;}
    }return id;
  }
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,yaw:target.yaw,pitch:target.pitch,moved:false};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{
    if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(drag.moved){target.yaw=drag.yaw-dx*.006;target.pitch=clamp(drag.pitch+dy*.004,.40,.96);}}
    else {const rect=canvas.getBoundingClientRect();hover=pick(e.clientX-rect.left,e.clientY-rect.top);canvas.style.cursor=hover?'pointer':'grab';}
  });
  canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved){const rect=canvas.getBoundingClientRect(),id=pick(e.clientX-rect.left,e.clientY-rect.top);if(id)window.dispatchEvent(new CustomEvent('nexus:open',{detail:id}));}drag=null;});
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  canvas.addEventListener('pointerleave',()=>{hover=null;});
  labels.forEach((label,id)=>{label.addEventListener('mouseenter',()=>hover=id);label.addEventListener('mouseleave',()=>hover=null);});
  document.getElementById('orbit-left').addEventListener('click',()=>orbit(-1));
  document.getElementById('orbit-right').addEventListener('click',()=>orbit(1));
  document.getElementById('reset-camera').addEventListener('click',reset);
  window.NexusScene={setFocus,reset,orbit};
  requestAnimationFrame(render);
})();
