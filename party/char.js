// 湯圓人：造型零件、動作、菜色
const T=THREE,$=i=>document.getElementById(i),PI=Math.PI,cv=$('c');
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;
const S=new T.Scene();S.background=new T.Color('#4a1518');S.fog=new T.Fog('#4a1518',18,38);
const cam=new T.PerspectiveCamera(40,1,.5,80);
S.add(new T.HemisphereLight(0xfff3e2,0xb9786c,.98));const sun=new T.DirectionalLight(0xfff0d8,.46);sun.position.set(0,8,9);S.add(sun);
function C(h){return new T.Color(h).convertSRGBToLinear()}
const mats={},M=(h,r=.8)=>mats[h+r]||(mats[h+r]=new T.MeshStandardMaterial({color:C(h),roughness:r}));
const GS=new T.SphereGeometry(1,22,16),GL=new T.SphereGeometry(1,10,8);let low=false;// 賓客用省面數的版本
const G={get s(){return low?GL:GS},f:new T.SphereGeometry(1,8,6),k:new T.ConeGeometry(1,2,12).rotateX(Math.PI),cy:new T.CylinderGeometry(1,1,1,24),cd:new T.CylinderGeometry(1,1,1,64),b:new T.BoxGeometry(1,1,1),t:new T.TorusGeometry(1,.09,6,24)};
const add=(p,g,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const o=new T.Mesh(g,typeof m=='string'?M(m):m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o};
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};

/* 把一組零件併成一個模型，手機才跑得動 */
const bakeM=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,side:2});
const bake=g=>{g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),L=[];g.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.map&&!o.material.transparent&&!o.userData.keep)L.push(o)});let nv=0,ni=0;for(const o of L){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3),I=new Uint32Array(ni),m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3();let a=0,b=0;
 for(const o of L){m.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(m);const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,x=o.geometry.index,c=o.material.color;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m).toArray(P,(a+i)*3);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(N,(a+i)*3);c.toArray(K,(a+i)*3)}const q=x?x.count:p.count;for(let i=0;i<q;i++)I[b+i]=a+(x?x.getX(i):i);a+=p.count;b+=q;o.parent.remove(o)}
 const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(P,3));e.setAttribute('normal',new T.BufferAttribute(N,3));e.setAttribute('color',new T.BufferAttribute(K,3));e.setIndex(new T.BufferAttribute(I,1));const o=new T.Mesh(e,bakeM);g.add(o);return o};

