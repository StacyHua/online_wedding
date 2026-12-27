// 操作：捏角色、走路、互動、對話
let me=null,cfg={skin:'#ffe9d6',hair:'妹妹頭',hc:'#4d2f25',eye:'圓圓',mouth:'開心',wear:'小洋裝',wc:'#e9a8a0',extra:'無',hold:'喜餅'},mode='make',zone='foyer',spin=0,goal=null,seat=null,act=null,busy=false,myName='',guest_={side:'',kind:'',title:''},done={},shot=null,door=0,doorGo=false;
const pos=new T.Vector3(0,0,36.2),keys={},joy={x:0,y:0};
/* 稱呼：長輩叫身分，朋友和平輩叫名字 */
const elder=()=>guest_.kind=='長輩',call=()=>elder()&&guest_.title?guest_.title:myName||'貴賓',yo=()=>elder()?'您':'你';
const parent_=()=>elder()&&/^(爸爸|媽媽)$/.test(guest_.title),staff=()=>parent_()?(guest_.side=='男方親友'?'新郎':'新娘')+'的'+guest_.title:call(); // 招待和攝影師用的稱呼
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const build=()=>{const r=me?me.root.rotation.y:0;if(me){S.remove(me.root);me.bk.geometry.dispose()}me=make(cfg);me.root.rotation.y=r;me.sit=!!seat;S.add(me.root)};
let tab='髮型';const draw=()=>{$('tabs').innerHTML=Object.keys(OPT).map(k=>`<button role="tab" aria-selected="${k==tab}">${k}</button>`).join('');const[k,v]=OPT[tab];$('opts').innerHTML=v.map((x,i)=>x[0]=='#'?`<button class="c" style="background:${x}" aria-label="顏色 ${i+1}" aria-pressed="${cfg[k]==x}"></button>`:`<button aria-pressed="${cfg[k]==x}">${x}</button>`).join('')};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=$('tabs').scrollLeft;tab=b.textContent;draw();$('tabs').scrollLeft=x;$('tabs').querySelector('[aria-selected=true]').scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})};
$('opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const[k,v]=OPT[tab];cfg[k]=v[[...$('opts').children].indexOf(b)];build();draw();me.cheer=.45};
$('dice').onclick=()=>{cfg=rnd();build();draw();me.cheer=.45};
let snap=true;
const ZN={foyer:{g:foyer,sky:'#8a3029',x:[-FW+.9,FW-.9],z:[16,37.4],from:15,to:43},hall:{g:hall,sky:'#4a1518',x:[-W+.9,W-.9],z:[-5.7,14.1],from:-20,to:15},bye:{g:bye,sky:'#8a3029',x:[-BW+.9,BW-.9],z:[47.6,57.5],from:43,to:70}};
const scene=()=>{guide.visible=false;for(const k in ZN)ZN[k].g.visible=mode!='make'&&k==zone;S.background.set(mode=='make'?'#a5443a':ZN[zone].sky);apron.visible=apron2.visible=zone=='hall'};
const setMode=m=>{mode=m;document.body.classList.toggle('play',m=='play');const mk=m=='make';$('make').hidden=!mk;$('hud').hidden=mk;$('top').hidden=mk;stand.visible=mk;scene();goal=null;snap=true;if(mk){me.root.position.set(0,0,0);spin=0}else{me.root.position.copy(pos);me.root.rotation.y=seat?seat.a:PI;chips()}size()};
$('go').onclick=()=>{setMode('play');hint_=''};$('edit').onclick=()=>setMode('make');
const setZone=(z,x,zz)=>{leaveQ();if(exitT>=0){done.exit=1;gone_()}if(shot=='walk')shot=null;zone=z;pos.set(x,0,zz);scene();door=0;doorGo=false;leaf.forEach(l=>l.rotation.y=0);goal=null;snap=true;me.root.rotation.y=PI;for(const p of people)if(p.w&&p.home==ZN[z].g&&p.root.position.distanceTo(pos)<2.6){const n=p.w.N.filter(n=>Math.hypot(n[0]-x,n[1]-zz)>4&&people.every(q=>q==p||q.home!=p.home||q.sit||Math.hypot(n[0]-q.root.position.x,n[1]-q.root.position.z)>D));if(n.length){const k=pick(n);p.root.position.set(k[0],0,k[1]);retarget(p,.5)}}chips()};
const fade=async(z,x,zz)=>{if(seat)up();busy=true;goal=null;$('veil').classList.add('on');await wait(520);setZone(z,x,zz);$('veil').classList.remove('on');busy=false};
const tip=t=>{$('tip').textContent=t;$('tip').style.opacity=1;clearTimeout(tip.t);tip.t=setTimeout(()=>$('tip').style.opacity=0,4600)};
/* 快速前往 */
const toBye=()=>fade('bye',-6.5,52.4),toHall=()=>fade('hall',0,12.6),toFoyer=()=>fade('foyer',0,17.6);
/* 選座位：長輩坐前排主桌，朋友坐後排，平輩親戚都可以；鏡頭拉遠讓賓客自己挑 */
let picking=false,pickT=-1,picked=null,pins=[];
const okSeat=q=>{const front=q.z<3.5;return guest_.kind=='長輩'?front:guest_.kind=='朋友'?!front:true};
const openSeats=()=>{const a=seats.filter(q=>!q.who&&okSeat(q));return a.length?a:seats.filter(q=>!q.who)};
const freeSeat=()=>openSeats().sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];
const goSit=q=>walkTo(q.x-Math.sin(q.a)*1.05,q.z-Math.cos(q.a)*1.05,()=>q.who||sitDown(q));
const tall=()=>innerWidth<=innerHeight;
const drawPins=()=>{const box=$('pins'),free=openSeats(),byT=tall()&&pickT<0;box.replaceChildren();pins=[];$('seatsB').hidden=pickT<0;
 const mk=(tag,c,t,x,y,z,go)=>{const e=document.createElement(tag);e.className=c;e.append(...t);if(go){e.type='button';e.onclick=go}box.append(e);pins.push({e,v:new T.Vector3(x,y,z)});return e};
 for(let k=0;k<8;k++){const mine=free.filter(q=>seats.indexOf(q)/6>>0==k),t=tables[k],n=k<4?'主桌':'親友桌',S_=(s)=>{const e=document.createElement('small');e.textContent=s;return e};
  if(byT){if(mine.length)mk('button','tb',[n,S_(`剩 ${mine.length} 位`)],t.x,.9,t.z,()=>{pickT=k;drawPins()})}
  else if(pickT<0||pickT==k){if(pickT<0)mk('span','tn',[n],t.x,1.2,t.z);mine.forEach((q,i)=>mk('button','pin',['空位'],q.x,.7,q.z,()=>endPick(q)).setAttribute('aria-label',`${n}，空位 ${i+1}`))}}
 $('seatsT').textContent=byT?'想坐哪一桌呢？':'請選一個空位';$('seatsS').textContent=guest_.kind=='長輩'?'長輩請坐前面的主桌':guest_.kind=='朋友'?'朋友請坐後面的親友桌':'喜歡哪一桌都可以'};
