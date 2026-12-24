// 점프 라이브 새 놀이: 보스 잡기 · 함께 만들기 · 줄다리기 (1.9.0) — 다른 학교와 함께 보스 잡기 · 학교 대항 줄다리기 (1.10.0, openLm)
//  monitor.html 이 놀이를 열 때만 불러옴. 회차 시작·끝·기록 저장은 다른 놀이와 똑같이 monitor.html 의 modeGo / end / finish 를 씀.
import {BOSS,BUILD} from './play-list.js?v=190';
let A,$,on=false,kind='boss',G=null,U=null,W=0,H=0,L=0,tickT=0,raf=0,parts=[],pets=[],petKey='',BX=0,BY=0,BH=0,dur=180,lvl=1,rt=60,force=0,LX=null;   // LX: 다른 학교와 함께 뛸 때 두 학교 합계를 알려 주는 함수 (아니면 null)
const IMG=n=>'img/play/'+n+'.webp', LISTS={boss:BOSS,build:BUILD};
const PER={boss:[20,40,60,80,100],build:[30,60,90,120]}, RARE_PER=150, RARE_P=.15, GOAL=10;   // 3분일 때 한 사람 몫(회), 시간을 바꾸면 그만큼 늘고 줄어듦 · 드문 것 몫 · 드문 것이 나올 확률 · 줄다리기 끝까지 당기는 평균 차이
const rare=x=>x&&x[x.length-1]===1, IM={}, load=n=>IM[n]||(IM[n]=Object.assign(new Image(),{src:IMG(n)}));
const CSS=`
#play .ch-main{grid-template-columns:1fr 300px}
#play .pl-st{position:relative;overflow:hidden;background:#caa889 url(img/play/gym.webp) 50% 100%/cover;min-height:0;padding:0}
#play canvas.pl-c{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#play .pl-hud{position:absolute;left:0;right:0;top:0;padding:12px 16px;display:flex;align-items:flex-start;gap:14px;z-index:70}
#play .pl-tm{background:#1E293B;color:#fff;border-radius:16px;padding:5px 18px;font-weight:800;font-size:clamp(22px,4.4vh,44px);line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap}#play .pl-tm.low{background:#D43D2A}#play .pl-tm:empty{display:none}
#play .pl-row{flex:1;display:flex;gap:6px;justify-content:center}
#play .pl-m{width:clamp(30px,6.4vh,62px);height:clamp(30px,6.4vh,62px);border-radius:50%;background:rgba(30,41,59,.42);border:3px solid rgba(255,255,255,.9);overflow:hidden;position:relative;display:grid;place-items:center;font:400 clamp(16px,3.4vh,32px)/1 Jua;color:#fff}#play .pl-m img{position:absolute;width:128%;left:-14%;top:4%}#play .pl-m.now{border-color:#F26A3D;background:#fff}#play .pl-m.ok{border-color:#1E9E86;background:#DFF5EE}#play .pl-m.rare{border-color:#F0B429;background:#FFF1CC}
#play .pl-st.dark::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 78% 60%,rgba(70,30,120,.15),rgba(28,14,60,.72));z-index:1;animation:pldk .8s}@keyframes pldk{0%{opacity:0}}
#play .pl-boss{position:absolute;transform:translate(-50%,-100%);transform-origin:50% 100%;z-index:30}#play .pl-boss img{height:100%;display:block;filter:drop-shadow(0 6px 5px rgba(60,28,6,.25))}
#play .pl-boss.big img{filter:drop-shadow(0 0 26px #B07BFF) drop-shadow(0 6px 6px rgba(30,10,60,.5))}
#play .pl-boss.hit img{animation:plhit .22s}@keyframes plhit{40%{transform:translateX(3%) rotate(1.5deg) scale(1.015,.985)}}
#play .pl-boss.in img{animation:plin .55s cubic-bezier(.2,1.3,.5,1)}@keyframes plin{0%{transform:translateX(90%)}100%{transform:none}}
#play .pl-boss.win img{animation:plhop .42s ease-in-out infinite}@keyframes plhop{50%{transform:translateY(-9%)}}
#play .pl-q{position:absolute;transform:translate(-50%,-100%);z-index:30;display:grid;place-items:center;font:400 min(30vh,260px)/1 Jua;color:#fff;-webkit-text-stroke:22px #1E293B;paint-order:stroke fill;animation:plhop 2.4s ease-in-out infinite}
#play .pl-hp{position:absolute;transform:translateX(-50%);z-index:50;text-align:center;width:36%}#play .pl-hp .n{font:400 clamp(20px,4.2vh,42px)/1.15 Jua;color:#fff;-webkit-text-stroke:7px #1E293B;paint-order:stroke fill}
#play .pl-bar{height:clamp(18px,3.4vh,32px);border-radius:99px;background:#1E293B;padding:4px;margin-top:4px}#play .pl-bar i{display:block;height:100%;border-radius:99px;background:#27A567;transition:width .25s linear}#play .pl-bar i.m{background:#F0A21C}#play .pl-bar i.l{background:#E04F35}
#play .pl-hp .v{font-weight:800;font-size:clamp(15px,2.7vh,26px);line-height:1.3;color:#1E293B;background:rgba(255,255,255,.9);display:inline-block;border-radius:99px;padding:1px 16px;margin-top:5px;font-variant-numeric:tabular-nums}
#play .pl-bd{position:absolute;transform:translate(-50%,-100%);z-index:9;filter:drop-shadow(0 6px 6px rgba(60,28,6,.25))}#play .pl-bd.done{animation:plgrow .6s cubic-bezier(.2,1.6,.5,1)}@keyframes plgrow{0%{scale:.94}60%{scale:1.05}100%{scale:1}}#play .pl-bd.fly{animation:plfly 1.5s ease-in forwards}@keyframes plfly{20%{translate:0 2%}100%{translate:0 -170%}}
#play .pl-pet{position:absolute;transform:translate(-50%,-100%)}#play .pl-pet img{height:100%;display:block;filter:drop-shadow(0 4px 3px rgba(60,28,6,.28))}#play .pl-pet.hop img{animation:plhp .26s ease-out}@keyframes plhp{45%{transform:translateY(-24%) rotate(3deg)}}#play .pl-pet.off{opacity:.4}
#play .pl-pet.r img{scale:-1 1}#play .pl-pet.pull img{transform-origin:50% 100%;rotate:-9deg}#play .pl-pet.r.pull img{rotate:9deg}
#play .pl-tag{position:absolute;transform:translate(-50%,-4px);z-index:40;background:rgba(255,255,255,.92);border-radius:99px;padding:0 8px;font-weight:700;font-size:clamp(10px,1.75vh,16px);line-height:1.5;white-space:nowrap}
#play .pl-ally{position:absolute;transform:translate(-50%,-100%);z-index:8;transition:left .9s ease-in-out,top .9s ease-in-out,height .9s}#play .pl-ally img{height:100%;display:block;animation:plhop .62s ease-in-out infinite}#play .pl-ally.still img{animation:none}
#play .pl-msg{position:absolute;left:0;right:36%;top:27%;text-align:center;z-index:80;font:400 clamp(26px,7.4vh,78px)/1.2 Jua;color:#fff;-webkit-text-stroke:16px #F26A3D;paint-order:stroke fill;pointer-events:none;opacity:0}#play .tug .pl-msg,#play .end .pl-msg{right:0}#play .pl-msg.on{opacity:1;animation:plpop .4s cubic-bezier(.2,1.5,.5,1)}@keyframes plpop{0%{transform:scale(.6);opacity:0}}#play .pl-msg small{display:block;font-size:.5em;color:#FFE27A;-webkit-text-stroke-width:12px}
#play .pl-st .cheer{position:absolute;left:0;right:0;top:17%;z-index:80;background:none}#play .pl-ch{position:absolute;left:0;right:0;top:15%;z-index:79;text-align:center}#play .pl-ch .cheer{position:static;display:inline-block;background:rgba(255,255,255,.93);border-radius:99px;padding:4px 24px}
#play .tug .pl-ch{top:46%}#play .pl-sc{position:absolute;top:12%;width:34%;text-align:center;z-index:50;font-variant-numeric:tabular-nums}#play .pl-sc.l{left:5%}#play .pl-sc.r{right:5%}#play .pl-sc b{font:400 clamp(20px,4.6vh,44px)/1.1 Jua;color:#fff;-webkit-text-stroke:8px #E5483B;paint-order:stroke fill;display:block}#play .pl-sc.r b{-webkit-text-stroke-color:#2A6FD0}#play .pl-sc span{display:inline-block;margin-top:8px;background:rgba(255,255,255,.92);border-radius:99px;padding:3px 18px;font-weight:800;font-size:clamp(15px,3.2vh,30px);line-height:1.3}#play .pl-sc em{display:block;margin-top:6px;font:400 clamp(17px,3.4vh,32px)/1.2 Jua;font-style:normal;color:#1E293B}
#plBook{border:0;border-radius:24px;padding:20px 24px;width:min(900px,94vw);max-height:90vh;overflow:auto;color:var(--ink)}#plBook::backdrop{background:rgba(20,24,46,.55)}#plBook .bh{display:flex;align-items:center;gap:12px;flex-wrap:wrap}#plBook h3{font:400 28px Jua;margin:0}#plBook .bh span{flex:1;color:var(--muted);font-weight:700}#plBook h4{font:400 19px Jua;margin:16px 0 8px}
#plBook .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}#plBook .gr div{background:var(--bg);border-radius:16px;padding:10px 6px;text-align:center;font-weight:700;font-size:15px;word-break:keep-all}#plBook .gr img{height:88px;max-width:100%;object-fit:contain;display:block;margin:0 auto 6px}#plBook .gr .no{color:#7A849C}#plBook .gr .no i{height:88px;margin-bottom:6px;display:grid;place-items:center;font:400 46px Jua;color:#B4BDCC}#plBook .gr small{display:block;color:var(--muted);font-weight:600;font-size:13px}#plBook .gr .rare{background:#FFF1CC}
#play .no{display:none!important}#play.lm{padding-bottom:var(--lmh,0px)}#play.lm .ch-set{display:none!important}#play .pl-sc b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media (max-width:980px){#play .ch-main{grid-template-columns:1fr}#play .ch-side{display:none}}
@media (max-width:700px){#play .pl-st{min-height:56vh}#play .pl-tag{display:none}#play .pl-hp{width:46%}#play .pl-hp .n{font-size:21px;-webkit-text-stroke-width:5px}#play .pl-bar{height:18px;padding:3px}#play .pl-hp .v{font-size:13px;margin-top:3px}#play .ch-top{flex-wrap:wrap;gap:8px}#play .ch-top h2{font-size:22px;white-space:nowrap}#play .ch-top .pill,#play .ch-top button{white-space:nowrap}#play .ch-top button{min-height:42px;padding:6px 14px;font-size:15px}#play .pl-m{width:34px;height:34px;border-width:2px;font-size:17px}#play .pl-hud{padding:8px;gap:8px}#play .pl-tm{font-size:19px;padding:4px 11px;border-radius:11px}#play .pl-row{gap:3px;justify-content:flex-end}#play .pl-msg{right:0;font-size:29px;-webkit-text-stroke-width:9px}#play .pl-msg small{-webkit-text-stroke-width:7px}#play .pl-sc{top:17%}}
@media (prefers-reduced-motion:reduce){#play .pl-ally img,#play .pl-boss.win img,#play .pl-q{animation:none}}`;
const TITLE={boss:'보스 잡기',build:'함께 만들기',tug:'줄다리기'};
let st,cv,rp,bo,hp,bd,bx,q0,E={};
function build(){
  const s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s);
  const root=$('play'); root.innerHTML=`<div class="ch-top"><h2 id="plT"></h2><span class="pill" id="plCls"></span><button id="plTeam" type="button">팀 나누기</button><div class="spacer"></div><button id="plDex" type="button">우리 반 도감</button><button class="primary" id="plGo">시작</button><button class="dark" id="plEnd" disabled>끝</button><button id="plBack" class="xbtn" title="닫고 메인(다 같이 뛰기)으로" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class="ch-main"><div class="card ch-stage pl-st" id="plSt"><canvas class="pl-c" id="plRp" style="z-index:20"></canvas><canvas class="pl-c" id="plCv" style="z-index:60"></canvas><div class="pl-hud"><div class="pl-tm" id="plTm"></div><div class="pl-row" id="plRow"></div></div><div class="pl-msg" id="plMsg"></div><div class="pl-ch" id="plCh"></div>
   <div class="pl-sc l" hidden><b></b><span></span><em></em></div><div class="pl-sc r" hidden><b></b><span></span><em></em></div></div>
  <div class="ch-side"><div class="card ch-box"><h3>놀이 설정</h3><div class="ch-set" id="plDurS">시간 제한<div class="chips" id="plDur"><button class="chip" data-d="120">2분</button><button class="chip on" data-d="180">3분</button><button class="chip" data-d="300">5분</button></div></div><div class="ch-set" id="plRtS">한 판 시간<div class="chips" id="plRt"><button class="chip" data-d="30">30초</button><button class="chip on" data-d="60">1분</button><button class="chip" data-d="90">1분 30초</button></div></div><div class="ch-set" id="plLvS"><span id="plLvN"></span><div class="chips" id="plLv"><button class="chip" data-l="0.7">쉬움</button><button class="chip on" data-l="1">보통</button><button class="chip" data-l="1.4">어려움</button></div></div><div class="small" id="plTip" style="color:var(--muted);font-size:13px"></div></div>
   <div class="card ch-box ch-log bk-top"><h3>많이 뛴 친구</h3><div id="plTop"></div></div></div></div>`;
  const dg=document.createElement('dialog'); dg.id='plBook'; dg.innerHTML='<div class="bh"><h3>우리 반 도감</h3><span id="plBN"></span><button type="button" id="plBC">닫기</button></div><h4>깨운 보스</h4><div class="gr" id="plB1"></div><h4>함께 만든 것</h4><div class="gr" id="plB2"></div>'; document.body.appendChild(dg);
  st=$('plSt'); cv=$('plCv'); rp=$('plRp');
  const mk=(c,h)=>{ const d=document.createElement('div'); d.className=c; d.innerHTML=h||''; st.appendChild(d); return d; }; E.mk=mk;
  bo=mk('pl-boss','<img alt="">'); hp=mk('pl-hp','<div class="n"></div><div class="pl-bar"><i></i></div><div class="v"></div>'); q0=mk('pl-q','?');
  bd=document.createElement('canvas'); bd.className='pl-bd'; bd.width=bd.height=900; st.appendChild(bd); bx=bd.getContext('2d');
  $('plGo').onclick=go; $('plEnd').onclick=()=>A.end(); $('plBack').onclick=close; $('plTeam').onclick=()=>A.teamDlgOpen();
  $('plDex').onclick=()=>{ dex(); dg.showModal(); }; $('plBC').onclick=()=>dg.close(); dg.onclick=e=>{ if(e.target===dg) dg.close(); };
  const pick=(id,f)=>$(id).querySelectorAll('.chip').forEach(b=>b.onclick=()=>{ if(A.S.ctl.ph==='go') return; $(id).querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b)); f(b); idle(); });
  pick('plDur',b=>dur=+b.dataset.d); pick('plRt',b=>rt=+b.dataset.d); pick('plLv',b=>lvl=+b.dataset.l);
  new ResizeObserver(()=>{ if(on) lay(); }).observe(st);
}
/* ---- 도감: 반마다 따로, 선생님 기기(이 브라우저)에 남음 ---- */
const bkKey=()=>'jl_book|'+A.key()+'|'+A.clsLabel(A.S.groups); let BOOK={};
const bkLoad=()=>{ try{ BOOK=JSON.parse(A.store.get(bkKey())||'{}')||{}; }catch(e){ BOOK={}; } BOOK.n=BOOK.n||{}; BOOK.best=BOOK.best||{}; };
const got=k=>{ BOOK.n[k]=(BOOK.n[k]||0)+1; A.store.set(bkKey(),JSON.stringify(BOOK)); };
function dex(){ const f=(X,b)=>X.map(x=>BOOK.n[x[0]]?`<div class="${rare(x)?'rare':''}"><img src="${IMG(x[0]+(b?'-2':''))}" alt="" loading="lazy">${x[1]}<small>${BOOK.n[x[0]]}번</small></div>`:`<div class="no"><i>?</i>아직 몰라요${rare(x)?'<small>아주 드물게 나와요</small>':''}</div>`).join(''), a=[...BOSS,...BUILD];
  $('plB1').innerHTML=f(BOSS,1); $('plB2').innerHTML=f(BUILD,0); $('plBN').textContent=A.clsLabel(A.S.groups)+' · '+a.filter(x=>BOOK.n[x[0]]).length+' / '+a.length; }
