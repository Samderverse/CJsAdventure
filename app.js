'use strict';
/* =====================================================================
   Caoimhe's Adventure · by Sam
   An English-first map adventure for a 6-year-old (UK Year 1):
   reading & phonics, maths & money, animal science, flags & places.
   French / Spanish / Irish are an optional "bonus words" extra.
   ===================================================================== */
/* ============ STATE ============ */
const STORE='caoimhe-adventure-v1';
const def=()=>({voice:false,voiceV3:1,buddy:null,prog:{},stickers:[],badges:[],words:{},drawings:[],sound:true,music:true,rate:.85,days:[],bonus:'off',unlockAll:false,stats:{},items:{},recent:[],gift:'',gifts:[],gold:{},pennies:20,owned:[],room:{},hat:'',hidden:[],daily:{done:[],weeks:[]}});
let S=(()=>{try{const s=JSON.parse(localStorage.getItem(STORE));if(s)return Object.assign(def(),s)}catch(e){}
 const d=def();try{const old=JSON.parse(localStorage.getItem('caoimhe-passport-v1'));if(old&&old.drawings)d.drawings=old.drawings}catch(e){}return d})();
function save(){try{localStorage.setItem(STORE,JSON.stringify(S))}catch(e){if(S.drawings.length>1){S.drawings.shift();save()}}}

/* ============ HELPERS ============ */
const $=s=>document.querySelector(s);
const stage=$('#stage');
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const T=x=>typeof x==='string'?x:x.t;
let session=0,cleanups=[];
let popSkip=false;
let inPlay=false;
function go(fn,...args){inPlay=fn===playStop;document.body.classList.toggle('inlap',fn===lapland);
 try{const st=history.state||{};if(fn===mapScreen||fn===chooseBuddy){if(st.sub){popSkip=true;history.back()}}else if(!st.sub)history.pushState({sub:1},'')}catch(e){}
 session++;cleanups.forEach(f=>{try{f()}catch(e){}});cleanups=[];stopSpeech();stopClip();
 stage.className='';stage.scrollTop=0;setBg(null);document.querySelectorAll('.overlay').forEach(o=>o.remove());fn(...args)}
const later=(fn,ms)=>{const my=session;setTimeout(()=>{if(my===session)fn()},ms)};

/* ============ PICTURES (Sam's art first, then the 3D set) ============
   Every 3D picture is loaded once on the start screen, so games never
   wait for a picture. Art in ART_FILES (data.js) is used straight away;
   any other art/words/<id>.png Sam uploads is found quietly in the
   background and swapped in. */
const ARTSET=new Set(typeof ART_FILES!=='undefined'?ART_FILES:[]);
const PROBE=(()=>{try{const p=JSON.parse(localStorage.getItem('cp-art-probe')||'{}');return p.d===String(Math.floor(Date.now()/6048e5))?p:{d:String(Math.floor(Date.now()/6048e5)),r:{}}}catch(e){return{d:String(Math.floor(Date.now()/6048e5)),r:{}}}})();
const artOK=a=>ARTSET.has(a)||PROBE.r[a]===1;
const probeQ=[];let probing=false;
/* new art is added to ART_FILES when it's uploaded, so there's no need to look for files that don't exist */
function probeArt(a){return;if(PROBE.r[a]!==undefined||probeQ.includes(a))return;probeQ.push(a);if(!probing)setTimeout(probeRun,2500)}
function probeRun(){const a=probeQ.shift();if(!a){probing=false;return}probing=true;
 const im=new Image();const done=ok=>{PROBE.r[a]=ok?1:0;try{localStorage.setItem('cp-art-probe',JSON.stringify(PROBE))}catch(e){}
  if(ok)document.querySelectorAll('img[data-art="'+a+'"]').forEach(el=>{el.src=a;el.removeAttribute('data-art')});setTimeout(probeRun,150)};
 im.onload=()=>done(true);im.onerror=()=>done(false);im.src=a}
const MISS=new Set();
function fb(el){const s=el.getAttribute('src')||'';
 if(s.startsWith('img/')&&!el.dataset.retry){el.dataset.retry=1;setTimeout(()=>{el.src=s.split('?')[0]+'?r='+Date.now()},500);return}
 MISS.add(s);const f=el.dataset.fb;if(f){el.removeAttribute('data-fb');el.src=f}else el.style.visibility='hidden'}
function imgTag(a,b,cls=''){
 if(b&&!artOK(a)){probeArt(a);return `<img class="${cls}" src="${b}" data-art="${a}" alt="" draggable="false" onerror="fb(this)">`}
 const src=MISS.has(a)&&b?b:a;return `<img class="${cls}" src="${src}"${src===a&&b?` data-fb="${b}"`:''} alt="" draggable="false" onerror="fb(this)">`}
function pic(item,cls='pic'){
 if(item.isNum)return `<span class="numpic ${cls}"><b>${item.n}</b>${numDots(item.n)}</span>`;
 if(item.hex)return `<span class="blob ${cls}" style="background:${item.hex}"></span>`;
 return imgTag(`art/words/${item.id}.png`,`img/${item.id}.webp`,cls)}
function numDots(n){if(n>20)return `<i class="tens">${'▮'.repeat(Math.floor(n/10))}${'•'.repeat(n%10)}</i>`;return `<i>${'•'.repeat(n)}</i>`}
const buddyObj=()=>BUDDIES.find(b=>b.id===S.buddy)||BUDDIES[0];
const buddyPic=(cls='')=>{const b=buddyObj();return imgTag(`art/buddy-${b.id}.png`,`img/${b.img}.webp`,cls)};
const uiPic=(id,cls='')=>`<img class="${cls}" src="img/${id}.webp" alt="" draggable="false" onerror="fb(this)">`;
function setBg(name){stage.style.backgroundImage=name?`linear-gradient(rgba(255,255,255,.28),rgba(255,255,255,.28)),url(art/bg-${name}.jpg)`:''}

/* ============ SOUND ============
   One Web Audio graph: sfx -> sfxBus, music -> musicBus, both -> master.
   Sound effects are made in code (no files), soft and short. */
let AC,BUS=null;
function ac(){
 if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;comp.connect(AC.destination);
  const sfxBus=AC.createGain();sfxBus.gain.value=.55;sfxBus.connect(comp);
  const musicBus=AC.createGain();musicBus.gain.value=0;musicBus.connect(comp);
  BUS={comp,sfx:sfxBus,music:musicBus};
  /* iPhone pauses Web Audio whenever the voice speaks: keep waking it up */
  AC.onstatechange=()=>{if(AC.state!=='running'&&!document.hidden)setTimeout(keepAlive,150)}}catch(e){}}
 if(AC&&AC.state!=='running'){try{AC.resume()}catch(e){}}
 return AC}
/* never wake the sound while the voice is talking (iPhone would cut the voice off); wake it once the voice has finished */
function speaking(){try{return !!(SQ.cur||SQ.q.length||speechSynthesis.speaking||speechSynthesis.pending)}catch(e){return false}}
function keepAlive(){if(!AC||document.hidden||speaking())return;if(AC.state!=='running'){try{AC.resume().catch(()=>{})}catch(e){}}}
setInterval(keepAlive,400);
/* iPhone: let sound play even when the ring/silent switch is on silent */
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
/* a soft "pling": sine with a quick, click-free attack and smooth decay */
function tone(f,d=.18,type='sine',v=.2,when=0,slide){const a=ac();if(!a||!BUS||!S.sound)return;
 const t=a.currentTime+.01+when,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(BUS.sfx);o.start(t);o.stop(t+d+.05)}
/* bell-ish note: fundamental + quiet overtone, like a small glockenspiel */
const bell=(f,when=0,v=.16,d=.6)=>{tone(f,d,'sine',v,when);tone(f*2.01,d*.5,'sine',v*.28,when);tone(f*3.98,d*.25,'sine',v*.08,when)};
function noiseBurst(when=0,d=.05,v=.08,hp=1800){const a=ac();if(!a||!BUS||!S.sound)return;const n=Math.ceil(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);
 for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
 f.type='bandpass';f.frequency.value=hp;f.Q.value=.8;s.buffer=b;g.gain.value=v;s.connect(f).connect(g).connect(BUS.sfx);s.start(a.currentTime+.01+when)}
const sfx={
 ding:()=>{bell(1047,0,.15);bell(1568,.09,.13)},           // correct answer
 coin:()=>bell(2093,0,.06,.35),                           // star added
 award:()=>[784,988,1175,1568,1976].forEach((f,i)=>bell(f,i*.09,.12,.7)),
 bell:()=>bell(1047,0,.14),
 pop:()=>tone(420,.12,'sine',.2,0,900),
 boing:()=>tone(200,.22,'sine',.09,0,380),
 oops:()=>{tone(392,.16,'sine',.1);tone(330,.24,'sine',.1,.1)}, // gentle "uh-oh", never harsh
 tap:()=>tone(1400,.035,'sine',.045),
 flip:()=>tone(760,.08,'sine',.08,0,1100),
 fanfare:()=>[523,659,784,1047].forEach((f,i)=>bell(f,i*.11,.13,.8)),
 giggle:()=>[900,1100,950,1200].forEach((f,i)=>tone(f,.08,'sine',.08,i*.09)),
 applause:()=>{for(let i=0;i<26;i++)noiseBurst(Math.random()*1.3,.04,.05+Math.random()*.05,1200+Math.random()*1600);bell(1568,.2,.06,.5)},
 note:i=>bell([523,587,659,698,784,880][i%6],0,.15,.45),
 lullaby:()=>{const C=262,G=392,A=440,F=349,E=330,D=294;[C,C,G,G,A,A,G,0,F,F,E,E,D,D,C].forEach((f,i)=>f&&bell(f*2,i*.46,.08,.9))}
};

/* ============ MUSIC ============
   One quiet playlist that keeps playing across every screen, shuffling
   through the tracks listed in data.js (MUSIC) with a soft crossfade.
   It runs through Web Audio so the volume works on iPhones too. */
