// 場景：大廳（報到、照片、拍貼、留言）和宴會廳
const XI=new Path2D('M33 2V24M87 2V24M10 11.5H110M17 24.5H49M71 24.5H103M20 35.5H46V48.5H20ZM74 35.5H100V48.5H74ZM26 52V62M40 52V62M80 52V62M94 52V62M2 65.5H118M18 77.5H48V94.5H18ZM72 77.5H102V94.5H72Z');
const basic=(map,o={})=>new T.MeshBasicMaterial({map,...o});
const sign=(p,t,w,h,x,y,z,v)=>{const n=[...t].length,cw=v?150:n*118+70,ch=v?n*118+70:150;return add(p,pl,basic(tex(cw,ch,c=>{c.fillStyle='#b02c26';c.fillRect(0,0,cw,ch);c.strokeStyle='#eec477';c.lineWidth=5;c.strokeRect(9,9,cw-18,ch-18);c.fillStyle='#f8dc9c';c.font='88px Xi,"Noto Serif TC",serif';c.textAlign='center';c.textBaseline='middle';[...t].forEach((q,i)=>v?c.fillText(q,75,94+i*118):c.fillText(q,94+i*118,78))})),x,y,z,w,h,1)};
const xiPlane=(p,s,x,y,z)=>add(p,pl,basic(tex(512,512,c=>{c.translate(76,106);c.scale(3,3);c.strokeStyle='#f6d58d';c.lineWidth=7;c.stroke(XI)}),{transparent:true}),x,y,z,s,s,1);
const TL=new T.TextureLoader(),photo=(p,n,x,y,z,h,ry=0,rx=0)=>TL.load(`img/${n}.jpg`,t=>{t.encoding=T.sRGBEncoding;const w=h*t.image.width/t.image.height,g=new T.Group();add(g,G.b,M('#dba950',.45),0,0,0,w+.18,h+.18,.08);add(g,pl,basic(t),0,0,.05,w,h,1);g.position.set(x,y,z);g.rotation.set(rx,ry,0,'YXZ');p.add(g)});
const shadow=(p,x,z,w,d=w)=>{const s=add(p,pl,blobM,x,.02,z,w,d,1);s.rotation.x=-PI/2;return s};
const lant=[],lantern=(p,x,y,z)=>{const g=new T.Group(),m=new T.MeshStandardMaterial({color:C('#d8362c'),emissive:C('#a81c14'),emissiveIntensity:.55,roughness:.7}),o=add(g,G.s,m,0,0,0,.52,.44,.52);o.userData.keep=true;for(const q of[.42,-.42])add(g,G.cy,GOLD,0,q,0,.2,.1,.2);add(g,G.cy,GOLD,0,-.72,0,.035,.5,.035);add(g,G.cy,GOLD,0,1.5,0,.012,2.2,.012);bake(g);g.position.set(x,y,z);p.add(g);lant.push(g);GH.push({m:g.children.slice(),home:p,x,z,r:.75,y0:4.4,h:6.6})};
const blossom=(p,x,y,z,n,R0,seed=1)=>{for(let i=0;i<n;i++){const a=i*2.4+seed,q=Math.sqrt(i/n)*R0,o=add(p,G.f,['#f2b7ab','#f7cfc4','#eda396','#fff0e6'][i%4],x+Math.cos(a)*q,y+Math.sin(a)*q*.8,z+Math.sin(i*1.7)*.22,.2+.07*(i%3));o.scale.y*=.85}};
const people=[],put=(p,o,x,z,y,a)=>{const q=make(o,!o.size);q.root.position.set(x,y,z);q.root.rotation.y=a;p.add(q.root);people.push(q);q.home=p;return q};
const solid=[];// 擋路的東西 {x,z,r}
/* 擋在鏡頭和主角之間的東西會變透明 */
const GH=[],ghostM=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:2,transparent:true,opacity:.16,depthWrite:false});
const setGhost=(q,on)=>{q.on=on;const f=o=>{if(!o.isMesh||o.material==blobM)return;if(on){if(o.material==bakeM)o.material=ghostM;else o.visible=false}else{if(o.material==ghostM)o.material=bakeM;o.visible=true}};q.p?q.p.root.traverse(f):q.m.forEach(f)};