/* ---------- 湯圓人：一顆圓身體，臉、衣服、頭髮都沿著同一個曲面長出來 ---------- */
const H0=.12,H1=1.78,rad=y=>{const t=Math.min(1,Math.max(0,(y-H0)/(H1-H0)));return .7*Math.pow(Math.max(0,1-(2*t-1)**2),.42)*(1.05-.13*t)};
const shell=(lo,hi,th,n=22,seg=44)=>{if(low){n=10;seg=24} // lo(θ)…hi 之間、比身體厚 th 的一層
 const p=[],ix=[],rows=n+3;for(let j=0;j<=seg;j++){const a=j/seg*2*PI,l=lo(a);for(let i=0;i<rows;i++){const k=Math.min(i,n)/n,y=hi+(l-hi)*Math.sin(k*PI/2)**1.15;let r=rad(y)+th*(i>n?(i==n+1?.45:-.25):1),yy=y+(hi>1.7?th*(1-k):0)-(i==n+1?th*.35:0);if(k==0&&hi>1.7)r=0;p.push(Math.sin(a)*r,yy,Math.cos(a)*r)}}
 for(let j=0;j<seg;j++)for(let i=0;i<rows-1;i++){const a=j*rows+i,b=a+rows;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
const on=(o,a,y,d=0)=>{const r=rad(y)+d;o.position.set(Math.sin(a)*r,y,Math.cos(a)*r);const e=.02,s=(rad(y+e)-rad(y-e))/(2*e);o.rotation.set(Math.atan(s),a,0,'YXZ');return o};
const front=a=>Math.cos(a),sm=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const HAIR={
 短髮:{lo:a=>1.0+.5*sm(front(a),.1,.75)-.05*Math.cos(a*9)*sm(front(a),.5,.9),ex:(g,m)=>{for(const[x,z,r]of[[.1,.12,-.5],[-.06,.1,.25],[.2,.05,-.9]])add(g,G.s,m,x,1.83,z,.17,.1,.12).rotation.z=r}},
 旁分:{lo:a=>1.0+sm(front(a),.15,.6)*(.42+.16*Math.sin(a+.5)),ex:(g,m)=>{const o=add(g,G.s,m,.16,1.72,.3,.42,.15,.24);o.rotation.z=-.28}},
 妹妹頭:{lo:a=>.72+.72*sm(front(a),.42,.6),ex(){}},
 丸子頭:{lo:a=>1.06+.42*sm(front(a),.2,.8),ex:(g,m)=>{add(g,G.s,m,0,1.98,-.08,.27,.24,.27);const o=add(g,G.t,'#c8372d',0,1.81,-.07,.2);o.rotation.x=PI/2}},
 雙馬尾:{lo:a=>1.06+.4*sm(front(a),.2,.75),ex:(g,m)=>{for(const s of[-1,1]){add(g,G.s,m,s*.74,1.2,-.12,.17,.34,.17).rotation.z=s*.3;add(g,G.s,'#c8372d',s*.62,1.47,-.1,.09)}}},
 長髮:{lo:a=>.36+1.06*sm(front(a),.12,.62),ex(){}},
 捲捲頭:{lo:a=>1.12+.38*sm(front(a),.2,.7),ex:(g,m)=>{for(let i=0;i<34;i++){const y=1.75-(i/34)*.72,a=i*2.4;if(Math.cos(a)>.35&&y<1.46)continue;const r=rad(y)+.05;add(g,G.s,m,Math.sin(a)*r,y+.04,Math.cos(a)*r,.155)}}},
 光頭:{lo:null,ex(){}},
 _浩晟:{lo:a=>1.27+.3*sm(front(a),.05,.7)-.028*Math.cos(a*11)*sm(front(a),.5,.9),ex:(g,m)=>{for(const[x,z,r]of[[.13,.2,-.5],[-.05,.24,.2]])add(g,G.s,m,x,1.82,z,.15,.075,.11).rotation.z=r;for(const[a,b,y]of[[-.6,-.2,1.69],[.25,.6,1.7]])g.add(arcOn(a,b,k=>y+.025*par(k),.011,'#4a4248',.098))}},
 _湧婷:{lo:a=>1.06+.42*sm(front(a),.2,.8),ex:(g,m)=>{add(g,G.s,m,0,1.98,-.08,.28,.25,.28);const o=add(g,G.t,'#e2b25a',0,1.82,-.07,.21);o.rotation.x=PI/2;for(const[a,b,y]of[[-.8,-.25,1.66],[-.65,-.3,1.72],[.35,.8,1.68]])g.add(arcOn(a,b,k=>y+.03*par(k),.011,'#6e4a3e',.098));g.add(arcOn(-.18,.12,k=>2.08+.02*par(k),.01,'#6e4a3e',.32))}}};
const line=(pts,w,m)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),low?8:18,w,low?4:7),M(m));
const arcOn=(a0,a1,f,w,m,d=.004)=>{const p=[];for(let i=0;i<=8;i++){const k=i/8,a=a0+(a1-a0)*k,y=f(k),r=rad(y)+d;p.push(new T.Vector3(Math.sin(a)*r,y,Math.cos(a)*r))}return line(p,w,m)};
const INK='#3a2422',par=k=>1-(2*k-1)**2;
const EYES={圓圓:g=>[-1,1].forEach(s=>{const e=on(add(g,G.s,M(INK,.25)),s*.36,1.16);e.scale.set(.062,.088,.03);const w=on(add(g,G.s,'#ffffff'),s*.36+.035,1.195,.022);w.scale.set(.02,.024,.012)}),
 笑笑:g=>[-1,1].forEach(s=>g.add(arcOn(s*.36-.11,s*.36+.11,k=>1.12+.075*par(k),.02,INK))),
 睫毛:g=>[-1,1].forEach(s=>{const e=on(add(g,G.s,M(INK,.25)),s*.36,1.15);e.scale.set(.062,.085,.03);on(add(g,G.s,'#ffffff'),s*.36+.03,1.185,.022).scale.set(.02,.024,.012);for(const k of[0,1])g.add(arcOn(s*(.42+k*.02),s*(.52+k*.01),q=>1.2-k*.045+q*.035,.011,INK))}),
 _浩晟:g=>[-1,1].forEach(s=>{const e=on(add(g,G.s,M('#2a1f20',.25)),s*.36,1.15);e.scale.set(.06,.082,.03);on(add(g,G.s,'#ffffff'),s*.36+.03,1.185,.022).scale.set(.021,.025,.012);on(add(g,G.s,'#ffffff'),s*.36-.022,1.115,.024).scale.set(.009,.011,.007);g.add(arcOn(s*.36-.105,s*.36+.105,k=>1.32+.022*par(k),.019,'#2f2527',.004))}),
 _湧婷:g=>[-1,1].forEach(s=>{const e=on(add(g,G.s,M('#3a2422',.2)),s*.36,1.15);e.scale.set(.066,.09,.03);on(add(g,G.s,'#ffffff'),s*.36+.03,1.188,.024).scale.set(.023,.027,.012);on(add(g,G.s,'#ffffff'),s*.36-.026,1.11,.027).scale.set(.011,.013,.008);g.add(arcOn(s*.36-.075,s*.36+.075,k=>1.205+.035*par(k),.011,INK,.012));for(const k of[0,1,2])g.add(arcOn(s*(.4+k*.024),s*(.47+k*.035),q=>1.225-k*.028+q*.035,.0095,INK,.01));g.add(arcOn(s*.36-.085,s*.36+.085,k=>1.33+.022*par(k),.011,'#6b4636',.004))}),
 愛睏:g=>[-1,1].forEach(s=>g.add(arcOn(s*.36-.11,s*.36+.11,k=>1.17-.05*par(k),.018,INK)))};