const MUSIC_VOL=.15,MUSIC_DUCK=0,XFADE=3;
const MP={on:false,order:[],idx:0,cur:null,pre:null,preName:null,loading:false,ducked:false,tick:null,fails:0};
function musicGain(v,secs=.6){if(!BUS)return;const g=BUS.music.gain,t=AC.currentTime;try{g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+secs)}catch(e){g.value=v}}
const musicTarget=()=>!MP.on?0:MP.ducked?MUSIC_DUCK:MUSIC_VOL;
function pickTrack(){if(MP.idx>=MP.order.length){let o=shuffle(MUSIC);if(MP.preName&&o[0]===MP.preName&&o.length>1)o.push(o.shift());MP.order=o;MP.idx=0}return MP.order[MP.idx++]}
function loadTrack(name){return fetch(`music/${name}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no)))}
function preload(){if(MP.pre||MP.loading||!MUSIC.length)return;MP.loading=true;const name=pickTrack();
 loadTrack(name).then(b=>{MP.pre=b;MP.preName=name;MP.fails=0}).catch(()=>{MP.fails++}).finally(()=>{MP.loading=false})}
function playNext(){if(!MP.on||!MP.pre)return;
 const buf=MP.pre;MP.pre=null;const src=AC.createBufferSource(),g=AC.createGain();src.buffer=buf;src.connect(g).connect(BUS.music);
 const t=AC.currentTime+.05;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+XFADE);src.start(t);
 const old=MP.cur;MP.cur={src,g,end:t+buf.duration};
 if(old){try{old.g.gain.cancelScheduledValues(t);old.g.gain.setValueAtTime(old.g.gain.value,t);old.g.gain.linearRampToValueAtTime(0,t+XFADE);old.src.stop(t+XFADE+.1)}catch(e){}}}
function musicTick(){if(!MP.on||!AC)return;const left=MP.cur?MP.cur.end-AC.currentTime:0;
 if(left<30&&!MP.pre&&MP.fails<MUSIC.length*2)preload();
 if(left<XFADE+.3&&MP.pre)playNext()}
function startMusic(){if(!S.music||MP.on||!MUSIC.length||!ac()||!BUS)return;MP.on=true;musicGain(musicTarget(),1.5);preload();clearInterval(MP.tick);MP.tick=setInterval(musicTick,500)}
function stopMusic(){MP.on=false;clearInterval(MP.tick);musicGain(0,.6);const c=MP.cur;MP.cur=null;if(c)setTimeout(()=>{try{c.src.stop()}catch(e){}},700)}
/* kept so every screen can still call it – the playlist just keeps going */
function playMusic(){if(S.music&&!MP.on&&AC&&AC.state==='running')startMusic()}
let duckN=0;
const duck=on=>{duckN=Math.max(0,duckN+(on?1:-1));MP.ducked=duckN>0;musicGain(musicTarget(),on?.25:.9)};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSpeech();stopClip();try{AC&&AC.suspend()}catch(e){}}else ac()});
/* phones can quietly suspend audio: any tap wakes it back up */
document.addEventListener('pointerdown',()=>{if(!speaking())ac();if(S.music&&!MP.on)startMusic()},true);

/* ============ SPEECH ============
   A small queue in front of speechSynthesis: long text is split into
   sentences (some phones cut off long speech), every utterance is kept
   alive until it finishes, and a new line only interrupts on purpose. */
let voices=[];
function loadVoices(){try{voices=(speechSynthesis.getVoices()||[]).filter(v=>!NOVELTY.test(v.name))}catch(e){}}
const NOVELTY=/albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|good news|jester|organ|superstar|trinoids|whisper|zarvox|deranged|hysterical|pipe organ|fred|junior|ralph|kathy|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy/i;
if('speechSynthesis' in window){loadVoices();try{speechSynthesis.addEventListener('voiceschanged',loadVoices)}catch(e){}}
const norm=l=>(l||'').replace('_','-').toLowerCase();
const vScore=v=>(/premium|enhanced|neural|natural/i.test(v.name)?4:0)+(v.localService?2:0)+(/google/i.test(v.name)?1:0);
function voiceFor(code){
 if(!voices.length)loadVoices();
 const base=code==='ie'?'en':code;const v=voices.filter(x=>norm(x.lang).startsWith(base));
 const pref={fr:['fr-fr','fr-ca'],es:['es-es','es-mx','es-us'],en:['en-gb','en-ie','en-au'],ie:['en-ie','en-gb']}[code]||[];
 for(const p of pref){const m=v.filter(x=>norm(x.lang)===p).sort((a,b)=>vScore(b)-vScore(a));if(m.length)return m[0]}
 return v.sort((a,b)=>vScore(b)-vScore(a))[0]||null}
const SQ={q:[],cur:null,gen:0,keep:[]};
function chunks(text){const parts=String(text).replace(/\s+/g,' ').trim().match(/[^.!?¡¿…]+[.!?…]*["”’)]*\s*|[¡¿][^.!?]+[.!?]*\s*/g)||[text];
 const out=[];parts.forEach(p=>{p=p.trim();if(!p)return;if(out.length&&(out[out.length-1].length+p.length)<110)out[out.length-1]+=' '+p;else out.push(p)});return out}
function sqNext(){
 if(SQ.cur||!SQ.q.length)return;
 const job=SQ.q.shift();if(job.gen!==SQ.gen){job.res();return sqNext()}
 SQ.cur=job;duck(true);
 let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(job.t);SQ.cur=null;duck(false);setTimeout(keepAlive,350);setTimeout(keepAlive,900);
  setTimeout(()=>{SQ.keep=SQ.keep.filter(u=>u!==job.u)},1000);if(job.last)job.res();sqNext()};
 try{const u=new SpeechSynthesisUtterance(job.text);const v=voiceFor(job.code);
  if(v)u.voice=v;u.lang=v?v.lang:({fr:'fr-FR',es:'es-ES',en:'en-GB',ie:'en-IE'}[job.code]||job.code);
  u.rate=Math.max(.45,Math.min(1.2,S.rate*(job.rate||1)));u.pitch=1.05;u.volume=1;
  u.onend=fin;u.onerror=fin;job.u=u;SQ.keep.push(u);
  job.t=setTimeout(fin,4000+job.text.length*160/(job.rate||1));
  speechSynthesis.speak(u);
  /* some phones go quiet after a pause: nudge them */
  if(speechSynthesis.paused)speechSynthesis.resume()}catch(e){fin()}}
function stopSpeech(){SQ.gen++;const q=SQ.q;SQ.q=[];q.forEach(j=>j.last&&j.res());const c=SQ.cur;SQ.cur=null;
 if(c){clearTimeout(c.t);duck(false);if(c.last)c.res()}
 try{if(speechSynthesis.speaking||speechSynthesis.pending)speechSynthesis.cancel()}catch(e){}}
function speak(text,code='en',opts={}){
 if(!('speechSynthesis' in window)||!text)return Promise.resolve();
 if(code==='en'||code==='ie')text=String(text).split(NAME).join(NAME_SAY);
 if(!opts.queue){stopSpeech();stopClip()}
 return new Promise(res=>{const parts=chunks(text),gen=SQ.gen;
  parts.forEach((p,i)=>SQ.q.push({text:p,code,rate:opts.rate,gen,last:i===parts.length-1,res}));
  /* after a cancel, give the engine a moment or it drops the next line */
  if(!opts.queue)setTimeout(sqNext,90);else sqNext()})}
/* Irish clips (audio/ga/<id>.mp3) */
const CLIPMISS=new Set();let clipEl=null;
function stopClip(){if(clipEl){try{clipEl.pause()}catch(e){}if(clipEl._r)clipEl._r(false);clipEl=null}}
function playClip(id,rate=1){return new Promise(res=>{if(CLIPMISS.has(id)||!GA_CLIPS.includes(id))return res(false);const a=new Audio(`audio/ga/${id}.mp3`);a.playbackRate=rate;clipEl=a;duck(true);
 let done=false;const fin=ok=>{if(done)return;done=true;duck(false);if(clipEl===a)clipEl=null;res(ok)};a._r=fin;
 a.onended=()=>fin(true);a.onerror=()=>{CLIPMISS.add(id);fin(false)};a.play().catch(()=>{CLIPMISS.add(id);fin(false)})})}
async function sayItem(item,lang,opts={}){
 if(lang==='ga'){
  if(!opts.queue){stopSpeech();stopClip()}
  const rate=opts.rate?Math.max(.6,opts.rate):1;
  if(item.gaParts&&item.gaParts.every(p=>!CLIPMISS.has(p))){const a=await playClip(item.gaParts[0],rate);if(a&&await playClip(item.gaParts[1],rate))return}
  else if(await playClip(item.id,rate))return;
  return speak(item.gaSay||item.ga,'ie',Object.assign({},opts,{queue:true}))}
 return speak(item[lang],lang,opts)}
function sayPhrase(p,lang,opts={}){ // p: string or {t,s,id}
 if(lang==='ga'&&typeof p==='object')return sayItem({id:p.id,ga:p.t,gaSay:p.s},'ga',opts);
 return speak(T(p),lang==='ga'?'ie':lang,opts)}
const narrate=(text,opts={})=>S.explain||opts.force?speak(text,'en',opts):Promise.resolve();

/* ============ FX ============ */
function confetti(n=40){const cols=['#ff6fa8','#ffd54f','#4fc3f7','#81c784','#ba68c8','#ff8a65'];for(let i=0;i<n;i++){const c=document.createElement('div');c.className='cf';c.style.left=Math.random()*100+'vw';c.style.background=rnd(cols);c.style.animationDuration=(1.6+Math.random()*1.4)+'s';c.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),3600)}}
function overlay(html,cls=''){const o=document.createElement('div');o.className='overlay';o.innerHTML=`<div class="sheet ${cls}">${html}</div>`;document.body.appendChild(o);return o}
const close=o=>o&&o.remove();
const dots=(q,t)=>`<div class="dots">${Array.from({length:t},(_,i)=>`<i class="${i<q?'on':i===q?'cur':''}"></i>`).join('')}</div>`;
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const say=(t,o)=>speak(t,'en',o);
const autoSay=(t,o)=>S.voice===false?Promise.resolve():say(t,o);
const keyOf=x=>x==null||typeof x==='number'?'':typeof x==='object'?String(x.id||x.s||x.n||x.c||''):String(x);
function seen(k){if(!k)return;const r=S.recent||(S.recent=[]);const i=r.indexOf(k);if(i>=0)r.splice(i,1);r.push(k);if(r.length>150)r.splice(0,r.length-150)}
/* deals items in a random order, putting the ones she saw most recently (even on earlier days) at the back */
function deck(items){let d=[],last=null;return()=>{if(!d.length){const r=S.recent||[],sh=shuffle(items),at=x=>r.indexOf(keyOf(x));
  d=[...sh.filter(x=>at(x)<0),...sh.filter(x=>at(x)>=0).sort((a,b)=>at(a)-at(b))];if(d[0]===last&&d.length>1)d.push(d.shift())}last=d.shift();seen(keyOf(last));return last}}
/* first question type fixed, the rest mixed up each time */
const mixPlan=(first,pool,n=5)=>[first,...shuffle(pool).slice(0,n)];
/* ---- what she gets right first time, for the grown-ups' progress page ---- */
let LT='';
function record(t,k,ok){if(!t)return;const st=S.stats||(S.stats={});const a=st[t]||(st[t]=[0,0]);a[1]++;if(ok)a[0]++;
 if(k&&TRACK_ITEMS.includes(t)){const it=S.items||(S.items={});const b=it[k]||(it[k]=[0,0]);b[1]++;if(ok)b[0]++}}
const TRACK_ITEMS=['read','listen','build','tricky','missing','nsounds','bword','bdig1','btri'];
const wpic=(w,cls='pic')=>WORD[w]?pic(WORD[w],cls):`<img class="${cls}" src="img/${w}.webp" alt="" draggable="false" onerror="fb(this)">`;

/* ============ PLACES (the map) ============ */
const PLACES=[
 {id:'home',t:"Aidan's House",bg:'nursery',icon:'baby-brother',mini:true,bonus:['family','nursery'],stickers:['teddy','food','sleep'],about:'Look after Aidan'},
 {id:'farm',t:'Phonics Farm',bg:'farm',icon:'pig',bonus:['home'],stickers:['pig','cow','sheep'],about:'Sounds and reading'},
 {id:'story',t:'Story Corner',bg:'garden',icon:'book',mini:true,side:true,bonus:null,stickers:['teddy','passport','theatre'],about:'Choose your own adventure'},
 {id:'market',t:'Money Market',bg:'market',icon:'coin',bonus:['food','colours'],stickers:['apple','banana','croissant'],about:'Counting and money'},
 {id:'bounce',t:'Trampoline Park',bg:'bounce',icon:'cartwheel',mini:true,bonus:['num1','num2'],stickers:['balloon','ball','star'],about:'Numbers and words'},
 {id:'safari',t:'Safari',bg:'safari',icon:'lion',bonus:['wild','birds','sea','reptiles','bugs'],stickers:['lion','elephant','giraffe'],about:'Animal science'},
 {id:'guess',t:'Guess My Animal',bg:'garden',icon:'monkey',mini:true,side:true,bonus:['wild','birds','bugs'],stickers:['owl','tiger','ladybird'],about:'20 questions'},
 {id:'stage',t:'The Theatre',bg:'stage',icon:'theatre',mini:true,bonus:['actions'],stickers:['theatre','sing','dance'],about:'Watch and copy'},
 {id:'harbour',t:'The Harbour',bg:'sea',icon:'boat',bonus:['hello'],stickers:['globe','boat','whale'],about:'Flags and places'},
 {id:'cafe',t:'World Café',bg:'world',icon:'ice-cream',bonus:null,stickers:['ice-cream','cake','cheese'],about:'French, Spanish and Irish'},
 {id:'treasure',t:'Treasure Island',bg:'jungle',icon:'gift',bonus:null,stickers:['trophy','gift','sparkles'],about:'A bit of everything'}
];
const PLACE={};PLACES.forEach(p=>PLACE[p.id]=p);
const CAFE_LANGS=['fr','es','ga'];
const cafeProg=L=>S.prog['cafe-'+L]||[0,0,0];
/* the café map pips show her best result in any language */
const prog=id=>id==='cafe'?[0,1,2].map(l=>Math.max(...CAFE_LANGS.map(L=>cafeProg(L)[l]))):S.prog[id]||[0,0,0];
const placeOpen=i=>{if(S.unlockAll||i===0)return true;let j=i-1;if(PLACES[j].side&&j>0)j--;return prog(PLACES[j].id)[0]>0};
const goldOf=k=>(S.gold||{})[k]||0;
const goldOpen=(id,L)=>{if(id==='cafe')return L?(S.unlockAll||cafeProg(L).every(x=>x)):CAFE_LANGS.some(l=>goldOpen('cafe',l));const p=PLACE[id];return !!p&&id!=='story'&&(S.unlockAll||prog(id).every(x=>x))};
const goldStars=id=>id==='cafe'?Math.max(...CAFE_LANGS.map(L=>goldOf('cafe-'+L))):goldOf(id);
const goldCount=()=>Object.values(S.gold||{}).filter(x=>x).length;
const GOLD_MAX=PLACES.filter(p=>p.id!=='story'&&p.id!=='cafe').length+CAFE_LANGS.length;
const lvLbl=l=>l===3?'🏆':l+1;
const levelOpen=(id,l)=>l===3?goldOpen(id):S.unlockAll||l===0||prog(id)[l-1]>0;
const sum=a=>a.reduce((x,y)=>x+y,0);
const totalStars=()=>PLACES.reduce((a,p)=>a+(p.id==='cafe'?sum(CAFE_LANGS.map(L=>sum(cafeProg(L)))):sum(prog(p.id))),0)+sum(Object.values(S.gold||{}));
const BASE_MAX=(PLACES.length-1)*9+CAFE_LANGS.length*9,MAX_STARS=BASE_MAX+GOLD_MAX*3;
const buddyOpen=id=>totalStars()>=(BUDDY_STARS[id]||0)||S.unlockAll;
const dayKey=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const GIFT_SKIP=['abc','sad','hot','ten','six','b-koala','b-panda','b-unicorn','baby-brother','dad','mum','grandad','grandma','sister','hello','goodbye','please','thank-you','yes','no','learn','passport','palette','cards','gift','food','sleep','wave'];
function giftPool(){const placeSt=new Set(PLACES.flatMap(p=>p.stickers)),have=new Set(S.gifts||[]);return IMG_FILES.filter(i=>!GIFT_SKIP.includes(i)&&!placeSt.has(i)&&!have.has(i))}
function give(id){if(!S.badges.includes(id)){S.badges.push(id);save();return true}return false}

/* ============ TOP BAR ============ */
function setTop(title,{map=false,dots:d=''}={}){
 $('#top').innerHTML=map
  ?`<button class="ibtn bud" id="budB" aria-label="Buddy">${buddyPic()}</button><div class="t mt">${title}</div>${inSeason()?'<button class="pill lapB" id="lapB" aria-label="Lapland">🎄</button>':''}<button class="pill wardB" id="wardB" aria-label="My room">${caoimhePic('wb-ic')}${canBuyNew()?'<i class="dot"></i>':''}</button><button class="pill" id="bookB">📒</button><button class="pill" id="starB">⭐ ${totalStars()}</button>`
  :`<button class="ibtn" id="mapB" aria-label="Map">🗺️</button><div class="t">${title}${d}</div><button class="pill" id="starB">⭐ ${totalStars()}</button>`;
 const m=$('#mapB');if(m){if(inPlay)holdToLeave(m);else m.onclick=()=>{sfx.tap();go(mapScreen)}}
 const bk=$('#bookB');if(bk)bk.onclick=()=>{sfx.tap();go(book)};const wb=$('#wardB');if(wb)wb.onclick=()=>{sfx.tap();go(myRoom)};const lpb=$('#lapB');if(lpb)lpb.onclick=()=>{sfx.tap();go(lapland)};
 const bb=$('#budB');if(bb)bb.onclick=()=>{sfx.giggle();go(book,'buddies')};
 $('#starB').onclick=()=>{sfx.tap();go(book)}}

/* during a stop the map button needs a press-and-hold, so a stray tap doesn't lose her round */
function holdToLeave(m){let t,tip;m.classList.add('holdme');
 const stopHold=()=>{clearTimeout(t);m.classList.remove('holding')};
 m.onpointerdown=e=>{e.preventDefault();m.classList.add('holding');t=setTimeout(()=>{stopHold();sfx.tap();go(mapScreen)},900)};
 m.onpointerup=()=>{if(m.classList.contains('holding')){stopHold();clearTimeout(tip);m.classList.add('tip');tip=setTimeout(()=>m.classList.remove('tip'),1800)}};
 m.onpointerleave=m.onpointercancel=stopHold;m.oncontextmenu=e=>e.preventDefault()}

/* ============ CHOOSE BUDDY (first time) ============ */
function chooseBuddy(){setTop('Choose your buddy',{map:false});$('#mapB').style.visibility=S.buddy?'visible':'hidden';
 stage.innerHTML=`<div class="welcome">${caoimhePic('me-big')}<h1>Hi ${NAME}!</h1><p class="lead">Choose a buddy to come on your adventure.</p>
  <div class="buddies">${BUDDIES.map(b=>{const open=buddyOpen(b.id);return `<button data-b="${b.id}" class="${open?'':'locked'}">${imgTag(`art/buddy-${b.id}.png`,`img/${b.img}.webp`)}${open?'':`<span class="lk">🔒 ⭐${BUDDY_STARS[b.id]}</span>`}</button>`}).join('')}</div></div>`;
 if(!S.buddy)autoSay(`Hi ${NAME}! Choose a buddy.`);
 stage.querySelectorAll('.buddies button').forEach(b=>b.onclick=()=>{if(b.classList.contains('locked')){sfx.oops();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');return}
  S.buddy=b.dataset.b;save();sfx.fanfare();go(mapScreen)})}

/* ============ MAP ============ */
function mapScreen(){
 setTop(`${NAME}'s Adventure`,{map:true});stage.className='mapwrap';
 const big=matchMedia('(min-width:700px) and (min-height:700px)').matches,n=PLACES.length,gap=big?215:168,top=big?110:90,H=top+n*gap+170;
 const pos=PLACES.map((p,i)=>({x:i%2?70:30,y:top+i*gap}));
 let next=PLACES.findIndex((p,i)=>placeOpen(i)&&!prog(p.id)[0]);if(next<0)next=PLACES.findIndex((p,i)=>placeOpen(i)&&prog(p.id).some(s=>!s));if(next<0)next=PLACES.findIndex((p,i)=>placeOpen(i)&&(p.id==='cafe'?CAFE_LANGS.some(L=>goldOpen('cafe',L)&&!goldOf('cafe-'+L)):goldOpen(p.id)&&!goldStars(p.id)));
 if(next<0&&CAFE_LANGS.some(L=>cafeProg(L).some(x=>!x)||goldOpen('cafe',L)&&!goldOf('cafe-'+L)))next=PLACES.findIndex(p=>p.id==='cafe');if(next<0)next=n-1;
 let path=`M ${pos[0].x} ${pos[0].y}`;for(let i=1;i<n;i++){const a=pos[i-1],b=pos[i];path+=` C ${a.x} ${a.y+gap*.55}, ${b.x} ${b.y-gap*.55}, ${b.x} ${b.y}`}
 const langBar='';
 stage.innerHTML=langBar+`<div class="map" style="height:${H}px">
  <svg class="trail" viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path d="${path}" vector-effect="non-scaling-stroke"/></svg>
  ${PLACES.map((p,i)=>{const open=placeOpen(i),pr=prog(p.id);return `<div class="node ${open?'':'locked'} ${i===next?'next':''}" style="left:${pos[i].x}%;top:${pos[i].y}px" data-i="${i}">
   <button class="thumb" style="background-image:url(art/bg-${p.bg}.jpg)">${uiPic(p.icon,'nic')}${open?'':'<span class="lock">🔒</span>'}${goldStars(p.id)?'<span class="ntro">🏆</span>':''}</button>
   <b>${p.t}</b><div class="pips">${[0,1,2].map(l=>`<button class="pip ${pr[l]?'done':''} ${open&&levelOpen(p.id,l)?'':'off'}" data-l="${l}">${pr[l]?'★'.repeat(pr[l]):l+1}</button>`).join('')}${open&&goldOpen(p.id)?`<button class="pip gold ${goldStars(p.id)?'done':''}" data-l="3" aria-label="Gold level">🏆</button>`:''}</div>
   ${i===next?`<div class="me">${caoimhePic('mecao')}${buddyPic()}</div>`:''}</div>`}).join('')}
  <div class="node art" style="left:50%;top:${top+n*gap}px"><button class="thumb artroom">${uiPic('palette','nic')}</button><b>Art Room</b></div>
  ${S.prog.home?'':`<div class="startHere" style="left:${pos[0].x}%;top:${pos[0].y-78}px">Start here! ⬇</div>`}
 </div>${S.buddy&&S.gift!==dayKey()&&giftPool().length?`<button class="giftB" id="giftB" aria-label="Surprise">${uiPic('gift','gimg')}</button>`:''}${S.buddy&&!dailyDone()?`<button class="dailyB" id="dailyB">${uiPic('medal','dimg')}<small>Daily<br>challenge</small></button>`:''}<button class="playB" id="playB">▶ Play<small>${PLACES[next].t}</small></button><div class="hubfoot"><button class="gear" id="gear">⚙️ Grown-ups: press and hold</button></div>`;
 const playPlace=(i,l)=>{const p=PLACES[i];if(p.id==='cafe'&&placeOpen(i)){sfx.tap();return go(cafeDoor)}if(p.id==='harbour'&&placeOpen(i)&&hasGlobe()&&l==null){sfx.tap();return go(harbourHub)}if(!placeOpen(i)){sfx.oops();const nd=stage.querySelector(`.node[data-i="${i}"]`);nd.classList.remove('wrong');void nd.offsetWidth;nd.classList.add('wrong');return}
  if(l==null){const pr=prog(p.id);l=pr.findIndex(s=>!s);if(l<0)l=goldOpen(p.id)&&!goldStars(p.id)?3:pr.lastIndexOf(Math.min(...pr));}
  if(!levelOpen(p.id,l)){sfx.oops();return}
  sfx.tap();go(playStop,p.id,l)};
 stage.querySelectorAll('.node[data-i]').forEach(nd=>{const i=+nd.dataset.i;nd.querySelector('.thumb').onclick=()=>playPlace(i);nd.querySelectorAll('.pip').forEach(pp=>pp.onclick=e=>{e.stopPropagation();playPlace(i,+pp.dataset.l)})});
 $('#playB').onclick=()=>playPlace(next);const dB=$('#dailyB');if(dB)dB.onclick=()=>{sfx.tap();go(dailyGame)};
 stage.querySelector('.artroom').onclick=()=>{sfx.tap();go(studio)};


 const gb=$('#giftB');if(gb)gb.onclick=()=>{if(gb.dataset.open)return;gb.dataset.open=1;const pool=giftPool(),id=rnd(pool);
  S.gift=dayKey();S.gifts=[...(S.gifts||[]),id];save();sfx.pop();setTimeout(()=>sfx.fanfare(),200);confetti(18);
  gb.classList.add('opened');gb.innerHTML=`${uiPic(id,'gimg')}<small>New sticker!</small>`;
  setTimeout(()=>{gb.classList.add('gone');setTimeout(()=>gb.remove(),600)},3200)};
 const g=$('#gear');let ht;g.onpointerdown=()=>{g.classList.add('holding');ht=setTimeout(()=>{g.classList.remove('holding');grownups()},1500)};
 g.onpointerup=g.onpointerleave=g.onpointercancel=()=>{clearTimeout(ht);g.classList.remove('holding')};
 requestAnimationFrame(()=>{const nd=stage.querySelector('.node.next');if(nd)stage.scrollTop=Math.max(0,nd.offsetTop-stage.clientHeight/2+40)})
 if(S.buddy&&!S.seenV3)later(whatsNew,700)}
/* shown once, the first time she opens the map after the update */
function whatsNew(){S.seenV3=1;save();sfx.fanfare();
 const o=overlay(`<h2>✨ Something new!</h2><div class="wnew">
  <div><span class="wi">🏆</span><p><b>Gold levels</b><br>Finish a place to open its gold level. Win trophies!</p></div>
  <div>${caoimhePic('wcao')}<p><b>Your own room</b><br>You have <b>${fmtP(S.pennies||0)}</b> to spend in the shop!</p></div>
  <div>${uiPic('medal','wimg')}<p><b>Daily challenge</b><br>Five quick questions every day.</p></div></div>
  <div class="row"><button class="btn ok roomGo">🏠 Go to my room</button><button class="btn ghost" data-x>Later</button></div>`,'wnsheet');
 autoSay('Something new! Gold levels, your own room, and a daily challenge!');
 o.querySelector('.roomGo').onclick=()=>{sfx.tap();close(o);go(myRoom)};o.querySelector('[data-x]').onclick=()=>{sfx.tap();close(o)}}

/* ============ A STOP: 6 challenges or a mini-game ============ */
let stop=null;
function playStop(pid,lvl,lang){
 const P=PLACE[pid];stop={pid,lvl,miss:0,words:[],lang:pid==='cafe'?(lang||S.cafeLang||'fr'):(S.cafeLang||'fr'),cont:pid==='harbour'?lang||null:null};setBg(pid==='cafe'?LANGS[stop.lang].bg:P.bg);
 if(P.mini)return ({home:homeGame,bounce:bounceGame,stage:stageGame,guess:guessGame,story:storyGame})[pid](lvl);
 const total=6;let q=0;const G=GEN[pid](lvl);
 function next(){if(q>=total)return finishStop();const C=G(q);C.sk=C.sk||LT;showChallenge(C,q,total,()=>{q++;next()})}
 next()}
function topFor(q,total){if(stop.pid==='daily')return setTop('⭐ Daily challenge',{dots:dots(q,total)});const P=PLACE[stop.pid];setTop(`${stop.pid==='cafe'?LANGS[stop.lang].flag+' ':''}${stop.cont?CONT_NAME[stop.cont]:P.t} · ${lvLbl(stop.lvl)}`,{dots:dots(q,total)})}

/* the one screen every question uses */
function showChallenge(C,q,total,done){
 topFor(q,total);let miss=0,hl=0,lock=false;
 if(C.type==='build')return buildChallenge(C,q,total,done);
 stage.innerHTML=`<div class="ch"><div class="ask"><button class="ibtn say" aria-label="Hear it">🔊</button><div class="qt">${C.text}</div><button class="hint" aria-label="Hint">💡</button></div>${C.vis?`<div class="vis">${C.vis}</div>`:''}
  <div class="opts c${C.cols||Math.min(C.opts.length,C.wide?2:4)} ${C.wide?'wide':''}">${C.opts.map((o,i)=>`<button class="opt ${o.cls||''}" data-i="${i}"${o.style?` style="${o.style}"`:''}>${o.h}</button>`).join('')}</div>
  <div class="fb"></div></div>`;
 const s=()=>{sb.classList.remove('needsay');C.sayFn?C.sayFn():say(C.say||stripTags(C.text))},sb=stage.querySelector('.say');sb.onclick=s;if(C.autoAlways||(C.auto!==false&&S.voice!==false))s();else if(C.listen||C.sayFn)sb.classList.add('needsay');
 if(C.mount)C.mount(stage,k=>{const i=C.optKeys.indexOf(k);const b=stage.querySelectorAll('.opt')[i];if(b&&!b.disabled)b.click()});
 const pk=stage.querySelector('.peek');if(pk)pk.onclick=e=>{e.stopPropagation();sfx.tap();pk.remove();stage.querySelector('.oen').classList.remove('hide')};
 const helper=document.createElement('div');helper.className='helper';helper.innerHTML=buddyPic('hb');stage.appendChild(helper);
 const mood=c=>{helper.classList.remove('yay','hmm','point');void helper.offsetWidth;helper.classList.add(c)};
 let idle=setTimeout(()=>{if(!lock){mood('point');stage.querySelector('.hint').classList.add('pulse')}},14000);cleanups.push(()=>clearTimeout(idle));
 const btns=[...stage.querySelectorAll('.opt')],fbEl=stage.querySelector('.fb'),hb=stage.querySelector('.hint'),ci=C.opts.findIndex(o=>o.ok);
 hb.onclick=()=>{hl++;sfx.tap();if(hl===1){const w=btns.filter((b,i)=>i!==ci&&!b.disabled);if(w.length>1){const x=rnd(w);x.classList.add('faded');x.disabled=true}else{btns[ci].classList.add('glow');hb.disabled=true}}else{btns[ci].classList.add('glow');hb.disabled=true}};
 btns.forEach((b,i)=>b.onclick=()=>{if(lock||b.disabled)return;
  if(i===ci){lock=true;clearTimeout(idle);mood('yay');b.classList.add('right');sfx.ding();if(C.onRight)C.onRight();record(C.sk,C.key,miss+hl===0);stop.miss+=Math.min(2,miss+hl);if(C.word)stop.words.push(C.word);
   if(C.after){fbEl.innerHTML=`<span class="fbt">✓ ${C.after}</span>${C.where&&hasGlobe()&&countryAt(C.where)&&!C.mount?'<div class="whereBox"><div class="globeBox mini"></div><small>Here it is!</small></div>':''}<button class="btn ok nextB">Next ➜</button>`;fbEl.classList.add('show');
   const wb=fbEl.querySelector('.whereBox .globeBox');if(wb){const g=makeGlobe(wb,{size:180,spin:false,interactive:false,labels:false,zoom:1.9});g.show(C.where)}const nb=fbEl.querySelector('.nextB');nb.onclick=()=>{nb.disabled=true;sfx.tap();done()}}
   else{fbEl.innerHTML='<span class="fbt">✓</span>';fbEl.classList.add('show');later(done,1100)}
   if(C.afterFn)C.afterFn();else if(C.afterSay)autoSay(C.afterSay)}
  else{miss++;mood('hmm');b.disabled=true;b.classList.add('wrong','faded');sfx.oops();if(miss===2)hb.classList.add('pulse')}})}
const stripTags=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();

/* build a word from sound tiles */
function graphemes(w){const out=[];let i=0;while(i<w.length){const g=GRAPHEMES.filter(x=>!x.includes('-')).sort((a,b)=>b.length-a.length).find(x=>w.startsWith(x,i));if(g){out.push(g);i+=g.length}else{out.push(w[i]);i++}}return out}
function buildChallenge(C,q,total,done){
 const parts=graphemes(C.word),extra=rnd(['s','t','a','m','sh','ee','o','p'].filter(x=>!parts.includes(x)));
 const tiles=shuffle([...parts.map((g,i)=>({g,i})),{g:extra,i:-1}]);let pos=0,miss=0,hl=0;
 stage.innerHTML=`<div class="ch"><div class="ask"><button class="ibtn say">🔊</button><div class="qt">Build the word</div><button class="hint" aria-label="Hint">💡</button></div><div class="vis">${wpic(C.word,'bpic')}</div>
  <div class="slots">${parts.map(()=>'<span class="slot"></span>').join('')}</div><div class="tiles">${tiles.map((t,k)=>`<button class="tile2" data-k="${k}">${t.g}</button>`).join('')}</div><div class="fb"></div></div>`;
 const s=()=>say(C.word);stage.querySelector('.say').onclick=s;autoSay(`Build the word: ${C.word}`);
 const slots=[...stage.querySelectorAll('.slot')],tb=[...stage.querySelectorAll('.tile2')],fbEl=stage.querySelector('.fb');
 const nextBtn=()=>tb.find(b=>!b.disabled&&tiles[+b.dataset.k].g===parts[pos]);
 const place=b=>{b.disabled=true;b.classList.add('used');slots[pos].textContent=parts[pos];slots[pos].classList.add('fill');pos++;sfx.pop();
  if(pos===parts.length){record('build',C.word,miss+hl===0);stop.miss+=Math.min(2,miss+hl);sfx.ding();fbEl.innerHTML=`✓ <b>${C.word}</b>`;autoSay(C.word);later(done,1400)}};
 stage.querySelector('.hint').onclick=()=>{hl++;const b=nextBtn();if(b){b.classList.add('glow')}};
 tb.forEach(b=>b.onclick=()=>{if(b.disabled||pos>=parts.length)return;if(tiles[+b.dataset.k].g===parts[pos])place(b);else{miss++;sfx.oops();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong')}})}

/* ============ QUESTION GENERATORS ============ */
const picOpt=(w,ok)=>({h:wpic(w),ok});
const txtOpt=(t,ok)=>({h:`<span class="ot">${t}</span>`,ok,cls:'txt'});
function others(pool,ans,n){return shuffle(pool.filter(x=>x!==ans)).slice(0,n)}
const onset=w=>{for(const g of ['sh','ch','th'])if(w.startsWith(g))return g;return w[0]};
const SOUNDS=['s','a','t','p','i','n','m','d','g','o','c','k','e','u','r','h','b','f','l','sh','ch','th'];

/* Phonics Farm */
function farmQ(lvl){
 const G=lvl===3,words=lvl===0?PHON.cvc:lvl===1?PHON.dig:G?PHON.gold:[...PHON.dig,...PHON.split];
 const dW=deck(words),dR=deck(RHYMES),dS=deck(G?SENTENCES2:SENTENCES),dT=deck(G?TRICKY2:TRICKY);
 const plans=[mixPlan('read',['listen','sound','rhyme','build','missing','alien','read']),mixPlan('read',['sound','listen','build','rhyme','alien','nsounds','missing','read']),mixPlan('sentence',['tricky','sentence','tricky','build','alien','nsounds','sentence']),mixPlan('sentence',['read','missing','tricky','build','nsounds','alien','sentence','listen'])][lvl];
 const dP=deck(lvl?ALIENS.hard:ALIENS.easy),dC=deck(G?PHON.goldSafe:words.filter(w=>!PHON.split.includes(w)&&w!=='key'));
 return q=>{const t=plans[q];LT=t;
  if(t==='alien'){const real=Math.random()<.5,a=real?dW():dP();return{text:`<span class="big">${a}</span>`,say:'Is this a real word, or an alien word?',auto:true,opts:[txtOpt('✅ Real word',real),txtOpt('👽 Alien word',!real)],wide:1,after:real?`${a} is a real word!`:`${a} is an alien word!`}}
  if(t==='missing'){const a=dC(),parts=graphemes(a);let idx=parts.findIndex(g=>g.length>1);if(lvl===0||idx<0)idx=parts.findIndex(g=>'aeiou'.includes(g));if(idx<0)idx=0;const ans=parts[idx];
   const pool=ans.length>1?GRAPHEMES.filter(g=>!g.includes('-')&&g!==ans):['a','e','i','o','u'].filter(v=>v!==ans);const shown=parts.map((g,i)=>i===idx?'<u class="gap">?</u>':g).join('');
   return{text:'Which sound is missing?',say:`Which sound is missing from ${a}?`,vis:`<div class="gapvis">${wpic(a,'spic')}<div class="gapword">${shown}</div></div>`,opts:shuffle([ans,...shuffle(pool).slice(0,2)]).map(x=>txtOpt(x,x===ans)),cols:3,after:a,key:a}}
  if(t==='nsounds'){const a=dC(),n=graphemes(a).length;return{text:`How many sounds in <span class="big">${a}</span>?`,say:`How many sounds can you hear in ${a}?`,vis:wpic(a,'spic'),opts:[2,3,4,5].filter(v=>Math.abs(v-n)<=2).slice(0,3).map(v=>txtOpt(v,v===n)),cols:3,after:graphemes(a).join(' · '),key:a}}
  if(t==='read'){const a=dW();return{key:a,text:`Read the word: <span class="big">${a}</span>`,say:'Read the word, then tap the picture.',auto:q===0,opts:shuffle([picOpt(a,1),...others(words,a,lvl?3:2).map(w=>picOpt(w,0))])}}
  if(t==='listen'){const a=dW();let sim=words.filter(w=>w!==a&&(w[0]===a[0]||w.length===a.length));if(sim.length<2)sim=words;return{key:a,listen:1,text:'Tap 🔊 and listen. Which word is it?',say:a,opts:shuffle([txtOpt(a,1),...others(sim,a,2).map(w=>txtOpt(w,0))]),wide:1}}
  if(t==='sound'){let a=dW();const o=onset(a);const opts=shuffle([o,...shuffle(SOUNDS.filter(x=>x!==o&&x[0]!==o[0])).slice(0,2)]);return{text:'What sound does it start with?',say:`What sound does ${a} start with?`,vis:wpic(a,'bpic'),opts:opts.map(x=>txtOpt(x,x===o)),cols:3}}
  if(t==='rhyme'){const g=dR();const [a,b]=shuffle(g);const pool=RHYMES.filter(x=>x!==g).flat();return{text:`What rhymes with <span class="big">${a}</span>?`,say:`What rhymes with ${a}?`,vis:wpic(a,'spic'),opts:shuffle([picOpt(b,1),...others(pool,b,2).map(w=>picOpt(w,0))]),after:`${a} … ${b}!`}}
  if(t==='build'){const pk=G?dC:dW;let a=pk();let tries=0;while((a.length>5||graphemes(a).length>4)&&tries++<10)a=pk();return{type:'build',word:a}}
  if(t==='sentence'){const s=dS();const pool=G?PHON.gold:[...PHON.cvc,...PHON.dig,'teddy'];return{text:`<span class="sent">${s.s}</span>`,say:'Read the sentence. Tap the picture.',auto:q===0,opts:shuffle([picOpt(s.a,1),...others(pool,s.a,3).map(w=>picOpt(w,0))])}}
  if(t==='tricky'){const a=dT();return{key:a,listen:1,text:'Tap 🔊 and listen. Find the tricky word.',say:a,opts:shuffle([txtOpt(a,1),...others(G?TRICKY2:TRICKY,a,2).map(w=>txtOpt(w,0))]),wide:1}}}}

/* Money Market (maths) */
const coinH=c=>`<span class="coin ${c.k} ${c.h?'hept':''}" style="--s:${c.s}"><b>${c.l}</b></span>`;
const coin=v=>COINS.find(c=>c.v===v);
function makeCoins(total,allowed){const out=[];let left=total;const al=allowed.slice().sort((a,b)=>b-a);while(left>0){const opts=al.filter(v=>v<=left);const v=Math.random()<.65?opts[0]:rnd(opts);out.push(v);left-=v}return shuffle(out)}
function numOpts(ans,lo=0,hi=50,n=3){const set=new Set([ans]);let g=0;while(set.size<n&&g++<60){const v=ans+ri(-3,3);if(v>=lo&&v<=hi)set.add(v)}let v=ans+1;while(set.size<n)set.add(v++);return shuffle([...set])}
const numO=(ans,lo,hi)=>numOpts(ans,lo,hi).map(v=>txtOpt(v,v===ans));
const pence=v=>v>=100?`£${v/100}`:`${v}p`;
function objs(n,id,cls=''){return `<div class="objs ${cls}">${Array.from({length:n},()=>uiPic(id)).join('')}</div>`}
function marketQ(lvl){
 const plans=[mixPlan('count',['coin','howmuch','count','add','more','after','howmuch']),mixPlan('howmuch',['shop','bonds','howmuch','shop','take','more','after','double']),mixPlan('howmuch',['shop','change','double','shop','half','bonds','take','after']),mixPlan('howmuch',['shop3','change','add','take','double','half','after','more'])][lvl];
 const dI=deck(['apple','banana','cake','milk','bread','cheese','croissant','teddy','ball','egg']);
 return q=>{const t=plans[q];LT=t;
  if(t==='more'){const hi=[8,20,50,100][lvl];let a=ri(1,hi),b=ri(1,hi);while(a===b)b=ri(1,hi);const big=Math.max(a,b),it=dI();
   if(lvl===0)return{text:'Which has <b>more</b>?',say:'Which has more?',opts:[a,b].map(n=>({h:objs(n,it,'small'),ok:n===big,cls:'grpopt'})),wide:1,after:`${big} is more than ${Math.min(a,b)}.`};
   return{text:'Which number is <b>bigger</b>?',say:'Which number is bigger?',opts:[a,b].map(n=>txtOpt(n,n===big)),wide:1,after:`${big} is bigger than ${Math.min(a,b)}.`}}
  if(t==='after'){const hi=[19,49,99,99][lvl],before=lvl>0&&Math.random()<.5,n=ri(before?2:1,hi),ans=before?n-1:n+1;
   return{text:`What number comes <b>${before?'before':'after'}</b> <span class="big">${n}</span>?`,say:`What number comes ${before?'before':'after'} ${n}?`,opts:numOpts(ans,0,100).map(v=>txtOpt(v,v===ans)),after:before?`${ans}, ${n}`:`${n}, ${ans}`}}
  if(t==='count'){const n=ri(3,lvl?15:10),it=dI();return{text:'How many?',say:'How many can you count?',vis:objs(n,it,n>10?'small':''),opts:numO(n,1,20)}}
  if(t==='coin'){const c=rnd(COINS.slice(0,4));const opts=shuffle([c,...others(COINS.slice(0,6),c,2)]);return{text:`Find the <span class="big">${c.l}</span> coin`,say:`Find the ${c.v} pence coin.`,opts:opts.map(o=>({h:coinH(o),ok:o===c})),cols:3}}
  if(t==='howmuch'){const tot=lvl===0?ri(2,6):lvl===1?ri(4,10):lvl===3?ri(21,50):ri(8,20);const cs=makeCoins(tot,lvl===0?[1]:lvl===1?[1,2,5]:lvl===3?[1,2,5,10,20]:[1,2,5,10]);return{text:'How much money?',say:'How much money is there?',vis:`<div class="purse">${cs.map(v=>coinH(coin(v))).join('')}</div>`,opts:numOpts(tot,1,60).map(v=>txtOpt(pence(v),v===tot))}}
  if(t==='add'&&lvl===3){const a=ri(8,13),b=ri(3,7);return{text:`<span class="big">${a} + ${b} = ?</span>`,say:`What is ${a} add ${b}?`,vis:`<div class="tframe t20">${Array.from({length:20},(_,i)=>`<i class="${i<a?'f':i<a+b?'g':''}"></i>`).join('')}</div>`,opts:numO(a+b,0,20),after:`${a} + ${b} = ${a+b}`}}
  if(t==='add'){const a=ri(1,5),b=ri(1,5),it=dI();return{text:`<span class="big">${a} + ${b} = ?</span>`,say:`What is ${a} add ${b}?`,vis:`<div class="grp">${objs(a,it,'small')}<b>+</b>${objs(b,it,'small')}</div>`,opts:numO(a+b,0,12),after:`${a} + ${b} = ${a+b}`}}
  if(t==='shop'){const max=lvl===1?10:20;const a=dI();let b=dI();const pa=ri(1,max-3),pb=ri(1,max-pa);return{text:`How much for both?`,say:`The ${a.replace('-',' ')} costs ${pa}p and the ${b.replace('-',' ')} costs ${pb}p. How much for both?`,
   vis:`<div class="shopr"><span class="tag">${uiPic(a)}<b>${pa}p</b></span><b class="plus">+</b><span class="tag">${uiPic(b)}<b>${pb}p</b></span></div>`,opts:numOpts(pa+pb,1,25).map(v=>txtOpt(v+'p',v===pa+pb)),after:`${pa}p + ${pb}p = ${pa+pb}p`}}
  if(t==='bonds'){const a=ri(1,9);return{text:`<span class="big">${a} + ? = 10</span>`,say:`${a} and what make 10?`,vis:`<div class="tframe">${Array.from({length:10},(_,i)=>`<i class="${i<a?'f':''}"></i>`).join('')}</div>`,opts:numO(10-a,0,10),after:`${a} + ${10-a} = 10`}}
  if(t==='take'&&lvl===3){const a=ri(12,20),b=ri(2,9);return{text:`<span class="big">${a} − ${b} = ?</span>`,say:`What is ${a} take away ${b}?`,vis:`<div class="tframe t20">${Array.from({length:20},(_,i)=>`<i class="${i<a-b?'f':i<a?'x':''}"></i>`).join('')}</div>`,opts:numO(a-b,0,20),after:`${a} − ${b} = ${a-b}`}}
  if(t==='take'){const a=ri(4,10),b=ri(1,a-1),it=dI();return{text:`<span class="big">${a} − ${b} = ?</span>`,say:`What is ${a} take away ${b}?`,vis:`<div class="objs small">${Array.from({length:a},(_,i)=>`<span class="${i>=a-b?'gone':''}">${uiPic(it)}</span>`).join('')}</div>`,opts:numO(a-b,0,10),after:`${a} − ${b} = ${a-b}`}}
  if(t==='change'){const it=dI(),H=lvl===3?20:10,p=lvl===3?ri(5,18):ri(2,9);return{text:`You have <b>${H}p</b>. ${it==='ice-cream'?'An ice cream':'It'} costs <b>${p}p</b>. How much is left?`,say:`You have ${H}p. It costs ${p}p. How much is left?`,vis:`<div class="shopr">${coinH(coin(H))}<b class="plus">→</b><span class="tag">${uiPic(it)}<b>${p}p</b></span></div>`,opts:numOpts(H-p,0,H).map(v=>txtOpt(v+'p',v===H-p)),after:`${H}p − ${p}p = ${H-p}p`}}
  if(t==='shop3'){const a=dI(),b=dI(),c=dI(),pa=ri(2,8),pb=ri(2,8),pc=ri(2,8),tot=pa+pb+pc;return{text:'How much for all three?',say:`The ${a.replace('-',' ')} is ${pa}p, the ${b.replace('-',' ')} is ${pb}p and the ${c.replace('-',' ')} is ${pc}p. How much for all three?`,vis:`<div class="shopr">${[[a,pa],[b,pb],[c,pc]].map(([x,p])=>`<span class="tag">${uiPic(x)}<b>${p}p</b></span>`).join('<b class="plus">+</b>')}</div>`,opts:numOpts(tot,1,30).map(v=>txtOpt(v+'p',v===tot)),after:`${pa}p + ${pb}p + ${pc}p = ${tot}p`}}
  if(t==='double'){const n=lvl===3?ri(6,12):ri(2,10);return{text:`What is double <span class="big">${n}</span>?`,say:`What is double ${n}?`,vis:`<div class="grp">${objs(n,'apple','small')}<b>+</b>${objs(n,'apple','small')}</div>`,opts:numO(n*2,0,20),after:`${n} + ${n} = ${n*2}`}}
  if(t==='half'){const a=lvl===3?ri(6,12):ri(1,10),n=a*2;return{text:`What is half of <span class="big">${n}</span>?`,say:`What is half of ${n}?`,vis:objs(n,'cake','small'),opts:numO(a,0,20),after:`Half of ${n} is ${a}`}}}}

/* Safari (science) */
const ANIMALS=W.filter(w=>w.cls);
function safariQ(lvl){
 const plans=[mixPlan('find',['group3','group3','find','group3','odd','legs']),mixPlan('group',['odd','group','find','group','odd','legs','diet']),mixPlan('diet',['group','diet','odd','diet','group','legs']),mixPlan('group',['legs2','diet','odd','group','legs2','diet','legs'])][lvl];
 const dL=deck(ANIMALS.filter(a=>LEGS[a.id]!=null));
 const dA=deck(ANIMALS),dD=deck(ANIMALS.filter(a=>DIET[a.id])),dG3=deck(ANIMALS.filter(a=>['mammal','bird','fish'].includes(a.cls)));
 return q=>{const t=plans[q];LT=t;
  if(t==='legs'){const a=dL(),n=LEGS[a.id];const opts=shuffle([n,...shuffle([0,2,4,6,8].filter(v=>v!==n)).slice(0,2)]);
   return{text:`How many legs does the <b>${a.en}</b> have?`,say:`How many legs does the ${a.en} have?`,vis:pic(a,'spic'),opts:opts.map(v=>txtOpt(v,v===n)),cols:3,after:n?`A ${a.en} has ${n} legs!`:`A ${a.en} has no legs at all!`,word:a.id}}
  if(t==='legs2'){const a=dL();let b=dL();if(b===a)b=dL();const n=LEGS[a.id]+LEGS[b.id];return{text:`How many legs <b>altogether</b>?`,say:`A ${a.en} and a ${b.en}. How many legs altogether?`,vis:`<div class="grp">${pic(a,'spic')}<b>+</b>${pic(b,'spic')}</div>`,opts:numO(n,0,16),after:`${LEGS[a.id]} + ${LEGS[b.id]} = ${n} legs`,word:a.id}}
  if(t==='find'){const a=dA();return{text:`Find the <span class="big">${a.en}</span>`,say:'Read the word, then find the animal.',auto:q===0,opts:shuffle([{h:pic(a),ok:1},...others(ANIMALS,a,3).map(x=>({h:pic(x),ok:0}))]),after:a.fact,word:a.id}}
  if(t==='group3'||t==='group'){const a=t==='group3'?dG3():dA();const keys=t==='group3'?['mammal','bird','fish']:Object.keys(CLASSES);
   return{text:`What kind of animal is the <b>${a.en}</b>?`,say:`What kind of animal is the ${a.en}?`,vis:pic(a,'spic'),opts:keys.map(k=>({h:`<span class="bin"><i>${CLASSES[k].e}</i>${CLASSES[k].t}</span>`,ok:k===a.cls,cls:'txt'})),cols:3,after:`${CLASSES[a.cls].t}: ${CLASSES[a.cls].d}`,word:a.id}}
  if(t==='odd'){const keep=rnd(lvl===3?['mammal','bird','invertebrate','reptile']:['mammal','bird','invertebrate']);const ins=shuffle(ANIMALS.filter(a=>a.cls===keep)).slice(0,3),odd=rnd(ANIMALS.filter(a=>a.cls!==keep));
   return{text:`Which one is <b>not</b> ${keep==='invertebrate'?'a minibeast':'a '+keep}?`,say:`Which one is not ${keep==='invertebrate'?'a minibeast':'a '+keep}?`,opts:shuffle([{h:pic(odd),ok:1},...ins.map(x=>({h:pic(x),ok:0}))]),after:`The ${odd.en} is not ${keep==='invertebrate'?'a minibeast':'a '+keep}!`,word:odd.id}}
  if(t==='diet'){const a=dD(),d=DIET[a.id];return{text:`What does the <b>${a.en}</b> eat?`,say:`What does the ${a.en} eat?`,vis:pic(a,'spic'),opts:Object.keys(DIETS).map(k=>({h:`<span class="bin"><i>${DIETS[k].e}</i>${DIETS[k].t}</span>`,ok:k===d,cls:'txt'})),cols:3,after:DIETS[d].d,word:a.id}}}}

/* The Harbour (geography) */
const flagImg=(c,cls='flg')=>`<img class="${cls}" src="flags/${c}.svg" alt="" draggable="false">`;
function harbourQ(lvl){
 const plans=[mixPlan('ukflag',['capital','ukflag','capcountry','capital','ukflag']),mixPlan('flag',['name','flag','continent','name','flag']),mixPlan('continent',['flag','name','continent','flag','name']),mixPlan('wcap',['flag','name','wcap','continent','flag','wcap'])][lvl];
 const cont=CONTINENTS[stop.cont]?stop.cont:null;if(cont&&lvl===1)plans.forEach((t,i)=>{if(t==='continent')plans[i]=i%2?'name':'flag'});
 const ukF=UK.filter(u=>u.c),dU=deck(ukF),dC=deck(UK),pool=cont&&CONTINENTS[cont]?COUNTRIES.filter(c=>c.ct===cont&&!c.c.startsWith('gb-')):lvl===1?COUNTRIES.filter(c=>c.t===1):lvl===3?COUNTRIES.filter(c=>!c.c.startsWith('gb-')):COUNTRIES.filter(c=>c.t<=2),dW=deck(pool);
 return q=>{const t=plans[q];LT=t;
  if(t==='ukflag'){const a=dU();return{text:`Which flag is <span class="big">${a.n}</span>?`,say:`Which flag is ${a.n}?`,opts:shuffle([a,...others(ukF.concat([{c:'gb',n:'United Kingdom'}]),a,2)]).map(x=>({h:flagImg(x.c),ok:x===a})),cols:3,after:`The capital of ${a.n} is ${a.cap}.`,where:a.c}}
  if(t==='capital'){const a=dC();return{text:`What is the capital city of <b>${a.n}</b>?`,say:`What is the capital city of ${a.n}?`,opts:shuffle([a,...others(UK,a,2)]).map(x=>txtOpt(x.cap,x===a)),wide:1}}
  if(t==='capcountry'){const a=dC();return{text:`<b>${a.cap}</b> is the capital of…`,say:`${a.cap} is the capital of which country?`,opts:shuffle([a,...others(UK,a,2)]).map(x=>txtOpt(x.n,x===a)),wide:1}}
  if(t==='wcap'){const a=dW(),cp=pool.filter(c=>c.cap&&c.cap!==a.cap);return{text:`What is the capital city of <b>${a.n}</b>?`,say:`What is the capital city of ${a.n}?`,vis:flagImg(a.c,'flg mid'),opts:shuffle([a,...others(cp,a,2)]).map(x=>txtOpt(x.cap,x===a)),wide:1,after:`The capital of ${a.n} is ${a.cap}.`,where:a.c}}
  if(t==='flag'){const a=dW(),look=lvl===3&&LOOKALIKE.find(g=>g.includes(a.c)),lk=look?pool.filter(c=>look.includes(c.c)&&c!==a):[];const wrong=[...shuffle(lk),...others(pool.filter(c=>!lk.includes(c)),a,3)].slice(0,lvl>=2?3:2);return{text:`Which flag is <span class="big">${a.n}</span>?`,say:`Which flag is ${a.n}?`,opts:shuffle([a,...wrong]).map(x=>({h:flagImg(x.c),ok:x===a})),cols:lvl>=2?2:3,after:a.fact||`The capital of ${a.n} is ${a.cap}.`,where:a.c}}
  if(t==='name'){const a=dW();return{text:'Which country has this flag?',vis:flagImg(a.c,'flg big'),opts:shuffle([a,...others(pool,a,2)]).map(x=>txtOpt(x.n,x===a)),wide:1,after:a.fact||`The capital of ${a.n} is ${a.cap}.`,where:a.c}}
  if(t==='continent'&&hasGlobe()){const a=dW(),ks=Object.keys(CONTINENTS);
   return{text:`Which continent is <b>${a.n}</b> in? Tap it on the globe!`,say:`Which continent is ${a.n} in? Tap it on the globe!`,vis:`<div class="qglobe">${flagImg(a.c,'flg mid')}<div class="globeBox small"></div></div>`,
    opts:ks.map(k=>({h:`<span class="ot">${CONTINENTS[k].t}</span>`,ok:k===a.ct,cls:'txt cont',style:`--c:${CONT_COL[k]}`})),cols:3,optKeys:ks,after:`${a.n} is in ${CONT_NAME[a.ct]}.`,where:a.c,
    mount:(root,choose)=>{const g=makeGlobe(root.querySelector('.globeBox'),{size:240,spin:true,onContinent:k=>choose(k)});g.rotateTo([20,20],1)}}}
  if(t==='continent'){const a=dW();const ks=Object.keys(CONTINENTS);const opts=shuffle([a.ct,...others(ks,a.ct,2)]);return{text:`Which continent is <b>${a.n}</b> in?`,say:`Which continent is ${a.n} in?`,vis:flagImg(a.c,'flg mid'),opts:opts.map(k=>txtOpt(`${CONTINENTS[k].e} ${CONTINENTS[k].t}`,k===a.ct)),wide:1}}}}

/* Treasure Island: a bit of everything + shapes and counting patterns */
const SHAPES={circle:{s:'<circle cx="50" cy="50" r="40"/>',sides:0},square:{s:'<rect x="15" y="15" width="70" height="70"/>',sides:4},triangle:{s:'<polygon points="50,10 92,88 8,88"/>',sides:3},rectangle:{s:'<rect x="5" y="28" width="90" height="46"/>',sides:4},pentagon:{s:'<polygon points="50,8 92,40 76,90 24,90 8,40"/>',sides:5},hexagon:{s:'<polygon points="28,10 72,10 94,50 72,90 28,90 6,50"/>',sides:6}};
const shapeSvg=(k,col)=>`<svg viewBox="0 0 100 100" class="shape" style="fill:${col}">${SHAPES[k].s}</svg>`;
function treasureQ(lvl){
 const subs=[farmQ(lvl),marketQ(lvl),safariQ(lvl),harbourQ(lvl)];
const extra=shuffle(lvl===3?['month','skip','time','day']:['shape','skip','time','day']),subOrder=shuffle([0,1,2,3]),plan=[subOrder[0],extra[0],subOrder[1],subOrder[2],extra[1],subOrder[3]];
 return q=>{const t=plan[q];if(typeof t==='string')LT=t;
  if(t==='time'){const half=lvl>0&&Math.random()<.5,h=ri(1,12),m=half?30:0;const pool=[[h,m],[h,half?0:30],[h===12?1:h+1,m],[h===1?12:h-1,m]];const opts=shuffle(pool.slice(0,1).concat(shuffle(pool.slice(1)).slice(0,2)));
   return{text:'What time is it?',say:'What time does the clock say?',vis:clockSvg(h,m),opts:opts.map(([a,b])=>txtOpt(timeName(a,b),a===h&&b===m)),wide:1,after:`It's ${timeName(h,m)}.`}}
  if(t==='day'){const D=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],i=ri(0,6),before=lvl>0&&Math.random()<.5,ans=D[(i+(before?6:1))%7];
   return{text:`What day comes <b>${before?'before':'after'}</b> <span class="big">${D[i]}</span>?`,say:`What day comes ${before?'before':'after'} ${D[i]}?`,opts:shuffle([ans,...others(D.filter(d=>d!==D[i]),ans,2)]).map(x=>txtOpt(x,x===ans)),wide:1,after:before?`${ans}, then ${D[i]}.`:`${D[i]}, then ${ans}.`}}
  if(t==='shape'){const k=rnd(Object.keys(SHAPES)),col=rnd(['#ef5350','#42a5f5','#66bb6a','#ffca28','#ab47bc']);if(lvl&&SHAPES[k].sides){return{text:`How many sides?`,say:`How many sides does a ${k} have?`,vis:shapeSvg(k,col),opts:numO(SHAPES[k].sides,3,8),after:`A ${k} has ${SHAPES[k].sides} sides.`}}
   return{text:'What shape is this?',vis:shapeSvg(k,col),opts:shuffle([k,...others(Object.keys(SHAPES),k,2)]).map(x=>txtOpt(x,x===k)),wide:1}}
  if(t==='month'){const i=ri(0,11),before=Math.random()<.5,ans=MONTHS[(i+(before?11:1))%12];return{text:`What month comes <b>${before?'before':'after'}</b> <span class="big">${MONTHS[i]}</span>?`,say:`What month comes ${before?'before':'after'} ${MONTHS[i]}?`,opts:shuffle([ans,...others(MONTHS.filter(m=>m!==MONTHS[i]),ans,2)]).map(x=>txtOpt(x,x===ans)),wide:1,after:before?`${ans}, then ${MONTHS[i]}.`:`${MONTHS[i]}, then ${ans}.`}}
  if(t==='skip'&&lvl===3){const st=rnd([2,5,10]),start=st*ri(6,10),seq=[0,1,2,3].map(i=>start-st*i),ans=start-st*4;return{text:`<span class="big">${seq.join(', ')}, ?</span>`,say:`Count back in ${st}s. What comes next?`,opts:numOpts(ans,0,100).map(v=>txtOpt(v,v===ans)),after:`Counting back in ${st}s!`}}
  if(t==='skip'){const st=lvl===0?2:rnd([2,5,10]),start=st*ri(0,3),seq=[0,1,2,3].map(i=>start+st*i),ans=start+st*4;return{text:`<span class="big">${seq.join(', ')}, ?</span>`,say:`Count in ${st}s. What comes next?`,opts:numOpts(ans,0,100).map(v=>txtOpt(v,v===ans)),after:`Counting in ${st}s!`}}
  return subs[t](rnd([0,1,2,3,4,5]))}}
const GEN={farm:farmQ,market:marketQ,safari:safariQ,harbour:harbourQ,treasure:treasureQ};

/* ============ AIDAN'S HOUSE (mini-game) ============ */
function clockSvg(h,m=0){const ha=((h%12)+m/60)*30,ma=m*6;
 return `<svg viewBox="0 0 100 100" class="clock"><circle cx="50" cy="50" r="45" fill="#fff" stroke="#2b2150" stroke-width="4"/>${Array.from({length:12},(_,i)=>{const a=(i+1)*30*Math.PI/180;return `<text x="${50+35*Math.sin(a)}" y="${54+35*-Math.cos(a)}" font-size="13" text-anchor="middle" font-weight="800" fill="#2b2150">${i+1}</text>`}).join('')}
 <line x1="50" y1="50" x2="${50+22*Math.sin(ha*Math.PI/180)}" y2="${50-22*Math.cos(ha*Math.PI/180)}" stroke="#e53935" stroke-width="6" stroke-linecap="round"/><line x1="50" y1="50" x2="${50+34*Math.sin(ma*Math.PI/180)}" y2="${50-34*Math.cos(ma*Math.PI/180)}" stroke="#1e88e5" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#2b2150"/></svg>`}
const timeName=(h,m)=>m?`half past ${h}`:`${h} o'clock`;
function homeGame(lvl){
 const NEEDS=[{item:'food',txt:'Aidan is hungry!',bub:'🍽️'},{item:'bottle',txt:'Aidan is thirsty!',bub:'💧'},{item:'teddy',txt:'Aidan wants to play!',bub:'🎈'},{item:'bath',txt:'Aidan is all messy!',bub:'💦'}];
 const needs=shuffle(NEEDS).slice(0,lvl===0?3:4),sheepN=lvl===0?5:lvl===3?12:10,steps=needs.length+(lvl>=2?1:0)+1;let k=0,lock=false,missHere=0;
 const items=shuffle(['food','bottle','teddy','bath','sock']);
 const aid=m=>imgTag(`art/aidan${m?'-'+m:''}.png`,m==='sleep'?'img/sleep.webp':'img/baby-brother.webp','baby');
 const head=()=>setTop(`${PLACE.home.t} · ${lvLbl(lvl)}`,{dots:dots(k,steps)});head();
 stage.innerHTML=`<div class="room"><div class="aidan">${aid('')}<div class="bub"></div></div></div><div class="ask needask"><button class="ibtn say">🔊</button><div class="qt need"></div></div><div class="tray">${items.map(id=>`<button class="item" data-id="${id}">${pic(WORD[id])}<small>${WORD[id].en}</small></button>`).join('')}</div><div class="fb"></div>`;
 const room=stage.querySelector('.room'),bub=stage.querySelector('.bub'),needEl=stage.querySelector('.need'),fbEl=stage.querySelector('.fb');
 const setAid=m=>{stage.querySelector('.aidan .baby').outerHTML=aid(m)};
 const wiggle=c=>{const b=stage.querySelector('.aidan .baby');b.classList.remove('happy','no');void b.offsetWidth;b.classList.add(c)};
 function hearts(){for(let i=0;i<5;i++){const h=document.createElement('div');h.className='heart';h.textContent=rnd(['💛','💖','💜','⭐']);h.style.left=(30+Math.random()*40)+'%';h.style.top=(30+Math.random()*30)+'%';h.style.animationDelay=i*.12+'s';room.appendChild(h);setTimeout(()=>h.remove(),1800)}}
 let sayNeed=()=>{};stage.querySelector('.say').onclick=()=>sayNeed();
 function showNeed(){lock=false;missHere=0;head();const n=needs[k];bub.textContent=lvl===0?n.bub:'';setAid('');needEl.textContent=n.txt;fbEl.textContent='';sayNeed=()=>say(n.txt+' What does he need?');if(lvl===0&&S.voice!==false)sayNeed()}
 stage.querySelectorAll('.item').forEach(b=>b.onclick=()=>{if(lock||!needs[k])return;const id=b.dataset.id;
  if(id===needs[k].item){lock=true;setAid('happy');wiggle('happy');bub.textContent='😄';sfx.giggle();hearts();stop.miss+=Math.min(2,missHere);stop.words.push(id);fbEl.textContent='✓';
   later(()=>{k++;if(k<needs.length)showNeed();else if(lvl>=2)clockQ();else sleepy()},1700)}
  else{missHere++;wiggle('no');sfx.oops();fbEl.textContent=id==='sock'?'Silly! Not a sock on his head! 😂':'Not that one!'}});
 function clockQ(){head();const right=ri(6,8),rm=lvl===3?30:0,nm=timeName(right,rm);const opts=shuffle(lvl===3?[[right,30],[right,0],[right+1,30]]:[[right,0],[right,30],[ri(1,4),0]]);bub.textContent='🥱';needEl.innerHTML=`Bedtime is <b>${nm}</b>. Which clock says ${nm}?`;sayNeed=()=>say(`Bedtime is ${nm}. Which clock says ${nm}?`);
  stage.querySelector('.tray').innerHTML=opts.map(([h,m],i)=>`<button class="item clk" data-i="${i}">${clockSvg(h,m)}</button>`).join('');missHere=0;
  let clkDone=false;stage.querySelectorAll('.clk').forEach(b=>b.onclick=()=>{if(clkDone)return;const [h,m]=opts[+b.dataset.i];if(h===right&&m===rm){clkDone=true;record('clock',null,!missHere);sfx.ding();stop.miss+=Math.min(2,missHere);fbEl.textContent=`✓ ${nm}!`;k++;later(sleepy,1400)}else{missHere++;sfx.oops();b.disabled=true;b.classList.add('faded');fbEl.textContent=`That says ${timeName(h,m)}.`}})}
 let slept=false;function sleepy(){if(slept)return;slept=true;head();bub.textContent='🥱';needEl.textContent='Aidan is sleepy. Count the sheep!';sayNeed=()=>say('Aidan is sleepy. Count the sheep!');if(S.voice!==false)sayNeed();
  stage.querySelector('.tray').outerHTML=`<div class="sheep">${`<button class="sh">${uiPic('sheep')}</button>`.repeat(sheepN)}</div>`;
  let c=0;stage.querySelectorAll('.sh').forEach(s=>s.onclick=()=>{if(s.classList.contains('jump'))return;s.classList.add('jump');c++;sfx.boing();autoSay(String(c));fbEl.innerHTML=`<b class="big">${c}</b> <small>of ${sheepN}</small>`;
   if(c===sheepN)later(()=>{bub.textContent='';setAid('sleep');const z=document.createElement('div');z.className='zz';z.textContent='💤';stage.querySelector('.aidan').appendChild(z);
    room.classList.add('night');needEl.textContent='Night night, Aidan!';sfx.lullaby();k++;head();
    let fin=false;const end=()=>{if(fin)return;fin=true;finishStop()};fbEl.innerHTML='<button class="btn ok nextB">Done ⭐</button>';fbEl.querySelector('.nextB').onclick=()=>{sfx.tap();end()};later(end,5000)},900)})}
 showNeed()}

/* ============ TRAMPOLINE PARK (mini-game) ============ */
function bounceGame(lvl){
 setTop(`${PLACE.bounce.t} · ${lvLbl(lvl)}`);stage.className='full';
 const total=8;let roundOk=true,pops=0,lane=1,t=0,last=performance.now(),checked=false,target=null,balls=[],raf,busy=true,hl=0;
 const LX=['16.67%','50%','83.33%'],BALCOL=['#ef5350','#ab47bc','#42a5f5','#26a69a','#ff7043','#ec407a'];
 const dT=deck([TRAMP.set1,TRAMP.set2,TRAMP.set3,TRAMP.set4][lvl]),pool=[TRAMP.pool1,TRAMP.pool2,TRAMP.pool3,TRAMP.pool4][lvl];
 stage.innerHTML=`<div class="arena"><div class="lane l0"></div><div class="lane l1"></div><div class="lane l2"></div>
  <div class="prompt"><button class="ibtn say">🔊</button><div class="tw"></div><span class="score">0/${total}</span><button class="ibtn hintB">💡</button></div>
  ${LX.map(x=>`<div class="tramp" style="left:${x}"></div>`).join('')}<div class="jumper" style="left:${LX[1]}">${buddyPic()}</div><div class="tip">Tap a trampoline to jump there!</div><div class="cd"></div></div>`;
 const ar=stage.querySelector('.arena'),jm=stage.querySelector('.jumper'),tw=stage.querySelector('.tw'),sc=stage.querySelector('.score'),tramps=[...stage.querySelectorAll('.tramp')];
 const sayT=()=>target&&say(target.say);
 stage.querySelector('.say').onclick=e=>{e.stopPropagation();sayT()};
 stage.querySelector('.hintB').onclick=e=>{e.stopPropagation();if(!target)return;hl++;const b=balls.find(x=>x.v===target.v);if(b)b.el.classList.add('glow')};
 function newRound(){balls.forEach(b=>b.el.remove());balls=[];hl=0;
  const tl=shuffle([0,1,2].filter(i=>i!==lane))[0];let vals;roundOk=true;
  const [g,cue]=dT(),v=g,wrong=shuffle(pool.filter(x=>x!==g&&!cue.replace(/ /g,'').includes(x)&&!(g.includes(x)||x.includes(g)))).slice(0,2);
  if(lvl===1)target={v,key:g,say:cue,text:`<span class="cue">“${cue}”</span><small>Which sound?</small>`};
  else target={v,key:cue,say:`${cue}. Which sound can you hear in ${cue}?`,text:`${wpic(cue,'twpic')}<small>Which sound is in <b>${cue}</b>?</small>`};
  vals=[v,...wrong]
  const order=[];order[tl]=vals[0];[0,1,2].filter(i=>i!==tl).forEach((i,k)=>order[i]=vals[k+1]);
  tw.innerHTML=target.text;const cs=shuffle(BALCOL);
  order.forEach((v,i)=>{const el=document.createElement('div');el.className='bal soundbal';el.style.left=LX[i];el.style.background=cs[i];el.textContent=v;ar.appendChild(el);balls.push({v,el})});
  if(S.voice!==false)sayT();
  let n=lvl>=2?4:3;const cd=stage.querySelector('.cd');cd.innerHTML=`<b>${n}</b><small>Get ready!</small>`;cd.classList.add('on');
  const tick=()=>{n--;if(n>0){cd.innerHTML=`<b>${n}</b><small>${n===1?'Be quick!':'Get ready!'}</small>`;sfx.tap();later(tick,900)}
   else{cd.innerHTML='<b>Go!</b>';sfx.ding();t=0;checked=false;busy=false;later(()=>cd.classList.remove('on'),600)}};later(tick,900)}
 function hit(){if(busy)return;const b=balls[lane];if(!b||b.done)return;
  if(b.v===target.v){record(['bdig1','bdig2','btri','bgold'][lvl],target.key,roundOk&&!hl);busy=true;b.done=true;b.el.classList.add('pop');sfx.pop();sfx.ding();pops++;sc.textContent=`${pops}/${total}`;if(hl)stop.miss++;
   if(pops>=total)later(()=>{cancelAnimationFrame(raf);finishStop()},1200);else later(newRound,1100)}
  else if(!b.wrong){b.wrong=true;roundOk=false;stop.miss++;b.el.classList.add('no');sfx.oops()}}
 function frame(now){const dt=Math.min(now-last,60);last=now;const P=1500;const prev=t;t=(t+dt)%P;
  if(t<prev){checked=false;sfx.boing()}
  const ph=t/P,h=Math.sin(Math.PI*ph)*(busy?.35:1);jm.style.bottom=(12+52*h)+'%';
  tramps.forEach((tr,i)=>tr.classList.toggle('squish',i===lane&&(ph<.07||ph>.93)));
  if(ph>.47&&!checked){checked=true;hit()}
  raf=requestAnimationFrame(frame)}
 const move=i=>{lane=Math.max(0,Math.min(2,i));jm.style.left=LX[lane]};
 ar.addEventListener('pointerdown',e=>{if(e.target.closest('.prompt'))return;const r=ar.getBoundingClientRect();move(Math.floor((e.clientX-r.left)/(r.width/3)));stage.querySelector('.tip').style.opacity=0});
 const key=e=>{if(e.key==='ArrowLeft')move(lane-1);if(e.key==='ArrowRight')move(lane+1)};addEventListener('keydown',key);
 cleanups.push(()=>{cancelAnimationFrame(raf);removeEventListener('keydown',key)});
 raf=requestAnimationFrame(frame);later(newRound,700)}

/* ============ LAPLAND: CHRISTMAS COUNTDOWN (1 to 25 December only) ============ */
const ADV_TEST=(()=>{try{const m=location.search.match(/advent=(\d+)/);return m?+m[1]:0}catch(e){return 0}})();
function adventDay(){if(ADV_TEST)return ADV_TEST;const d=new Date();return d.getMonth()===11&&d.getDate()<=25?d.getDate():0}
const inSeason=()=>adventDay()>0;
/* where each day's decoration hangs on the tree (x%, y%), and the order of the doors */
const TREE_SLOTS=(()=>{const s=[],rows=[[30,2],[42,3],[54,4],[66,5],[78,5],[88,5]];rows.forEach(([y,n])=>{const w=(y-18)*.9;for(let i=0;i<n;i++)s.push([50-w/2+(n===1?w/2:w*i/(n-1)),y])});return s})();
const SLOT_OF=[11,3,16,7,20,0,13,5,22,9,2,18,14,1,19,6,23,10,4,15,8,21,12,17];
const DOOR_ORDER=[17,4,22,9,1,12,24,6,14,19,3,10,0,15,8,21,13,5,23,2,11,18,7,16,20];
/* doors are per year: next December starts fresh (outfits already won are kept) */
const advOpen=()=>{const y=new Date().getFullYear();if(S.advYear==null)S.advYear=y;else if(S.advYear!==y&&inSeason()){S.advYear=y;S.advent=[]}return S.advent||(S.advent=[])};
function lapland(fresh){
 const day=adventDay();if(!day){go(S.buddy?mapScreen:chooseBuddy);return}
 setTop('🎄 Lapland');$('#mapB').style.visibility=S.buddy?'visible':'hidden';stage.className='lap';setBg(null);document.body.classList.add('inlap');
 const opened=advOpen(),left=25-day;
 const tree=`<div class="xtree">${uiPic('xmastree','xtreeimg')}${opened.filter(d=>d<24).map(d=>{const [x,y]=TREE_SLOTS[SLOT_OF[d]];return `<span class="orn ${d===fresh?'new':''}" style="left:${x}%;top:${y}%">${uiPic(ADVENT[d].o)}</span>`}).join('')}${opened.includes(24)?`<span class="orn topstar ${fresh===24?'new':''}">${uiPic('glowstar')}</span>`:''}</div>`;
 stage.innerHTML=`
  <div class="lapwrap"><div class="sleeps">${left?`🎅 <b>${left}</b> ${left===1?'sleep':'sleeps'} until Christmas!`:'🎄 <b>Happy Christmas!</b>'}</div>${tree}
  <div class="doors25">${DOOR_ORDER.map(d=>{const st=opened.includes(d)?'done':d<day?'ready':d===day-1?'today':'locked';
   return `<button class="adoor ${st}" data-d="${d}">${st==='done'?uiPic(ADVENT[d].o):''}<b>${d+1}</b></button>`}).join('')}</div>
  <p class="laptip">${opened.length<day?'Tap a glowing door to open it!':left?'Come back tomorrow for the next door!':'You opened every door. Happy Christmas!'}</p>
  ${S.buddy?'':'<div class="row"><button class="btn ok togame">▶ Go to the game</button></div>'}</div>`;
 stage.querySelectorAll('.adoor').forEach(b=>b.onclick=()=>{const d=+b.dataset.d;
  if(b.classList.contains('locked')){sfx.oops();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),500);stage.querySelector('.laptip').textContent=`Door ${d+1} opens on ${d+1} December. Not yet!`;return}
  sfx.tap();if(b.classList.contains('done'))return doorPage(d);
  b.classList.add('opening');sfx.giggle();later(()=>doorPage(d),550)});
 const tg=stage.querySelector('.togame');if(tg)tg.onclick=()=>{sfx.tap();go(chooseBuddy)};
 if(fresh!=null){sfx.ding();confetti(16);const no=newOutfits();if(no.length){const t=document.createElement('div');t.className='laptoast';t.innerHTML=outfitChip(no[0]);stage.querySelector('.lapwrap').prepend(t);sfx.fanfare();confetti(30)}}}
function doorPage(d){
 const A=ADVENT[d];setTop(`🎄 ${d+1} December`);$('#mapB').style.visibility=S.buddy?'visible':'hidden';stage.className='lap';setBg(null);document.body.classList.add('inlap');
 const where=A.at||(A.c&&countryAt(A.c));
 const head=A.c?flagImg(A.c,'flg lapflag'):uiPic(A.icon,'lapicon');
 const greet=A.g?`<button class="greet" data-say="${(A.g.say||A.g.t).replace(/"/g,'&quot;')}" data-l="${A.g.lang}">🔊 ${A.g.t}</button>`:'';
 const greets=A.greets?`<div class="greets">${A.greets.map(([l,t,s])=>`<button class="greet" data-say="${(s||t).replace(/"/g,'&quot;')}" data-l="${l}">🔊 ${t}</button>`).join('')}</div>`:'';
 stage.innerHTML=`
  <div class="lapwrap"><div class="adcard"><div class="adhead">${head}<h2>${A.n}</h2></div>
   <div class="adorn">${uiPic(A.o,'adorn-img')}</div>
   <p class="adtext">${A.t}</p><button class="ibtn say" aria-label="Read it to me">🔊</button>
   ${greet}${greets}${where&&hasGlobe()?'<div class="whereBox"><div class="globeBox mini"></div></div>':''}</div>
   <div class="row"><button class="btn ok btnlg hang">🎄 ${advOpen().includes(d)?'Back to the tree':'Hang it on the tree'}</button></div></div>`;
 stage.querySelector('.say').onclick=()=>say(A.t);
 stage.querySelectorAll('.greet').forEach(b=>b.onclick=()=>{sfx.tap();speak(b.dataset.say,b.dataset.l)});
 const wb=stage.querySelector('.whereBox .globeBox');if(wb){const g=makeGlobe(wb,{size:180,spin:false,interactive:false,labels:false,zoom:1.6});if(A.at){g.rotateTo(A.at,1200)}else g.show(A.c)}
 stage.querySelector('.hang').onclick=()=>{sfx.tap();const o=advOpen();const isNew=!o.includes(d);if(isNew){o.push(d);save()}lapland(isNew?d:null)}}