/* ===== 宴會廳 z -10.2 … 15 ===== */
const hall=new T.Group();S.add(hall);const W=17,Z0=-10.2,Z1=15;{
const carpet=tex(256,256,x=>{x.fillStyle='#8a2723';x.fillRect(0,0,256,256);x.strokeStyle='#a23a2f';x.lineWidth=5;for(const[a,b]of[[0,0],[256,0],[0,256],[256,256],[128,128]])for(const r of[30,56,82]){x.beginPath();x.arc(a,b,r,0,7);x.stroke()}});carpet.wrapS=carpet.wrapT=T.RepeatWrapping;carpet.repeat.set(12,10);
add(hall,pl,new T.MeshStandardMaterial({map:carpet,roughness:1}),0,0,2.4,W*2,25.4,1).rotation.x=-PI/2;
const st=new T.Group();hall.add(st);add(st,G.b,'#c23a2f',0,0,4.2,2.6,.03,21.6);for(const s of[-1,1])add(st,G.b,GOLD,s*1.24,.003,4.2,.07,.035,21.6);
add(st,G.b,'#6d1d1f',0,3.6,Z0-.1,W*2,7.2,.2);for(const s of[-1,1])add(st,G.b,'#6d1d1f',s*W,3.6,2.4,.2,7.2,25.2);
for(const y of[1.0,6.3]){add(st,G.b,'#d9a650',0,y,Z0+.03,W*2,.06,.06);for(const s of[-1,1])add(st,G.b,'#d9a650',s*(W-.13),y,2.4,.06,.06,25.2)}
add(st,G.b,'#9d2c26',0,.2,-8.5,12,.4,3.2);add(st,G.b,GOLD,0,.4,-6.9,12,.07,.07);add(st,G.b,'#b8402f',0,.1,-6.65,4,.2,.5);
add(st,G.cd,'#e7bd6c',0,3.6,Z0+.1,1.75,.12,1.75).rotation.x=PI/2;add(st,G.cd,'#a52a25',0,3.6,Z0+.14,1.62,.12,1.62).rotation.x=PI/2;
for(const s of[-1,1]){blossom(st,s*4.9,1.3,-8.9,44,1.15,s);add(st,G.cy,'#e7bd6c',s*4.9,.7,-8.9,.34,.7,.34)}bake(st);
xiPlane(hall,2.5,0,3.6,Z0+.23);
photo(hall,'front',-9.9,3.5,Z0+.12,3.6);photo(hall,'duo',9.9,3.5,Z0+.12,3.6);[['a54',-4],['a18',2],['a108',8]].forEach(([n,z])=>photo(hall,n,-W+.2,3.4,z,2.7,PI/2));[['a78',-4],['a156',2],['a70',8]].forEach(([n,z])=>photo(hall,n,W-.2,3.4,z,2.7,-PI/2));
for(const[x,z]of[[-7.2,-6],[7.2,-6],[-3.6,-5],[3.6,-5],[-11,0],[11,0],[-7.2,6],[7.2,6]])lantern(hall,x,5.6,z)}
const apron=add(hall,pl,'#8a2723',0,-.005,19,W*2,8,1);apron.rotation.x=-PI/2;const apron2=add(hall,pl,'#c23a2f',0,.004,19,2.6,8,1);apron2.rotation.x=-PI/2;
const tables=[],seats=[];let tn=0;for(const z of[-.4,7.4])for(const x of[-12.4,-5.6,5.6,12.4]){const g=new T.Group(),k=tn++;g.position.set(x,0,z);hall.add(g);
 add(g,new T.CylinderGeometry(1.4,1.56,.8,40),'#b3302a',0,.42,0);add(g,G.cy,'#fbeedb',0,.835,0,1.46,.04,1.46);add(g,G.cy,'#c9382f',0,.89,0,.98,.05,.98);add(g,G.cy,GOLD,0,.875,0,1.0,.05,1.0);
 for(let i=0;i<3;i++)flower(g,Math.cos(i*2.1)*.1,1.2,Math.sin(i*2.1)*.1,.9,['#f2b7ab','#fff1e4','#d6564b'][i]).rotation.x=-.7;add(g,G.cy,'#fff8ec',0,1.03,0,.1,.24,.1);
 for(let i=0;i<6;i++){const a=i*PI/3+k*.4;dish(g,Math.sin(a)*.66,.92,Math.cos(a)*.66,1.08,i+k)}
 for(let i=0;i<6;i++){const a=i*PI/3+PI/6,s=Math.sin(a),c=Math.cos(a);add(g,G.cy,'#fffaf0',s*1.2,.87,c*1.2,.15,.03,.15);add(g,G.cy,GOLD,s*1.2+c*.23,.91,c*1.2-s*.23,.045,.1,.045);add(g,G.cy,GOLD,s*2.2,.2,c*2.2,.4,.4,.4);add(g,G.cy,'#a52a25',s*2.2,.43,c*2.2,.43,.07,.43);seats.push({x:x+s*2.2,z:z+c*2.2,a:a+PI,who:null})}
 bake(g);shadow(g,0,0,5.4);tables.push({x,z});solid.push({x,z,r:3.05})}