const MOUTH={微笑:g=>g.add(arcOn(-.13,.13,k=>1.0-.05*par(k),.016,'#8a3a35')),開心:g=>{on(add(g,G.s,'#a33a38'),0,.965).scale.set(.095,.07,.024);on(add(g,G.s,'#f0928a'),0,.935,.012).scale.set(.055,.03,.018)},小嘴:g=>on(add(g,G.s,'#b8453f'),0,.98).scale.set(.034,.04,.025),_紅唇:g=>{g.add(arcOn(-.125,.125,k=>.995-.05*par(k),.02,'#c22a2e'))},_淺笑:g=>g.add(arcOn(-.1,.1,k=>.965-.03*par(k),.017,'#b0655a')),貓嘴:g=>{for(const s of[-1,1])g.add(arcOn(s*.001,s*.13,k=>.99-.035*par(k),.014,'#8a3a35'))}};
const flower=(p,x,y,z,s,c)=>{const g=new T.Group();for(let i=0;i<5;i++){const a=i*2*PI/5;add(g,G.f,c,Math.cos(a)*.1,Math.sin(a)*.1,0,.075,.075,.035)}add(g,G.f,'#f0c561',0,0,.03,.05);g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);return g};
const WEAR={旗袍:(g,c)=>{add(g,shell(()=>.24,.8,.03),c);g.add(arcOn(-.55,.55,k=>.8-.02*par(k),.035,'#e2b25a',.03));g.add(arcOn(.05,.62,k=>.76-.3*k,.016,'#f0cf86',.035));for(const k of[.25,.6,.95])on(add(g,G.s,'#fff3dc'),.05+.57*k,.76-.3*k,.045).scale.setScalar(.032)},
 西裝:(g,c)=>{add(g,shell(()=>.24,.8,.03),c);const v=new T.Shape([[-.17,.0],[.17,0],[0,-.36]].map(p=>new T.Vector2(...p)));const s=add(g,new T.ShapeGeometry(v),new T.MeshStandardMaterial({color:C('#fffaf0'),side:2}),0,.8,.715);s.rotation.x=.02;for(const q of[-1,1])add(g,G.s,'#c8372d',q*.075,.76,.75,.075,.05,.035);add(g,G.s,'#8f241f',0,.76,.765,.03);on(add(g,G.s,'#f0cf86'),0,.38,.03).scale.setScalar(.03)},
 小洋裝:(g,c)=>{add(g,shell(a=>.26+.035*Math.cos(a*12),.8,.055),c);g.add(arcOn(-PI,PI,()=>.8,.03,'#fff6e6',.045));for(const a of[-.5,0,.5])flower(g,Math.sin(a)*.79,.46,Math.cos(a)*.79,.6,'#fff1e2').rotation.y=a},
 毛衣:(g,c)=>{add(g,shell(()=>.24,.84,.045),c);g.add(arcOn(-PI,PI,()=>.84,.055,c,.02));for(const y of[.42,.52])g.add(arcOn(-PI,PI,()=>y,.016,'#fff1dc',.045))}};