/* ============ CAOIMHE'S WARDROBE ============ */
const OUTFIT=Object.fromEntries(OUTFITS.map(o=>[o.id,o]));
const storyEnds=id=>(S.storyEnds||{})[id]||[];
function outfitOpen(id){const o=OUTFIT[id];if(o&&o.xmas&&(S.outfitsSeen||[]).includes(id))return true;if(o&&o.gold)return goldCount()>=(o.gold==='all'?GOLD_MAX:o.gold);if(o&&o.xmas)return o.xmas===25?advOpen().includes(24):advOpen().length>=o.xmas;switch(id){
 case 'everyday':return true;
 case 'explorer':return storyEnds('teddy').includes('eB');
 case 'astronaut':return storyEnds('passport').includes('eD');
 case 'stage':return storyEnds('show').includes('eB');
 case 'pirate':return prog('treasure').every(s=>s>0);
 case 'chef':return CAFE_LANGS.some(L=>cafeProg(L)[2]>0);
 case 'winter':return !!S.foundArctic;
 case 'pyjamas':return prog('home').every(s=>s>0);
 case 'superhero':return totalStars()>=40;
 case 'rainbow':return totalStars()>=70}return false}
/* outfits she has unlocked but not been told about yet */
function newOutfits(){const seen=S.outfitsSeen||(S.outfitsSeen=['everyday']);const n=OUTFITS.filter(o=>!seen.includes(o.id)&&outfitOpen(o.id));n.forEach(o=>seen.push(o.id));if(n.length)save();return n}
const curOutfit=()=>OUTFIT[S.outfit]&&outfitOpen(S.outfit)?OUTFIT[S.outfit]:OUTFIT.everyday;
const caoimhePic=(cls='',o)=>`<img src="${(o||curOutfit()).art}" class="cao ${cls}" alt="Caoimhe" draggable="false">`;
const outfitChip=o=>`<button class="chip outfitc tapc" data-go="wardrobe" data-o="${o.id}"><img src="${o.art}" alt="">New outfit: ${o.t}! <b class="go">Wear it ➜</b></button>`;
/* when there's something new she can afford, say so once and take her to the shop */
const affordN=()=>[...ROOM_ITEMS,...HATS].filter(i=>!owned().includes(i.id)&&i.p<=(S.pennies||0)).length;
function shopChip(){const n=affordN();if(n>(S.affordSeen||0)&&S.shopNudge!==dayKey()&&S.shopVisit!==dayKey()){S.affordSeen=n;S.shopNudge=dayKey();save();return `<button class="chip tapc shopc" data-go="shop">${uiPic('r-shop')}You can buy something new! <b class="go">Shop ➜</b></button>`}if(n<(S.affordSeen||0)){S.affordSeen=n;save()}return ''}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.tapc');if(!b)return;sfx.tap();const g=b.dataset.go;if(g==='wardrobe'){if(b.dataset.o&&outfitOpen(b.dataset.o)){S.outfit=b.dataset.o;save()}go(wardrobe)}else if(g==='shop')go(shop);else if(g==='gold')go(playStop,b.dataset.pid,3,b.dataset.lang||undefined)});
function wardrobe(){
 setTop('👗 Dress up');stage.className='';setBg('stage');const cur=curOutfit();
 stage.innerHTML=`<div class="wardrobe"><div class="wprev">${caoimhePic('wbig')}<b>${cur.t}</b></div>
  <div class="wgrid">${OUTFITS.filter(o=>!o.xmas||inSeason()||outfitOpen(o.id)).map(o=>{const open=outfitOpen(o.id);return `<button class="wo ${open?'':'locked'} ${o.id===cur.id?'on':''}" data-o="${o.id}"><img src="${o.art}" alt=""><b>${o.t}</b>${open?'':`<small>🔒 ${o.how}</small>`}</button>`}).join('')}</div>
  <div class="row"><button class="btn ok roomb">🏠 My room</button><button class="btn ghost mapb">🗺️ Map</button></div></div>`;
 stage.querySelector('.roomb').onclick=()=>{sfx.tap();go(myRoom)};
 stage.querySelectorAll('.wo').forEach(b=>b.onclick=()=>{const o=OUTFIT[b.dataset.o];
  if(b.classList.contains('locked')){sfx.oops();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),500);return}
  S.outfit=o.id;save();sfx.giggle();confetti(8);wardrobe()});
 stage.querySelector('.mapb').onclick=()=>{sfx.tap();go(mapScreen)}}