const base={eye:'笑笑',mouth:'微笑',extra:'無'};
const HSo={skin:'#ffe9d6',hair:'_浩晟',hc:'#2b2022',eye:'_浩晟',mouth:'微笑',wear:'_西裝',wc:'#2a2b34',extra:'無',hold:'酒杯',size:[1.03,1.06,1.03]},YTo={skin:'#fff0e4',hair:'_湧婷',hc:'#3a2622',eye:'_湧婷',mouth:'_紅唇',wear:'_旗袍',wc:'#c8282a',extra:'_新娘',hold:'酒杯',size:[1,1,1]};
const HS=put(hall,HSo,-1.05,-7.8,.4,.1),YT=put(hall,YTo,1.05,-7.8,.4,-.1);
HS.name='浩晟';YT.name='湧婷';
const SK=['#ffe9d6','#fbd8bd','#eec09a','#ffe0cb','#d9a47c'],guest=()=>({...rnd(),extra:pick(['無','無','無','眼鏡','眼鏡','髮花','紳士帽']),skin:pick(SK),hold:'空手',hc:pick(['#2b2022','#4d2f25','#8a5533','#b9b2ad','#2b2022','#4d2f25'])});
seats.forEach((s,i)=>{if((i*7+3)%11<6){const p=put(hall,guest(),s.x,s.z,.42,s.a);p.sit=true;p.eat=Math.random()*9;s.who=p}});
/* 走動的賓客：每個人之間、和主角之間都保持距離，碰到就繞開或換方向 */
const D=1.55,ZR=g=>g==foyer?{x:[-FW+.9,FW-.9],z:[16.2,37.4],a:15,b:43}:{x:[-W+.9,W-.9],z:[-5.6,14],a:-20,b:15};
const free=(g,x,z,m=-.1)=>{const Z=ZR(g);if(x<Z.x[0]||x>Z.x[1]||z<Z.z[0]||z>Z.z[1])return false;for(const q of solid)if(q.z>Z.a&&q.z<Z.b&&Math.hypot(x-q.x,z-q.z)<q.r+m)return false;return true};
const fclear=(g,a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.3)||1;for(let i=0;i<=n;i++)if(!free(g,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
const room=(p,x,z,me_=true)=>{const c=p.root.position;for(const q of people)if(q!=p&&q.home==p.home&&!q.sit&&!q.off){const o=q.root.position,d=Math.hypot(x-o.x,z-o.z);if(d<D&&d<Math.hypot(c.x-o.x,c.z-o.z))return false}if(me_&&p.home.visible&&!seat){const d=Math.hypot(x-pos.x,z-pos.z);if(d<D&&d<Math.hypot(c.x-pos.x,c.z-pos.z))return false}return true};
const stroll=(g,o,N,i)=>{const p=put(g,o,N[i][0],N[i][1],0,Math.random()*6);p.w={N,n:i,wait:Math.random()*2,best:99,slow:0,side:Math.random()<.5?1:-1};return p};
let aisle=false;/* 新人走紅毯時，大家把中間讓出來 */
const retarget=(p,wait)=>{const w=p.w,c=[p.root.position.x,p.root.position.z],L=w.N.map((_,i)=>i).filter(i=>i!=w.n&&!(aisle&&p.home==hall&&(Math.abs(w.N[i][0])<4||w.N[i][0]*c[0]<0))&&fclear(p.home,c,w.N[i])&&Math.hypot(w.N[i][0]-c[0],w.N[i][1]-c[1])>1.5);if(L.length)w.n=pick(L);w.wait=wait;w.best=99;w.slow=0};
const strollStep=(p,dt)=>{const w=p.w,r=p.root,c=r.position;if(w.wait>0){w.wait-=dt;return false}const t=w.N[w.n],dx=t[0]-c.x,dz=t[1]-c.z,l=Math.hypot(dx,dz);
 if(l<.25){retarget(p,Math.random()<.5?1+Math.random()*2.5:0);return false}
 if(l<w.best-.12){w.best=l;w.slow=0}else if((w.slow+=dt)>1.1){w.side*=-1;retarget(p,.5+Math.random());return false}
 const s=Math.min(l,1.6*dt),a0=Math.atan2(dx,dz);for(const k of[0,.6,1.15,-.6,-1.15]){const a=a0+k*w.side,x=c.x+Math.sin(a)*s,z=c.z+Math.cos(a)*s;if(free(p.home,x,z)&&room(p,x,z)){c.x=x;c.z=z;let q=a-r.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));r.rotation.y+=q*Math.min(1,dt*7);return true}}return false};