WEAR._西裝=(g,c)=>{add(g,shell(()=>.16,.8,.03),c);const sh=(p,m,z)=>{const s=add(g,new T.ShapeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q)))),m,0,.8,z);s.rotation.x=.02;return s};
 sh([[-.19,.01],[.19,.01],[0,-.42]],'#fffaf2',.716);for(const s of[-1,1])sh([[s*.19,.02],[s*.36,-.02],[s*.31,-.15],[s*.0,-.45]],'#8f1f1d',.727);
 for(const s of[-1,1])add(g,G.s,'#c8372d',s*.085,.755,.755,.085,.056,.035).rotation.z=s*.2;add(g,G.s,'#8f241f',0,.755,.775,.032);for(const y of[.62,.54])add(g,G.f,GOLD,0,y,.745,.016);on(add(g,G.s,GOLD),0,.31,.03).scale.setScalar(.03);
 const f=flower(g,0,0,0,.75,'#d6483f');on(f,-.62,.63,.05);const l=on(add(g,G.f,'#7aa84f'),-.66,.55,.045);l.scale.set(.05,.03,.015);g.add(arcOn(.45,.72,()=>.62,.014,'#fff6e6',.034));g.add(arcOn(-PI,PI,()=>.8,.022,'#fffaf2',.02))};
WEAR._旗袍=(g,c)=>{add(g,shell(()=>.16,.8,.03),c);g.add(arcOn(-PI,PI,()=>.8,.036,GOLD,.026));g.add(arcOn(-PI,PI,()=>.24,.02,GOLD,.034));g.add(arcOn(.05,.66,k=>.76-.3*k,.018,'#f0cf86',.036));for(const k of[.18,.42,.66,.9])on(add(g,G.s,M('#fff8ec',.3)),.05+.61*k,.76-.3*k,.05).scale.setScalar(.034);
 for(const[a,y,s]of[[-.42,.52,.62],[.12,.4,.5],[-1.15,.45,.55],[1.15,.42,.55],[2.2,.48,.55],[3.1,.42,.6],[-2.2,.46,.55]])on(flower(g,0,0,0,s,'#eec477'),a,y,.045);
 for(const[a,b,y]of[[-.72,-.5,.4],[-.3,-.08,.58],[.26,.48,.33],[-.12,.0,.3]])g.add(arcOn(a,b,k=>y+.05*par(k),.012,'#eec477',.036))};
const GOLD='#e2b25a';
const wood='#8a4a2c';
const HOLD={空手:null,酒杯:g=>{add(g,G.cy,'#e2b25a',0,.02,0,.05,.12,.05);add(g,G.cy,'#e2b25a',0,.14,0,.1,.13,.1);add(g,G.cy,'#a52b28',0,.206,0,.085,.01,.085)},
 喜餅:g=>{add(g,G.b,'#b3302a',0,.1,.05,.42,.2,.32);add(g,G.b,'#e2b25a',0,.1,.05,.06,.21,.33);add(g,G.b,'#e2b25a',0,.1,.05,.43,.21,.05);for(const s of[-1,1])add(g,G.s,'#e2b25a',s*.06,.23,.05,.07,.035,.045)},
 捧花:g=>{add(g,new T.ConeGeometry(.13,.34,20),'#fff3e0',0,-.02,0).rotation.x=PI;[['#f2b7ab',0,.2],['#fff1e4',-.12,.16],['#d6564b',.12,.17],['#f2b7ab',.03,.1]].forEach(([c,x,y])=>flower(g,x,y,.1,.85,c))},
 琵琶:g=>{const q=new T.Group();const b=add(q,G.s,'#d9a868',0,.16,0,.2,.3,.07);add(q,G.s,wood,0,.16,-.03,.215,.315,.07);add(q,G.b,wood,0,.6,0,.065,.45,.05);add(q,G.s,'#fff1da',0,.86,0,.06);for(const y of[.7,.78])add(q,G.b,wood,0,y,0,.26,.03,.03);for(const y of[.22,.28,.34,.4])add(q,G.b,'#fff1da',0,y,.065,.12,.014,.02);q.rotation.z=-.22;q.scale.setScalar(1.05);g.add(q)},
 二胡:g=>{const q=new T.Group();add(q,G.cy,wood,0,-.1,0,.1,.2,.1).rotation.x=PI/2;add(q,G.cy,'#e9d9b8',0,-.1,.105,.088,.01,.088).rotation.x=PI/2;add(q,G.cy,'#6b3221',0,.42,0,.022,1.05,.022);for(const y of[.72,.84])add(q,G.cy,wood,0,y,-.1,.022,.2,.022).rotation.x=PI/2;add(q,G.cy,'#e8cf9c',.09,.35,.03,.011,.95,.011).rotation.z=.08;g.add(q)}};