/* ============ STORY CORNER (choose your own adventure) ============ */
const buddyName=()=>{const id=(buddyObj()||{}).id||'fox';return id.charAt(0).toUpperCase()+id.slice(1)};
const fillB=t=>t.replace(/\{B\}/g,buddyName());
function castPic(c){if(c==='me')return caoimhePic('sc-me');if(c==='buddy')return `<span class="sc-b">${buddyPic()}</span>`;
 if(c.startsWith('aidan'))return imgTag(`art/${c}.png`,'img/baby-brother.webp','sc-a');return `<span class="sc-p">${uiPic(c)}</span>`}
function storyGame(lvl){
 const st=STORIES[lvl],P=st.pages,N=Object.values(P).filter(p=>p.end).length;
 const head=t=>setTop(`📖 ${st.t}`);
 function cover(){head();setBg(P.p1.bg);const found=storyEnds(st.id).length;
  stage.innerHTML=`<div class="story cover"><div class="scene">${caoimhePic('sc-me')}<span class="sc-b">${buddyPic()}</span><span class="sc-p">${uiPic(st.icon)}</span></div>
   <div class="page"><h1>${st.t}</h1><p class="sub">${found?`You have found ${found} of ${N} endings.`:`There are ${N} different endings to find!`}</p></div>
   <div class="snav"><button class="btn ok btnlg go">▶ Start reading</button></div></div>`;
  stage.querySelector('.go').onclick=()=>{sfx.tap();page('p1')}}
 function page(id,afterGame){head();const p=P[id];setBg(p.bg);if(p.end)return ending(id);
  const text=fillB(p.text);
  stage.innerHTML=`<div class="story"><div class="scene">${(p.cast||[]).map(castPic).join('')}${(p.props||[]).map(x=>`<span class="sc-p">${uiPic(x)}</span>`).join('')}</div>
   <div class="page"><button class="ibtn say" aria-label="Read it to me">🔊</button><p class="stext">${text}</p></div><div class="snav"></div></div>`;
  stage.querySelector('.say').onclick=()=>say(text);
  const nav=stage.querySelector('.snav');
  if(p.game&&!afterGame){nav.innerHTML='<button class="btn ok btnlg nx">Next ➜</button>';nav.querySelector('.nx').onclick=()=>{sfx.tap();storyMoment(p.game,()=>p.choices?page(id,true):page(p.next))};return}
  if(p.choices){nav.innerHTML=`<div class="choices">${p.choices.map((c,i)=>`<button class="choice" data-i="${i}">${uiPic(c.pic)}<b>${fillB(c.t)}</b></button>`).join('')}</div>`;
   nav.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{const c=p.choices[+b.dataset.i];sfx.tap();if(c.game)storyMoment(c.game,()=>page(c.to));else page(c.to)})}
  else{nav.innerHTML='<button class="btn ok btnlg nx">Next ➜</button>';nav.querySelector('.nx').onclick=()=>{sfx.tap();page(p.next)}}}
 /* a game moment: one question from a game she knows, then back to the story */
 function storyMoment(g,done){const back=()=>done();
  if(g.type==='globe'&&hasGlobe())return globeMoment(g,back);
  let C;
  if(g.type==='read')C={text:`${g.say}<br><span class="big">${g.word}</span>`,say:g.word,auto:false,opts:shuffle(g.opts).map(w=>({h:wpic(w,'pic'),ok:w===g.word})),cols:3};
  else if(g.type==='hats')C={text:`${g.say}`,say:g.say,auto:false,opts:shuffle(g.opts).map(w=>({h:`${uiPic('hat')}<b class="big">${w}</b>`,ok:w===g.word,cls:'hatopt'})),cols:3};
  else if(g.type==='count'){const n=ri(3,8);C={text:g.say,say:g.say,auto:false,vis:objs(n,g.item,'small'),opts:numOpts(n,1,12).map(v=>txtOpt(v,v===n)),cols:3}}
  else if(g.type==='coins'){const n=ri(3,9),cs=[];let r=n;[5,2,1].forEach(v=>{while(r>=v){cs.push(v);r-=v}});
   C={text:g.say,say:g.say,auto:false,vis:`<div class="coins">${cs.map(v=>coinH(coin(v))).join('')}</div>`,opts:numOpts(n,1,15).map(v=>txtOpt(`${v}p`,v===n)),cols:3}}
  else if(g.type==='pattern')C={text:g.say,say:g.say,auto:false,vis:`<div class="patt">${g.seq.map(x=>wpic(x,'spic')).join('')}<span class="qm">?</span></div>`,opts:shuffle(g.opts).map(x=>({h:wpic(x,'pic'),ok:x===g.ans})),cols:3};
  else return back();
  showChallenge(C,0,1,back);
  const top=$('#top .t');if(top)top.innerHTML=`📖 ${st.t}`}
 function globeMoment(g,done){head();
  stage.innerHTML=`<div class="hub"><div class="ginfo">🌍 ${g.say}</div><div class="globeWrap"><div class="globeBox"></div></div></div>`;
  const info=stage.querySelector('.ginfo');let ok=false;
  const G=makeGlobe(stage.querySelector('.globeBox'),{size:340,onCountry:f=>{if(ok)return;
   if(f.k===g.target){ok=true;sfx.ding();G.focus(g.target);info.innerHTML=`✓ <b style="color:${CONT_COL[g.target]}">${CONT_NAME[g.target]}</b>! Zoom…`;confetti(10);later(done,1500)}
   else{sfx.oops();info.innerHTML=`That's <b style="color:${CONT_COL[f.k]}">${CONT_NAME[f.k]}</b>. Try again! ${g.say}`}},
   onPolar:()=>{if(!ok){sfx.oops();info.innerHTML=`That's the Arctic, at the top. Try again! ${g.say}`}}});
  G.rotateTo(g.target==='antarctica'?[20,-20]:[0,30],1)}
 function ending(id){const p=P[id],ends=(S.storyEnds||(S.storyEnds={}))[st.id]||(S.storyEnds[st.id]=[]);const isNew=!ends.includes(id);if(isNew)ends.push(id);
  const found=ends.length,stars=found>=N?3:found>=2?2:1,pr=(S.prog.story||[0,0,0]).slice(),before=totalStars();pr[lvl]=Math.max(pr[lvl],stars);S.prog.story=pr;
  const stick=`story-${st.id}-${id}`,chips=[];if(!S.stickers.includes(stick)){S.stickers.push(stick);chips.push(`<span class="chip">${uiPic(p.sticker)}New sticker!</span>`)}
  if(found>=N&&give('st-'+st.id)){const b=BADGES.find(x=>x.id==='st-'+st.id);chips.push(`<span class="chip badge">${b.e} ${b.t}</span>`)}
  const after=totalStars();BUDDIES.forEach(b=>{const need=BUDDY_STARS[b.id];if(before<need&&after>=need)chips.push(`<span class="chip">${imgTag(`art/buddy-${b.id}.png`,`img/${b.img}.webp`)}New buddy!</span>`)});
  if(isNew){S.pennies=(S.pennies||0)+3;chips.push(`<span class="chip coinc">${uiPic('r-coin2')}+3p</span>`);const sc=shopChip();if(sc)chips.push(sc)}
  newOutfits().forEach(o=>chips.push(outfitChip(o)));save();
  const text=fillB(p.text),left=N-found;
  stage.innerHTML=`<div class="story ending"><div class="scene">${(p.cast||[]).map(castPic).join('')}${(p.props||[]).map(x=>`<span class="sc-p">${uiPic(x)}</span>`).join('')}</div>
   <div class="page"><button class="ibtn say" aria-label="Read it to me">🔊</button><p class="stext">${text}</p></div>
   <div class="theend"><b>The End: ${p.end}</b><small>${left?`${found} of ${N} endings found. Can you find another?`:`You found all ${N} endings!`}</small></div>
   <div class="chips">${chips.join('')}</div>
   <div class="row"><button class="btn ghost again">🔁 Read it again</button><button class="btn ok mapb">🗺️ Map</button></div></div>`;
  stage.querySelector('.say').onclick=()=>say(text);confetti(isNew?30:10);sfx.fanfare();
  stage.querySelector('.again').onclick=()=>{sfx.tap();cover()};
  stage.querySelector('.mapb').onclick=()=>{sfx.tap();go(mapScreen)}}
 cover()}