/* 主角撞到人：對方被輕輕推開一點，推不動就擋住 */
const nudge=(p,dx,dz,s)=>{const c=p.root.position;for(const k of[0,.8,-.8]){const a=Math.atan2(dx,dz)+k,x=c.x+Math.sin(a)*s,z=c.z+Math.cos(a)*s;if(free(p.home,x,z)&&room(p,x,z,false)){c.x=x;c.z=z;return}}};
const HN=[[0,-4.4],[0,0],[0,3.5],[0,7.5],[0,12],[-5.6,3.5],[5.6,3.5],[-11,3.5],[11,3.5],[-6,12.3],[6,12.3],[-13,12.3],[13,12.3],[-6.5,-4.6],[6.5,-4.6]];

/* ===== 大廳 z 15 … 40 ===== */
const foyer=new T.Group();S.add(foyer);const FW=12.5,leaf=[],FG={};
/* 一組擺設：位置、轉向、會擋路的圓（用自己的座標） */
const L2W=(x,z,ry,lx,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry)];
const prop=(name,x,z,ry,r,h,sol,fn)=>{const g=new T.Group();fn(g);bake(g);g.position.set(x,0,z);g.rotation.y=ry;foyer.add(g);GH.push({m:g.children,home:foyer,x,z,r,h});for(const[lx,lz,q]of sol){const[a,b]=L2W(x,z,ry,lx,lz);solid.push({x:a,z:b,r:q})}FG[name]=g;return g};
{const tile=tex(256,256,x=>{x.fillStyle='#ecd6b4';x.fillRect(0,0,256,256);x.strokeStyle='#dcbd8d';x.lineWidth=4;x.strokeRect(0,0,256,256);x.beginPath();x.moveTo(128,30);x.lineTo(226,128);x.lineTo(128,226);x.lineTo(30,128);x.closePath();x.stroke()});tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(10,12);
add(foyer,pl,new T.MeshStandardMaterial({map:tile,roughness:.9}),0,0,30,FW*2,30,1).rotation.x=-PI/2;
const f=new T.Group();foyer.add(f);add(f,G.b,'#c23a2f',0,0,30,2.8,.03,30);for(const s of[-1,1])add(f,G.b,GOLD,s*1.33,.003,30,.07,.035,30);
const wall='#8f2f2a';for(const s of[-1,1]){add(f,G.b,wall,s*(FW+1.9)/2,3.6,15,FW-1.9,7.2,.3);add(f,G.b,'#f3e2c4',s*(FW+1.9)/2,.6,15.17,FW-1.9,1.2,.06);add(f,G.b,wall,s*FW,3.6,30,.2,7.2,30);add(f,G.b,'#f3e2c4',s*(FW-.13),.6,30,.06,1.2,30);add(f,G.b,GOLD,s*(FW-.16),1.22,30,.06,.06,30);add(f,G.b,GOLD,s*1.98,2.35,15.12,.16,4.7,.34);add(f,G.b,GOLD,s*(FW+1.9)/2,1.22,15.2,FW-1.9,.06,.06)}
add(f,G.b,wall,0,5.95,15,3.8,2.5,.3);add(f,G.b,GOLD,0,4.72,15.12,4.1,.16,.34);bake(f)}
// 報到桌：一進來左手邊
prop('desk',-5.8,32,.12,2,1.9,[[-1.1,-.1,1.45],[0,-.1,1.45],[1.1,-.1,1.45]],g=>{add(g,G.b,'#b3302a',0,.5,0,3.4,1,1.1);add(g,G.b,'#fbeedb',0,1.02,0,3.5,.06,1.2);add(g,G.b,GOLD,0,.85,.56,3.4,.05,.03);add(g,G.b,'#fffaf0',.2,1.09,.15,.7,.06,.5).rotation.y=.1;add(g,G.cy,'#fff8ec',-1.2,1.22,-.1,.13,.35,.13);blossom(g,-1.2,1.65,-.1,12,.3);for(let i=0;i<3;i++)add(g,G.b,i%2?GOLD:'#c9382f',1.25,1.13+i*.16,-.1,.5-.06*i,.15,.4)});
// 照片區：左後方，整區斜斜面向走進來的賓客
const PR=.66,PX=-9.4,PZ=19.2;prop('frame',PX,PZ,PR,1.8,5.4,[[-1.2,0,1.05],[0,0,1.05],[1.2,0,1.05]],e=>{const wd='#7a4526',wl='#9c6236';for(const s of[-1,1])add(e,G.b,wd,s*.95,2.1,-.2,.13,4.5,.12).rotation.z=-s*.1;add(e,G.b,wd,0,2.2,-.7,.12,4.5,.1).rotation.x=-.18;add(e,G.b,wl,0,.86,.12,3.1,.14,.36);
 const H=3.9,Wd=2.6,y=3.0;for(const[k,d,cc]of[[.34,.16,wd],[.2,.24,wl],[.07,.27,GOLD]]){for(const s of[-1,1]){add(e,G.b,cc,s*(Wd/2+k/2),y,d/2,k,H+k*2,d);add(e,G.b,cc,0,y+s*(H/2+k/2),d/2,Wd,k,d)}}for(const s of[-1,1])for(const t of[-1,1]){add(e,G.f,GOLD,s*(Wd/2+.2),y+t*(H/2+.2),.26,.13,.13,.05);add(e,G.f,wl,s*(Wd/2+.2),y+t*(H/2+.2),.3,.07,.07,.04)}});