const pickSeat=()=>{if(busy)return;if(seat)up();goal=null;unstick();for(const k in keys)delete keys[k];picking=busy=true;picked=null;pickT=-1;shot='seats';$('hud').classList.add('q');$('seats').hidden=false;drawPins()};
const endPick=q=>{picking=busy=false;shot=null;$('hud').classList.remove('q');$('seats').hidden=true;if(q){picked=q;goSit(q);if(easy){ezP=EZ()[0];ezT=ezN=0}}};
$('seatsX').onclick=()=>endPick();$('seatsB').onclick=()=>{pickT=-1;drawPins()};addEventListener('resize',()=>{if(picking){pickT=-1;drawPins()}});
const placePins=()=>{if(!picking)return;for(const{e,v}of pins){V.copy(v).project(cam);const half=e.offsetWidth/2+6,x=Math.max(half,Math.min(innerWidth-half,(V.x+1)/2*innerWidth));e.style.transform=`translate(${x}px,${(1-V.y)/2*innerHeight}px) translate(-50%,-50%)`}};
const GO={foyer:{報到:()=>walkTo(-5.6,34.2,signIn),照片:()=>walkTo(...BKS[0]),留言:()=>walkTo(...NOTE_AT,()=>open_('note')),進婚宴會場:()=>walkTo(0,16.4,()=>enter())},hall:{找新人:()=>walkTo(0,-5,()=>toast()),找位子:()=>picked&&!picked.who?goSit(picked):pickSeat(),回大廳:toFoyer},bye:{排隊合照:()=>joinQ(),回婚宴會場:toHall,回大廳:toFoyer}};
const chips=()=>$('chips').innerHTML=Object.keys(GO[zone]).filter(k=>!(k=='找新人'&&done.exit)).map(k=>`<button>${k}</button>`).join('');
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;if(seat)up();if(b.textContent!='排隊合照')leaveQ();GO[zone][b.textContent]()};

/* 大字簡單版：不用搖桿，一顆大按鈕帶著一步一步走 */
let easy=false,ezOff=false,ezP=null,ezT=0,ezN=0,dest=null;
const setEasy=v=>{easy=v;document.body.classList.toggle('easy',v);$('ezb').textContent=v?'一般版':'長輩版';if(v){const r=document.querySelector('#sign input[value=長輩]');if(!pickOf('kind')&&!myName){r.checked=true;$('ttl').hidden=false}goal=null;unstick()}ezP=null;size()};
$('ezb').onclick=()=>{ezOff=easy;setEasy(!easy)};
const EZ=()=>{const book=(k,i,t)=>[t,()=>walkTo(...BKS[i],()=>openBook(k)),()=>done['b'+k]=1];
 if(zone=='foyer')return!myName?['去報到簽名',GO.foyer.報到]:!done.b紅?book('紅',0,'看中式婚紗照'):!done.b白?book('白',1,'看西式婚紗照'):!done.note?['留言給新人',GO.foyer.留言,()=>done.note=1]:done.photo?['離開婚禮',()=>leaveSite()]:['進婚宴會場',GO.foyer.進婚宴會場];
 if(zone=='hall')return done.photo?['離開婚禮',()=>leaveSite()]:done.exit?['去跟新人合照',toBye]:!done.toast?['跟新人敬酒',()=>{if(seat)up();GO.hall.找新人()}]:seat||done.full?['吃飯中，請稍等一下']:['坐下來吃飯',GO.hall.找位子];
 return done.photo?['離開婚禮',()=>leaveSite()]:inQ()?['排隊中，請等一下']:['排隊跟新人合照',()=>joinQ()]};
$('ez').onclick=()=>{if(busy||ezP)return;const e=EZ();if(e[1]){ezP=e[0];ezT=ezN=0;dest=null;e[1]()}};$('ezs').onclick=()=>{if(busy)return;goal=null;ezP=null;EZ()[2]?.()};
const ezStep=dt=>{if(!easy)return;const e=EZ();if(ezP&&(busy||e[0]!=ezP))ezP=null;
 if(ezP&&!goal&&(ezT+=dt)>.6){ezT=0;if(ezN++<2)e[1]();else if(dest){const d=dest;ezP=null;fade(zone,d[0],d[1]).then(()=>d[2]?.())}else ezP=null}
 const t=ezP?'走過去，請等一下…':e[0],b=$('ez'),w=!!ezP||!e[1];if(b.lastElementChild.textContent!=t)b.lastElementChild.textContent=t;b.classList.toggle('w',w);b.firstElementChild.hidden=w;const s=!e[2]||!!ezP;if($('ezs').hidden!=s)$('ezs').hidden=s};
addEventListener('page',e=>{if(e.detail=='note')done.note=1});for(const b of document.querySelectorAll('.fin'))b.onclick=()=>close_();

/* 背景音樂：選好版本就開始，看照片、留言、對話時小聲一點；離開分頁會暫停 */
const song=new Audio('music.mp3');song.loop=true;song.preload='auto';let actx=null,gain=null,sound=true,vol=0;
const setVol=v=>{vol=v;if(gain)gain.gain.value=v;else song.volume=v};
const musicOn=()=>{$('snd').hidden=false;try{if(!actx){actx=new(self.AudioContext||webkitAudioContext)();const s=actx.createMediaElementSource(song);gain=actx.createGain();gain.gain.value=vol;s.connect(gain).connect(actx.destination)}actx.resume()}catch{}if(sound)song.play().catch(()=>{})};
$('snd').onclick=()=>{sound=!sound;$('snd').setAttribute('aria-pressed',sound);sound?musicOn():song.pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)song.pause();else if(sound&&actx)musicOn()});
setInterval(()=>{const v=film?.62:opened||!$('talk').hidden?.22:.42;if(Math.abs(v-vol)>.004)setVol(vol+(v-vol)*.12)},60);

/* 對話 */
let talkDone=null;const say=(who,text,opts)=>new Promise(r=>{busy=true;$('hud').classList.add('q');$('talk').hidden=false;$('who').textContent=who;$('txt').textContent=text;$('ans').innerHTML=(opts||['繼續']).map(o=>`<button>${o}</button>`).join('');$('ans').onclick=e=>{const b=e.target.closest('button');if(b)r([...$('ans').children].indexOf(b))}});
const hush=()=>{$('talk').hidden=true;$('hud').classList.remove('q');busy=false;shot=null};
async function signIn(){host.cheer=.8;
 if(myName){await say('招待',`${staff()}，您已經報到囉！前面可以看照片、寫留言，準備好就推開大門進場。`);return hush()}
 await say('招待','歡迎光臨！今天是湧婷和浩晟的大喜之日，請先在這裡簽名報到。');hush();open_('sign')}
const pickOf=n=>document.querySelector(`#sign input[name=${n}]:checked`)?.value||'';
const kindUI=()=>{if(pickOf('kind')=='長輩'&&!ezOff)setEasy(true);$('ttl').hidden=pickOf('kind')!='長輩'};for(const r of document.querySelectorAll('#sign input[name=kind]'))r.onchange=kindUI;
$('ttls').onclick=e=>{const b=e.target.closest('button');if(b){$('title').value=b.textContent;$('serr').textContent=''}};
$('sign').onsubmit=async e=>{e.preventDefault();const side=pickOf('side'),kind=pickOf('kind'),title=$('title').value.trim(),v=$('name').value.trim(),bad=!side?'請選男方或女方親友':!kind?'請選您的身分':kind=='長輩'&&!title?'請選或填新人對您的稱呼':!v?'請寫下名字':'';$('serr').textContent=bad;if(bad){if(side&&kind)$(kind=='長輩'&&!title?'title':'name').focus();return}
 guest_={side,kind,title:kind=='長輩'?title:''};myName=v;if(typeof ENDPOINT=='string'&&ENDPOINT){const go=n=>fetch(ENDPOINT,{method:'POST',body:JSON.stringify({type:'guest',name:v,...guest_})}).catch(()=>n&&setTimeout(()=>go(n-1),4000));go(2)}$('tag').textContent=v;close_();me.cheer=1;petals(30);await say('招待',`${parent_()?staff():side+'的'+call()}，歡迎${yo()}！${easy?'等一下只要按畫面下方的大按鈕，就會帶您一步一步逛。':'左邊可以翻婚紗相簿，右邊可以寫留言。準備好了，就推開正前方的大門。'}`);hush()};