/* ============ GUESS MY ANIMAL (mini-game, 20 questions style) ============ */
function guessGame(lvl){
 const rounds=3,boardN=[6,9,12,12][lvl],qs=GUESS_QS.filter(q=>(q.lv||0)<=Math.min(lvl,2)),maxQ=lvl===3?5:99;let round=0,missHere=0;
 const pool=ANIMALS.filter(a=>GUESS_ANIMALS[a.id]&&LEGS[a.id]!=null);
 function head(){setTop(`${PLACE.guess.t} · ${lvLbl(lvl)}`,{dots:dots(round,rounds)})}
 function play(){head();missHere=0;
  /* pick a board where the questions can tell the animals apart */
  let board;for(let tries=0;tries<50;tries++){board=shuffle(pool).slice(0,boardN);const sig=new Set(board.map(a=>qs.map(q=>q.t(a)?1:0).join('')));if(sig.size===board.length)break}
  const secret=rnd(board);let live=new Set(board.map(a=>a.id)),asked=0;
  stage.innerHTML=`<div class="guess"><div class="ask"><button class="ibtn say">🔊</button><div class="qt gq">I'm thinking of an animal. Ask me a question!</div><button class="hint" aria-label="Hint">💡</button></div>
   <div class="gboard g${boardN}">${board.map(a=>`<button class="gcard" data-id="${a.id}">${pic(a,'gpic')}<small>${a.en}</small></button>`).join('')}</div>
   <div class="gans"></div>
   <div class="gqs">${qs.map(q=>`<button class="gqb" data-q="${q.id}"><span>${q.e}</span>${q.q}</button>`).join('')}</div>
   <p class="gtip">${maxQ<99?`You can ask <b>${maxQ}</b> questions. Choose carefully!`:'Tap a question. When you think you know, tap the animal!'}</p></div>`;
  const qt=stage.querySelector('.gq'),ans=stage.querySelector('.gans');let sayIt=()=>say("I'm thinking of an animal. Ask me a question!");
  stage.querySelector('.say').onclick=()=>sayIt();if(round===0||S.voice!==false)autoSay(round===0?"I'm thinking of an animal. Ask me a question, then guess!":'I have a new animal. Ask me a question!');
  const flip=()=>stage.querySelectorAll('.gcard').forEach(c=>c.classList.toggle('down',!live.has(c.dataset.id)));
  stage.querySelectorAll('.gqb').forEach(b=>b.onclick=()=>{if(b.disabled)return;const q=GUESS_QS.find(x=>x.id===b.dataset.q),yes=q.t(secret);asked++;b.disabled=true;b.classList.remove('glow');b.classList.add(yes?'yes':'no');sfx.tap();
   ans.innerHTML=`<span class="${yes?'y':'n'}">${q.e} ${q.q} <b>${yes?'Yes!':'No!'}</b></span>`;sayIt=()=>say(`${q.q} ${yes?'Yes!':'No!'}`);autoSay(yes?'Yes!':'No!');
   board.forEach(a=>{if(q.t(a)!==yes)live.delete(a.id)});setTimeout(flip,450);if(asked>=maxQ){stage.querySelectorAll('.gqb').forEach(x=>x.disabled=true);const tp=stage.querySelector('.gtip');if(tp)tp.innerHTML='No more questions! Which animal is it?'}else if(maxQ<99){const tp=stage.querySelector('.gtip');if(tp)tp.innerHTML=`<b>${maxQ-asked}</b> question${maxQ-asked===1?'':'s'} left`}
   if(live.size===1)later(()=>{if(!stage.querySelector('.gcard.right')&&!ans.querySelector('.gnudge'))ans.insertAdjacentHTML('beforeend',`<small class="gnudge">Only one left. Tap it!</small>`)},700)});
  stage.querySelector('.hint').onclick=e=>{const h=e.currentTarget;sfx.tap();
   /* suggest the question that splits the animals left most evenly */
   const left=board.filter(a=>live.has(a.id));let best=null,bs=99;
   stage.querySelectorAll('.gqb:not([disabled])').forEach(b=>{const q=GUESS_QS.find(x=>x.id===b.dataset.q),y=left.filter(a=>q.t(a)).length,sc=Math.abs(left.length/2-y);if(y>0&&y<left.length&&sc<bs){bs=sc;best=b}});
   if(best){best.classList.add('glow');best.scrollIntoView({block:'nearest',behavior:'smooth'})}else{const c=stage.querySelector(`.gcard[data-id="${secret.id}"]`);c.classList.add('glow');missHere++}};
  stage.querySelectorAll('.gcard').forEach(c=>c.onclick=()=>{if(c.classList.contains('down')||c.classList.contains('right'))return;
   if(c.dataset.id===secret.id){sfx.ding();setTimeout(()=>sfx.fanfare(),250);confetti(14);c.classList.add('right');stop.words.push(secret.id);
    record('guess',null,missHere===0);stop.miss+=Math.min(2,missHere);
    stage.querySelectorAll('.gcard').forEach(x=>{if(x!==c)x.classList.add('down')});stage.querySelector('.gqs').remove();stage.querySelector('.gtip').remove();
    ans.innerHTML=`<span class="fbt">✓ Yes! It's the <b>${secret.en}</b>! ${secret.fact||''}</span><button class="btn ok nextB">Next ➜</button>`;autoSay(`Yes! It's the ${secret.en}!`);
    ans.querySelector('.nextB').onclick=()=>{sfx.tap();round++;if(round>=rounds)finishStop();else play()}}
   else{missHere++;sfx.oops();live.delete(c.dataset.id);c.classList.add('down','nope');ans.innerHTML=`<span class="n">Not the ${WORD[c.dataset.id].en}! Keep asking.</span>`;autoSay(`Not the ${WORD[c.dataset.id].en}!`)}})}
 play()}

/* ============ THE THEATRE (mini-game) ============ */
function stageGame(lvl){
 setTop(`${PLACE.stage.t} · ${lvLbl(lvl)}`);stage.classList.add('showtime');
 const acts=W.filter(w=>w.t==='actions'),rounds=[3,4,5,6][lvl];let seqMiss=false,round=0,seq=[],pos=0,mode='watch';
 stage.innerHTML=`<div class="spot">${buddyPic('star')}<div class="call"></div></div><div class="acts">${acts.map((a,i)=>`<button class="act ${lvl>=2?'wordonly':''}" data-i="${i}">${lvl>=2?'':pic(a)}<b>${a.en}</b></button>`).join('')}</div><div class="row"><button class="btn ghost small rep">🔁 Watch again</button></div>`;
 const btns=[...stage.querySelectorAll('.act')],call=stage.querySelector('.call'),star=stage.querySelector('.spot img');
 const flash=i=>{const b=btns[i];b.classList.add('lit');sfx.note(i);star.className='star do-'+acts[i].id;setTimeout(()=>{b.classList.remove('lit');star.className='star'},700)};
 async function show(){mode='watch';call.textContent='Watch me!';await new Promise(r=>setTimeout(r,700));for(const i of seq){if(mode!=='watch')return;flash(i);call.textContent=acts[i].en+'!';await (S.voice===false?new Promise(r=>setTimeout(r,650)):say(acts[i].en));await new Promise(r=>setTimeout(r,300))}
  mode='play';pos=0;call.textContent='Your turn!'}
 function nextRound(){if(round>=rounds){sfx.applause();confetti(30);return later(finishStop,1800)}round++;setTop(`${PLACE.stage.t} · ${lvLbl(lvl)}`,{dots:dots(round-1,rounds)});seq.push(Math.floor(Math.random()*acts.length));if(round===1)seq.push(Math.floor(Math.random()*acts.length));later(show,700)}
 btns.forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(mode!=='play')return;flash(i);
  if(i===seq[pos]){pos++;if(pos===seq.length){record('memory',null,!seqMiss);seqMiss=false;mode='wait';sfx.applause();call.textContent='👏 Bravo!';nextRound()}}
  else{mode='wait';seqMiss=true;stop.miss++;sfx.oops();call.textContent='Oops! Watch again…';later(show,1200)}});
 stage.querySelector('.rep').onclick=()=>{if(mode==='play'){stop.miss++;show()}};
 nextRound()}

/* ============ END OF A STOP ============ */
function finishStop(){inPlay=false;
 const {pid,lvl,miss}=stop,P=PLACE[pid],before=totalStars(),stars=miss<=1?3:miss<=3?2:1;
 const key=pid==='cafe'?'cafe-'+stop.lang:pid,G=lvl===3,gL=pid==='cafe'?stop.lang:undefined,goldWas=goldOpen(pid,gL),pr=(S.prog[key]||[0,0,0]).slice(),firstTime=G?!goldOf(key):!pr[lvl],nextIdx=PLACES.indexOf(P)+1,wasOpen=nextIdx<PLACES.length&&placeOpen(nextIdx);
 if(G){S.gold=S.gold||{};S.gold[key]=Math.max(goldOf(key),stars)}else{pr[lvl]=Math.max(pr[lvl],stars);S.prog[key]=pr}
 const stick=`${pid}-${lvl}`,newSticker=!G&&!S.stickers.includes(stick);if(newSticker)S.stickers.push(stick);
 const earn=[0,2,3,5][stars]+(G?5:0);S.pennies=(S.pennies||0)+earn;save();
 const after=totalStars(),chips=[];
 if(G&&firstTime)chips.push(`<span class="chip goldc">🏆 Gold trophy!</span>`);
 if(!G&&!goldWas&&goldOpen(pid,gL))chips.push(pid==='harbour'?`<span class="chip goldc">🏆 Gold level is open!</span>`:`<button class="chip goldc tapc" data-go="gold" data-pid="${pid}" data-lang="${gL||''}">🏆 Gold level is open! <b class="go">Try it ➜</b></button>`);
 if(newSticker)chips.push(`<span class="chip">${uiPic(P.stickers[lvl])}New sticker!</span>`);
 if(nextIdx<PLACES.length&&!wasOpen&&placeOpen(nextIdx))chips.push(`<span class="chip">🔓 ${PLACES[nextIdx].t} is open!</span>`);
 if(lvl<2&&firstTime)chips.push(`<span class="chip">🔓 Level ${lvl+2} is open!</span>`);
 if(pid==='cafe'&&firstTime&&!G)chips.push(`<span class="chip stamp">${langFlag(stop.lang)} Passport stamp!</span>`);
 BUDDIES.forEach(b=>{const need=BUDDY_STARS[b.id];if(before<need&&after>=need)chips.push(`<span class="chip">${imgTag(`art/buddy-${b.id}.png`,`img/${b.img}.webp`)}New buddy!</span>`)});
 const nb=[];const g=id=>{if(give(id))nb.push(BADGES.find(b=>b.id===id))};
 g('first');if(stars===3)g('perfect');if(pid==='cafe'&&CAFE_LANGS.every(L=>cafeProg(L)[0]))g('cafe3');if(after>=20)g('s20');if(after>=40)g('s40');if(after>=BASE_MAX)g('s72');if(pid==='cafe'?CAFE_LANGS.every(L=>cafeProg(L).every(s=>s)):pr.every(s=>s))g('p-'+pid);
 if(G){g('g1');if(goldCount()>=5)g('g5');if(goldCount()>=GOLD_MAX)g('gall')}
 chips.push(`<span class="chip coinc">${uiPic('r-coin2')}+${earn}p</span>`);const sc=shopChip();if(sc)chips.push(sc);
 nb.forEach(b=>chips.push(`<span class="chip badge">${b.e} ${b.t}</span>`));newOutfits().forEach(o=>chips.push(outfitChip(o)));
 const bonus='';
 setTop(P.t);stage.className='';setBg(P.bg);
 stage.innerHTML=`<div class="results"><div class="bigstars">${[1,2,3].map(i=>`<span class="${i<=stars?'on':''}" style="animation-delay:${i*.25}s">★</span>`).join('')}</div>
  <h1>${stars===3?'Amazing!':stars===2?'Well done!':'Good try!'}</h1><p class="lead">${P.t}${pid==='cafe'?' · '+LANGS[stop.lang].en:''}${stop.cont?' · '+CONT_NAME[stop.cont]:''} · ${G?'🏆 Gold level':'Level '+(lvl+1)}</p>
  <div class="chips">${chips.join('')}</div>${bonus}
  <div class="row"><button class="btn ghost again">🔁 Again</button><button class="btn ok mapb">🗺️ Map</button></div></div>`;
 confetti(stars*15);sfx.fanfare();autoSay(`${stars===3?'Amazing':'Well done'}, ${NAME}!`);
 stage.querySelector('.again').onclick=()=>{sfx.tap();go(playStop,pid,lvl,pid==='harbour'?stop.cont:stop.lang)};
 stage.querySelector('.mapb').onclick=()=>{sfx.tap();go(mapScreen)};
 stage.querySelectorAll('.bw').forEach(b=>b.onclick=()=>{const it=b._it||(b._it=bonusItem(b.dataset.id));sayItem(it,S.bonus)})}