TL.load('img/duo.jpg',t=>{t.encoding=T.sRGBEncoding;add(FG.frame,pl,basic(t),0,3.0,.2,2.6,3.9,1)});
const BKS=[['bookA',-1.75,'#b3302a'],['bookB',1.75,'#f3e2c8']].map(([n,lx,c1])=>{const[x,z]=L2W(PX,PZ,PR,lx,3.5);prop(n,x,z,PR,1.2,2.3,[[0,0,1.2]],g=>{add(g,G.cy,GOLD,0,.06,0,.72,.12,.72);add(g,new T.CylinderGeometry(.4,.52,.95,28),'#fbeedb',0,.55,0);for(const s of[-1,1]){add(g,G.b,'#fffaf0',s*.36,1.13,0,.72,.07,.98).rotation.set(.35,0,s*.12,'YXZ');add(g,G.b,c1,s*.38,1.08,0,.82,.05,1.08).rotation.set(.35,0,s*.12,'YXZ');add(g,G.b,'#c9b49a',s*.36,1.175,0,.46,.01,.6).rotation.set(.35,0,s*.12,'YXZ')}add(g,G.b,GOLD,0,.95,-.68,.06,1.9,.06)});return L2W(x,z,PR,0,1.5)});
// 留言區：右後方靠牆
const NR=-.72,NX=10.1,NZ=19;const NOTE_AT=L2W(NX,NZ,NR,0,1.95);prop('note',NX,NZ,NR,2,4,[[-1.4,0,1.05],[0,0,1.05],[1.4,0,1.05]],g=>{for(const s of[-1,1]){add(g,G.cy,GOLD,s*1.75,1.5,-.1,.07,3,.07);add(g,G.s,GOLD,s*1.75,3.05,-.1,.13);add(g,G.cy,GOLD,s*1.75,.04,-.1,.32,.08,.32)}add(g,G.b,GOLD,0,1.95,-.06,3.5,2.15,.1);add(g,G.b,'#a52a25',0,1.95,0,3.32,1.97,.06);
 ['#f7d9b8','#f6cfc6','#fff1dc','#f2b9ae','#f4d9a0','#f7c9c4','#f3e0b5','#f3c4b5','#fff1dc','#f6cfc6'].forEach((c,i)=>{const n=add(g,G.b,c,-1.24+(i%5)*.62,2.4-(i/5|0)*.9+Math.sin(i*3)*.07,.05,.46,.56,.03);n.rotation.z=Math.sin(i*5)*.13;const y=n.position.y,x=n.position.x;[()=>add(g,G.f,'#fffdf8',x,y,.09,.11,.11,.05),()=>flower(g,x,y,.08,.75,'#d6564b'),()=>add(g,G.f,'#c8372d',x,y,.09,.12,.1,.05),()=>flower(g,x,y,.08,.75,'#eec477')][i%4]()});
 add(g,G.b,'#b3302a',0,.42,.55,1.7,.84,.6);add(g,G.b,'#fbeedb',0,.86,.55,1.8,.05,.7);add(g,G.cy,GOLD,.55,1.0,.5,.1,.24,.1);for(const k of[-.04,.05])add(g,G.cy,'#6b3221',.55+k,1.2,.5,.018,.4,.018).rotation.z=-k*4;add(g,G.b,'#f7d9b8',-.3,.9,.6,.42,.03,.3).rotation.y=.2;add(g,G.b,'#f6cfc6',-.05,.92,.55,.42,.03,.3).rotation.y=-.25});