/* 敬酒：對話 → 三個人碰杯 → 喝掉 */
let cl=null;const clink=()=>new Promise(f=>{cl={t:0,f};shot='clink';$('talk').hidden=true});
async function toast(){busy=true;shot='couple';goal=null;me.setHold('酒杯');me.root.rotation.y=PI;const y=yo(),g=guest_.side=='男方親友',[A,B]=g?[HS,YT]:[YT,HS];
 if(done.toast)await say(A.name,`${call()}，再來一杯嗎？`);
 else{await say(A.name,`${call()}，${y}來了！謝謝${y}來參加我們的婚禮。`);await say(B.name,elder()?`${call()}好！請多吃一點，不要客氣。`:`${call()}，好開心看到你！今天要玩得盡興喔。`)}
 const k=await say('對新人說',elder()?'要說什麼呢？':'要說什麼呢？',['祝你們百年好合！','兩位今天又帥又美！','要永遠幸福快樂喔！']);
 if(k==0)await say('浩晟',`謝謝${call()}！我們敬${y}一杯。`);else if(k==1){YT.cheer=HS.cheer=1;await say('湧婷',`哎呀，害羞啦～謝謝${call()}！我們敬${y}一杯。`)}else{HS.cheer=.8;await say('浩晟',elder()?`謝謝${call()}，我們一定會的！敬您一杯。`:'一定會的！八年都一起走過來了，接下來換一輩子。敬你一杯！')}
 const h0=[HS,YT].map(p=>[p.root.position.clone(),p.root.rotation.y]);pos.set(-1.2,.4,-7.0);HS.root.position.set(0,.4,-8.0);HS.root.rotation.y=0;YT.root.position.set(1.2,.4,-7.0);YT.root.rotation.y=-.55;
 await clink();shot='couple';[HS,YT].forEach((p,i)=>{p.root.position.copy(h0[i][0]);p.root.rotation.y=h0[i][1]});pos.set(0,0,-5.2);
 await say('湧婷',`菜都上桌了，${call()}快找個位子坐下來吃吧！`);done.toast=1;me.setHold(cfg.hold);hush();if(!done.full)pickSeat()}
const _v=new T.Vector3(),_q=new T.Quaternion(),DN=new T.Vector3(0,-1,0);
const clinkStep=dt=>{const o=cl.t;cl.t+=dt;const t=cl.t,e=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};me.root.rotation.y=.55;
 [me,HS,YT].forEach((p,i)=>{const s=[-1,0,1][i],far=.62*(1-e((t-.55)/.3)),jig=t>.85&&t<1.15?Math.sin((t-.85)*42)*.02:0,W1=_v.set(s*(.17+far),1.36+(i==1?.05:0)+jig,-5.95-(i==1?.16+far*.5:0));p.b.rotation.x=.1*e(t/.5);p.root.updateMatrixWorld(true);const c1=p.b.worldToLocal(W1.clone()),c0=new T.Vector3(.5,.5,.76),mo=new T.Vector3(0,.98,.92),dr=e((t-2.2)/.45)*(1-e((t-3.25)/.35)),up_=e(t/.5)*(1-e((t-2.1)/.4)),at=c0.lerp(c1,up_).lerp(mo,dr);
  if(p.cup){p.cup.position.copy(at);p.cup.rotation.x=-1.15*dr}const a=p.arms[i==2?0:1],sh=a.position,d=at.clone().sub(sh),L=d.length();a.quaternion.copy(_q.setFromUnitVectors(DN,d.normalize()));a.scale.set(1,Math.max(1,L/.34),1);p.b.rotation.x-=.22*dr});
 if(o<.85&&t>=.85){petals(120,0,-6.4,6);for(const p of people)if(p.home==hall&&p!=HS&&p!=YT)p.cheer=1+Math.random()}
 if(t>3.7){for(const p of[me,HS,YT]){p.arms.forEach(a=>a.scale.set(1,1,1));p.b.rotation.x=0;if(p.cup){p.cup.position.set(.5,.5,.76);p.cup.rotation.x=0}}const f=cl.f;cl=null;f()}};
const enter=async()=>{if(busy)return;busy=true;goal=null;$('hud').classList.add('q');hall.visible=true;doorGo=true;pos.x=0;me.root.rotation.y=PI;await wait(1500);$('veil').classList.add('on');await wait(520);setZone('hall',0,12.6);$('veil').classList.remove('on');hush()};
const sitDown=q=>{seat=q;q.who=me;pos.set(q.x,.42,q.z);me.root.rotation.y=q.a;me.sit=true;me.eat=0;goal=null;done.sit=1;picked=null;tip('坐好了！慢慢享用喜宴')};
const up=()=>{seat.who=null;const a=seat.a;pos.set(seat.x-Math.sin(a)*1.02,0,seat.z-Math.cos(a)*1.02);seat=null;me.sit=false;me.eat=undefined};
/* 吃飽度：坐著吃才會增加，站起來會先停住；吃飽又敬過酒，大聲公才廣播，新人接著走紅毯出場 */
let fed=0,fullT_=0,walkT=0,exitT=-1,film=false;
const eatStep=dt=>{if(seat&&me.eat<0&&fed<1){fed=Math.min(1,fed+dt/13);if(fed==1){done.full=1;tip(done.toast?'吃飽了！好滿足':'吃飽了！去舞台前跟新人敬杯酒吧')}}
 if(done.full&&!busy)fullT_+=dt;const e=$('eat'),v=zone=='hall'&&fed>0&&fullT_<3;if(e.hidden==v)e.hidden=!v;if(v){e.querySelector('b').style.transform=`scaleX(${fed})`;const s=e.firstElementChild,x=fed==1?'吃飽了！':fed>.75?'快吃飽了':fed>.35?'越吃越香':'剛開動';if(s.textContent!=x)s.textContent=x;const n=e.lastElementChild,y=fed==1?'':seat?'正在享用喜宴，請稍等一下':'坐下來才能繼續吃喔';if(n.textContent!=y)n.textContent=y}
 if(zone=='hall'&&!busy&&done.full&&done.toast&&!done.horn&&!done.photo&&(walkT+=dt)>3.2){horn();exitT=0;film=busy=true;goal=null;unstick();for(const k in keys)delete keys[k];$('hud').classList.add('q','film')}};