/* ============ THE GLOBE (drag to spin, tap a country or continent) ============ */
const CONT_COL={europe:'#4c6ef5',asia:'#f59f00',africa:'#e8590c',namerica:'#2f9e44',samerica:'#d6336c',oceania:'#9c36b5',antarctica:'#e9ecef'};
const CONT_NAME={...Object.fromEntries(Object.entries(CONTINENTS).map(([k,v])=>[k,v.t])),antarctica:'Antarctica',arctic:'The Arctic'};
const CONT_AT={europe:[15,50],asia:[90,40],africa:[20,5],namerica:[-100,45],samerica:[-60,-15],oceania:[140,-25],antarctica:[0,-80],arctic:[0,86]};
const ARCTIC={type:'Polygon',coordinates:[Array.from({length:73},(_,i)=>[180-i*5,78])]};
const hasGlobe=()=>typeof d3g!=='undefined'&&typeof GEO!=='undefined';
const countryAt=c=>GEO_CEN[c]||GEO_CEN[c.split('-')[0]];
function makeGlobe(host,o={}){
 const size=o.size||320,NS='http://www.w3.org/2000/svg',R=size/2-4;
 const Z=o.zoom||1,proj=d3g.geoOrthographic().scale(R*Z).translate([size/2,size/2]).clipAngle(90).precision(.6),path=d3g.geoPath(proj),grat=d3g.geoGraticule10();
 let zoom=1,ptrs=new Map(),pinch=null,pinched=false,rot=o.rot||[-10,-30,0],vx=0,vy=0,drag=null,lastUse=0,anim=null,focusK=null,hiA=null,pinAt=null,dirty=true,raf=0,alive=true;
 host.innerHTML=`<svg class="globe" viewBox="0 0 ${size} ${size}" role="img" aria-label="Globe"><defs><radialGradient id="gsea${size}" cx="38%" cy="32%"><stop offset="0" stop-color="#a9ddff"/><stop offset="1" stop-color="#2f7fd0"/></radialGradient><radialGradient id="gsh${size}" cx="32%" cy="26%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <clipPath id="gcp${size}"><circle cx="${size/2}" cy="${size/2}" r="${R}"/></clipPath><g clip-path="url(#gcp${size})"><circle cx="${size/2}" cy="${size/2}" r="${R}" fill="url(#gsea${size})"/><path class="sea" fill="url(#gsea${size})"/><path class="grat"/><path class="ice" data-polar="arctic"/><g class="lands"></g><g class="pin"></g><g class="labels"></g></g><circle cx="${size/2}" cy="${size/2}" r="${R}" fill="url(#gsh${size})" pointer-events="none"/></svg>`;
 const svg=host.querySelector('svg'),lands=svg.querySelector('.lands'),pinG=svg.querySelector('.pin'),labG=svg.querySelector('.labels');
 const els=GEO.map(f=>{const p=document.createElementNS(NS,'path');p.dataset.a=f.a;p.dataset.k=f.k;lands.appendChild(p);return p});
 function colour(){GEO.forEach((f,i)=>{const e=els[i];let c=CONT_COL[f.k];e.setAttribute('fill',f.a===hiA?'#ffe066':c);e.setAttribute('opacity',focusK&&f.k!==focusK&&f.a!==hiA?.35:1);e.classList.toggle('hi',f.a===hiA)})}
 function draw(){proj.rotate(rot).scale(R*Z*zoom);svg.querySelector('.sea').setAttribute('d',path({type:'Sphere'}));svg.querySelector('.grat').setAttribute('d',path(grat));svg.querySelector('.ice').setAttribute('d',path(ARCTIC)||'');
  GEO.forEach((f,i)=>els[i].setAttribute('d',path(f.g)||''));
  const ctr=[-rot[0],-rot[1]];pinG.innerHTML='';
  if(pinAt&&d3g.geoDistance(pinAt,ctr)<1.45){const [x,y]=proj(pinAt);pinG.innerHTML=`<circle class="pulse" cx="${x}" cy="${y}" r="9"/><circle class="dot" cx="${x}" cy="${y}" r="5.5"/>`}
  labG.innerHTML=o.labels===false?'':Object.entries(CONT_AT).map(([k,ll])=>{if(d3g.geoDistance(ll,ctr)>1.15)return '';const [x,y]=proj(ll);return `<text x="${x}" y="${y}" class="clab${focusK===k?' on':''}${k==='arctic'||k==='antarctica'?' polar':''}">${k==='arctic'?'Arctic':CONT_NAME[k]}</text>`}).join('')}
 function loop(t){if(!alive)return;if(!document.body.contains(svg)){alive=false;return}
  if(anim){const p=Math.min(1,(t-anim.t0)/anim.ms),e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;rot=[anim.a[0]+(anim.b[0]-anim.a[0])*e,anim.a[1]+(anim.b[1]-anim.a[1])*e,0];dirty=true;if(p>=1){anim=null}}
  else if(!drag){if(Math.abs(vx)>.02||Math.abs(vy)>.02){rot[0]+=vx;rot[1]=Math.max(-75,Math.min(75,rot[1]+vy));vx*=.93;vy*=.93;dirty=true}
   else if(o.spin!==false&&zoom<1.4&&t-lastUse>2500){rot[0]+=.12;dirty=true}}
  if(dirty){draw();dirty=false}raf=requestAnimationFrame(loop)}
 const setZoom=z=>{zoom=Math.max(1,Math.min(8,z));dirty=true;lastUse=performance.now();if(o.onZoom)o.onZoom(zoom)};
 if(o.interactive!==false){svg.style.touchAction='none';
  ['gesturestart','gesturechange'].forEach(ev=>svg.addEventListener(ev,e=>e.preventDefault()));
  const dist=()=>{const p=[...ptrs.values()];return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)};
  svg.addEventListener('pointerdown',e=>{try{svg.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});vx=vy=0;anim=null;lastUse=performance.now();
   if(ptrs.size===1){pinched=false;drag={x:e.clientX,y:e.clientY,moved:0}}else if(ptrs.size===2){pinch={d0:dist(),z0:zoom};pinched=true;drag=null}});
  svg.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pinch&&ptrs.size>=2){setZoom(pinch.z0*dist()/Math.max(1,pinch.d0));return}
   if(!drag)return;const sc=svg.getBoundingClientRect().width/size,k=75/(R*sc*zoom),dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);
   drag.x=e.clientX;drag.y=e.clientY;rot[0]+=dx*k;rot[1]=Math.max(-80,Math.min(80,rot[1]-dy*k));vx=dx*k;vy=-dy*k;dirty=true;lastUse=performance.now()});
  const up=e=>{ptrs.delete(e.pointerId);if(pinch&&ptrs.size<2){pinch=null;drag=null;return}if(!drag)return;const d=drag;drag=null;lastUse=performance.now();
   if(d.moved<10&&!pinched){vx=vy=0;const el=document.elementFromPoint(e.clientX,e.clientY);const f=el&&el.dataset&&el.dataset.a?GEO.find(g=>g.a===el.dataset.a):null;
    if(f){if(o.onCountry)o.onCountry(f);if(o.onContinent)o.onContinent(f.k,f)}else if(el&&el.dataset&&el.dataset.polar){if(o.onPolar)o.onPolar(el.dataset.polar)}else if(o.onSea)o.onSea()}};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;drag=null});
  svg.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.0025))},{passive:false})}
 colour();raf=requestAnimationFrame(loop);
 const api={
  rotateTo(ll,ms=1100){const b=[-ll[0],Math.max(-60,Math.min(60,-ll[1])),0];let a0=rot[0];while(b[0]-a0>180)a0+=360;while(b[0]-a0<-180)a0-=360;anim={a:[a0,rot[1]],b,ms,t0:performance.now()};vx=vy=0;lastUse=performance.now()+ms},
  focus(k){focusK=k;colour();dirty=true;if(k&&CONT_AT[k])api.rotateTo(CONT_AT[k])},
  show(code){const a2=code?code.split('-')[0]:null;hiA=a2;pinAt=code?countryAt(code):null;colour();dirty=true;if(pinAt)api.rotateTo(pinAt,1400)},
  zoomBy(f){setZoom(zoom*f)},
  stop(){alive=false;cancelAnimationFrame(raf)}};
 cleanups.push(()=>api.stop());return api}

/* The Harbour: a globe to spin, then three ways to play */
function harbourHub(){
 setTop('The Harbour');stage.className='';setBg('sea');const pr=prog('harbour'),P=PLACE.harbour;
 const lvBtn=(l,e,t,d)=>`<button class="hlv ${levelOpen('harbour',l)?'':'off'}" data-l="${l}"><span class="he">${e}</span><b>${t}</b><small>${d}</small><span class="hs">${pr[l]?'★'.repeat(pr[l]):'☆'}</span></button>`;
 stage.innerHTML=`<div class="hub"><div class="globeWrap"><div class="globeBox"></div><div class="zoomBtns"><button class="ibtn zin" aria-label="Zoom in">＋</button><button class="ibtn zout" aria-label="Zoom out">－</button></div></div><div class="ginfo">🌍 Spin the globe with your finger! Pinch or tap ＋ to zoom in. Tap a country to find out its name.</div>
  <div class="cchips">${Object.keys(CONTINENTS).map(k=>`<button class="cchip" data-k="${k}" style="--c:${CONT_COL[k]}">${CONTINENTS[k].t}</button>`).join('')}</div>
  <div class="hlevels">${lvBtn(0,'🏠','UK and Ireland','Home flags')}${lvBtn(1,'🌍','Pick a continent','Flags from one place')}${lvBtn(2,'✈️','Round the world','Flags and continents')}${goldOpen('harbour')?`<button class="hlv goldlv" data-l="3"><span class="he">🏆</span><b>Gold</b><small>Capital cities</small><span class="hs">${goldOf('harbour')?'★'.repeat(goldOf('harbour')):'☆'}</span></button>`:''}</div></div>`;
 const info=stage.querySelector('.ginfo'),chips=stage.querySelector('.cchips');let picking=false;
 const playCont=k=>{if(!levelOpen('harbour',1)){sfx.oops();info.textContent='Finish UK and Ireland first, then you can pick a continent!';return}if(k==='antarctica'){info.innerHTML='🐧 Antarctica has no countries, just ice and penguins! Pick another.';autoSay('Antarctica has no countries, just ice and penguins!');return}
  sfx.ding();G.focus(k);info.innerHTML=`<b style="color:${CONT_COL[k]}">${CONT_NAME[k]}</b>! Let's go…`;autoSay(`${CONT_NAME[k]}! Let's go!`);later(()=>go(playStop,'harbour',1,k),1300)};
 const G=makeGlobe(stage.querySelector('.globeBox'),{size:340,
  onCountry:f=>{if(picking)return playCont(f.k);if(f.k==='antarctica'){sfx.tap();G.show(null);}sfx.tap();G.show(f.a);const C=COUNTRIES.find(c=>c.c===f.a),nm=C?C.n:f.n,fl=FLAG_FILES.includes(f.a)?flagImg(f.a,'flg tiny'):'';
   if(f.k==='antarctica'){info.innerHTML=`🐧<span><b>Antarctica</b> <small>is the coldest place on Earth. No countries live there, just penguins!</small></span>`;return}
   info.innerHTML=`${fl}<span><b>${nm}</b> <small>is in <b style="color:${CONT_COL[f.k]}">${CONT_NAME[f.k]}</b></small></span><button class="ibtn isay" aria-label="Hear it">🔊</button>`;info.querySelector('.isay').onclick=()=>say(nm);autoSay(nm)},
  onPolar:k=>{if(picking){info.innerHTML='🧊 The Arctic is a frozen sea, with no countries. Pick another!';return}const first=!S.foundArctic;S.foundArctic=1;save();const no=newOutfits();info.innerHTML=`🐻‍❄️<span><b>The Arctic</b> <small>is a frozen sea at the top of the world, where polar bears live!</small></span>${no.length?outfitChip(no[0]):''}`;if(no.length){sfx.fanfare();confetti(20)}}});
 G.rotateTo([-3,50],1);stage.querySelector('.zin').onclick=()=>{sfx.tap();G.zoomBy(1.6)};stage.querySelector('.zout').onclick=()=>{sfx.tap();G.zoomBy(1/1.6)};
 chips.querySelectorAll('.cchip').forEach(b=>b.onclick=()=>playCont(b.dataset.k));
 stage.querySelectorAll('.hlv').forEach(b=>b.onclick=()=>{const l=+b.dataset.l;if(b.classList.contains('off')){sfx.oops();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),500);info.textContent='Finish the level before first!';return}
  sfx.tap();if(l===0){G.show('gb');later(()=>go(playStop,'harbour',0),1000)}
  else if(l===1){picking=true;G.show(null);stage.querySelectorAll('.hlv').forEach(x=>x.classList.toggle('sel',x===b));info.innerHTML='👆 Tap a continent on the globe to play its flags!';autoSay('Tap a continent on the globe to play its flags!')}
  else go(playStop,'harbour',l)});
 if(S.voice!==false&&!S.globeSeen){S.globeSeen=1;save();later(()=>say('Spin the globe with your finger!'),400)}}

/* ============ WORLD CAFÉ (French / Spanish / Irish) ============ */
const langFlag=L=>`<img class="fl" src="flags/${L==='ga'?'ie':L}.svg" alt="">`;
const CAFE_PL={apple:{en:'apples',fr:'pommes',es:'manzanas'},pizza:{en:'pizzas',fr:'pizzas',es:'pizzas'},carrot:{en:'carrots',fr:'carottes',es:'zanahorias'},egg:{en:'eggs',fr:'œufs',es:'huevos'},orangefruit:{en:'oranges',fr:'oranges',es:'naranjas'},strawberry:{en:'strawberries',fr:'fraises',es:'fresas'},sandwich:{en:'sandwiches',fr:'sandwichs',es:'sándwiches'},tomato:{en:'tomatoes',fr:'tomates',es:'tomates'},pear:{en:'pears',fr:'poires',es:'peras'},biscuit:{en:'biscuits',fr:'biscuits',es:'galletas'},banana:{en:'bananas',fr:'bananes',es:'plátanos'},croissant:{en:'croissants',fr:'croissants',es:'cruasanes'},cake:{en:'cakes',fr:'gâteaux',es:'pasteles'},'ice-cream':{en:'ice creams',fr:'glaces',es:'helados'}};
const PLEASE={fr:["s'il vous plaît !"],es:['por favor.'],ga:['le do thoil!','leh duh hull!'],en:['please!']};
const AND={fr:['et'],es:['y'],ga:['agus','ogus'],en:['and']};
const LEVEL_NAMES=['The menu','Numbers','Big orders'];
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
/* one thing on the order: {t: written, sp: what the voice says, en: English, id} */
function cafeOne(w,L){const t=L==='ga'?w.ga:w.ord[L];return{t,sp:L==='ga'?w.gaSay:t,en:w.ord.en,id:w.id}}
function cafeMany(w,n,L){const N=numItem(n);if(L==='ga')return{t:`${w.ga}: ${N.ga}`,sp:`${w.gaSay}: ${N.gaSay}`,en:`${N.en} ${CAFE_PL[w.id].en}`,id:w.id,n};
 return{t:`${N[L]} ${CAFE_PL[w.id][L]}`,sp:`${N[L]} ${CAFE_PL[w.id][L]}`,en:`${N.en} ${CAFE_PL[w.id].en}`,id:w.id,n}}
function cafeOrder(parts,L){const j=k=>parts.map(p=>p[k]);const sep=i=>` ${AND[L][i]||AND[L][0]} `;
 return{t:cap(j('t').join(sep(0)))+', '+PLEASE[L][0],sp:cap(j('sp').join(sep(1)))+', '+(PLEASE[L][1]||PLEASE[L][0]),en:cap(j('en').join(' and '))+', please!'}}
const cafeSay=(text,L)=>speak(text,L==='ga'?'ie':L);
function plate(items){return `<div class="plate">${items.map(([id,n])=>Array.from({length:n},()=>wpic(id,'pf')).join('')).join('<i class="pl-plus"></i>')}</div>`}
GEN.cafe=lvl=>{const L=stop.lang,food=topicItems('food'),countable=food.filter(w=>CAFE_PL[w.id]);
 const cust=deck(ANIMALS.filter(a=>['fox','cat','rabbit','pig','owl','penguin','dog','cow','sheep','mouse','panda','koala','lion','elephant','giraffe','duck','bear','frog','hedgehog','tiger','monkey','horse'].includes(a.id)));
 const dF=deck(lvl===1||lvl===3?countable:food);
 return q=>{const who=cust(),c=who.en;LT='cafe-'+L;let order,opts,learn=[];
  if(lvl===0){const w=dF();order=cafeOrder([cafeOne(w,L)],L);learn=[w.id];
   opts=shuffle([w,...others(food,w,2)]).map(x=>({h:`${wpic(x.id,'cfood')}<b class="lbl">${x[L]}</b>`,ok:x===w,cls:'food'}))}
  else if(lvl===1){const w=dF(),n=ri(2,4);order=cafeOrder([cafeMany(w,n,L)],L);learn=[w.id,'num-'+n];
   const o=rnd(countable.filter(x=>x!==w));const m=n===4?3:n+1;
   opts=shuffle([[w,n,true],[w,m,false],[o,n,false]]).map(([x,k,ok])=>({h:plate([[x.id,k]]),ok,cls:'food'}))}
  else if(lvl===3){const a=dF();let b=dF();while(b===a)b=dF();const n=ri(2,4);let m=ri(2,4);while(m===n)m=ri(2,4);const c2=rnd(countable.filter(x=>x!==a&&x!==b));order=cafeOrder([cafeMany(a,n,L),cafeMany(b,m,L)],L);learn=[a.id,b.id,'num-'+n,'num-'+m];
   opts=shuffle([[[[a,n],[b,m]],true],[[[a,m],[b,n]],false],[[[a,n],[c2,m]],false]]).map(([pr,ok])=>({h:plate(pr.map(([x,k])=>[x.id,k])),ok,cls:'food'}))}
  else{const a=dF();let b=dF();if(b===a)b=dF();const c2=rnd(food.filter(x=>x!==a&&x!==b));order=cafeOrder([cafeOne(a,L),cafeOne(b,L)],L);learn=[a.id,b.id];
   opts=shuffle([[[a,b],true],[[a,c2],false],[[c2,b],false]]).map(([pr,ok])=>({h:plate(pr.map(x=>[x.id,1])),ok,cls:'food'}))}
  const th=LANGS[L].thanks;
  return{key:null,word:null,
   text:`<div class="order"><span class="otext">${order.t}</span>${lvl<2?`<small class="oen">${order.en}</small>`:`<button class="peek">👀 English</button><small class="oen hide">${order.en}</small>`}</div>`,
   sayFn:()=>cafeSay(order.sp,L),autoAlways:1,
   vis:`<div class="customer">${pic(who,'cust')}<span class="cname">${cap(c)}</span></div>`,
   opts,cols:3,
   after:`<b>${th.t}</b> <small>(${th.en})</small>`,
   onRight:()=>{S.words[L]=[...new Set([...(S.words[L]||[]),...learn])];save()},
   afterFn:()=>{L==='ga'?sayPhrase(th,'ga'):cafeSay(th.t,L)}}}};

/* the café door: pick a language */
function cafeDoor(){
 setTop('World Café');stage.className='';setBg('world');
 stage.innerHTML=`<div class="cafe"><h2 class="c">Which café today?</h2><div class="doors">${CAFE_LANGS.map(L=>{const pr=cafeProg(L),nxt=pr.findIndex(x=>!x);
  return `<div class="door" data-l="${L}"><button class="dmain">${langFlag(L)}<b>${LANGS[L].en}</b><small>${T(LANGS[L].hello)}</small></button>
   <div class="pips">${[0,1,2].map(l=>`<button class="pip ${pr[l]?'done':''} ${l===0||pr[l-1]?'':'off'}" data-lv="${l}">${pr[l]?'★'.repeat(pr[l]):l+1}</button>`).join('')}${goldOpen('cafe',L)?`<button class="pip gold ${goldOf('cafe-'+L)?'done':''}" data-lv="3" aria-label="Gold level">🏆</button>`:''}</div>
   <small class="lvn">${nxt<0?(goldOpen('cafe',L)&&!goldOf('cafe-'+L)?'🏆 Gold: busy café':'All done! Play again?'):LEVEL_NAMES[nxt]}</small></div>`}).join('')}</div>
  <p class="note c">Customers order in French, Spanish or Irish. Tap 🔊 to hear them again.</p></div>`;
 const start=(L,l)=>{const pr=cafeProg(L);if(l==null){l=pr.findIndex(x=>!x);if(l<0)l=goldOpen('cafe',L)&&!goldOf('cafe-'+L)?3:pr.lastIndexOf(Math.min(...pr))}
  if(l===3?!goldOpen('cafe',L):l>0&&!pr[l-1]){sfx.oops();return}S.cafeLang=L;save();sfx.tap();go(playStop,'cafe',l,L)};
 stage.querySelectorAll('.door').forEach(d=>{const L=d.dataset.l;
  d.querySelector('.dmain').onclick=()=>start(L);
  d.querySelectorAll('.pip').forEach(p=>p.onclick=()=>start(L,+p.dataset.lv))});
 autoSay('Which café today?')}