solid.push({x:12.6,z:18.7,r:1.7},{x:11.4,z:17,r:2},{x:9.4,z:16.4,r:1.6}); // 板子後面走不進去
// 右前方：囍椅花景，兩位賓客坐著聊天
const CR=-.85,CX=9.7,CZ=28.4;prop('chairs',CX,CZ,CR,2.4,4.4,[[-1.7,0,1.25],[0,-.1,1.35],[1.7,0,1.25]],g=>{const wd='#8a3f26';add(g,new T.TorusGeometry(2.05,.09,8,48),GOLD,0,2.35,-1.0);add(g,G.cd,'#a52a25',0,2.35,-1.08,1.96,.06,1.96).rotation.x=PI/2;for(let i=0;i<34;i++){const a=-2.35+i/33*4.7+PI,q=2.05+(i%3)*.1;add(g,G.f,['#f2b7ab','#f7cfc4','#fff0e6','#eda396','#d6564b'][i%5],Math.sin(a)*q,2.35+Math.cos(a)*q,-.92+(i%2)*.1,.2+.06*(i%3))}
 for(const s of[-1,1]){const x=s*1.35;add(g,G.b,wd,x,.5,0,1.05,.1,.95);for(const a of[-1,1]){for(const b of[-1,1])add(g,G.b,wd,x+a*.46,.25,b*.4,.09,.5,.09);add(g,G.b,wd,x+a*.48,1.0,-.42,.09,1.1,.09);add(g,G.b,wd,x+a*.5,.86,0,.08,.08,.9)}add(g,G.b,wd,x,1.52,-.42,1.15,.13,.1);add(g,G.b,'#b3302a',x,.58,.02,.9,.09,.8)}
 add(g,G.b,wd,0,.62,-.1,.85,.09,.75);for(const a of[-1,1])add(g,G.b,wd,a*.34,.3,-.1,.08,.6,.6);add(g,G.cy,'#3a2a26',0,.74,-.1,.25,.14,.18);for(const[a,b,q]of[[-.16,1.0,.17],[.12,1.08,.19],[.3,.97,.13],[0,1.22,.14]])add(g,G.f,'#7aa06a',a,b,-.1,q*1.25,q*.7,q)});