const gone_=()=>{exitT=-1;aisle=false;HS.off=YT.off=true;HS.mv=YT.mv=false;if(shot=='walk')shot=null;if(film){film=busy=false;$('hud').classList.remove('q','film')}};
const exitStep=dt=>{if(exitT<0||zone!='hall')return;const o=exitT;exitT+=dt;if(exitT<2.4)return;
 if(o<2.4){aisle=true;done.exit=1;shot='walk';HS.setHold('空手');YT.setHold('捧花');chips();for(const p of people)if(p.w&&p.home==hall)retarget(p,0)}
 const z=Math.max(HS.root.position.z,YT.root.position.z);let stop=false;
 for(const q of people)if(q.w&&q.home==hall){const c=q.root.position;if(Math.abs(c.x)<2.5&&c.z>z-1&&c.z<z+4.5){const s=c.x<0?-1:1;if(room(q,c.x+s*1.8*dt,c.z))c.x+=s*1.8*dt;if(Math.abs(c.x)<2.36&&c.z<z+1.7)stop=true}}
 if(!seat&&Math.abs(pos.x)<2.36&&pos.z>z-1&&pos.z<z+3){pos.x+=(pos.x<0?-1:1)*2.2*dt;if(pos.z<z+1.7)stop=true}
 [HS,YT].forEach((p,i)=>{const c=p.root.position,s=i?1:-1;if(!stop){c.z+=1.35*dt;c.x+=(s*.8-c.x)*Math.min(1,dt*1.5);c.y+=((c.z<-6.95?.4:c.z<-6.35?.2:0)-c.y)*Math.min(1,dt*9)}p.mv=!stop;p.root.rotation.y+=(s*.12-p.root.rotation.y)*Math.min(1,dt*3);if(!(p.wave>0)&&Math.random()<dt*.35)p.wave=1.7});
 for(const q of people)if(q.home==hall&&q!=HS&&q!=YT&&!(q.cheer>0)&&Math.abs(q.root.position.z-z)<5&&Math.random()<dt*.5)q.cheer=.6;
 if(Math.random()<dt*9)petals(1,0,z+.6,4.5);if(z>12.5){gone_();$('horn').classList.remove('say');askFull()}};
const horn=()=>{done.horn=1;$('horn').classList.add('say');film||setTimeout(()=>film||$('horn').classList.remove('say'),9000)};$('horn').onclick=()=>{if(!busy){$('horn').classList.remove('say');askFull()}};
const askFull=()=>{done.asked=1;$('fullT').textContent=`${call()}，吃飽了嗎？`;$('fullP').textContent=`新人在門口準備了喜糖，想親自謝謝${yo()}，也想跟${yo()}合照。`;open_('fullup')};
$('fullB').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;close_();if(b.dataset.f=='go')toBye()};
/* 靠近就出現的動作 */
const SPOT=[['foyer',-5.6,33.7,2.1,'報到',signIn],['foyer',...BKS[0],1.5,'翻開中式婚紗照',()=>openBook('紅')],['foyer',...BKS[1],1.5,'翻開西式婚紗照',()=>openBook('白')],['foyer',...NOTE_AT,1.9,'寫留言',()=>open_('note')],['foyer',0,15,2.9,'推開大門',()=>enter()],['hall',0,-6.6,2.6,'敬酒',()=>toast()],['hall',0,15,2.1,'我吃飽了',()=>askFull()]];
const findAct=()=>{if(seat)return['起身',up];if(zone=='bye')return inQ()?['離開隊伍',leaveQ]:pos.x<1&&pos.z<54?['排隊合照',()=>joinQ()]:null;let b=null,bd=9;for(const[z,x,zz,r,l,f]of SPOT)if(z==zone&&!(l=='敬酒'&&done.exit)){const d=Math.hypot(pos.x-x,pos.z-zz);if(d<r&&d<bd){bd=d;b=[l,f]}}if(b||zone!='hall')return b;bd=1.5;for(const q of seats)if(!q.who&&okSeat(q)){const d=Math.hypot(q.x-pos.x,q.z-pos.z);if(d<bd){bd=d;b=['入座',()=>sitDown(q)]}}return b};
$('act').onclick=()=>{if(!busy&&act)act[1]()};$('hop').onclick=()=>{if(!busy&&!(me.wave>0))wave()};$('leave').onclick=()=>leaveSite();
const leaveSite=()=>{if(parent!==self)parent.postMessage({wed:'leave'},'*');else location.href='../index.html#bye'};
const pet=[],pg=new T.CircleGeometry(.09,8),pc=['#f7c9bd','#f0a094','#ffe9d8','#e8bb62'].map(c=>new T.MeshBasicMaterial({color:C(c),side:2}));
const petals=(n,x=pos.x,z=pos.z,w=5)=>{for(let i=0;i<n&&pet.length<260;i++){const q=new T.Mesh(pg,pick(pc));q.position.set(x+(Math.random()-.5)*w,3.2+Math.random()*2.6,z+(Math.random()-.5)*w);q.userData=[Math.random()*6,.8+Math.random()*.7];S.add(q);pet.push(q)}};
$('cheer').onclick=()=>{if(busy)return;const m=me;m.setHold('酒杯');m.cheer=1.5;clearTimeout(m.ht);m.ht=setTimeout(()=>m.setHold(m.o.hold),2600);for(const p of people)if(p.root.position.distanceTo(pos)<5)p.cheer=1.1+Math.random()*.5;petals(54)};
const wave=()=>{me.setHold(cfg.hold);me.wave=1.9;let n=0;for(const p of people)if(p.home==ZN[zone].g&&p.root.position.distanceTo(pos)<6.5&&n++<6)setTimeout(()=>{p.wave=1.5},350+Math.random()*500)};
/* 視窗 */
let opened=null;const open_=id=>{opened=id;busy=true;goal=null;$('modal').hidden=false;for(const p of $('modal').querySelectorAll('.pg'))p.hidden=p.id!=id;$('hud').classList.add('q');dispatchEvent(new CustomEvent('page',{detail:id}))};
const close_=()=>{const o=opened;opened=null;$('modal').hidden=true;$('hud').classList.remove('q');busy=false;dispatchEvent(new CustomEvent('page',{detail:null}));if(o=='sign')cv.focus()};
$('x').onclick=close_;$('modal').onclick=e=>{if(e.target==$('modal'))close_()};addEventListener('keydown',e=>{if(e.key=='Escape'&&opened)close_()});
/* 搖桿：按住白球，或在畫面任何地方拖曳都可以；輕點地板會自己走過去 */
const stick=(x,y)=>{if(easy)return;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}$('knob').style.transform=`translate(${x*38}px,${y*38}px)`;joy.x=l<.2?0:x;joy.y=l<.2?0:y;if(joy.x||joy.y){if(seat)up();leaveQ();goal=null}};
const unstick=()=>{joy.x=joy.y=0;$('knob').style.transform=''};
{const j=$('joy');let id=null;const mv=e=>{const b=j.getBoundingClientRect();stick((e.clientX-b.left-b.width/2)/44,(e.clientY-b.top-b.height/2)/44)};j.onpointerdown=e=>{if(busy)return;id=e.pointerId;try{j.setPointerCapture(id)}catch{}mv(e);e.preventDefault()};j.onpointermove=e=>{if(e.pointerId===id&&!busy)mv(e)};j.onpointerup=j.onpointercancel=j.onlostpointercapture=()=>{id=null;unstick()}}
const ray=new T.Raycaster(),gp=new T.Plane(new T.Vector3(0,1,0),0);let down=null,lx=0;
const tap=e=>{if(easy){$('ez').animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:320});return}ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const v=new T.Vector3();if(!ray.ray.intersectPlane(gp,v))return;if(seat)up();leaveQ();if(zone=='hall'){const q=seats.find(q=>!q.who&&Math.hypot(q.x-v.x,q.z+.25-v.z)<.8);if(q&&!okSeat(q))return tip(guest_.kind=='長輩'?'長輩請坐前面的主桌喔':'前面是長輩的主桌，請選後面的位子');if(q)return goSit(q)}walkTo(v.x,v.z)};
cv.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,d:false};lx=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch{}};
cv.onpointermove=e=>{if(!down)return;if(mode=='make'){spin+=(e.clientX-lx)*.012;lx=e.clientX;return}if(busy)return;const x=e.clientX-down.x,y=e.clientY-down.y;if(down.d||Math.hypot(x,y)>14){down.d=true;stick(x/60,y/60)}};
cv.onpointerup=e=>{if(down&&!down.d&&mode=='play'&&!busy)tap(e);down=null;unstick()};cv.onpointercancel=()=>{down=null;unstick()};
/* 找路：避開桌子和擺設，不會卡住 */
let way=[],arr=null;const hit=(x,z,m=.14)=>{const Z=ZN[zone];if(x<Z.x[0]||x>Z.x[1]||z<Z.z[0]||z>Z.z[1])return true;for(const q of solid)if(q.z>Z.from&&q.z<Z.to&&Math.hypot(x-q.x,z-q.z)<q.r+m)return true;return false};
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.22);for(let i=1;i<=n;i++)if(hit(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,.06))return false;return true};
const route=(x,z)=>{const Z=ZN[zone],G0=.5,nx=Math.round((Z.x[1]-Z.x[0])/G0)+1,nz=Math.round((Z.z[1]-Z.z[0])/G0)+1,P2=i=>[Z.x[0]+i%nx*G0,Z.z[0]+(i/nx|0)*G0],near=(X,Y)=>{let b=-1,bd=1e9;for(let i=0;i<nx*nz;i++){const p=P2(i),d=(p[0]-X)**2+(p[1]-Y)**2;if(d<bd&&!hit(...p)){bd=d;b=i}}return b};
 const s=near(pos.x,pos.z),t=near(x,z),end=hit(x,z)?P2(t):[x,z];if(clear([pos.x,pos.z],end))return[end];
 const g=new Float32Array(nx*nz).fill(1e9),fr=new Int32Array(nx*nz).fill(-1),op=[[0,s]],T0=P2(t);g[s]=0;while(op.length){let k=0;for(let i=1;i<op.length;i++)if(op[i][0]<op[k][0])k=i;const[,u]=op.splice(k,1)[0];if(u==t)break;const ux=u%nx,uz=u/nx|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const X=ux+a,Y=uz+b;if(X<0||Y<0||X>=nx||Y>=nz)continue;const v=Y*nx+X,p=P2(v);if(hit(...p))continue;const d=g[u]+Math.hypot(a,b);if(d<g[v]-1e-4){g[v]=d;fr[v]=u;op.push([d+Math.hypot(p[0]-T0[0],p[1]-T0[1])/G0,v])}}}
 const L=[end];for(let u=t;u!=-1&&u!=s;u=fr[u])L.unshift(P2(u));const o=[];let a=[pos.x,pos.z],i=0;while(i<L.length){let j=L.length-1;while(j>i&&!clear(a,L[j]))j--;o.push(L[j]);a=L[j];i=j+1}return o};