HOLD._喜糖=g=>{add(g,G.s,'#c8372d',0,.02,0,.17,.17,.14);const t=add(g,new T.ConeGeometry(.12,.14,12),'#c8372d',0,.22,0);t.rotation.x=PI;add(g,G.t,GOLD,0,.155,0,.07).rotation.x=PI/2;add(g,G.f,'#f3d58f',0,.03,.125,.07,.07,.03)};
HOLD._喜糖籃=g=>{add(g,new T.CylinderGeometry(.27,.2,.22,20),'#c98f55',0,.04,0);const t=add(g,G.t,'#a86a3d',0,.18,0,.26,.32,.4);for(let i=0;i<9;i++)add(g,G.s,['#c8372d','#f2b7ab','#e2b25a'][i%3],Math.cos(i*2.4)*.05*Math.sqrt(i),.17,Math.sin(i*2.4)*.05*Math.sqrt(i),.065)};
HOLD._相機=g=>{add(g,G.b,'#2b2628',0,.08,0,.38,.25,.18);add(g,G.b,'#2b2628',0,.24,0,.16,.08,.14);const l=add(g,G.cy,'#4a4448',0,.08,-.14,.1,.14,.1);l.rotation.x=PI/2;const q=add(g,G.cy,'#9fc3d0',0,.08,-.215,.075,.01,.075);q.rotation.x=PI/2;add(g,G.f,'#c8372d',.13,.22,0,.03)};
HOLD._托盤=g=>{add(g,G.cy,'#e2b25a',0,.12,.08,.36,.03,.36);dish(g,0,.14,.08,.8,Math.random()*7|0)};
const EXTRA={無:null,_新娘:g=>{for(const s of[-1,1]){on(add(g,G.s,M('#fff6ea',.2)),s*1.3,.98,.035).scale.setScalar(.05);on(add(g,G.s,GOLD),s*1.3,1.05,.035).scale.setScalar(.022)}
  const f=flower(g,.5,1.55,.38,1.45,'#d6483f');f.rotation.set(-.5,.85,0);const f2=flower(g,.36,1.73,.3,.9,'#f6c9bd');f2.rotation.set(-.8,.6,0);const f3=flower(g,.63,1.38,.36,.8,'#fff1e2');f3.rotation.set(-.2,1,0);
  for(let i=0;i<3;i++){add(g,G.cy,GOLD,.6+i*.045,1.24-i*.02,.44-i*.05,.006,.16,.006);add(g,G.s,M('#e8453a',.3),.6+i*.045,1.15-i*.02,.44-i*.05,.022)}
  for(let i=0;i<5;i++){const a=-.7+i*.35;add(g,G.s,GOLD,Math.sin(a)*.24,1.87,Math.cos(a)*.24-.07,.034)}},眼鏡:g=>{for(const s of[-1,1]){const o=on(add(g,G.t,M('#5a3528',.4)),s*.36,1.15,.035);o.scale.setScalar(.135)}g.add(arcOn(-.17,.17,()=>1.17,.013,'#5a3528',.05))},
 髮花:g=>{const f=flower(g,.5,1.53,.38,1.35,'#d6483f');f.rotation.set(-.5,.85,0)},
 紳士帽:g=>{add(g,G.cy,'#3a2a30',0,1.76,0,.5,.04,.5);add(g,G.cy,'#3a2a30',0,1.95,0,.3,.36,.3);add(g,G.cy,'#c8372d',0,1.83,0,.31,.08,.31)},
 小皇冠:g=>{for(let i=0;i<7;i++){const a=i*2*PI/7;const o=add(g,new T.ConeGeometry(.07,.22,10),M('#eebc55',.35),Math.sin(a)*.24,1.93,Math.cos(a)*.24);add(g,G.s,'#c8372d',Math.sin(a)*.24,2.05,Math.cos(a)*.24,.03)}add(g,G.cy,M('#eebc55',.35),0,1.84,0,.28,.1,.28)}};