for(const s of[-1,1]){prop('door'+s,s*3.7,16.1,0,1.3,2,[[0,0,1.35]],g=>{blossom(g,0,1.0,0,40,.95,s*2);add(g,G.cy,'#e7bd6c',0,.35,0,.32,.7,.32)});prop('ent'+s,s*11,35.6,0,1.2,2.2,[[0,0,1.4]],g=>{blossom(g,0,1.2,0,34,.9,s);add(g,G.cy,'#b3302a',0,.4,0,.4,.8,.4)})}
for(const[x,z,a,b]of[[-5.8,32,4.6,2.4],[PX,PZ,4.6,4],[NX,NZ,4.4,3.4],[CX,CZ,5.6,5],...BKS.map(([x,z])=>[x-Math.sin(PR)*1.5,z-Math.cos(PR)*1.5,2.3,2.3])])shadow(foyer,x,z,a,b);
for(const s of[-1,1]){const p=new T.Group();p.position.set(s*1.9,0,15.05);foyer.add(p);add(p,G.b,'#a82a25',-s*.95,2.3,0,1.84,4.56,.16);for(let i=0;i<4;i++)for(let j=0;j<7;j++)add(p,G.f,GOLD,-s*(.35+i*.36),.55+j*.6,.09,.065);add(p,G.t,'#f0c766',-s*1.62,2.2,.16,.17);bake(p);leaf.push(p)}
for(const[x,z]of[[-5,17],[5,17],[-11.4,25.5],[11.4,23.5],[-11.4,34],[11.4,34]])lantern(foyer,x,5.5,z);
const host=put(foyer,{...base,skin:'#ffe0cb',hair:'丸子頭',hc:'#3a2622',eye:'圓圓',wear:'旗袍',wc:'#d8766b',hold:'空手',extra:'髮花'},-5.95,30.8,0,.12);host.name='招待';solid.push({x:-5.95,z:30.8,r:1.2});
for(const s of[-1,1]){const[x,z]=L2W(CX,CZ,CR,s*1.35,.02),p=put(foyer,guest(),x,z,.56,CR-s*.45);p.sit=true}
const FN=[[0,18.6],[0,23],[0,27.6],[0,32],[5,21.4],[5.4,25],[5.4,32.6],[-3.4,26.6],[-9.4,27.6],[7.2,22.4],[3.4,35],[-3,21.4]];
for(const i of[1,4,6,8,10])stroll(foyer,{...guest(),hold:pick(['空手','空手','喜餅','酒杯'])},FN,i);
for(const i of[5,12,14])stroll(hall,{...base,skin:pick(SK),hair:pick(['短髮','丸子頭','旁分']),hc:'#2b2022',wear:'西裝',wc:'#8b2b28',hold:'_托盤'},HN,i);
for(const i of[1,8,9])stroll(hall,{...guest(),hold:pick(['酒杯','空手','喜餅'])},HN,i);