const walkTo=(x,z,f)=>{dest=[x,z,f];way=route(x,z);arr=f||null;const w=way.shift();goal=new T.Vector3(w[0],0,w[1])};
const KM={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
addEventListener('keydown',e=>{if(mode=='play'&&!busy&&KM[e.code]&&!/INPUT|TEXTAREA/.test(e.target.tagName)){keys[e.code]=1;if(seat)up();leaveQ();goal=null;e.preventDefault()}});addEventListener('keyup',e=>delete keys[e.code]);addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
/* 賓客閒聊 */
const CHAT={hall:['新郎真是帥氣','新娘好漂亮呀','請問這桌還有位子嗎？','這個炸湯圓太好吃啦','我喜歡這道魚','你去看過他們的婚紗照了嗎？','我等等要去留言區留言','聽說新郎新娘愛情長跑八年','恭喜恭喜！','來，乾杯！'],foyer:['你好，我是浩晟的朋友','你好，我是湧婷的同學','婚紗照超美的，趕快來看','這好像兩本都可以翻耶','你留言過了嗎？','天啊，我等等會不會想哭'],bye:['你等一下要比什麼動作？','等等可以跟新娘拿喜糖','今天見到好多朋友，真開心','新郎新娘今天真的又帥又美']};
/* 合照區：剛拍完或正在拍的賓客、攝影師各有自己的台詞 */
const POSED=['謝謝招待，我吃好飽呀！','要幸福喔！','百年好合！'],SHOOT=['來笑一個！','給我一個搞笑的表情','很好很好，再一張喔'];let nShoot=0;
const speak=(p,x,t=2.6)=>{const b=bub.find(b=>b.p==p)||bub.find(b=>!b.p)||[...bub].sort((a,b)=>a.t-b.t)[0];b.p=p;b.t=t;b.e.style.opacity=0;b.e.textContent=x};
const bub=[...document.querySelectorAll('.bub')].map(e=>({e,p:null,t:0}));let nextB=1.5;const V=new T.Vector3();
const place=(e,p,h,dy=0)=>{V.setFromMatrixPosition(p.root.matrixWorld);V.y+=h;V.project(cam);if(e.id=='eat'){const k=1-(e.offsetWidth+20)/innerWidth;V.x=Math.max(-k,Math.min(k,V.x))}if(p==cam3||p==turn&&p!=me){const k=1-190/innerWidth;V.x=Math.max(-k,Math.min(k,V.x))}const ok=V.z<1&&Math.abs(V.x)<.94&&V.y<.86&&V.y>-.75;e.style.transform=`translate(${((V.x+1)/2*innerWidth).toFixed(1)}px,${((1-V.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%) translateY(${dy}px)`;return ok};
const chat=(dt)=>{nextB-=dt;if(nextB<0&&(!busy||film)){nextB=(zone=='foyer'?.7:1)+Math.random()*1.3;const b=(zone!='bye'||bub.filter(b=>!b.p).length>1)&&bub.find(b=>!b.p),c=people.filter(p=>!p.off&&p!=turn&&(zone!='bye'||Q.includes(p))&&p.home==ZN[zone].g&&![HS,YT,host,HB,YB,cam3].includes(p)&&!bub.some(b=>b.p==p)&&(film?Math.abs(p.root.position.z-HS.root.position.z)<6:p.root.position.distanceTo(pos)<12&&p.root.position.z<pos.z+1));if(b&&c.length){b.p=pick(c);b.t=3.2;b.e.textContent=pick((aisle&&zone=='hall'?['新人要走紅毯了！','快看，好美喔','恭喜恭喜！','要幸福喔！','我們等等去合照']:CHAT[zone]).filter(x=>!bub.some(o=>o.p&&o.e.textContent==x)));b.p.cheer=.35}}
 for(const b of bub)if(b.p){b.t-=dt;const ok=place(b.e,b.p,2.35,b.p==turn&&innerWidth<innerHeight?-40:0);b.e.style.opacity=ok&&b.t>.3&&(!busy||film)&&mode=='play'?1:0;if(b.t<0||b.p.home!=ZN[zone].g){b.p=null;b.e.style.opacity=0}}
 const e=$('eat'),t=$('tag');placePins();if(!e.hidden)e.style.opacity=!opened&&!shot&&place(e,me,2.1)?1:0;t.style.opacity=myName&&mode=='play'&&!opened&&!shot&&place(t,me,2.2,e.hidden?0:-(e.offsetHeight+6))?1:0};
const look=new T.Vector3();let stuck=0,hint_='';
/* 地上的金色箭頭：下一步去哪裡 */
const guide=new T.Group();S.add(guide);{const g=M(GOLD,.4);const a=new T.Mesh(new T.ConeGeometry(.3,.55,20),g);a.rotation.x=PI;a.position.y=2.6;guide.add(a);const r=new T.Mesh(new T.TorusGeometry(.62,.05,8,32),g);r.rotation.x=PI/2;r.position.y=.06;guide.add(r)}
const NEXT=()=>{if(zone=='foyer')return myName?[0,16.6,'推開大門，進場參加婚禮']:[-5.6,34,'先到報到處簽名'];if(zone=='hall')return done.exit?(done.asked&&!done.photo?[0,13.4,'慢慢逛，想合照就到門口找新人']:null):!done.toast?[0,-4.9,'走到舞台前，跟新人敬杯酒']:!done.full?(q=>q&&[q.x-Math.sin(q.a)*.2,q.z-Math.cos(q.a)*.2,done.sit?'還沒吃飽，再坐下來吃一點吧':'找個位子坐下來吃飯'])(freeSeat()):done.asked?[0,13.4,'慢慢吃、慢慢逛，吃飽了到門口找新人合照']:null;return done.photo||inQ()?null:[-9.7,48.4,'排隊跟新人合照、領喜糖']};
const guideStep=t=>{const n=busy||seat||easy?null:NEXT();guide.visible=!!n;if(!n)return;guide.position.set(n[0],0,n[1]);guide.children[0].position.y=2.6+Math.sin(t*3.4)*.16;guide.children[0].rotation.y=t*2;const s=1+Math.sin(t*3.4)*.08;guide.children[1].scale.set(s,s,1);if(hint_!=n[2]){hint_=n[2];tip(n[2])}};
/* 誰擋在鏡頭和主角之間 */
const ghosts=()=>{const cx=cam.position.x-pos.x,cz=cam.position.z-pos.z,L=Math.hypot(cx,cz)||1,cy=cam.position.y;for(const q of GH){const home=q.p?q.p.home:q.home;if(!home.visible)continue;let on=false;if(!shot&&q.p!==turn){const x=(q.p?q.p.root.position.x:q.x)-pos.x,z=(q.p?q.p.root.position.z:q.z)-pos.z,k=(x*cx+z*cz)/L,s=Math.abs(x*cz-z*cx)/L;if(k>.25&&k-q.r<L&&s<q.r+.55){const f=v=>.3+(cy-.3)*Math.max(0,v/L);on=f(k-q.r)<q.h&&f(k+q.r)+.9>(q.y0||0)}}if(on!=!!q.on)setGhost(q,on)}};
const paint3=()=>R.render(S,cam);
const size=()=>{const w=innerWidth,h=innerHeight,p=w<=h;R.setSize(w,h,false);cam.aspect=w/h;if(mode=='make'){p?cam.setViewOffset(w,h,0,h*.255,w,h):cam.setViewOffset(w,h,Math.min(w*.46,480)/2,0,w,h);cam.fov=p?46:34}else{cam.clearViewOffset();cam.fov=p?56:40}cam.updateProjectionMatrix()};addEventListener('resize',size);
let last=0;const tick=ms=>{requestAnimationFrame(tick);if(!opened||opened=='sign')step(ms/1000)};
const step=t=>{const dt=Math.min(.05,Math.max(.001,t-last));last=t;let mv=false,sp=1;
 if(mode=='make'){me.root.rotation.y=spin+Math.sin(t*.8)*.22;cam.position.set(0,1.75,6.4);cam.lookAt(0,1.02,0)}
 else{let dx=joy.x,dz=joy.y;for(const k in keys){dx+=KM[k][0];dz+=KM[k][1]}if(busy)dx=dz=0;const man=dx||dz;if(man)sp=Math.min(1,Math.hypot(dx,dz));if(!goal){way=[];arr=null}if(goal&&!man){dx=goal.x-pos.x;dz=goal.z-pos.z;if(Math.hypot(dx,dz)<.15){const w=way.shift();if(w)goal.set(w[0],0,w[1]);else{const f=arr;goal=arr=null;if(f&&!busy)f()}dx=dz=0}}
  const l=Math.hypot(dx,dz);if(l>0&&!seat&&!busy){mv=true;const s=Math.min(4.6*sp*dt,goal&&!man?l:9),ox=pos.x,oz=pos.z;pos.x+=dx/l*s;pos.z+=dz/l*s;
   const push=(x,z,r,slide)=>{const ex=pos.x-x,ez=pos.z-z,d=Math.hypot(ex,ez)||.01;if(d<r){pos.x=x+ex/d*r;pos.z=z+ez/d*r;if(slide){const g=(-ez*dx+ex*dz)>=0?1:-1;pos.x+=-ez/d*g*s*.8;pos.z+=ex/d*g*s*.8}}};
   for(const q of people)if(q.home.visible&&!q.sit&&!q.off){const o=q.root.position,ex=o.x-pos.x,ez=o.z-pos.z,d=Math.hypot(ex,ez);if(d<D){if(q.w){nudge(q,ex,ez,Math.min(D-d,s*.7));q.w.wait=Math.max(q.w.wait,.5);if(!(q.hit>t)){q.hit=t+5;q.cheer=.3;const b=bub.find(b=>!b.p);if(b){b.p=q;b.t=1.8;b.e.textContent=pick(['哎呀，不好意思','借過借過','人好多呀，小心走'])}}}push(o.x,o.z,D,true)}}
   for(let n=0;n<3;n++)for(const q of solid)if(q.z>ZN[zone].from&&q.z<ZN[zone].to)push(q.x,q.z,q.r,!n);
   {const z=ZN[zone];pos.x=Math.max(z.x[0],Math.min(z.x[1],pos.x));pos.z=Math.max(z.z[0],Math.min(z.z[1],pos.z))}
   for(const q of people)if(q.home.visible&&!q.sit&&!q.off){const o=q.root.position,d=Math.hypot(o.x-pos.x,o.z-pos.z);if(d<D-.03&&d<Math.hypot(o.x-ox,o.z-oz)){pos.x=ox;pos.z=oz;break}}
   if(goal&&Math.hypot(pos.x-ox,pos.z-oz)<s*.1&&(stuck+=dt)>1.6)goal=null;if(!goal||Math.hypot(pos.x-ox,pos.z-oz)>=s*.1)stuck=0;let a=Math.atan2(dx,dz)-me.root.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));me.root.rotation.y+=a*Math.min(1,dt*11)}
  if(doorGo){door=Math.min(1,door+dt/1.25);const e=door*door*(3-2*door);leaf[0].rotation.y=e*1.75;leaf[1].rotation.y=-e*1.75;if(door>.35){pos.z-=dt*2.2;mv=true}}
  if(zone=='bye')mv=queue(dt)||mv;
  me.root.position.copy(pos);act=busy?null:findAct();const A=$('act');if(A.hidden!=!act)A.hidden=!act;if(act&&A.textContent!=act[0])A.textContent=act[0];
  const p=innerWidth<=innerHeight,cx=new T.Vector3(pos.x*.88,p?7.2:6.3,pos.z+8.8),lk=new T.Vector3(pos.x*.92,p?1.2:1.75,pos.z-1.8);if(!shot&&zone=='bye'&&inQ()){const s=Math.min(-pos.x*.5,p?3:4.4);cx.x+=s;lk.x+=s;if(p)cx.z+=3}if(!shot){let k=Math.min(1,Math.max(0,(12-(pos.z-{foyer:15,hall:-10.2,bye:44.4}[zone]))/6.5));k=k*k*(3-2*k);cx.y+=((p?5.4:4.1)-cx.y)*k;cx.z+=(p?1.2:2)*k;lk.y+=((p?2.3:2.75)-lk.y)*k}if(shot=='seats'){const a=innerWidth/innerHeight,one=p&&pickT>=0,q=one?tables[pickT]:{x:0,z:p?3.5:4.2},D=one?Math.max(13,3.9/(.532*a)):p?14.8/(.532*a):Math.max(26,16.8/(.364*a));cx.set(q.x,D*.8,q.z+D*.6);lk.set(q.x,0,q.z)}S.fog.near=shot=='seats'?70:18;S.fog.far=shot=='seats'?95:38;if(shot=='couple'){cx.set(p?.1:-.35,p?2.9:2.7,p?1.3:-1.1);lk.set(p?0:-.35,p?.35:.95,-8)}if(shot=='walk'){const z=HS.root.position.z;cx.set(0,p?4.2:3.5,z+(p?10.5:8.4));lk.set(0,p?.6:1.2,z)}if(shot=='clink'){cx.set(0,1.95,p?.7:-1.7);lk.set(0,p?1.5:1.62,-7)}if(shot=='snap'){cx.set(0,2.5,p?60:54.4);lk.set(0,p?.7:1.1,46.6)}if(doorGo){cx.set(0,4.2,pos.z+7);lk.set(0,2.6,pos.z-5)}
  const k=snap?1:Math.min(1,dt*(shot=='clink'?6:shot?3:4.5));snap=false;cam.position.lerp(cx,k);look.lerp(lk,k);cam.lookAt(look);guideStep(t);ghosts();
  if(shot=='couple'&&!seat){pos.lerp(V.set(p?-1.7:-2.75,0,p?-5.5:-5.9).clone(),Math.min(1,dt*4));me.root.rotation.y=p?2.7:2.35}
  for(const q of people){if(!q.home.visible)continue;q.root.visible=!q.off&&!((shot=='couple'||shot=='clink')&&q!=HS&&q!=YT&&(q.root.position.distanceTo(cam.position)<6.4||Math.abs(q.root.position.x)<3.4));if(q.eat!==undefined&&(q.eat-=dt)<-2.2)q.eat=3+Math.random()*8;anim(q,t,dt,q.w?((!busy||film||picking)&&strollStep(q,dt)):!!q.mv);if(q.eat<0){q.b.rotation.x=Math.max(0,Math.sin(t*7))*.1;q.arms[0].rotation.x=-1.2-Math.sin(t*7)*.4}else q.b.rotation.x*=.8}
  eatStep(dt);exitStep(dt);ezStep(dt);{const v=!!done.horn&&!done.photo&&zone!='bye';if($('horn').hidden==v)$('horn').hidden=!v}
  if(seat){if((me.eat-=dt)<-2.6)me.eat=2.4;me.b.rotation.x=me.eat<0?Math.max(0,Math.sin(t*7))*.1:0}
  lant.forEach((g,i)=>g.rotation.z=Math.sin(t*.9+i)*.035);if(zone=='hall'&&Math.random()<dt*2.5)petals(1,pos.x,pos.z-4,16);chat(dt)}
 if(mode=='play'&&me.wave>0&&!mv&&!seat&&!busy){let a=-me.root.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));me.root.rotation.y+=a*Math.min(1,dt*9)}
 anim(me,t,dt,mv);if(cl)clinkStep(dt);if(me.jump>0){me.jump-=dt;const k=Math.max(0,me.jump/.55);me.b.position.y+=3.4*k*(1-k)}if(seat&&me.eat<0)me.arms[0].rotation.x=-1.2-Math.sin(t*7)*.4;
 for(let i=pet.length;i--;){const q=pet[i];q.position.y-=q.userData[1]*dt;q.position.x+=Math.sin(t*2+q.userData[0])*dt*.4;q.rotation.x=t*2+q.userData[0];q.rotation.y=t*1.5;if(q.position.y<.03){S.remove(q);pet.splice(i,1)}}
 paint3();if(mode=='make'){$('tag').style.opacity=0;bub.forEach(b=>b.e.style.opacity=0)}};