const OPT={皮膚:['skin',['#ffe9d6','#fbd8bd','#eec09a','#d29a70','#a56d49','#fff6f0']],髮型:['hair',Object.keys(HAIR).filter(k=>k[0]!='_')],髮色:['hc',['#2b2022','#4d2f25','#8a5533','#c98d4e','#b9b2ad','#a8443a','#e79a9c','#53617f']],眼睛:['eye',Object.keys(EYES).filter(k=>k[0]!='_')],嘴巴:['mouth',Object.keys(MOUTH).filter(k=>k[0]!='_')],衣服:['wear',Object.keys(WEAR).filter(k=>k[0]!='_')],衣服色:['wc',['#c42f29','#2c2d36','#f4e3cb','#e9a8a0','#d79a3e','#5f7ba0','#8d6a9c','#7a2630']],配件:['extra',Object.keys(EXTRA).filter(k=>k[0]!='_')],手上:['hold',Object.keys(HOLD).filter(k=>k[0]!='_')]};
const pick=a=>a[Math.random()*a.length|0],rnd=()=>Object.fromEntries(Object.values(OPT).map(([k,v])=>[k,pick(v)]));
const blob=tex(128,128,x=>{const g=x.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'#1c0406b0');g.addColorStop(1,'#1c040600');x.fillStyle=g;x.fillRect(0,0,128,128)}),blobM=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}),pl=new T.PlaneGeometry(1,1);
const blush=k=>{const c='#'+new T.Color(k).lerp(new T.Color('#f0887c'),.5).getHexString();return M(c,.9)};
function make(o,lo){low=!!lo;const p=make_(o);low=false;return p}
function make_(o){const root=new T.Group(),b=new T.Group();root.add(b);const sh=add(root,pl,blobM,0,.035,0,2,2,1);sh.rotation.x=-PI/2;
 add(b,shell(()=>H0+.001,H1,0,30),M(o.skin,.65));WEAR[o.wear](b,o.wc);EYES[o.eye](b);MOUTH[o.mouth](b);
 for(const s of[-1,1])on(add(b,G.s,blush(o.skin)),s*.62,1.0,-.012).scale.set(.105,.065,.03);
 const h=HAIR[o.hair],hm=M(o.hc,.6);if(h.lo){add(b,shell(h.lo,H1,.1),hm);h.ex(b,hm,o.hc)}EXTRA[o.extra]?.(b);for(const s of o.ears?[-1,1]:[])on(add(b,G.s,M(o.skin,.65)),s*1.5,1.12,.02).scale.set(.09,.13,.08);const bk=bake(b);bk.userData.own=true;if(o.size)root.scale.set(...o.size);
 const feet=[-1,1].map(s=>add(root,G.s,o.wear.includes('西裝')?'#241a1c':'#7d2a26',s*.24,.1,.1,.17,.11,.24));
 const arms=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*.7,.68,.06);add(p,G.s,o.wc,0,-.09,0,.13,.2,.13);add(p,G.s,M(o.skin,.65),0,-.26,.01,.1);p.rotation.z=s*.45;b.add(p);return p});
 let hold=null;const setHold=n=>{if(hold)b.remove(hold);hold=null;if(HOLD[n]){hold=new T.Group();HOLD[n](hold);const big=n=='琵琶'||n=='二胡';hold.position.set(big?.42:.5,big?.42:.5,big?.8:.76);b.add(hold)}arms[1].userData.h=!!hold};setHold(o.hold);
 return{bk,root,b,get cup(){return hold},feet,arms,setHold,o,walk:0,ph:Math.random()*6,cheer:0,sit:false}}