/* ============ CAOIMHE'S ROOM + THE SHOP ============ */
const RI=Object.fromEntries(ROOM_ITEMS.map(i=>[i.id,i])),HAT=Object.fromEntries(HATS.map(h=>[h.id,h]));
const owned=()=>S.owned||(S.owned=[]);
const fmtP=v=>v>=100?`£${(v/100).toFixed(2).replace('.00','')}`:`${v}p`;
const canBuyNew=()=>[...ROOM_ITEMS,...HATS].some(i=>!owned().includes(i.id)&&i.p<=(S.pennies||0));
const purseH=()=>`<span class="purseP">${uiPic('r-coin2')}<b>${fmtP(S.pennies||0)}</b></span>`;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function buddyDressed(cls=''){const b=buddyObj(),h=S.hat&&HAT[S.hat]&&owned().includes(S.hat)?S.hat:'',hd=BUDDY_HEAD[b.id]||[50,10,50,25];
 return `<span class="bdress ${cls}">${imgTag(`art/buddy-${b.id}.png`,`img/${b.img}.webp`)}${h?`<img class="bhat h-${h}" src="img/r-${h}.webp" alt="" draggable="false" style="left:${hd[0]}%;top:${h==='shades'?hd[3]:hd[1]}%;width:${hd[2]*(h==='shades'?.8:h==='bow'?.55:1)}%">`:''}</span>`}
function roomPos(id){const R=S.room||(S.room={});if(!R[id]){const it=RI[id];
 R[id]=id==='me'?{x:36,y:92}:id==='bud'?{x:60,y:95}:it.k==='w'?{x:ri(12,88),y:ri(24,44)}:{x:ri(10,90),y:ri(70,96)}}return R[id]}
function myRoom(){
 setTop(`🏠 ${NAME}'s room`);stage.className='roomwrap';setBg(null);
 const hid=S.hidden||(S.hidden=[]),own=owned().filter(id=>RI[id]&&!hid.includes(id));
 const els=[...own.map(id=>({id,s:RI[id].s,w:RI[id].k==='w'})),{id:'me',s:24},{id:'bud',s:16}];
 stage.innerHTML=`<div class="myroom ${ARTSET.has('art/bg-room.jpg')?'art':''}"><div class="rwall"></div><div class="rfloor"></div>
  ${els.map(e=>`<div class="ritem ${e.w?'onwall':''} ${PETS.includes(e.id)?'pet':''}" data-id="${e.id}" data-s="${e.s}">${e.id==='me'?caoimhePic():e.id==='bud'?buddyDressed():`<img src="img/r-${e.id}.webp" alt="" draggable="false">`}</div>`).join('')}
  <button class="toybox" aria-label="Toy box">${uiPic('r-toybox')}${hid.length?`<small>${hid.length}</small>`:''}</button>
  ${own.length?'':`<p class="rtip">Your room is empty! Tap <b>Shop</b> to buy things with your pennies.</p>`}</div>
  <div class="rbar"><button class="btn ok shopB">${uiPic('r-shop','bi')} Shop${canBuyNew()?'<i class="dot"></i>':''}</button>${purseH()}<button class="btn dressB">👗 Dress up</button></div>`;
 const room=stage.querySelector('.myroom'),box=stage.querySelector('.toybox');
 const layout=()=>{const r=room.getBoundingClientRect(),u=Math.min(r.width,r.height*1.15)/100;
  room.querySelectorAll('.ritem').forEach(el=>{const p=roomPos(el.dataset.id);el.style.width=(+el.dataset.s*u)+'px';el.style.left=p.x+'%';el.style.top=p.y+'%';el.style.zIndex=el.classList.contains('onwall')?2:10+Math.round(p.y*3)+Math.round((30-+el.dataset.s)*2)})};
 requestAnimationFrame(layout);const onR=()=>setTimeout(layout,120);addEventListener('resize',onR);cleanups.push(()=>removeEventListener('resize',onR));save();
 const overBox=(x,y)=>{const b=box.getBoundingClientRect();return x>b.left-10&&x<b.right+10&&y>b.top-10&&y<b.bottom+10};
 room.querySelectorAll('.ritem').forEach(el=>{const id=el.dataset.id;let sx,sy,ox,oy,moved=false,drag=false;
  el.onpointerdown=e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}const p=roomPos(id);sx=e.clientX;sy=e.clientY;ox=p.x;oy=p.y;moved=false;drag=true;el.classList.add('drag');el.style.zIndex=999};
  el.onpointermove=e=>{if(!drag)return;const r=room.getBoundingClientRect(),dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;if(!moved)return;
   const p=roomPos(id);p.x=clamp(ox+dx/r.width*100,3,97);p.y=clamp(oy+dy/r.height*100,14,100);el.style.left=p.x+'%';el.style.top=p.y+'%';box.classList.toggle('hot',id!=='me'&&id!=='bud'&&overBox(e.clientX,e.clientY))};
  el.onpointerup=el.onpointercancel=e=>{if(!drag)return;drag=false;el.classList.remove('drag');box.classList.remove('hot');
   if(!moved){el.classList.remove('wig');void el.offsetWidth;el.classList.add('wig');if(id==='me'||id==='bud'||el.classList.contains('pet'))sfx.giggle();else sfx.pop();layout();return}
   if(id!=='me'&&id!=='bud'&&overBox(e.clientX,e.clientY)){hid.push(id);save();sfx.pop();return myRoom()}
   if(!el.classList.contains('onwall')&&id!=='me'&&id!=='bud'){}save();layout()};
  el.oncontextmenu=e=>e.preventDefault()});
 box.onclick=()=>{sfx.tap();const o=overlay(`<h2>${uiPic('r-toybox','bi')} Toy box</h2><p class="note c">Drag things onto the toy box to tidy them away. Tap one to put it back in your room.</p>
   <div class="sgrid">${hid.length?hid.map(id=>`<button class="sitem have" data-id="${id}"><img src="img/r-${id}.webp" alt=""><b>${RI[id].t}</b></button>`).join(''):'<p class="empty">The toy box is empty.</p>'}</div><button class="btn" data-x>Close</button>`);
  o.querySelectorAll('.sitem').forEach(b=>b.onclick=()=>{hid.splice(hid.indexOf(b.dataset.id),1);delete S.room[b.dataset.id];save();sfx.pop();close(o);myRoom()});o.querySelector('[data-x]').onclick=()=>close(o)};
 stage.querySelector('.shopB').onclick=()=>{sfx.tap();go(shop)};
 stage.querySelector('.dressB').onclick=()=>{sfx.tap();go(wardrobe)}}

function shop(tab='room'){
 setTop('🛍️ Shop');stage.className='';setBg('shop');
 const list=tab==='room'?ROOM_ITEMS:HATS;S.affordSeen=affordN();S.shopVisit=dayKey();save();
 stage.innerHTML=`<div class="shop"><div class="shead">${purseH()}<div class="tabs stabs"><button data-t="room" class="${tab==='room'?'on':''}">🏠 My room</button><button data-t="hats" class="${tab==='hats'?'on':''}">🎩 ${buddyName()}'s hats</button></div></div>
  ${tab==='hats'?`<div class="hatprev">${buddyDressed('big')}${S.hat?'<button class="btn ghost small hatoff">Take it off</button>':''}</div>`:'<p class="note c stip">Earn pennies by playing. Tap something to buy it!</p>'}
  <div class="sgrid">${list.map(i=>{const have=owned().includes(i.id),can=i.p<=(S.pennies||0);return `<button class="sitem ${have?'have':can?'can':'dear'} ${tab==='hats'&&S.hat===i.id?'on':''}" data-id="${i.id}"><img src="img/r-${i.id}.webp" alt="" draggable="false"><b>${i.t}</b><span class="ptag">${have?(tab==='hats'?(S.hat===i.id?'Wearing':'Wear it'):'✓ Yours'):fmtP(i.p)}</span></button>`}).join('')}</div>
  <div class="row"><button class="btn ok roomB">🏠 My room</button></div></div>`;
 stage.querySelectorAll('.stabs button').forEach(b=>b.onclick=()=>{sfx.tap();shop(b.dataset.t)});
 const ho=stage.querySelector('.hatoff');if(ho)ho.onclick=()=>{S.hat='';save();sfx.tap();shop('hats')};
 stage.querySelector('.roomB').onclick=()=>{sfx.tap();go(myRoom)};
 stage.querySelectorAll('.sitem').forEach(b=>b.onclick=()=>{const id=b.dataset.id,it=tab==='room'?RI[id]:HAT[id];
  if(owned().includes(id)){if(tab==='hats'){S.hat=id;save();sfx.giggle();shop('hats')}else{sfx.tap();go(myRoom)}return}
  if(it.p>(S.pennies||0)){sfx.oops();const need=it.p-(S.pennies||0);const o=overlay(`<img class="payimg" src="img/r-${id}.webp" alt=""><h2>${it.t}</h2><p class="lead c">It costs <b>${fmtP(it.p)}</b>. You have <b>${fmtP(S.pennies||0)}</b>.</p><p class="lead c">You need <b>${fmtP(need)}</b> more. Play some games to earn pennies!</p><button class="btn ok" data-x>OK</button>`);o.querySelector('[data-x]').onclick=()=>close(o);return}
  sfx.tap();pay(it,tab)})}

/* paying: tap coins until they add up to the price */
function pay(it,tab){
 const price=it.p,paid=[],CV=[100,50,20,10,5,2,1].filter(v=>v<=price);
 const o=overlay(`<div class="pay"><img class="payimg" src="img/r-${it.id}.webp" alt=""><h2>${it.t}</h2><p class="lead c">It costs <b class="pbig">${fmtP(price)}</b></p>
  <div class="paytray"></div><div class="paytot"></div>
  <div class="paycoins">${CV.map(v=>`<button class="pc" data-v="${v}">${coinH(coin(v))}</button>`).join('')}</div>
  <div class="row"><button class="ibtn payhint" aria-label="Hint">💡</button><button class="btn ghost small" data-x>Not now</button></div></div>`,'paysheet');
 const tray=o.querySelector('.paytray'),totEl=o.querySelector('.paytot'),tot=()=>sum(paid);
 autoSay(`It costs ${price>=100?'one pound':price+'p'}. Tap the coins to pay.`);
 const draw=()=>{tray.innerHTML=paid.length?paid.map((v,i)=>`<button class="pt" data-i="${i}">${coinH(coin(v))}</button>`).join(''):'<small>Tap the coins below to pay</small>';
  totEl.innerHTML=`Paid <b>${fmtP(tot())}</b> of ${fmtP(price)}`;tray.querySelectorAll('.pt').forEach(b=>b.onclick=()=>{paid.splice(+b.dataset.i,1);sfx.tap();draw()})};draw();
 o.querySelector('.payhint').onclick=()=>{sfx.tap();const v=CV.find(x=>x<=price-tot());o.querySelectorAll('.pc').forEach(b=>b.classList.toggle('glow',+b.dataset.v===v))};
 o.querySelectorAll('.pc').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;o.querySelectorAll('.pc').forEach(x=>x.classList.remove('glow'));
  if(tot()+v>price){sfx.oops();b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');totEl.innerHTML=`Too much! That makes ${fmtP(tot()+v)}. Try a smaller coin.`;return}
  paid.push(v);sfx.pop();draw();
  if(tot()===price){record('pay',null,true);S.pennies-=price;owned().push(it.id);if(tab==='hats')S.hat=it.id;else roomPos(it.id);give('shop1');if(owned().filter(i=>RI[i]).length>=10)give('shop10');save();
   sfx.ding();setTimeout(()=>sfx.fanfare(),200);confetti(30);
   o.querySelector('.pay').innerHTML=`<img class="payimg pop" src="img/r-${it.id}.webp" alt=""><h2>It's yours!</h2><p class="lead c">${tab==='hats'?`${buddyName()} is wearing it!`:'It is in your room now. Drag it wherever you like!'}</p>`;
   autoSay("It's yours!");later(()=>{close(o);go(tab==='hats'?shop:myRoom,...(tab==='hats'?['hats']:[]))},2000)}});
 o.querySelector('[data-x]').onclick=()=>{sfx.tap();close(o)}}

/* ============ DAILY CHALLENGE (5 mixed questions a day, a sticker for a good week) ============ */
const dkey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const weekDays=()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return Array.from({length:7},(_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return dkey(x)})};
const dailyD=()=>{const D=S.daily||(S.daily={});D.done=D.done||[];D.weeks=D.weeks||[];return D};
const dailyDone=()=>dailyD().done.includes(dayKey());
function dailyGame(){
 stop={pid:'daily',lvl:0,miss:0,words:[],lang:S.cafeLang||'fr',cont:null};setBg('daily');stage.className='';
 const srcs=shuffle(['farm','market','safari','harbour','treasure']),total=5;let q=0;
 const lvFor=id=>{const pr=prog(id);let l=0;pr.forEach((s,i)=>{if(s)l=i});if(Math.random()<.4){if(l<2&&pr[l])l++;else if(l===2&&goldOpen(id))l=3}return l};
 function next(){if(q>=total)return finishDaily();const id=srcs[q],C=GEN[id](lvFor(id))(ri(1,5));C.sk=C.sk||LT;showChallenge(C,q,total,()=>{q++;next()})}
 inPlay=true;next()}
function finishDaily(){inPlay=false;const D=dailyD(),first=!D.done.includes(dayKey()),chips=[];
 if(first){D.done.push(dayKey());S.pennies=(S.pennies||0)+10;chips.push(`<span class="chip coinc">${uiPic('r-coin2')}+10p</span>`)}
 const wk=weekDays(),n=wk.filter(k=>D.done.includes(k)).length;let newWeek=false;
 if(n>=5&&!D.weeks.includes(wk[0])){D.weeks.push(wk[0]);newWeek=true;chips.push(`<span class="chip">${uiPic(WEEK_STICKERS[(D.weeks.length-1)%WEEK_STICKERS.length])}Super week sticker!</span>`)}
 {const sc=shopChip();if(sc)chips.push(sc)}const nb=[];const g=id=>{if(give(id))nb.push(BADGES.find(b=>b.id===id))};if(D.done.length>=7)g('daily7');if(newWeek)g('week1');nb.forEach(b=>chips.push(`<span class="chip badge">${b.e} ${b.t}</span>`));save();
 setTop('⭐ Daily challenge');stage.className='';setBg('daily');
 stage.innerHTML=`<div class="results"><div class="bigstars"><span class="on">⭐</span></div><h1>Challenge done!</h1>
  <div class="week">${['M','T','W','T','F','S','S'].map((d,i)=>`<div class="wd ${D.done.includes(wk[i])?'on':''} ${wk[i]===dayKey()?'today':''}"><i>${D.done.includes(wk[i])?'⭐':''}</i><small>${d}</small></div>`).join('')}</div>
  <p class="lead">${n>=5?'Super week! Well done!':`Do ${5-n} more ${5-n===1?'day':'days'} this week for a special sticker!`}</p>
  <div class="chips">${chips.join('')}</div><div class="row"><button class="btn ok mapb">🗺️ Map</button></div></div>`;
 confetti(40);sfx.fanfare();autoSay(`Challenge done, ${NAME}!`);
 stage.querySelector('.mapb').onclick=()=>{sfx.tap();go(mapScreen)}}

/* ============ BONUS WORDS (optional French / Spanish / Irish) ============ */
function bonusItem(id){return WORD[id]||numItem(+id.replace('num-',''))}
function bonusWords(P){
 const L=S.bonus;if(!L||L==='off'||!LANGS[L])return '';
 let pool=(P.bonus?P.bonus.flatMap(t=>topicItems(t)):W).filter(w=>w[L]);
 const used=stop.words.map(id=>WORD[id]).filter(w=>w&&w[L]);
 const have=new Set(S.words[L]||[]);
 const pick=[...shuffle(used.filter(w=>!have.has(w.id))),...shuffle(pool.filter(w=>!have.has(w.id))),...shuffle(pool)].filter((w,i,a)=>a.findIndex(x=>x.id===w.id)===i).slice(0,3);
 S.words[L]=[...new Set([...(S.words[L]||[]),...pick.map(w=>w.id)])];save();
 if(Object.values(S.words).reduce((a,x)=>a+x.length,0)>=10)give('words10');
 return `<div class="bonus"><b>${LANGS[L].flag} Bonus words in ${LANGS[L].en}</b><div class="bws">${pick.map(w=>`<button class="bw" data-id="${w.id}">${pic(w,'bwp')}<b>${w[L]}</b><small>${w.en}</small><i>🔊</i></button>`).join('')}</div></div>`}

/* ============ STICKER BOOK ============ */
function book(tab='stickers'){
 setTop('📒 My Sticker Book');
 const tabs=[['stickers','Stickers'],['passport','Passport'],['badges','Badges'],['buddies','Buddies'],['words','Words'],['art','Drawings']];
 let body='';
 if(tab==='stickers')body=`<h3 class="bh">${uiPic('gift','bi')} Surprise stickers <small class="cnt">${(S.gifts||[]).length}</small></h3><div class="stk">${(S.gifts||[]).length?S.gifts.map(id=>`<div class="sticker">${uiPic(id)}</div>`).join(''):''}<div class="sticker off"><span class="qm">🎁</span><small>One a day!</small></div></div>`+PLACES.map(p=>`<h3 class="bh">${uiPic(p.icon,'bi')} ${p.t}</h3><div class="stk">${p.stickers.map((s,l)=>{const got=S.stickers.includes(`${p.id}-${l}`);return `<div class="sticker ${got?'':'off'}">${uiPic(s)}<small>Level ${l+1}</small></div>`}).join('')}</div>`).join('');
 if(tab==='stickers'){const gp=PLACES.filter(p=>p.id!=='story'&&p.id!=='cafe').map(p=>[p.id,p.t,p.icon]).concat(CAFE_LANGS.map(L=>['cafe-'+L,'Café: '+LANGS[L].en,'ice-cream']));
  body=`<h3 class="bh">🏆 Gold trophies <small class="cnt">${goldCount()} of ${GOLD_MAX}</small></h3><div class="stk">${gp.map(([k,t,ic])=>`<div class="sticker ${goldOf(k)?'gold':'off'}">${goldOf(k)?'<span class="gt">🏆</span>':uiPic(ic)}<small>${t}</small></div>`).join('')}</div>`+
  `<h3 class="bh">${uiPic('medal','bi')} Super week stickers <small class="cnt">${dailyD().weeks.length}</small></h3><div class="stk">${dailyD().weeks.map((w,i)=>`<div class="sticker">${uiPic(WEEK_STICKERS[i%WEEK_STICKERS.length])}</div>`).join('')}<div class="sticker off"><span class="qm">⭐</span><small>5 daily challenges in a week</small></div></div>`+body}
 if(tab==='stickers')body+=`<h3 class="bh">${uiPic('book','bi')} Story endings</h3>`+STORIES.map(st=>{const ends=Object.entries(st.pages).filter(([k,p])=>p.end);return `<div class="stk">${ends.map(([k,p])=>{const got=storyEnds(st.id).includes(k);return `<div class="sticker ${got?'':'off'}">${uiPic(p.sticker)}<small>${got?p.end:'?'}</small></div>`}).join('')}</div>`}).join('');
 if(tab==='passport')body=`<p class="lead c">Serve customers in the World Café to collect stamps!</p>`+CAFE_LANGS.map(L=>`<h3 class="bh">${langFlag(L)} ${LANGS[L].en}</h3><div class="stk">${[0,1,2].map(l=>{const st=cafeProg(L)[l];return `<div class="sticker pstamp ${st?'':'off'}"><span class="ps">${st?'★'.repeat(st):'?'}</span><small>${['Menu','Numbers','Big orders'][l]}</small></div>`}).join('')}</div>`).join('');
 if(tab==='badges')body=`<div class="grid">${BADGES.map(b=>`<div class="award ${S.badges.includes(b.id)?'':'off'}"><div class="se">${b.e}</div>${b.t}<small>${b.d}</small></div>`).join('')}</div>`;
 if(tab==='buddies')body=`<p class="lead c">Earn stars to unlock more buddies. Tap one to take it on your adventure!</p><div class="buddies">${BUDDIES.map(b=>{const open=buddyOpen(b.id);return `<button data-b="${b.id}" class="${open?'':'locked'} ${S.buddy===b.id?'sel':''}">${imgTag(`art/buddy-${b.id}.png`,`img/${b.img}.webp`)}${open?'':`<span class="lk">🔒 ⭐${BUDDY_STARS[b.id]}</span>`}</button>`}).join('')}</div>`;
 if(tab==='words'){const langs=Object.keys(S.words).filter(l=>S.words[l]&&S.words[l].length);
  body=langs.length?langs.map(l=>`<h3 class="bh">${LANGS[l].flag} ${LANGS[l].en}</h3><div class="wbook">${S.words[l].map(id=>{const w=bonusItem(id);return `<button class="wb" data-id="${id}" data-l="${l}">${pic(w,'wpic')}<b>${w[l]}</b><small>${w.en}</small></button>`}).join('')}</div>`).join('')
  :`<p class="empty">Words from the World Café appear here.</p>`}
 if(tab==='art')body=S.drawings.length?`<div class="grid gal">${S.drawings.map((d,i)=>`<img src="${d.url}" data-i="${i}" alt="Drawing ${i+1}">`).join('')}</div>`:`<p class="empty">No drawings yet! Visit the 🎨 Art Room on the map.</p>`;
 stage.innerHTML=`<div class="tabs">${tabs.map(([k,v])=>`<button data-t="${k}" class="${k===tab?'on':''}">${v}</button>`).join('')}</div><div class="bookbody">${body}</div>`;
 stage.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{sfx.tap();book(b.dataset.t)});
 stage.querySelectorAll('.buddies button').forEach(b=>b.onclick=()=>{if(b.classList.contains('locked')){sfx.oops();return}S.buddy=b.dataset.b;save();sfx.giggle();book('buddies')});
 stage.querySelectorAll('.wb').forEach(b=>b.onclick=()=>sayItem(bonusItem(b.dataset.id),b.dataset.l));
 stage.querySelectorAll('.gal img').forEach(im=>im.onclick=()=>{const i=+im.dataset.i;
  const o=overlay(`<img src="${S.drawings[i].url}" style="width:100%;border-radius:16px"><div class="row"><button class="btn ghost small del">🗑️ Delete</button><button class="btn small" data-x>Close</button></div>`);
  const del=o.querySelector('.del');del.onclick=()=>{if(del.dataset.armed){S.drawings.splice(i,1);save();close(o);book('art')}else{del.dataset.armed=1;del.textContent='Tap again to delete'}};
  o.querySelector('[data-x]').onclick=()=>close(o)})}