/* ===== 送客：排隊 → 攝影師拍照 → 喜糖 ===== */
const slot=i=>[-3.4-i*1.75,47.7],Q=[...line_],gone=[];let turn=null,ph='',pt=0,told=-1;
const inQ=()=>Q.includes(me)||turn==me,at=p=>p==me?pos:p.root.position;
const joinQ=()=>{if(inQ()||zone!='bye')return;walkTo(-10.4,48.6,()=>{goal=null;Q.push(me);told=-1})};
const leaveQ=()=>{const i=Q.findIndex(p=>p==me);if(i>=0){Q.splice(i,1);told=-1}};
const goTo=(p,x,z,dt,sp=2.7)=>{const a=at(p),dx=x-a.x,dz=z-a.z,l=Math.hypot(dx,dz);if(l<.05)return false;const s=Math.min(l,sp*dt),r=p.root;if(p!=me&&(gone.includes(p)||p==turn)&&gone.some(q=>{if(q==p||q.off)return false;const b=at(q),d=Math.hypot(a.x+dx/l*s-b.x,a.z+dz/l*s-b.z);return d<D&&d<Math.hypot(a.x-b.x,a.z-b.z)}))return true;if(p!=me&&!inQ()){const X=a.x+dx/l*s-pos.x,Z=a.z+dz/l*s-pos.z,d=Math.hypot(X,Z);if(d<D&&d<Math.hypot(a.x-pos.x,a.z-pos.z))return true}a.x+=dx/l*s;a.z+=dz/l*s;let q=Math.atan2(dx,dz)-r.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));r.rotation.y+=q*Math.min(1,dt*10);return true};
const face=(p,a,dt)=>{let q=a-p.root.rotation.y;q=Math.atan2(Math.sin(q),Math.cos(q));p.root.rotation.y+=q*Math.min(1,dt*8)};
const flash=()=>$('flash2').animate([{opacity:.9},{opacity:0}],{duration:420});
const queue=dt=>{let mine=false;const hold=turn&&at(turn).x<-1.8;const mvd=(p,v)=>{if(p==me)mine=v;else p.mv=v};
 Q.forEach((p,i)=>{const[x,z]=slot(i),v=!hold&&!(i&&Math.hypot(at(p).x-at(Q[i-1]).x,at(p).z-at(Q[i-1]).z)<D&&at(Q[i-1]).x-x<1.7)&&goTo(p,x,z,dt,p==me?4.2:2.7);mvd(p,v);if(!v)face(p,1.57,dt)});
 const n=Q.indexOf(me);if(n>=0&&n+(turn?1:0)!=told){told=n+(turn?1:0);tip(told?`排隊中，前面還有 ${told} 位`:'下一位就是你！')}
 if(!turn&&Q.length&&!busy&&gone.every(p=>at(p).x>3)){const p=Q[0],[x]=slot(0);if(Math.abs(at(p).x-x)<.1){turn=Q.shift();ph='go';for(const b of bub)if(b.p==turn)b.t=0}}
 if(turn){const p=turn;if(ph=='go'){const a=at(p);if(!p.mid&&Math.hypot(a.x,a.z-48.1)<.12)p.mid=1;if(!p.mid)goTo(p,a.x<-2?-1.95:0,a.x<-2&&a.x<-2.05?48:48.1,dt,3);const v=!p.mid||goTo(p,0,46.55,dt,3);mvd(p,v);if(!v){p.mid=0;ph='pose';pt=3;if(p==me){ph='me';photoTime()}else{p.cheer=1;speak(cam3,SHOOT[nShoot++%3],2.8)}}}
  else if(ph=='pose'){face(p,0,dt);const o=pt;pt-=dt;if(o>1.9&&pt<=1.9){speak(p,pick(POSED),2.9);p.cheer=.5}if(o>.6&&pt<=.6)cam3.cheer=.3;if(pt<0){ph='gift';pt=1.1;p.setHold('_喜糖');YB.cheer=.5}}
  else if(ph=='gift'){face(p,.6,dt);if((pt-=dt)<0){gone.push(p);turn=null}}}
 for(let i=gone.length;i--;){const p=gone[i],a=at(p);if(!p.off)p.mv=a.x<.05&&a.z<48?goTo(p,0,48.1,dt):a.z<48.9&&a.x<2.6?goTo(p,2.7,49.2,dt):goTo(p,11,49.4,dt);if(a.x>10.8){p.off=true;p.setHold('空手')}if(p.off&&Q.length<4&&Q.every(q=>at(q).x>-9.7)&&!(pos.x<-8.6&&pos.z<50.5)){p.off=false;p.root.position.set(-11.4,0,47.9);gone.splice(i,1);Q.push(p)}}
 if(!busy){for(const q of[HB,YB])if(!(q.cheer>0)&&Math.random()<dt*.12)q.cheer=.5}
 return mine};