function anim(p,t,dt,mv){p.walk+=((mv?1:0)-p.walk)*Math.min(1,dt*10);const w=p.walk,k=t*11+p.ph,br=Math.sin(t*2.2+p.ph)*.012;
 p.b.position.y=Math.abs(Math.sin(k))*.1*w+(p.cheer>0?Math.abs(Math.sin(p.cheer*7))*.22:0);p.b.rotation.z=Math.sin(k)*.075*w;p.b.scale.set(1-br,1+br*1.4,1-br);
 p.feet.forEach((f,i)=>{const q=k+i*PI;f.position.z=(p.sit?.42:.1)+Math.sin(q)*.2*w;f.position.y=.1+Math.max(0,Math.cos(q))*.13*w});
 p.arms.forEach((a,i)=>{const s=i?1:-1,wv=p.wave>0&&i==0,up=wv?1.75+.42*Math.sin(p.wave*13):(p.cheer>0&&i==0)||(p.up&&!a.userData.h)?2.1:0,h=a.userData.h;a.rotation.x+=((h?-1.05:Math.sin(k+i*PI)*.7*w)-a.rotation.x)*Math.min(1,dt*12);a.rotation.z+=((s*(h?.05:.45)+(up?s*up:0))-a.rotation.z)*Math.min(1,dt*(wv?22:10))});if(p.wave>0)p.wave-=dt;if(p.cheer>0)p.cheer-=dt}

/* ---------- 桌上的菜 ---------- */
function dish(g,x,y,z,s,k){const d=new T.Group();d.position.set(x,y,z);d.scale.setScalar(s);d.rotation.y=k*2.1;g.add(d);const f=(c,X,Y,Z,a,b=a,e=a)=>add(d,G.f,c,X,Y,Z,a,b,e),pl_=(c='#fffaf0',r=.27)=>{add(d,G.cy,c,0,.015,0,r,.03,r)},bowl=(c,inn)=>{add(d,new T.CylinderGeometry(.25,.15,.17,20),c,0,.085,0);add(d,G.cy,inn,0,.172,0,.225,.012,.225)};
 [()=>{pl_('#fffaf0',.3);f('#e07b3c',0,.09,0,.24,.07,.1);const t=add(d,new T.ConeGeometry(.09,.13,8),'#d0672e',-.27,.09,0,1,1,.4);t.rotation.z=-PI/2;f('#2a1c1a',.17,.12,.07,.014);for(const q of[-.1,0,.1])f('#6f9f4a',q,.155,0,.05,.012,.018)},
  ()=>{pl_();for(const[a,b,c]of[[-.1,.06,0],[.1,.06,0],[0,-.1,0],[0,0,.13]]){f('#fbe6da',a,.09+c,b,.09,.09,.09);f('#ef9a92',a,.15+c,b+.015,.045,.045,.045)}for(const q of[0,2,4])f('#7aa84f',Math.cos(q)*.2,.04,Math.sin(q)*.2,.06,.015,.03)},
  ()=>{pl_();for(let i=0;i<7;i++){const a=i*.9,o=add(d,new T.TorusGeometry(.065,.027,6,10,4),'#f0854c',Math.cos(a)*.15,.06,Math.sin(a)*.15);o.rotation.set(PI/2,0,-a)}f('#f7d469',0,.06,0,.06,.04,.06)},
  ()=>{bowl('#a92e28','#eec46a');for(const[a,b]of[[-.08,.05],[.09,.02],[0,-.1]])f('#fff4df',a,.18,b,.055,.04,.055);f('#7aa84f',.03,.19,.1,.03,.01,.02)},
  ()=>{pl_('#fffaf0',.3);f('#c97a35',0,.13,0,.2,.13,.14);for(const q of[-1,1]){const o=f('#c97a35',.14,.12,q*.12,.11,.05,.05);o.rotation.y=-q*.5;f('#fff1da',.25,.12,q*.18,.03)}for(let i=0;i<6;i++)f('#7aa84f',Math.cos(i)*.25,.04,Math.sin(i)*.25,.045,.02,.03)},
  ()=>{bowl('#fffaf0','#fbeedd');for(const[a,b,c]of[[-.09,.04,0],[.08,.07,1],[.03,-.09,0],[.12,-.04,1],[-.05,-.1,1]])f(c?'#f3a7a2':'#fffdf8',a,.18,b,.058,.05,.058)},
  ()=>{pl_();for(let i=0;i<9;i++)f(['#7aa84f','#5e9145','#94bb5d'][i%3],Math.cos(i*2.4)*.03*Math.sqrt(i)*2.6,.07+(9-i)*.008,Math.sin(i*2.4)*.03*Math.sqrt(i)*2.6,.075,.045,.06);f('#e8644a',.05,.15,.02,.03,.02,.03)}][k%7]()}
