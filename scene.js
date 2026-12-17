/* Code-native isometric factory. Separate pipes represent separate liquid circuits. */
(function(root){
const positions={site:[80,545,5],utility:[90,310,122],fabric:[440,25,145],csc:[275,360,125],hall:[465,410,128],tenant:[610,70,150],ops:[660,555,60],facility:[70,78,100],rack:[795,237,100],cdu:[835,420,85],plant:[1100,220,132]};
const canvas=document.getElementById('factory'),ctx=canvas.getContext('2d'),container=document.getElementById('sockets');let w=900,h=500,dpr=1,scale=1,ox=0,oy=0,state=null,time=0;
const raw=(x,y,z=0)=>({x:(x-y)*.82,y:(x+y)*.39-z});
function project(x,y,z=0){const p=raw(x,y,z);return{x:ox+p.x*scale,y:oy+p.y*scale};}
function poly(points,fill,stroke='#78919c55'){ctx.beginPath();points.forEach((p,i)=>{const q=raw(...p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
function line(points,color,width=2,alpha=1){ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();points.forEach((p,i)=>{const q=raw(...p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.restore();}
function box(x,y,b,d,z,col=['#45616b','#233b48','#304d5c'],base=0){poly([[x,y,z+base],[x+b,y,z+base],[x+b,y+d,z+base],[x,y+d,z+base]],col[0]);poly([[x,y+d,base],[x+b,y+d,base],[x+b,y+d,z+base],[x,y+d,z+base]],col[1]);poly([[x+b,y,base],[x+b,y+d,base],[x+b,y+d,z+base],[x+b,y,z+base]],col[2]);}
function dot(x,y,z,color,r=3){const p=raw(x,y,z);ctx.save();ctx.shadowColor=color;ctx.shadowBlur=12;ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fill();ctx.restore();}
function label(str,x,y,z,color='#a4c4cf',size=15){const p=raw(x,y,z);ctx.fillStyle=color;ctx.font=`600 ${size}px 'Barlow Condensed',sans-serif`;ctx.textAlign='center';ctx.fillText(str,p.x,p.y);}
function packet(route,f,color){const n=(route.length-1)*f,i=Math.min(route.length-2,Math.floor(n)),t=n-i,a=route[i],b=route[i+1];dot(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(a[2]||0)+((b[2]||0)-(a[2]||0))*t,color,4);}
function pipe(route,color,t=0){line(route,'#0d1c24',13);line(route,color,7,.8);line(route,'#ffffff',1,.25);if(!state.reduced)for(let k=0;k<4;k++)packet(route,(time*.09+k/4+t)%1,color);}
function installed(zone){return state.view!=='mission'||state.game.mode==='random'||[...state.game.installed].some(s=>s.endsWith('@'+zone));}
function rack(x,y,color,on=true,load=1,small=false){const bw=small?24:32,depth=small?35:48,height=small?55:82;box(x,y,bw,depth,height,on?['#4e6974','#243e4d','#365263']:['#2c3e47','#1a2b36','#243944']);for(let z=10;z<height-5;z+=10){line([[x+4,y+depth+.5,z],[x+bw-5,y+depth+.5,z]],on?color:'#52626b',2,on?.35+load*.65:.4);if(on)dot(x+bw-5,y+depth+.5,z,color,1.1);}line([[x+bw,y+4,height-2],[x+bw,y+depth-4,height-2]],'#84959a',1);}
function cluster(x,y,color,name,zone){const on=installed(zone);poly([[x-12,y-12,3],[x+125,y-12,3],[x+125,y+93,3],[x-12,y+93,3]],on?'#2a4148':'#1a2e39',on?color+'88':'#39505c');for(let i=0;i<3;i++)rack(x+36*i,y+15,color,on,1,true);label(name,x+54,y+83,4,on?color:'#698490',16);}
function fan(x,y,z){const p=raw(x,y,z);ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.48);ctx.strokeStyle='#83b5c2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke();ctx.rotate(state.reduced?0:time*(state.plant==='dry'?1.2:2));for(let k=0;k<4;k++){ctx.rotate(Math.PI/2);ctx.fillStyle='#547f8e';ctx.beginPath();ctx.moveTo(2,2);ctx.quadraticCurveTo(9,-11,14,-2);ctx.quadraticCurveTo(12,7,2,2);ctx.fill();}ctx.restore();}
function draw(s,t){state=s;time=t;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);
// Raised cutaway site and exterior yard.
box(0,0,945,595,12,['#1e3540','#132631','#182e3a'],-12);poly([[975,150,0],[1200,150,0],[1200,470,0],[975,470,0]],'#233640','#4f636c');
for(let x=0;x<=945;x+=45)line([[x,0,1],[x,595,1]],'#60818f',.6,.17);for(let y=0;y<=595;y+=45)line([[0,y,1],[945,y,1]],'#60818f',.6,.17);
line([[0,0,4],[945,0,4],[945,125,4]],'#9bb5bf',3,.5);for(let x=0;x<940;x+=100)box(x,0,5,5,17,['#75949e','#425c6b','#536e7d']);
// Power underfloor bus.
const power=[[70,145,5],[70,565,5],[885,565,5],[885,70,5],[365,70,5]];line(power,'#0e242c',14);line(power,'#b6ef81',4,.6);if(!s.reduced)packet(power,(time*.08)%1,'#d7ff9b');
// Back-row switch fabric and cabling.
box(315,25,370,30,19,installed('fabric')?['#537a83','#2b4b59','#396273']:['#304653','#1d303d','#243f4d']);for(let i=0;i<24;i++)dot(325+i*14,56,10,installed('fabric')?'#77d9ef':'#46616c',1.3);
for(let x=370;x<860;x+=180)line([[x,54,14],[x,82,14],[x+50,82,14],[x+50,110,14]],'#7eb6d8',2,.4);
// Grid substation.
box(20,90,105,80,12,['#626e60','#3a4a43','#465950']);for(let i=0;i<3;i++){box(31+i*28,105,20,40,36,['#849080','#4f6557','#657865'],12);for(let k=0;k<3;k++)dot(40+i*28,116+k*10,52,'#b6ef81',2);}label('GRID SUPPLY',70,163,8,'#b6ef81');
// TCS loop on rack side: 45°C supply enters, 55°C return leaves.
const tcsHot=[[790,245,30],[825,245,30],[825,377,30],[847,377,30]];
const tcsCold=[[847,401,20],[800,401,20],[800,272,20],[760,272,20]];
pipe(tcsHot,'#ff9b75');pipe(tcsCold,'#72dbe8',.3);
// Facility-water loop stays on other side of CDU, runs OUTSIDE to plant.
const hot=[[888,376,30],[960,376,30],[960,280,30],[1040,280,30]];
const cold=[[1040,307,20],[984,307,20],[984,425,20],[888,425,20]];
pipe(hot,'#ff9b75',.2);pipe(cold,'#72dbe8',.6);
label('FACILITY RETURN 50°C',975,365,52,'#ffad86',12);label('SUPPLY 40°C',988,440,20,'#8bdded',12);
// Three dedicated workload pools.
s.result.groups.forEach((g,i)=>{const x=345+i*177,y=130,color=g.color,on=installed('tenant')&&!g.off;poly([[x-12,y-12,2],[x+143,y-12,2],[x+143,y+168,2],[x-12,y+168,2]],i===0?'#2c4338':i===1?'#263e4b':'#36354b',color+'66');for(let row=0;row<2;row++)for(let col=0;col<3;col++)rack(x+col*45,y+row*83,color,on,g.remaining);label(`T${i+1} ${i===0?'CRITICAL':i===1?'STANDARD':'FLEXIBLE'}`,x+62,y+165,4,color,15);if(g.off)label('POWERED DOWN',x+60,y+75,104,'#ffad7b',15);else if(g.remaining===0)label('IDLE',x+60,y+75,104,'#a9bdc8',15);});
// Explicit independent management compute; never labeled tenant capacity.
cluster(35,285,'#7ee0cc','UTILITY CLUSTER','utility');cluster(215,350,'#b6ef81','COMMON SERVICES','csc');cluster(405,395,'#a7b7ff','DH CONTROL PLANE','hall');
const event=[[270,350,40],[270,322,40],[490,322,40],[490,394,40]];line(event,'#b6ef81',2,.7);if(!s.reduced)packet(event,(time*.18)%1,'#b6ef81');
// Operations console.
box(605,505,112,47,28,['#446274','#263f50','#314e60']);for(let i=0;i<3;i++){box(615+i*32,514,23,5,18,['#567d87','#305563','#427080'],28);line([[618+i*32,520,34],[632+i*32,520,34],[632+i*32,520,40]],'#81dfd6',2);}label('OPERATIONS',665,553,5,'#e2abbd',15);
// CDU heat exchanger, two physically separate sides.
box(835,360,54,76,64,['#72909a','#365d6d','#4e7585']);for(let i=0;i<5;i++)line([[841+i*8,437,8],[841+i*8,437,56]],i<2?'#ff9b75':'#72dbe8',2,.8);label('TCS | FACILITY',861,445,75,'#c4e3e7',11);
// External chiller / dry-cooler equipment with visible fans and compressors.
box(1020,220,148,151,22,['#566d77','#314d5a','#405f6c']);for(let y=0;y<2;y++)for(let x=0;x<2;x++){box(1030+x*66,230+y*64,56,55,28,['#6f8990','#415e6a','#52727f'],22);fan(1058+x*66,257+y*64,51);}for(let i=0;i<2;i++){box(1033+i*64,383,50,42,34,['#597b83','#304f62','#426879']);dot(1074+i*64,426,23,s.plant==='chiller'?'#b6ef81':'#60737b',3);}label('EXTERNAL HEAT REJECTION',1090,449,5,'#9dcbd4',16);
// Heat leaving to outdoor air, not returning heat from ambient.
if(!s.reduced)for(let i=0;i<5;i++){const f=(time*.25+i*.2)%1;line([[1040+i*25,248,70+f*42],[1040+i*25,248,81+f*42]],'#ffb184',2,(1-f)*.6);}
label('AI FACTORY',160,585,2,'#7696a6',20);label('45°C RACK INLET',795,285,5,'#72dbe8',13);
// The learning trace jumps circuits at the exchanger; it is not a fluid parcel.
if(s.view==='cooling'){const points=[[760,235,100],[790,245,30],[847,377,60],[980,280,30],[1100,280,65],[984,425,20],[860,406,60],[800,272,20],[760,235,100]];const p=points[s.coolIndex];dot(...p,'#fff5b3',9);const q=raw(...p);ctx.strokeStyle='#fff4b477';ctx.lineWidth=2;ctx.beginPath();ctx.arc(q.x,q.y,16+(s.reduced?0:Math.sin(time*3)*3),0,7);ctx.stroke();}
ctx.restore();updateSockets();}
function updateSockets(){if(!state)return;for(const button of container.children){const zone=button.dataset.zone,p=project(...positions[zone]);button.style.left=p.x+'px';button.style.top=p.y+'px';button.classList.toggle('installed',installed(zone));button.classList.toggle('available',!!state.game.selected&&state.game.phase==='playing'&&state.view==='mission');button.classList.toggle('focused',state.focusZone===zone);}}
function resize(){const r=canvas.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);scale=Math.min(w/1510,h/820);ox=w/2-145*scale;oy=h/2-300*scale;updateSockets();}
function init(content,onPlace){for(const z of content.zones){const b=document.createElement('button');b.className='socket';b.dataset.zone=z.id;b.textContent=z.short;b.setAttribute('aria-label',z.name+': '+z.context);b.title=z.context;b.onclick=()=>onPlace(z.id);b.ondragover=e=>{e.preventDefault();b.classList.add('focused');};b.ondragleave=()=>b.classList.remove('focused');b.ondrop=e=>{e.preventDefault();onPlace(z.id,e.dataTransfer.getData('text/plain'));};container.append(b);}new ResizeObserver(resize).observe(canvas);resize();}
root.FactoryScene={init,draw,project};
})(window);