/* ===== 送客區 z 44 … 58 ===== */
const bye=new T.Group();S.add(bye);const BW=12;{
const g=new T.Group();bye.add(g);add(g,G.b,'#ecd6b4',0,-.03,52,BW*2,.06,18);add(g,G.b,'#c23a2f',0,.0,52,3.4,.04,18);for(const s of[-1,1])add(g,G.b,GOLD,s*1.62,.004,52,.07,.045,18);
add(g,G.b,'#8f2f2a',0,3.6,44.4,BW*2,7.2,.2);add(g,G.b,'#f3e2c4',0,.6,44.53,BW*2,1.2,.06);for(const s of[-1,1])add(g,G.b,'#8f2f2a',s*BW,3.6,52,.2,7.2,18);
add(g,G.cd,GOLD,0,2.9,44.75,2.5,.12,2.5).rotation.x=PI/2;add(g,G.cd,'#a52a25',0,2.9,44.79,2.36,.12,2.36).rotation.x=PI/2;
for(let i=0;i<46;i++){const a=i/46*2*PI,r=2.5+(i%3)*.12;add(g,G.f,['#f2b7ab','#f7cfc4','#eda396','#fff0e6','#d6564b'][i%5],Math.sin(a)*r,2.9+Math.cos(a)*r,44.95+(i%2)*.12,.27+.06*(i%3))}
for(const s of[-1,1]){blossom(g,s*3.3,.75,45.4,40,.85,s);blossom(g,s*4.5,.45,45.8,22,.55,s*3)}
for(let i=0;i<4;i++){const x=-2.7-i*1.9;solid.push({x,z:49,r:.75},{x:x-.95,z:49,r:i<3?.75:.1});add(g,G.cy,GOLD,x,.5,49.0,.05,1,.05);add(g,G.s,GOLD,x,1.03,49.0,.09);add(g,G.cy,GOLD,x,.03,49.0,.2,.06,.2);if(i<3)add(g,new T.TubeGeometry(new T.CatmullRomCurve3([0,.5,1].map(k=>new T.Vector3(x-1.9*k,.92-.26*(1-(2*k-1)**2),49.0))),10,.045,6),'#b3302a')}
bake(g);xiPlane(bye,3.3,0,2.9,44.87);for(const[x,z]of[[-6,46.5],[6,46.5],[-9.5,50],[9.5,50]])lantern(bye,x,5.4,z)}
const HB=put(bye,{...HSo,hold:'空手'},-1.95,46.4,0,.16),YB=put(bye,{...YTo,hold:'_喜糖籃'},1.95,46.4,0,-.16);
const cam3=put(bye,{...base,skin:'#eec09a',hair:'旁分',hc:'#4d2f25',eye:'圓圓',wear:'毛衣',wc:'#5f7ba0',hold:'_相機',extra:'眼鏡'},3.7,51.4,0,-2.5);
const line_=[0,1,2,3].map(i=>put(bye,guest(),-3.4-i*1.75,47.7,0,1.57));
const signs=()=>{sign(bye,'琴瑟和鳴百年好',4.4,.74,0,6.1,45.3);sign(bye,'浩氣盛情迎湧愛',.72,4.1,3.75,3.7,44.72,1);sign(bye,'晟光璀璨耀婷華',.72,4.1,-3.75,3.7,44.72,1);sign(bye,'新人合影',2.2,.62,9.4,4.6,44.6);
 sign(hall,'琴瑟和鳴百年好',4.6,.77,0,5.78,Z0+.28);sign(hall,'浩氣盛情迎湧愛',.8,4.8,3.1,3.05,Z0+.16,1);sign(hall,'晟光璀璨耀婷華',.8,4.8,-3.1,3.05,Z0+.16,1);
 sign(foyer,'琴瑟和鳴百年好',4.4,.74,0,5.24,15.34);sign(foyer,'浩氣盛情迎湧愛',.72,4.15,2.62,3.4,15.34,1);sign(foyer,'晟光璀璨耀婷華',.72,4.15,-2.62,3.4,15.34,1);
 sign(FG.desk,'報到處',1.6,.54,0,.45,.58);sign(FG.frame,'照片區',1.7,.58,0,5.65,.2);sign(FG.note,'留言區',1.7,.58,0,3.4,.02);sign(FG.bookA,'中式婚紗照',2.1,.48,0,2.1,-.64);sign(FG.bookB,'西式婚紗照',2.1,.48,0,2.1,-.64);
 for(const s of[-1,1]){const l=leaf[(s+1)/2];const p=add(l,pl,basic(tex(256,512,c=>{c.translate(s<0?96:-160,150);c.scale(2.7,2.7);c.translate(0,0);c.strokeStyle='#f6d58d';c.lineWidth=7;c.stroke(XI)}),{transparent:true}),-s*.95,2.6,.1,1.86,3.72,1)}};
const stand=new T.Group();S.add(stand);add(stand,G.cy,'#fbeedb',0,-.12,0,1.5,.22,1.5);add(stand,G.cy,GOLD,0,-.27,0,1.62,.1,1.62);add(stand,G.cy,'#8f2a25',0,-.45,0,1.75,.28,1.75);