/* 用另一台鏡頭拍一張，畫成拍立得 */
const lens=new T.PerspectiveCamera(33,900/860,.1,60);let polar=null;
const snapshot=pose=>{const hid=[...Q,...gone,cam3].filter(p=>p!=me);hid.forEach(p=>p.root.visible=false);const y0=me.b.position.y;guide.visible=false;me.root.position.set(0,0,46.55);me.root.rotation.y=0;HB.root.rotation.y=.12;YB.root.rotation.y=-.12;
 for(const p of[me,HB,YB]){p.b.rotation.set(0,0,0);p.b.position.y=0;p.feet.forEach(f=>f.position.set(f.position.x,.1,.1))}
 if(pose<2)me.arms.forEach((a,i)=>{a.rotation.set(-.25,0,(i?1:-1)*2.3);a.position.set((i?1:-1)*.78,.98,.12)});HB.arms[0].rotation.set(-.25,0,-2.15);if(pose==1){me.b.position.y=.62;me.feet[0].position.y=.55;me.feet[1].position.y=.6}
 lens.position.set(0,2.2,58);lens.lookAt(0,2.7,46.6);R.setPixelRatio(1);R.setSize(900,860,false);R.render(S,lens);
 const c=document.createElement('canvas');c.width=1000;c.height=1160;const x=c.getContext('2d');x.fillStyle='#fbf6ea';x.fillRect(0,0,1000,1160);x.drawImage(cv,50,50,900,860);x.fillStyle='#8c2723';x.textAlign='center';x.textBaseline='middle';x.font='58px Xi,"Noto Serif TC",serif';x.fillText('浩晟',372,985);x.fillText('湧婷',628,985);x.fillStyle='#c08a3e';x.fillText('&',500,983);x.fillStyle='#8c2723';x.font='32px Xi,"Noto Serif TC",serif';x.fillStyle='#8a6a58';x.fillText(myName?`與 ${call()} 合照留念`:'合照留念',500,1076);
 R.setPixelRatio(Math.min(devicePixelRatio,2));size();hid.forEach(p=>p.root.visible=!p.off);me.b.position.y=y0;me.arms.forEach((a,i)=>a.position.set((i?1:-1)*.7,.68,.06));R.render(S,cam);polar=c;return c};