/* ============ ART ROOM ============ */
function studio(){
 setTop('🎨 Art Room');stage.className='fit';setBg(null);
 const COLS=W.filter(w=>w.t==='colours'),STAMPS=W.filter(w=>w.cls);
 stage.innerHTML=`<div class="studio"><div class="srow"><div class="cname"></div><button class="btn small idea">💡 Idea</button></div>
  <div class="canvasWrap"><canvas id="cv"></canvas><div class="ideaTag"></div></div>
  <div><div class="pal">${COLS.map((c,i)=>`<button class="sw ${i?'':'on'}" data-i="${i}" style="background:${c.hex}"></button>`).join('')}</div>
  <div class="tl"><button class="ibtn sz" data-s="5">•</button><button class="ibtn sz on" data-s="12">●</button><button class="ibtn sz" data-s="26" style="font-size:2rem">●</button><button class="ibtn stB">🐾</button><button class="ibtn erB">🧽</button><button class="ibtn unB">↩️</button><button class="ibtn clB">🗑️</button><button class="btn small ok svB">💾 Save</button></div></div></div>`;
 const cv=$('#cv'),ctx=cv.getContext('2d'),wrap=cv.parentElement,cname=stage.querySelector('.cname'),tag=stage.querySelector('.ideaTag');
 let colour=COLS[0].hex,size=12,mode='pen',stampImg=null,drawing=false,lastP=null,hist=[],Wd=0,Ht=0;
 function fit(){const r=wrap.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(devicePixelRatio||1,2);
  const tmp=document.createElement('canvas');tmp.width=cv.width;tmp.height=cv.height;if(cv.width)tmp.getContext('2d').drawImage(cv,0,0);
  Wd=r.width;Ht=r.height;cv.width=Wd*dpr;cv.height=Ht*dpr;cv.style.width=Wd+'px';cv.style.height=Ht+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,Wd,Ht);if(tmp.width)ctx.drawImage(tmp,0,0,tmp.width,tmp.height,0,0,Wd,Ht);hist=[]}
 requestAnimationFrame(fit);const onR=()=>setTimeout(fit,150);addEventListener('resize',onR);cleanups.push(()=>removeEventListener('resize',onR));
 const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 const pushH=()=>{try{hist.push(ctx.getImageData(0,0,cv.width,cv.height));if(hist.length>8)hist.shift()}catch(e){}};
 cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}pushH();const p=pos(e);
  if(mode==='stamp'&&stampImg){const s=size*4+40;try{ctx.drawImage(stampImg,p.x-s/2,p.y-s/2,s,s)}catch(_){}sfx.pop();return}
  drawing=true;lastP=p;ctx.fillStyle=mode==='eraser'?'#fff':colour;ctx.beginPath();ctx.arc(p.x,p.y,size/2,0,Math.PI*2);ctx.fill()};
 cv.onpointermove=e=>{if(!drawing)return;const p=pos(e);ctx.strokeStyle=mode==='eraser'?'#fff':colour;ctx.lineWidth=mode==='eraser'?size*2:size;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(lastP.x,lastP.y);ctx.lineTo(p.x,p.y);ctx.stroke();lastP=p};
 cv.onpointerup=cv.onpointercancel=()=>drawing=false;
 const setMode=m=>{mode=m;stage.querySelector('.erB').classList.toggle('on',m==='eraser');stage.querySelector('.stB').classList.toggle('on',m==='stamp')};
 stage.querySelectorAll('.sw').forEach(s=>s.onclick=()=>{const c=COLS[+s.dataset.i];colour=c.hex;setMode('pen');stage.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on',x===s));cname.textContent=c.en;sfx.tap()});
 stage.querySelectorAll('.sz').forEach(s=>s.onclick=()=>{size=+s.dataset.s;stage.querySelectorAll('.sz').forEach(x=>x.classList.toggle('on',x===s));sfx.tap()});
 stage.querySelector('.erB').onclick=()=>{setMode(mode==='eraser'?'pen':'eraser');sfx.tap()};
 stage.querySelector('.unB').onclick=()=>{const h=hist.pop();if(h){ctx.putImageData(h,0,0);sfx.tap()}};
 const clB=stage.querySelector('.clB');let armT;
 clB.onclick=()=>{if(clB.classList.contains('armed')){clearTimeout(armT);clB.classList.remove('armed');pushH();ctx.fillStyle='#fff';ctx.fillRect(0,0,Wd,Ht);tag.textContent='';sfx.pop()}else{clB.classList.add('armed');cname.textContent='Tap 🗑️ again to clear';armT=setTimeout(()=>{clB.classList.remove('armed');cname.textContent=''},2500)}};
 stage.querySelector('.stB').onclick=()=>{
  const o=overlay(`<h2>Pick a stamp</h2><div class="stampgrid">${STAMPS.map((a,i)=>`<button data-i="${i}">${uiPic(a.id)}</button>`).join('')}</div><button class="btn ghost small" data-x>Close</button>`);
  o.querySelectorAll('.stampgrid button').forEach(b=>b.onclick=()=>{const a=STAMPS[+b.dataset.i];stampImg=new Image();stampImg.src=`img/${a.id}.webp`;setMode('stamp');close(o);cname.textContent=a.en});
  o.querySelector('[data-x]').onclick=()=>close(o)};
 stage.querySelector('.idea').onclick=()=>{const a=rnd(STAMPS);tag.innerHTML=`💡 Draw a ${a.en}! ${uiPic(a.id,'ic')}`};
 stage.querySelector('.svB').onclick=()=>{const out=document.createElement('canvas'),w=Math.min(640,cv.width);out.width=w;out.height=Math.round(cv.height*w/cv.width);
  out.getContext('2d').drawImage(cv,0,0,out.width,out.height);S.drawings.push({url:out.toDataURL('image/jpeg',.75),t:Date.now()});while(S.drawings.length>12)S.drawings.shift();save();
  give('artist');sfx.fanfare();cname.textContent='Saved to your sticker book! 📒'}}

/* ============ GROWN-UPS ============ */
function grownups(){loadVoices();
 const seg=(k,opts)=>`<div class="seg">${opts.map(([v,n])=>`<button data-k="${k}" data-v="${v}" class="${String(S[k])===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
 const inst=isInstalled(),ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const o=overlay(`<h2>Grown-ups' corner</h2>
  <button class="btn ok wide prg">📊 How ${NAME} is doing</button>
  <div class="set"><b>Keep progress safe</b>${inst?`<p class="note">✅ Installed on the home screen, so progress is kept.</p>`:`<p class="note">${ios?`Tap Safari's <b>Share</b> button ⬆️ then <b>Add to Home Screen</b>. Open the game from that icon from now on. Safari can otherwise clear the stars and stickers if the game isn't played for a week or so.`:`Add the game to the home screen so progress is kept: tap Chrome's <b>⋮</b> menu, then <b>Add to Home screen</b> or <b>Install app</b>.`}</p>${deferredInstall?'<div class="row" style="justify-content:flex-start"><button class="btn small ok instB">📲 Install now</button></div>':''}`}
   <p class="note">A save code is a backup of stars, stickers and progress (not drawings). Keep it in your notes and paste it back if anything is ever lost, or to move to another phone.</p>
   <div class="row" style="justify-content:flex-start"><button class="btn small cpB">📋 Copy save code</button><button class="btn small ghost rsB">♻️ Use a save code</button></div><div class="codeBox"></div></div>
  
  <div class="set"><b>Read questions aloud</b><p class="note">Off = quieter. She can still tap 🔊 to hear any question.</p>${seg('voice',[[true,'On'],[false,'Off']])}</div>
  <div class="set"><b>Speaking speed</b>${seg('rate',[[.75,'Slow'],[.85,'Steady'],[1,'Normal']])}</div>
  <div class="set"><b>Sound effects</b>${seg('sound',[[true,'On'],[false,'Off']])}</div>
  <div class="set"><b>Music</b>${seg('music',[[true,'On'],[false,'Off']])}</div>
  <div class="set"><b>Unlock every place</b><p class="note">For trying the game out. Turn off again for ${NAME}.</p>${seg('unlockAll',[[false,'Off'],[true,'On']])}</div>
  <div class="set"><b>Voices on this phone</b><p class="note">English: ${voiceFor('en')?voiceFor('en').name:'not found'}${S.bonus==='fr'?` · French: ${voiceFor('fr')?voiceFor('fr').name:'not found'}`:''}${S.bonus==='es'?` · Spanish: ${voiceFor('es')?voiceFor('es').name:'not found'}`:''}</p></div>
  <div class="set"><b>Progress</b> ⭐ ${totalStars()} of ${MAX_STARS} · ${S.stickers.length} stickers<div class="row" style="justify-content:flex-start"><button class="btn small danger rst">Start again from the beginning</button></div></div>
  <p class="credit">${CREDITS.join('<br>')}</p><button class="btn" data-x>Done</button>`);
 o.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;let v=b.dataset.v;v=v==='true'?true:v==='false'?false:isNaN(+v)?v:+v;S[k]=v;save();
  o.querySelectorAll(`.seg button[data-k="${k}"]`).forEach(x=>x.classList.toggle('on',x===b));sfx.tap();
  if(k==='music'){if(v)startMusic();else stopMusic()}if(k==='rate')say('This is how fast I talk.')});
 o.querySelector('.prg').onclick=()=>{sfx.tap();close(o);go(progressScreen)};
 const ib=o.querySelector('.instB');if(ib)ib.onclick=async()=>{try{deferredInstall.prompt();await deferredInstall.userChoice}catch(e){}deferredInstall=null;ib.remove()};
 const box=o.querySelector('.codeBox');
 o.querySelector('.cpB').onclick=async()=>{sfx.tap();const code=await makeCode();box.innerHTML=`<textarea readonly rows="3">${code}</textarea><p class="note cpd"></p>`;const ta=box.querySelector('textarea');ta.select();
  let ok=false;try{await navigator.clipboard.writeText(code);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(_){}}box.querySelector('.cpd').textContent=ok?'✅ Copied. Paste it into Notes or a message to yourself.':'Press and hold the code above to copy it.'};
 o.querySelector('.rsB').onclick=()=>{sfx.tap();box.innerHTML=`<textarea rows="3" placeholder="Paste the save code here"></textarea><div class="row" style="justify-content:flex-start"><button class="btn small ok useB">Restore</button></div><p class="note rmsg"></p>`;
  const ub=box.querySelector('.useB'),msg=box.querySelector('.rmsg');ub.onclick=async()=>{const d=await readCode(box.querySelector('textarea').value);
   if(!d){msg.textContent="That code didn't work. Check it was copied in full.";return}
   if(!ub.dataset.armed){ub.dataset.armed=1;ub.textContent=`Tap again: replace with ⭐ ${starsIn(d)} of ${MAX_STARS}`;return}
   const keep=S.drawings;S=Object.assign(def(),d);S.drawings=keep;save();close(o);go(S.buddy?mapScreen:chooseBuddy)}};
 const rst=o.querySelector('.rst');rst.onclick=()=>{if(rst.dataset.armed){const keep=S.drawings;try{localStorage.removeItem(STORE)}catch(e){}S=def();S.drawings=keep;save();close(o);go(chooseBuddy)}else{rst.dataset.armed=1;rst.textContent='Tap again – this wipes all stars and stickers'}};
 o.querySelector('[data-x]').onclick=()=>{close(o);go(mapScreen)}}

/* ============ KEEPING PROGRESS SAFE ============ */
const isInstalled=()=>{try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}catch(e){return false}};
let deferredInstall=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
const b64=u8=>{let s='';u8.forEach(b=>s+=String.fromCharCode(b));return btoa(s)},unb64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function pipe(u8,Stream){const st=new Blob([u8]).stream().pipeThrough(new Stream('deflate-raw'));return new Uint8Array(await new Response(st).arrayBuffer())}
async function makeCode(){const d=Object.assign({},S);delete d.drawings;delete d.recent;const raw=new TextEncoder().encode(JSON.stringify(d));
 try{if(window.CompressionStream)return 'CJ2-'+b64(await pipe(raw,CompressionStream))}catch(e){}return 'CJ1-'+b64(raw)}
async function readCode(t){try{t=String(t).replace(/\s+/g,'');const m=t.match(/CJ([12])-([A-Za-z0-9+/=]+)/);if(!m)return null;let u8=unb64(m[2]);
 if(m[1]==='2')u8=await pipe(u8,DecompressionStream);const d=JSON.parse(new TextDecoder().decode(u8));return d&&typeof d==='object'&&d.prog?d:null}catch(e){return null}}
const starsIn=d=>Object.values(d.prog||{}).flat().concat(Object.values(d.gold||{})).reduce((a,b)=>a+(b||0),0);

/* ============ GROWN-UPS: HOW SHE'S DOING ============ */
const SKILLS={
 'Reading and phonics':{read:'Reading words',listen:'Hearing a word and finding it',sound:'First sounds',missing:'Missing sounds',nsounds:'Counting sounds',build:'Building words from sounds',rhyme:'Rhymes',alien:'Real or alien words',sentence:'Reading sentences',tricky:'Tricky words',bword:'Spotting words (Trampoline Park)',bdig1:'Special friends sh, ch, th… (Trampoline Park)',bdig2:'Set 2 sounds ay, ee, igh… (Trampoline Park)',btri:'Trigraphs igh, air, tch… (Trampoline Park)',bgold:'Orange and Yellow sounds (Trampoline Park gold)'},
 'Maths':{count:'Counting objects',more:'More, fewer and bigger numbers',after:'Numbers before and after',add:'Adding',bnum:'Numbers to 20 (Trampoline Park)',badd:'Adding (Trampoline Park)',bonds:'Number bonds to 10',take:'Taking away',double:'Doubling',half:'Halving',coin:'Knowing coins',howmuch:'Counting money',shop:'Adding prices',change:'Working out change',shop3:'Adding three prices',pay:'Paying with coins (shop)',month:'Months of the year',shape:'Shapes',skip:'Counting in 2s, 5s and 10s',time:'Telling the time',clock:"Telling the time (Aidan's bedtime)",day:'Days of the week'},
 'Animals and science':{guess:'Guess My Animal (asking good questions)',find:'Reading animal names',group3:'Mammals, birds and fish',group:'Animal groups',odd:'Odd one out',diet:'What animals eat',legs:'Counting legs',legs2:'Adding legs together'},
 'Places and flags':{ukflag:'UK and Ireland flags',capital:'Capital cities',capcountry:'Matching capitals to countries',flag:'World flags',name:'Naming countries',continent:'Continents',wcap:'World capital cities'},
 'Memory':{memory:'Copying dance moves (Theatre)'},
 'Languages (World Café)':{'cafe-fr':'French orders','cafe-es':'Spanish orders','cafe-ga':'Irish orders'}};
function progressScreen(){
 setTop(`How ${NAME} is doing`);stage.className='';setBg(null);
 const st=S.stats||{},it=S.items||{};
 const bar=(r,t)=>{const pc=t?Math.round(r/t*100):0;return `<div class="pbar"><i style="width:${pc}%;background:${pc>=80?'#43a047':pc>=55?'#ffb300':'#ef6c00'}"></i></div><small>${r} of ${t} first time</small>`};
 let areas='';
 for(const [area,sk] of Object.entries(SKILLS)){const rows=Object.entries(sk).filter(([k])=>st[k]&&st[k][1]).map(([k,label])=>`<div class="prow"><span>${label}</span>${bar(st[k][0],st[k][1])}</div>`).join('');
  if(rows)areas+=`<h3 class="bh">${area}</h3><div class="pcard">${rows}</div>`}
 const words=Object.entries(it).filter(([w,a])=>a[1]>=2);
 const tricky=words.filter(([w,a])=>a[0]/a[1]<.6).sort((x,y)=>(x[1][0]/x[1][1])-(y[1][0]/y[1][1])).slice(0,24);
 const known=words.filter(([w,a])=>a[0]>=2&&a[0]/a[1]>=.8).map(([w])=>w);
 const total=Object.values(st).reduce((a,x)=>a+x[1],0),first=S.days&&S.days[0];
 stage.innerHTML=`<div class="prog">
  <div class="pcard sum"><div><b>⭐ ${totalStars()}</b><small>of ${MAX_STARS} stars</small></div><div><b>📅 ${(S.days||[]).length}</b><small>days played</small></div><div><b>✏️ ${total}</b><small>questions</small></div><div><b>🏆 ${goldCount()}</b><small>gold trophies</small></div><div><b>📅 ${dailyD().done.length}</b><small>daily challenges</small></div></div>
  ${total?'':`<p class="empty">Nothing yet. This fills in as ${NAME} plays.</p>`}
  ${tricky.length?`<h3 class="bh">Words to practise</h3><p class="note">Words ${NAME} has found hard more than once. Great ones to read together.</p><div class="wchips">${tricky.map(([w])=>`<span>${w}</span>`).join('')}</div>`:''}
  ${known.length?`<h3 class="bh">Words ${NAME} knows</h3><div class="wchips good">${known.slice(0,40).map(w=>`<span>${w}</span>`).join('')}</div>`:''}
  ${areas}
  <p class="note c">"First time" means right with no wrong taps and no hint.${first?` Playing since ${new Date(first).toLocaleDateString('en-GB',{day:'numeric',month:'long'})}.`:''}</p>
  <div class="row"><button class="btn ok mapb">🗺️ Back to the map</button></div></div>`;
 stage.querySelector('.mapb').onclick=()=>{sfx.tap();go(mapScreen)}}

/* ============ START SCREEN ============ */
function preloadAll(onProgress){
 const b=buddyObj();
 const list=[...IMG_FILES.map(i=>`img/${i}.webp`),'art/caoimhe.png',...OUTFITS.map(o=>o.art),'art/bg-sky.jpg','art/bg-lapland.jpg','art/bg-room.jpg','art/bg-shop.jpg','art/bg-daily.jpg','art/aidan.png','art/aidan-happy.png','art/aidan-sleep.png',`art/buddy-${b.id}.png`,...PLACES.map(p=>`art/bg-${p.bg}.jpg`),...FLAG_FILES.map(f=>`flags/${f}.svg`),...SHOP_FILES.map(f=>`img/${f}.webp`)];
 let n=0;const keep=[];
 return Promise.all(list.map(u=>new Promise(res=>{const im=new Image();keep.push(im);let t;
  const fin=()=>{clearTimeout(t);n++;onProgress(n/list.length);res()};
  im.onload=()=>{(im.decode?im.decode().catch(()=>{}):Promise.resolve()).then(fin)};im.onerror=fin;t=setTimeout(fin,15000);im.src=u})))
  .then(()=>{window._keepImgs=keep})}
function startScreen(){
 const sp=document.createElement('div');sp.id='splash';
 sp.innerHTML=`<div class="spin">${imgTag('art/caoimhe.png','img/passport.webp','sp-pass')}<h1>${NAME}'s<br>Adventure</h1><p class="sp-sub">Packing your suitcase…</p><div class="sp-bar"><i></i></div><button class="btn ok sp-go" hidden>▶ Tap to start</button>${inSeason()?'<button class="btn sp-lap" hidden>🎄 Lapland</button>':''}</div>${!isInstalled()&&matchMedia('(pointer:coarse)').matches?'<p class="sp-note">Grown-ups: add this game to your home screen so her stars are kept safe.</p>':''}`;
 document.body.appendChild(sp);
 const bar=sp.querySelector('.sp-bar i'),go2=sp.querySelector('.sp-go'),sub=sp.querySelector('.sp-sub');
 let shown=false;const show=()=>{if(shown)return;shown=true;bar.style.width='100%';sub.textContent=S.buddy?`Welcome back, ${NAME}!`:'Ready for an adventure?';go2.hidden=false;const lb=sp.querySelector('.sp-lap');if(lb)lb.hidden=false;sp.querySelector('.sp-bar').classList.add('done')};
 preloadAll(p=>{bar.style.width=Math.round(p*100)+'%'}).then(show);setTimeout(show,20000);
 go2.onclick=()=>{ac();try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}
  startMusic();sfx.fanfare();sp.classList.add('out');setTimeout(()=>sp.remove(),450);go(S.buddy?mapScreen:chooseBuddy)};
 const lb=sp.querySelector('.sp-lap');if(lb)lb.onclick=()=>{ac();try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}
  startMusic();sfx.ding();sp.classList.add('out');setTimeout(()=>sp.remove(),450);go(lapland)}}

/* ============ BOOT ============ */
addEventListener('popstate',()=>{if(popSkip){popSkip=false;return}const o=document.querySelector('.overlay');if(o){o.remove();try{history.pushState({sub:1},'')}catch(e){}return}go(S.buddy?mapScreen:chooseBuddy)});
/* tablets (iPad): scale the whole game up so it fills the screen like it does on a phone */
function fitScreen(){const W=innerWidth,H=innerHeight;let s=1;const b=document.body.style;
 if(s===1){b.transform=b.width=b.height=b.marginLeft=b.maxWidth=b.transformOrigin='';document.documentElement.classList.remove('scaled');document.documentElement.style.setProperty('--vw','1vw');document.documentElement.style.setProperty('--vh','1vh');return}
 const w=Math.min(1000,W/s);b.transformOrigin='0 0';b.transform=`scale(${s})`;b.width=w+'px';b.maxWidth='none';b.height=(H/s)+'px';b.marginLeft=((W-w*s)/2)+'px';document.documentElement.classList.add('scaled');document.documentElement.style.setProperty('--vw',(W/s/100)+'px');document.documentElement.style.setProperty('--vh',(H/s/100)+'px')}
addEventListener('resize',()=>requestAnimationFrame(fitScreen));addEventListener('orientationchange',()=>setTimeout(fitScreen,200));
document.addEventListener('visibilitychange',()=>{if(!document.hidden){try{stopSpeech()}catch(e){}try{speechSynthesis.cancel();speechSynthesis.resume()}catch(e){}setTimeout(keepAlive,300)}});
addEventListener('pageshow',()=>{try{stopSpeech()}catch(e){}});
(function boot(){fitScreen();{const s=document.createElement('div');s.id='lapsky';document.body.prepend(s)}S.bonus='off';if(!S.voiceV3){S.voice=false;S.voiceV3=1;save()}
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}
 const today=new Date().toISOString().slice(0,10);if(!S.days.includes(today)){S.days.push(today);if(S.days.length>60)S.days=S.days.slice(-60);save()}
 if(S.days.length>=3)give('days3');
 ['touchend','click'].forEach(ev=>document.addEventListener(ev,()=>{if(!speaking())ac();if(S.music&&!MP.on&&$('#splash')===null)startMusic()},true));
 startScreen();
 if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(()=>{})}
})();