/* ---- 무작위로 고르기: 못 만난 것 둘은 꼭 섞음 · 드문 것은 마지막에만 ---- */
const shuf=a=>{ a=a.slice(); for(let i=a.length;i>1;){ const j=Math.random()*i--|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
function draw(k){ const all=LISTS[k], n=PER[k].length, base=shuf(all.filter(x=>!rare(x))), un=base.filter(x=>!BOOK.n[x[0]]).slice(0,2);
  const X=shuf([...un,...base.filter(x=>!un.includes(x))].slice(0,n)), r=all.filter(rare); if(r.length&&(force||Math.random()<RARE_P)) X[n-1]=shuf(r)[0];
  const people=Math.max(1,(A.S.rows||[]).filter(A.here).length||(A.S.rows||[]).length);
  return X.map((x,i)=>({k:x[0],nm:x[1],cell:x[2],rare:rare(x),full:Math.max(10,Math.round(people*(rare(x)?RARE_PER:PER[k][i])*lvl*dur/180/10)*10)})); }
/* ---- 자리 잡기 ---- */
const teamOf=r=>LX?(r.o?1:0):A.TM.map[r.k]===1?1:0;
// 상대 학교 학생: 이름은 오가지 않으므로 인원만큼 동물로만 세우고, 상대 합계가 늘어난 만큼 돌아가며 뜀
function ghosts(){ const o=LX().oth||{}, n=Math.min(24,o.players||0), oc=G.oc||(G.oc=[]); if(n) for(let s=(G.os||0);s<(o.sum||0);s++){ const i=s%n; oc[i]=(oc[i]||0)+1; G.os=s+1; } return Array.from({length:n},(_,i)=>({k:'~'+i,o:1,n:i,c:0,name:'',cnt:oc[i]||0})); }
function people(){ if(LX) return [...ghosts(),...mine()]; return mine(); }
function mine(){ const all=A.S.rows||[], live=all.filter(r=>A.here(r)||cnt(r)>0); return live.length?live:all.slice(); }
const cnt=r=>{ if(r.o) return r.cnt; const id=G&&G.id; return id&&r.pick&&r.pick.ctl===id?r.cnt:0; };
function syncPets(){
  const R=people(), key=kind+'|'+R.map(r=>r.k+(kind==='tug'?teamOf(r):'')).join(',');
  if(key!==petKey){ petKey=key; const old=Object.fromEntries(pets.map(p=>[p.k,p])); pets.forEach(p=>{ p.d.remove(); p.t.remove(); });
    pets=R.map(r=>{ const pk=r.o?-1:A.petKind(r), kd=pk>=0?pk:(r.n||0)+(r.c||0), d=E.mk('pl-pet',`<img src="${A.rcImg(kd,4)}" alt="" onerror="this.style.visibility='hidden'">`), t=E.mk('pl-tag'+(r.o?' no':''),r.o?'':A.esc(r.name||r.n+'번')); return {k:r.k,d,t,tm:teamOf(r),c:old[r.k]?old[r.k].c:cnt(r),hp:0}; }); lay(); }
}
function lay(){
  if(!st||!on) return; W=st.clientWidth; H=st.clientHeight; if(!W||!H) return; cv.width=rp.width=W; cv.height=rp.height=H; const m=W<700;
  if(kind==='tug') return tugLay();
  const n=Math.max(1,pets.length), rows=n<=8?1:n<=16?2:n<=30?3:n<=60?4:5, cols=Math.ceil(n/rows), aw=W*(m?.52:.54), gap=rows>1?Math.min(H*.108,H*.23/(rows-1)):0;
  const ph=Math.min(H*(rows===1?.2:rows===2?.15:.118),aw/cols*1.45,rows>3?gap*1.35:H), y1=H*.955-(m?0:H*.02);
  pets.forEach((p,i)=>{ const r=i/cols|0, c=i%cols; p.x=W*.045+aw*(c+(r%2?.75:.32))/cols; p.y=y1-(rows-1-r)*gap; p.h=ph*(1-.07*(rows-1-r)); p.d.className='pl-pet'; p.d.style.cssText=`left:${p.x}px;top:${p.y}px;height:${p.h}px;z-index:${10+r}`; p.t.style.cssText=`left:${p.x}px;top:${p.y}px;${n>32?'display:none':''}`; });
  BX=W*(m?.78:.80); BY=H*.955; const big=G&&G.L&&G.L[G.i]&&G.L[G.i].rare, bh=Math.min(H*.54,W*.36)*(kind==='boss'&&big?1.12:1); BH=Math.min(H*.62,W*.37);
  Object.assign(bo.style,{left:(big?BX-W*.012:BX)+'px',top:BY+'px',height:bh+'px'}); Object.assign(bd.style,{left:BX+'px',top:BY+'px',width:BH+'px',height:BH+'px'}); Object.assign(q0.style,{left:BX+'px',top:BY-H*.06+'px',width:W*.3+'px',height:H*.4+'px'});
  hp.style.left=(m?W*.75:BX)+'px'; hp.style.top=Math.max(BY-(kind==='boss'?bh:BH)-Math.max(H*.155,86),m?46:62)+'px'; allies();
}
function allies(){ const m=W<700; ((G&&G.al)||[]).forEach((d,i)=>{ d.style.left=W*(.075+i*(m?.085:.09))+'px'; d.style.top=H*(m?.655:.665)+'px'; d.style.height=Math.min(H*.16,W*.10)+'px'; }); }
function say(a,b,ms){ const m=$('plMsg'); m.innerHTML=a+(b?`<small>${b}</small>`:''); m.classList.remove('on'); void m.offsetWidth; m.classList.toggle('on',!!a); clearTimeout(say.t); if(ms) say.t=setTimeout(()=>m.classList.remove('on'),ms); }
const vis=(e,v)=>{ e.style.visibility=v?'visible':'hidden'; };
/* ---- 열기 · 대기 · 시작 ---- */
function boxes(t){ st.querySelectorAll('.pl-sc').forEach((e,i)=>{ e.hidden=!t; const d=LX&&(i?LX().oth:LX().mine); e.querySelector('b').textContent=LX?(d&&d.label)||(i?'상대 학교':'우리 학교'):A.TEAM_C[i][0]+' 팀'; }); }
function clear(){ if(G){ (G.al||[]).forEach(d=>d.remove()); (G.to||[]).forEach(clearTimeout); } parts=[]; say(''); $('plCh').innerHTML=''; st.classList.remove('dark','end'); }
const later=(f,ms)=>{ const g=G; g.to.push(setTimeout(()=>{ if(G===g&&on) f(); },ms)); };
function idle(){ clear(); G={id:'',phase:'idle',al:[],to:[],i:0,L:null}; if(kind==='tug') U={w:[0,0],rd:1,x:0,ids:[],tot:{},best:{}}; petKey=''; view(); syncPets(); lay(); render(); }
function view(){ const t=kind==='tug'; st.classList.toggle('tug',t); $('plT').textContent=TITLE[kind]; $('plCls').textContent=A.clsLabel(A.S.groups); $('plTeam').hidden=!t; $('plDex').hidden=t; $('plDurS').hidden=t; $('plLvS').hidden=t; $('plRtS').hidden=!t; ['plDurS','plLvS','plRtS'].forEach(i=>$(i).style.display=$(i).hidden?'none':'');
  $('plLvN').textContent=kind==='boss'?'보스 체력':'만드는 양'; const b=BOOK.best[kind];
  $('plTip').textContent=t?'한 사람 평균으로 겨뤄서 인원이 달라도 공평해요 · 3판 2승':(kind==='boss'?'보스 체력은 인원과 시간에 맞춰 저절로 정해져요':'만드는 양은 인원과 시간에 맞춰 저절로 정해져요')+(b?` · 우리 반 최고 ${b}${kind==='boss'?'마리':'가지'}`:'');
  vis(bo,0); vis(hp,0); bd.style.display='none'; vis(q0,!t); boxes(t); $('play').classList.toggle('lm',!!LX); $('plGo').hidden=!!LX;
  if(LX){ const d=LX(); $('plT').textContent=t?'학교 대항 줄다리기':'두 학교 함께 보스 잡기'; $('plCls').textContent=((d.mine||{}).label||'우리 학교')+' × '+((d.oth||{}).label||'상대 학교'); $('plTeam').hidden=true; $('plTip').textContent=t?'1인당 평균으로 겨뤄서 인원이 달라도 공평해요 · 3판 2승':'보스 체력은 두 학교 인원과 시간에 맞춰 저절로 정해져요'; }
  $('plRow').innerHTML=t?'':PER[kind].map(()=>'<div class="pl-m">?</div>').join(''); }
export function open(api,k){ if(!A){ A=api; $=A.$; build(); } if(A.S.ctl.ph==='go') return alert('지금 뛰는 중이에요. 끝난 뒤에 열어 주세요.');
  A.modeCloseAll(); LX=null; kind=k; on=true; $('play').hidden=false; bkLoad(); if(k==='tug') two(); idle(); clearInterval(tickT); tickT=setInterval(()=>{ if(on) render(); },250); cancelAnimationFrame(raf); L=performance.now(); raf=requestAnimationFrame(loop); }
// 다른 학교와 함께 (1.10.0): 방 번호로 섞어서 두 화면에 같은 보스가 같은 차례로 나옴. 시작 신호를 보낸 뒤 monitor.html 이 부름
const seeded=s=>{ let h=2166136261; for(const ch of String(s)) h=Math.imul(h^ch.charCodeAt(0),16777619); return ()=>{ h=Math.imul(h^(h>>>15),2246822519)+0x9E3779B9|0; let t=Math.imul(h^(h>>>13),3266489917); return ((t^(t>>>16))>>>0)/4294967296; }; };
function lmList(id){ const R=seeded(id), sh=a=>{ a=a.slice(); for(let i=a.length;i>1;){ const j=Math.floor(R()*i--); [a[i],a[j]]=[a[j],a[i]]; } return a; }; R(); const X=sh(BOSS.filter(x=>!rare(x))).slice(0,PER.boss.length), r=BOSS.filter(rare); if(r.length&&(force||R()<RARE_P)) X[X.length-1]=sh(r)[0]; return X.map(x=>({k:x[0],nm:x[1],rare:rare(x),full:0})); }
function lmFull(){ if(!LX||kind!=='boss'||!G.L) return; const d=LX(), n=Math.max(1,((d.mine||{}).players||0)+((d.oth||{}).players||0)); if(n<=(G.ppl||0)) return; G.ppl=n; G.L.forEach((x,i)=>{ if(i>G.i||(i===G.i&&!G.trans)) x.full=Math.max(10,Math.round(n*(x.rare?RARE_PER:PER.boss[i])*d.per/100*d.dur/180/10)*10); }); }
export function openLm(api,k,info){ if(!A){ A=api; $=A.$; build(); } const d=info(), keep=kind==='tug'&&k==='tug'&&U&&U.room===d.room&&U.w[0]<2&&U.w[1]<2?U:null;
  LX=info; kind=k; on=true; $('play').hidden=false; bkLoad(); idle(); if(k==='tug'){ if(keep) U=keep; U.room=d.room; U.x=0; U.to=0; U.end=''; U.l=0; }
  G.id=A.S.lastRun.id; G.phase='run'; G.base=0; G.i=0; G.show=-1; if(k==='boss'){ G.L=lmList(d.id); lmFull(); G.L.forEach(x=>[0,1,2].forEach(i=>load(x.k+'-'+i))); }
  clearInterval(tickT); tickT=setInterval(()=>{ if(on) render(); },250); cancelAnimationFrame(raf); L=performance.now(); raf=requestAnimationFrame(loop); render(); }
// 두 학교 마지막 숫자가 모두 모였을 때 — 두 화면이 같은 합계로 같은 결과를 보여 줌. 결과 창을 띄울지 돌려줌
export function lmDone(a,b){ if(!on||!LX||!G||G.phase!=='wait') return false; const by=Object.fromEntries(mine().map(r=>[r.k,cnt(r)])); if(kind==='tug') return tugFinish(by,[a,b].map(x=>x.players?x.sum/x.players:0)); return bossEnd(a.sum+b.sum); }
export function shut(){ on=false; if(G) (G.to||[]).forEach(clearTimeout); clearInterval(tickT); cancelAnimationFrame(raf); }   // 다른 놀이를 열 때
function close(){ if(A.S.ctl.ph==='go') return alert('끝난 뒤에 돌아가요.'); shut(); $('play').hidden=true; A.render(); }
// 줄다리기는 두 팀만
function two(){ if(!A.tmLoad()||A.TM.n!==2){ A.TM.n=2; A.tmShuffle(); A.tmSave(); } A.tmTeams(); }
export function teams(){ if(on&&kind==='tug'&&A.S.ctl.ph!=='go'){ if(A.TM.n!==2) alert('줄다리기는 두 팀으로 해요. 두 팀으로 다시 나눴어요.'); two(); idle(); } }
async function go(){
  if(A.S.ctl.ph==='go') return; const t=kind==='tug';
  if(t&&G.phase!=='between') idle(); if(!t) idle();
  if(t&&!A.tmTeams().every(m=>m.length)) return alert('두 팀 모두 한 명 이상 있어야 해요. 팀 나누기에서 정해 주세요.');
  const X=t?null:draw(kind), n=t?U.rd:0;
  if(!await A.modeGo('play',t?rt:dur,{play:t?{k:'tug',rd:n,map:Object.assign({},A.TM.map)}:{k:kind,list:X.map(x=>x.k)},tug:t&&n>1?1:0})) return;
  G.id=A.S.lastRun.id; G.phase='run'; G.L=X; G.base=0; G.i=0; G.show=-1; say(''); $('plCh').innerHTML=''; pets.forEach(p=>p.c=0);
  if(t){ U.x=0; U.end=''; } else X.forEach(x=>kind==='boss'?[0,1,2].forEach(i=>load(x.k+'-'+i)):load(x.k)); render(); }
/* ---- 퍼즐 조각 ---- */
const N=10,Z=90; const tabs=s=>{ let r=s; const R=()=>(r=r*16807%2147483647)/2147483647, f=()=>Array.from({length:(N+1)*N},()=>R()<.5?1:-1); return {h:f(),v:f()}; };
function edge(c,x0,y0,x1,y1,s){ if(!s) return c.lineTo(x1,y1); const dx=x1-x0,dy=y1-y0,nx=dy*s,ny=-dx*s,q=(t,o)=>[x0+dx*t+nx*o,y0+dy*t+ny*o]; c.lineTo(...q(.38,0)); c.bezierCurveTo(...q(.30,.24),...q(.70,.24),...q(.62,0)); c.lineTo(x1,y1); }
function path(c,i,j){ const T=G.T,x=j*Z,y=i*Z; c.beginPath(); c.moveTo(x,y); edge(c,x,y,x+Z,y,i?T.h[i*N+j]:0); edge(c,x+Z,y,x+Z,y+Z,j<N-1?T.v[(j+1)*N+i]:0); edge(c,x+Z,y+Z,x,y+Z,i<N-1?-T.h[(i+1)*N+j]:0); edge(c,x,y+Z,x,y,j?-T.v[j*N+i]:0); c.closePath(); }
function plan(x){ const im=load(x.k); G.T=tabs(77+G.i*13); G.q=[]; for(let i=0;i<N;i++) for(let j=0;j<N;j++) if(+x.cell[i*N+j]) G.q.push([i,j,(N-i)+((i*7+j*13)%10)/6.5]); G.q.sort((a,b)=>a[2]-b[2]); G.sent=0; G.ready=false;
  const paint=()=>{ if(!G||!G.L||G.L[G.i]!==x) return; bx.clearRect(0,0,900,900); const g=document.createElement('canvas'); g.width=g.height=900; const e=g.getContext('2d'); e.drawImage(im,0,0,900,900); e.globalCompositeOperation='source-in'; e.fillStyle='#fff'; e.fillRect(0,0,900,900);
    bx.globalAlpha=.62; bx.drawImage(g,0,0); bx.globalAlpha=.17; bx.drawImage(im,0,0,900,900); bx.globalAlpha=1; bx.strokeStyle='rgba(30,41,59,.30)'; bx.lineWidth=2; bx.setLineDash([7,6]); G.q.forEach(([i,j])=>{ path(bx,i,j); bx.stroke(); }); bx.setLineDash([]); G.ready=true; };
  if(im.complete&&im.naturalWidth) paint(); else { bx.clearRect(0,0,900,900); im.addEventListener('load',paint,{once:true}); } }
function piece(c,p,cx,cy,k){ const [i,j]=p; c.save(); c.translate(cx,cy); c.scale(k,k); c.translate(-(j+.5)*Z,-(i+.5)*Z); path(c,i,j); c.fillStyle='#fff'; c.lineWidth=5; c.strokeStyle='#fff'; c.stroke(); c.save(); c.clip(); c.drawImage(load(G.L[G.i].k),0,0,900,900); c.restore(); c.restore(); }
function land(p){ bx.save(); path(bx,p[0],p[1]); bx.clip(); bx.clearRect(0,0,900,900); bx.drawImage(load(G.L[G.i].k),0,0,900,900); bx.restore(); bx.strokeStyle='rgba(255,255,255,.35)'; bx.lineWidth=2; path(bx,p[0],p[1]); bx.stroke(); }
/* ---- 다음 것 보여 주기 · 하나 끝내기 ---- */
function mini(){ [...$('plRow').children].forEach((m,i)=>{ const x=G.L&&G.L[i], open=x&&(i<G.i||(i===G.i&&G.show===i)); const h=open?`<img src="${IMG(x.k+(kind==='boss'?(i<G.i?'-2':'-0'):''))}" alt="">`:'?', c='pl-m'+(open?(x.rare?' rare':i<G.i?' ok':' now'):''); if(m.dataset.h!==h){ m.innerHTML=h; m.dataset.h=h; } m.className=c; }); }
const face=i=>{ const s=IMG(G.L[G.i].k+'-'+i), m=bo.firstChild; if(m.getAttribute('src')!==s) m.src=s; };
function show(){ const x=G.L[G.i]; G.show=G.i; G.trans=false; vis(q0,0); vis(hp,1); hp.querySelector('.n').textContent=x.nm; st.classList.toggle('dark',!!x.rare); if(x.rare){ A.beep(110,.5,.35,'sawtooth'); setTimeout(()=>A.beep(82,.8,.35,'sawtooth'),350); }
  if(kind==='boss'){ bo.className='pl-boss in'+(x.rare?' big':''); vis(bo,1); face(0); say(x.nm+' 등장!',x.rare?'아주 드물게 나타나요':'',x.rare?2200:1100); }
  else { bd.className='pl-bd'; bd.style.display=''; plan(x); say(x.nm+' 만들기!',x.rare?'아주 드물게 나타나요':'',x.rare?2200:1100); }
  lay(); mini(); }
function ally(x,h){ const d=E.mk('pl-ally'+(kind==='boss'?'':' still'),`<img src="${IMG(x.k+(kind==='boss'?'-2':''))}" alt="">`); d.style.cssText=`left:${BX}px;top:${h<0?-5:BY}px;height:${Math.abs(h)}px`; void d.offsetWidth; G.al.push(d); allies(); }
function conf(x){ for(let i=0;i<54;i++) parts.push({x,y:BY-H*.28,vx:(Math.random()-.5)*W*.8,vy:-H*(.3+Math.random()*.8),g:H*1.5,l:1.3,c:['#F26A3D','#FFC93C','#1E9E86','#4E8FE8'][i%4],r:3+Math.random()*4}); }
function beat(){ const x=G.L[G.i], bs=kind==='boss', last=G.i===G.L.length-1, first=!BOOK.n[x.k]; G.trans=true; got(x.k); G.base+=x.full; vis(hp,0); A.beep(1046,.15,.3); setTimeout(()=>A.beep(1318,.15,.3),150); setTimeout(()=>A.beep(1568,.4,.3),300);
  const sub=last?(bs?'오늘 보스를 모두 깨웠어요':'오늘 만들 것을 모두 완성했어요'):first?'도감에 새로 올라갔어요':'다 같이 '+x.full.toLocaleString()+'회 뛰었어요';
  if(bs){ face(2); bo.className='pl-boss win'+(x.rare?' big':''); say(x.nm+' 우리 편!',sub,last?0:1500); } else { parts=parts.filter(p=>!p.pc); const im=load(x.k); if(im.naturalWidth){ bx.clearRect(0,0,900,900); bx.drawImage(im,0,0,900,900); } bd.classList.add('done'); if(['rocket','balloon'].includes(x.k)) later(()=>{ bd.className='pl-bd fly'; },650); say(x.nm+' 완성!',sub,last?0:2000); }
  conf(BX); later(()=>{ ally(x,bs?bo.clientHeight:bd.classList.contains('fly')?-BH:BH); vis(bo,0); bd.style.display='none'; st.classList.remove('dark'); G.i++; G.trans=false; mini(); if(G.i<G.L.length) later(()=>{ if(G.phase==='run') show(); },500); },bs?1200:2100);
  if(last){ if(LX) A.lmBroke(); const id=G.id; setTimeout(()=>{ if(A.S.ctl.ph==='go'&&A.S.ctl.id===id) A.end(true); },2600); } }
/* ---- 그리기 (0.25초마다): 숫자를 읽어 체력·완성도를 움직임 ---- */
function render(){
  if(!on||!G) return; const run=A.S.ctl.ph==='go'&&A.S.lastRun&&A.S.lastRun.mode==='play', started=run&&A.B().now()>=A.S.ctl.at;
  $('plGo').disabled=run||G.phase==='wait'; $('plEnd').disabled=!run; $('plBack').disabled=run; $('plTeam').disabled=run; $('plGo').textContent=kind==='tug'&&G.phase==='between'?U.rd+'번째 판 시작':G.phase==='done'?'다시 하기':'시작'; document.querySelectorAll('#play .ch-side .chip').forEach(b=>b.disabled=run);
  const tm=run?A.modeTime().replace(' 남음',''):''; if($('plTm').textContent!==tm) $('plTm').textContent=tm; $('plTm').classList.toggle('low',started&&A.S.ctl.dur*1000-(A.B().now()-A.S.ctl.at)<=10000);
  syncPets(); const R=people(), by=Object.fromEntries(R.map(r=>[r.k,cnt(r)])), now=performance.now(); let sum=0;
  pets.forEach(p=>{ const c=by[p.k]||0; sum+=c; if(c>p.c){ const d=Math.min(3,c-p.c); if(started||G.phase==='wait'){ p.d.classList.remove('hop'); void p.d.offsetWidth; p.d.classList.add('hop'); if(kind==='boss'&&!G.trans&&parts.length<90) for(let i=0;i<d;i++) parts.push({sx:p.x,sy:p.y-p.h*.6,tx:BX+(Math.random()-.5)*W*.07,ty:H*.72+(Math.random()-.5)*H*.1,p:-i*.18,c:(p.k[0]==='~'?['#4CCBB4','#C9F2EA','#1E9E86']:['#FFC93C','#FFF1B8','#F98B5F'])[i%3],r:Math.max(3,H*.008)}); } p.c=c; } });
  G.sum=sum; const top=R.filter(r=>!r.o&&by[r.k]>0).sort((a,b)=>by[b.k]-by[a.k]).slice(0,10), th=top.length?top.map((r,i)=>`<div class="ch-li"><span class="nm">${i+1}. ${A.esc(r.name||r.n+'번')}</span><b>${by[r.k]}회</b></div>`).join(''):'<div class="ch-left">시작하면 많이 뛴 친구가 보여요</div>'; if($('plTop').dataset.k!==th){ $('plTop').innerHTML=th; $('plTop').dataset.k=th; }
  if(kind==='tug') return tugTick(started,by);
  if(G.phase!=='run'||!started) return; lmFull(); if(G.show<0) show(); const x=G.L[G.i]; if(!x||G.trans||G.show!==G.i) return;
  const d=Math.min(x.full,Math.max(0,sum-G.base)), left=x.full-d, i=hp.querySelector('i'), v=hp.querySelector('.v');
  if(kind==='boss'){ const f=left/x.full; i.style.width=f*100+'%'; i.className=f<.25?'l':f<.55?'m':''; v.textContent=left.toLocaleString()+' / '+x.full.toLocaleString(); if(left>0) face(f<.45?1:0); if(d>(G.ld||0)&&now-(G.ht||0)>300){ G.ht=now; bo.classList.remove('in','hit'); void bo.offsetWidth; bo.classList.add('hit'); } G.ld=d; }
  else { const f=d/x.full; i.style.width=f*100+'%'; i.className=''; v.textContent='완성도 '+Math.floor(f*100)+'%'; if(G.ready){ const w=Math.floor(f*G.q.length+1e-6); let hopd=pets.filter(p=>p.d.classList.contains('hop')); if(!hopd.length) hopd=pets; let z=0; while(G.sent<w){ const p=G.q[G.sent++], s=hopd[Math.random()*hopd.length|0], k=BH/900; parts.push({pc:p,sx:s.x,sy:s.y-s.h,tx:BX-BH/2+(p[1]+.5)*Z*k,ty:BY-BH+(p[0]+.5)*Z*k,p:-(z++)*.12}); } } }
  if(left<=0) beat(); }
/* ---- 줄다리기: 팀마다 한 사람 평균 · 3판 2승 · 줄을 끝까지 당기거나 시간이 끝났을 때 앞선 팀 ---- */
function tugAvg(by){ if(LX){ const d=LX(), m=d.mine||{}, o=d.oth||{}; let s=0; mine().forEach(r=>s+=by[r.k]||0); return [s/Math.max(1,m.players||0),(o.sum||0)/Math.max(1,o.players||0)]; }
  const s=[0,0], n=[0,0]; (A.S.rows||[]).forEach(r=>{ const t=teamOf(r), c=by[r.k]||0; s[t]+=c; if(A.here(r)||c>0) n[t]++; }); return s.map((x,i)=>x/Math.max(1,n[i])); }
function tugLay(){ if(!U) return; const s0=[[],[]]; pets.forEach(p=>{ p.tm=0; if(LX) p.tm=p.k[0]==='~'?1:0; else { const r=(A.S.rows||[]).find(x=>x.k===p.k); if(r) p.tm=teamOf(r); } s0[p.tm].push(p); }); const mx=Math.max(1,s0[0].length,s0[1].length), rows=mx>16?3:2, col=Math.ceil(mx/rows), stp=Math.min(.07,.31/col), s=Math.min(H*.17,W*stp*1.42), y=H*.80;
  s0.forEach((X,k)=>X.forEach((p,j)=>{ const r=j%rows, c=j/rows|0, g=W*(.07+c*stp+r*stp*.45); p.x=W/2+(k?g:-g)+U.x*W*.075; p.y=y+(r===0?-H*.012:r===1?H*.075:H*.145); p.h=s; const hop=p.d.classList.contains('hop'); p.d.className='pl-pet'+(k?' r':'')+(G.phase==='run'?' pull':'')+(hop?' hop':''); p.d.style.cssText=`left:${p.x}px;top:${p.y}px;height:${s}px;z-index:${r?30+r:12}`; p.t.style.cssText=`left:${p.x}px;top:${r?p.y:p.y-s-H*.022}px;${mx>14?'display:none':''}`; })); }
function tugDraw(c){ const y=H*.745,X=W/2+U.x*W*.075,l=W*.46; c.save(); c.strokeStyle='rgba(255,255,255,.95)'; c.lineWidth=Math.max(3,H*.008); [-1,1].forEach(k=>{ c.beginPath(); c.moveTo(W/2+k*W*.047,H*.72); c.lineTo(W/2+k*W*.058,H*.93); c.stroke(); }); const wv=G.phase==='run'?Math.sin(performance.now()/70)*H*.003:0;
  for(const [w,q] of [[H*.024,'#6B4423'],[H*.016,'#D9A860']]){ c.strokeStyle=q; c.lineWidth=w; c.lineCap='round'; c.beginPath(); c.moveTo(X-l,y+wv); c.quadraticCurveTo(X,y-wv,X+l,y+wv); c.stroke(); } c.strokeStyle='#8A5A2B'; c.lineWidth=2; for(let i=-26;i<=26;i++){ c.beginPath(); c.moveTo(X+i*l/26-4,y-H*.006); c.lineTo(X+i*l/26+4,y+H*.006); c.stroke(); }
  c.fillStyle='#F2B32C'; c.strokeStyle='#1E293B'; c.lineWidth=3; c.beginPath(); c.moveTo(X-H*.026,y); c.lineTo(X+H*.026,y); c.lineTo(X,y+H*.085); c.closePath(); c.fill(); c.stroke(); c.restore(); }
function tugTick(started,by){ const a=tugAvg(by); st.querySelectorAll('.pl-sc').forEach((e,k)=>{ e.children[1].textContent='평균 '+a[k].toFixed(1)+'회'; e.children[2].textContent=U.w[k]?U.w[k]+'판 이김':''; });
  if(G.phase!=='run') return; if(!started||(LX&&A.B().now()-A.S.ctl.at<3000)){ U.to=0; return; } if(U.end) return; const df=(a[1]-a[0])/GOAL; U.to=Math.max(-1,Math.min(1,df)); if(Math.abs(df)>=1){ U.end=df>0?'1':'0'; if(LX) A.lmBroke(); const id=G.id; A.beep(1046,.15,.3); setTimeout(()=>A.beep(1318,.3,.3),150); setTimeout(()=>{ if(A.S.ctl.ph==='go'&&A.S.ctl.id===id) A.end(true); },700); } }
function tugFinish(by,fa){ const a=fa||tugAvg(by), k=!fa&&U.end!==''?+U.end:a[0]===a[1]?-1:a[1]>a[0]?1:0; U.ids.push(G.id); Object.keys(by).forEach(x=>U.tot[x]=(U.tot[x]||0)+by[x]); (A.S.rows||[]).forEach(r=>{ if(by[r.k]) U.best[r.k]=Math.max(U.best[r.k]||0,r.best||0); }); BY=H*.8; $('plCh').innerHTML='';
  if(k<0){ say('비겼어요!','같은 판을 한 번 더 해요'); G.phase='between'; render(); return false; }
  U.w[k]++; U.to=k?1:-1; const nm=LX?((k?LX().oth:LX().mine)||{}).label||(k?'상대 학교':'우리 학교'):A.TEAM_C[k][0]+' 팀', fin=U.w[k]>=2; conf(W*(k?.76:.24)); if(U.end==='') A.beep(1046,.3,.25);
  if(fin){ say(nm+' 우승!',U.w.join(' 대 ')); $('plCh').innerHTML=A.cheer(Math.abs(a[0]-a[1])/Math.max(1,a[0],a[1])<=.05?'close':'team'); G.phase='done'; } else { say(nm+' 승리!',U.rd+'번째 판을 가져갔어요'+(LX?' · 지금 '+U.w.join(' 대 '):'')); U.rd++; G.phase='between'; } render(); return fin; }
/* ---- 회차가 끝남 (학생 기기가 마지막 숫자를 보낸 2초 뒤) — 결과 창을 띄울지 돌려줌 ---- */
export function finish(){
  if(!G||!on) return false; if(LX){ G.phase='wait'; if(!G.trans) say('수고했어요!','상대 학교의 마지막 숫자를 모으고 있어요'); render(); return false; }
  const R=A.S.rows||[], by=Object.fromEntries(R.map(r=>[r.k,cnt(r)]));
  if(kind==='tug') return tugFinish(by);
  render(); return bossEnd(R.reduce((a,r)=>a+by[r.k],0)); }
function bossEnd(sum){ let n=G.i+(G.trans?1:0), base=G.base;   // 마지막 숫자까지 넣어서 다시 셈
  G.phase='done'; while(!G.trans&&n<G.L.length&&sum>=base+G.L[n].full){ base+=G.L[n].full; got(G.L[n].k); ally(G.L[n],BH*.6); n++; }
  (G.to||[]).forEach(clearTimeout); if(G.trans&&G.al.length<n) ally(G.L[n-1],BH*.6); G.i=n; vis(bo,0); vis(hp,0); bd.style.display='none'; vis(q0,0); st.classList.remove('dark'); st.classList.add('end'); mini();
  const bs=kind==='boss', un=bs?'마리':'가지', old=BOOK.best[kind]||0, all=n>=G.L.length; if(n>old&&!LX){ BOOK.best[kind]=n; A.store.set(bkKey(),JSON.stringify(BOOK)); } if(!n) A.beep(392,.4,.2);
  say(n?(bs?`보스 ${n}마리가 우리 편!`:`${n}가지를 만들었어요!`):sum*2>=G.L[0].full?'아깝다!':'좋은 시작이에요!',!n?(sum?`첫 ${bs?'보스':'작품'}까지 ${(G.L[0].full-sum).toLocaleString()}회 남았어요`:'다음엔 다 같이 뛰어 봐요'):LX?`두 학교가 함께 ${sum.toLocaleString()}회 뛰었어요`:all?(bs?'오늘 보스를 모두 깨웠어요':'오늘 만들 것을 모두 완성했어요'):n>old&&old?`우리 반 새 기록! (지난 최고 ${old}${un})`:`다음엔 ${n+1}번째 ${bs?'보스':'작품'}까지 가 봐요`); $('plCh').innerHTML=A.cheer(''); render(); return true; }
// 줄다리기 결과 창: 모든 판을 더한 횟수
export function result(){ if(kind!=='tug'||!U) return null; const rows=(A.S.rows||[]).filter(r=>U.tot[r.k]>0).map(r=>Object.assign({},r,{cnt:U.tot[r.k],best:U.best[r.k]})).sort((a,b)=>b.cnt-a.cnt); return {rows,ids:U.ids.slice(),title:'줄다리기 '+U.ids.length+'판 합계',kept:'판마다'}; }
export const peek=()=>({kind,G,U,BOOK,parts:parts.length,force:v=>force=v,draw});   // 시험용
function loop(now){ if(!on) return; const dt=Math.min(.1,(now-L)/1000); L=now; if(kind==='tug'&&U){ const k=U.x; U.x+=((U.to||0)-U.x)*Math.min(1,dt*4); if(Math.abs(k-U.x)>.0004||!U.l){ U.l=1; tugLay(); } }
  const r=rp.getContext('2d'); r.clearRect(0,0,W,H); if(kind==='tug'&&U) tugDraw(r); const c=cv.getContext('2d'); c.clearRect(0,0,W,H);
  parts=parts.filter(q=>{ if(q.tx!==undefined){ q.p+=dt*(q.pc?1.9:2.4); if(q.p<0) return true; if(q.p>=1){ if(q.pc) land(q.pc); return false; } const e=q.p; q.x=q.sx+(q.tx-q.sx)*e; q.y=q.sy+(q.ty-q.sy)*e-Math.sin(e*Math.PI)*H*.13; if(q.pc){ piece(c,q.pc,q.x,q.y,BH/900*(1.25-.25*e)); return true; } } else { q.x+=q.vx*dt; q.y+=q.vy*dt; q.vy+=q.g*dt; q.l-=dt; if(q.l<0) return false; } c.fillStyle=q.c; c.beginPath(); c.arc(q.x,q.y,q.r,0,7); c.fill(); return true; });
  raf=requestAnimationFrame(loop); }