let pickPhoto=null;$('photoB').onclick=e=>{const b=e.target.closest('[data-r]');if(b&&pickPhoto){const f=pickPhoto;pickPhoto=null;f(b.dataset.r)}};
addEventListener('page',e=>{if(e.detail==null&&pickPhoto){const f=pickPhoto;pickPhoto=null;f('ok')}});
async function photoTime(){busy=true;goal=null;shot='snap';$('hud').classList.add('q');me.setHold('空手');me.root.rotation.y=0;let r='again';const y=yo();
 while(r=='again'){const k=await say('攝影師',polar&&done.shots?'很好很好，再一張喔！這次想擺什麼姿勢？':`來～${staff()}請站中間！想擺什麼姿勢？`,['舉手歡呼','跳起來','乖乖站好']);$('talk').hidden=true;me.up=k<2;
  for(const n of[3,2,1]){$('cd').innerHTML=`<span><small>${k==1?'給我一個搞笑的表情！':'來笑一個！'}</small>${n}</span>`;await wait(650)}$('cd').textContent='';if(k==1)me.jump=.55;await wait(k==1?230:60);const c=snapshot(k);done.shots=1;flash();cam3.cheer=.4;await wait(500);me.up=false;
  $('polar').src=c.toDataURL('image/jpeg',.92);$('psave').href=$('psave2').href=$('polar2').src=$('polar').src;open_('photo');r=await new Promise(f=>pickPhoto=f);if(opened)close_();busy=true;$('hud').classList.add('q')}
 me.root.rotation.y=.5;YB.cheer=.8;me.setHold('_喜糖');cfg.hold='_喜糖';petals(70,0,47.5);
 const own=guest_.side=='男方親友',[N1,B1,N2,B2]=own?['浩晟',HB,'湧婷',YB]:['湧婷',YB,'浩晟',HB],candy=`跟${y}分享我們的喜糖，祝${y}甜甜蜜蜜、幸福平安。`;
 if(elder()){B1.cheer=.8;await say(N1,parent_()?`${call()}，謝謝您把我養大，一路陪我走到今天。有您在，我們好幸福。`:guest_.title=='老師'?'謝謝老師一路的教導和照顧，也謝謝您今天來參加我們的婚禮。':`謝謝${call()}看著我們長大，也謝謝您今天來參加我們的婚禮。`);B2.cheer=.8;await say(N2,`${call()}，${candy}`);await say(N1,parent_()?`${call()}，您今天辛苦了，好好休息！`:`${call()}路上小心，我們有空再去看您！`)}
 else{await say('湧婷',`${call()}，謝謝${y}今天來！${candy}`);HB.cheer=.8;await say('浩晟',`${call()}路上小心，我們下次再聚！`)}
 turn=null;told=-1;done.photo=1;hush();pos.set(5.9,0,49);me.root.rotation.y=.5;$('thY').textContent=`${call()}，祝福您幸福平安，`;petals(120,5.9,49,9);open_('thanks')}
$('thB').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;close_();({leave:leaveSite,hall:toHall,foyer:toFoyer})[b.dataset.g]()};
build();draw();setMode('make');Promise.race([document.fonts.load('26px Xi',$('hello').textContent),wait(3000)]).catch(()=>{}).then(()=>requestAnimationFrame(()=>$('hello')?.classList.add('on')));$('helloN').onclick=()=>{musicOn();$('hello').classList.remove('pick');$('hello1').hidden=true;$('hello2').hidden=false;$('helloB').focus({preventScroll:true})};$('helloE').onclick=()=>{musicOn();setEasy(true);$('hello').remove();me.cheer=.6};$('helloB').onclick=()=>{$('hello').remove();me.cheer=.6};if(location.hash!='#still')requestAnimationFrame(tick);
document.fonts.load('88px Xi','琴').catch(()=>{}).then(signs);
self.demo={walkTo,guestAs(g,n){guest_=g;myName=n;$('tag').textContent=n},joinQ,Q,step,pos,setMode,setZone,seats,sitDown,toast,enter,open_,close_,petals,goto(x,z){goal=new T.Vector3(x,0,z)},shot(v){shot=v},name(v){myName=v;$('tag').textContent=v},R};
