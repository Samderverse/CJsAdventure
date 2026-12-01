'use strict';
/* =====================================================================
   Caoimhe's Passport – full release · by Samderverse
   ===================================================================== */
/* ============ STATE ============ */
const STORE='caoimhe-passport-v1';
const def=()=>({buddy:null,stars:0,awards:[],stamps:{},counts:{},drawings:[],sound:true,music:true,explain:true,rate:.85,days:[],lastLang:'fr',m:{},seen:{},safariDone:{}});
let S=(()=>{try{const s=JSON.parse(localStorage.getItem(STORE));if(s)return Object.assign(def(),s)}catch(e){}return def()})();
(function migrate(){const map={'🦊':'fox','🐧':'penguin','🐱':'cat','🐰':'rabbit','🦄':'unicorn','🐼':'panda','🐨':'koala','🐶':'dog'};if(S.buddy&&map[S.buddy])S.buddy=map[S.buddy]})();
function save(){try{localStorage.setItem(STORE,JSON.stringify(S))}catch(e){if(S.drawings.length>1){S.drawings.shift();save()}}}

/* ============ HELPERS ============ */
const $=s=>document.querySelector(s);
const stage=$('#stage');
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const T=x=>typeof x==='string'?x:x.t;
const EN=x=>typeof x==='string'?'':(x.en||'');
let session=0,cleanups=[],helpFn=null;
function go(fn,...args){session++;cleanups.forEach(f=>{try{f()}catch(e){}});cleanups=[];helpFn=null;stopSpeech();stopClip();
 stage.className='';stage.scrollTop=0;setBg(null);hideDock();eng(null);document.querySelectorAll('.overlay').forEach(o=>{if(!o.classList.contains('keep'))o.remove()});fn(...args)}
const later=(fn,ms)=>{const my=session;setTimeout(()=>{if(my===session)fn()},ms)};
const isBirthday=()=>{const d=new Date();return d.getMonth()===11&&d.getDate()===8};
const strip=(w,l)=>l==='fr'?w.replace(/^(le |la |les |l')/,''):l==='es'?w.replace(/^(el |la |los |las )/,''):w;

/* ============ PICTURES (Sam's art first, then the 3D set) ============
   Every 3D picture is loaded once on the start screen, so games never
   wait for a picture. Art in ART_FILES (data.js) is used straight away;
   any other art/words/<id>.png Sam uploads is found quietly in the
   background and swapped in. */
const IMGS=["food","abc","ant","apple","b-koala","b-panda","b-unicorn","baby-brother","balloon","banana","bath","bear","bee","book","bottle","bread","bulb","butterfly","cake","cards","cartwheel","cat","cheese","chicken","clap","coffee","cow","crab","crocodile","croissant","cupcake","dad","dance","dinosaur","dog","dolphin","duck","eagle","elephant","fish","fox","frog","gift","giraffe","globe","goat","goodbye","grandad","grandma","heart","hello","horse","ice-cream","jump","ladybird","learn","lion","lizard","medal","microscope","milk","monkey","mouse","mum","music","no","octopus","owl","palette","parrot","passport","penguin","pig","please","rabbit","shark","sheep","sing","sister","sleep","snail","snake","sock","sparkles","spider","spin","star","swan","teddy","thank-you","theatre","tiger","trophy","tropical-fish","turtle","water","wave","whale","yes","zebra"];
const ARTSET=new Set(typeof ART_FILES!=='undefined'?ART_FILES:[]);
const PROBE=(()=>{try{const p=JSON.parse(localStorage.getItem('cp-art-probe')||'{}');return p.d===String(Math.floor(Date.now()/6048e5))?p:{d:String(Math.floor(Date.now()/6048e5)),r:{}}}catch(e){return{d:String(Math.floor(Date.now()/6048e5)),r:{}}}})();
const artOK=a=>ARTSET.has(a)||PROBE.r[a]===1;
const probeQ=[];let probing=false;
function probeArt(a){if(PROBE.r[a]!==undefined||probeQ.includes(a))return;probeQ.push(a);if(!probing)setTimeout(probeRun,2500)}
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
  BUS={comp,sfx:sfxBus,music:musicBus}}catch(e){}}
 if(AC&&AC.state!=='running'){try{AC.resume()}catch(e){}}
 return AC}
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
const MUSIC_VOL=.15,MUSIC_DUCK=.045,XFADE=3;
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
document.addEventListener('pointerdown',()=>{ac();if(S.music&&!MP.on)startMusic()},true);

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
 let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(job.t);SQ.cur=null;duck(false);
  setTimeout(()=>{SQ.keep=SQ.keep.filter(u=>u!==job.u)},1000);if(job.last)job.res();sqNext()};
 try{const u=new SpeechSynthesisUtterance(job.text);const v=voiceFor(job.code);
  if(v)u.voice=v;u.lang=v?v.lang:({fr:'fr-FR',es:'es-ES',en:'en-GB',ie:'en-IE'}[job.code]);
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
function confetti(n=50){const cols=['#ff6fa8','#ffd54f','#4fc3f7','#81c784','#ba68c8','#ff8a65'];for(let i=0;i<n;i++){const c=document.createElement('div');c.className='cf';c.style.left=Math.random()*100+'vw';c.style.background=rnd(cols);c.style.animationDuration=(1.6+Math.random()*1.4)+'s';c.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),3600)}}
function floatPlus(el){const r=el?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0};const d=document.createElement('div');d.className='plus';d.textContent='+1 ⭐';d.style.left=(r.left+r.width/2-34)+'px';d.style.top=r.top+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1000)}
function bubble(text){const d=document.createElement('div');d.className='praise';d.textContent=text;document.body.appendChild(d);setTimeout(()=>d.remove(),1300)}
/* English helper bar for foreign-language games */
function eng(html){let e=$('#eng');if(!e){e=document.createElement('div');e.id='eng';document.body.appendChild(e)}if(!html){e.classList.remove('show');document.body.classList.remove('hasEng');return}document.body.classList.add('hasEng');e.innerHTML=`<span class="ef">🇬🇧 In English</span><span class="e1">${html}</span><span class="e2"></span>`;e.classList.add('show')}
function engPraise(html){const e=$('#eng');if(e&&e.classList.contains('show'))e.querySelector('.e2').innerHTML=html}
const engPair=(f,e)=>`<b>${f}</b> = ${e}`;
function praise(lang,opts={}){const p=rnd(LANGS[lang].praise);bubble(T(p)+(EN(p)?` (${EN(p)})`:''));if(EN(p)&&lang!=='en')engPraise(engPair(T(p),EN(p)));return sayPhrase(p,lang,opts)}
function overlay(html,cls=''){const o=document.createElement('div');o.className='overlay';o.innerHTML=`<div class="sheet ${cls}">${html}</div>`;document.body.appendChild(o);return o}
const close=o=>o&&o.remove();
const dots=(q,t)=>`<div class="dots">${Array.from({length:t},(_,i)=>`<i class="${i<q?'on':i===q?'cur':''}"></i>`).join('')}</div>`;
/* buddy dock – the buddy explains things */
function dock(text,{speakIt=true,ms=6000}={}){let d=$('#dock');if(!d){d=document.createElement('div');d.id='dock';document.body.appendChild(d)}
 d.innerHTML=`<div class="db">${buddyPic()}</div><div class="dt"></div>`;d.querySelector('.dt').textContent=text;d.classList.add('show');d.onclick=()=>hideDock();
 clearTimeout(d._t);d._t=setTimeout(hideDock,ms);if(speakIt)return narrate(text,{queue:true});return Promise.resolve()}
function hideDock(){const d=$('#dock');if(d)d.classList.remove('show')}

/* ============ STARS, MASTERY & AWARDS ============ */
let awardQ=[],awardOpen=false;
function addStar(lang,kind,el){
 S.stars++;if(lang)S.counts[lang]=(S.counts[lang]||0)+1;if(kind)S.counts[kind]=(S.counts[kind]||0)+1;save();
 const n=$('#starN');if(n){n.textContent=S.stars;const p=n.parentElement;p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump')}
 floatPlus(el);sfx.ding();setTimeout(()=>sfx.coin(),250);checkAwards()}
const mOf=(lang,id)=>(S.m[lang]||{})[id]||0;
function learnWord(lang,id,good){S.m[lang]=S.m[lang]||{};const v=S.m[lang][id]||0;S.m[lang][id]=good?Math.min(3,Math.max(1,v+1)):Math.max(1,v);save()}
const wordsLearned=()=>Object.values(S.m).reduce((a,o)=>a+Object.values(o).filter(v=>v>=1).length,0);
function give(id){if(!S.awards.includes(id)){S.awards.push(id);awardQ.push(id);save()}}
function giveAward(id){give(id);showAwards()}
function checkAwards(){const c=S.counts;
 [[1,'first'],[25,'s25'],[100,'s100'],[250,'s250'],[500,'s500']].forEach(([n,id])=>{if(S.stars>=n)give(id)});
 LANG_ORDER.forEach(l=>{if((c[l]||0)>=10)give(l+'10')});
 if((c.colours||0)>=20)give('rainbow');if((c.numbers||0)>=20)give('count');
 const wl=wordsLearned();if(wl>=25)give('w25');if(wl>=75)give('w75');if(wl>=150)give('w150');
 if(['fr','es','ga'].every(l=>Object.keys(S.stamps).some(k=>k.endsWith('-'+l))))give('world');
 showAwards()}
function showAwards(){if(awardOpen||!awardQ.length)return;awardOpen=true;
 setTimeout(()=>{const a=AWARDS.find(x=>x.id===awardQ.shift());if(!a){awardOpen=false;return showAwards()}
  const o=overlay(`<div class="certpic">${imgTag('art/caoimhe-cheer.png','','cc')}<div class="ae">${a.e}</div></div><p style="margin:0;font-weight:700">🏅 New award for ${NAME}!</p><h1>${a.t}</h1><p>${a.d}</p><button class="btn ok">Yay! 🎉</button>`,'cert');
  o.classList.add('keep');confetti(70);sfx.award();speak(`Well done ${NAME}! You got an award! ${a.t}!`,'en');
  o.querySelector('.btn').onclick=()=>{sfx.tap();close(o);awardOpen=false;showAwards()}},900)}
function stamp(id){const isNew=!S.stamps[id];if(isNew){S.stamps[id]=Date.now();save()}checkAwards();return isNew}

/* ============ TOP BAR ============ */
function setTop(title,home=true){
 $('#top').innerHTML=`${home?'<button class="ibtn" id="homeB" aria-label="Home">🏠</button>':`<button class="ibtn bud" id="budB" aria-label="Say hello">${buddyPic()}</button>`}<div class="t">${title}</div>${helpFn?'<button class="ibtn" id="helpB" aria-label="How to play">❓</button>':''}<button class="pill" id="starB">⭐ <span id="starN">${S.stars}</span></button>`;
 if(home)$('#homeB').onclick=()=>{sfx.tap();go(hub)};
 else $('#budB').onclick=()=>{sfx.giggle();dock(`Hi ${NAME}! Tap Learn to learn new words, then play the games to practise them!`)};
 if(helpFn)$('#helpB').onclick=()=>{sfx.tap();helpFn()};
 $('#starB').onclick=()=>{sfx.tap();go(passport)}}

/* ============ HOW TO PLAY (plain-English explanations) ============ */
function howTo(key,{title,img,steps,lang},then,force){
 const show=()=>{const o=overlay(`<div class="htimg">${uiPic(img)}</div><h2>${title}</h2><ol class="steps">${steps.map(s=>`<li>${s}</li>`).join('')}</ol>${lang&&lang!=='en'?`<div class="langnote">${LANGS[lang].flag} <b>${LANGS[lang].en}:</b> ${LANGS[lang].tip}</div>`:''}<div class="row"><button class="btn ghost small rd">🔊 Read it to me</button><button class="btn ok go">Let's go! ▶</button></div>`);
  const read=()=>speak(`${title}. ${steps.join('. ')}`.replace(/<[^>]+>/g,''),'en');
  o.querySelector('.rd').onclick=read;if(S.explain)read();
  o.querySelector('.go').onclick=()=>{sfx.tap();stopSpeech();close(o);S.seen[key]=1;save();if(then)then()}};
 helpFn=()=>show();
 if(!$('#helpB')){const b=document.createElement('button');b.className='ibtn';b.id='helpB';b.textContent='❓';b.setAttribute('aria-label','How to play');b.onclick=()=>{sfx.tap();helpFn()};$('#starB').before(b)}
 if(force||!S.seen[key])show();else if(then)then()}

/* ============ PICKERS ============ */
function pickLang(title,cb,{en=true}={}){if(typeof cb!=='function')return;
 const langs=LANG_ORDER.filter(l=>en||l!=='en');
 const o=overlay(`<h2>${title}</h2><p style="margin:0">Which language?</p><div class="langs">${langs.map(l=>`<button class="lang" data-l="${l}"><span>${LANGS[l].flag}</span><b>${LANGS[l].name}</b><small>${LANGS[l].en}</small></button>`).join('')}</div><button class="btn ghost small" data-x>Back</button>`);
 o.querySelectorAll('.lang').forEach(b=>b.onclick=()=>{const l=b.dataset.l;S.lastLang=l;save();close(o);sfx.tap();const hh=LANGS[l].hello;bubble(T(hh)+(EN(hh)&&l!=='en'?` (${EN(hh)})`:''));sayPhrase(hh,l);cb(l)});
 o.querySelector('[data-x]').onclick=()=>close(o)}
function topicStars(lang,tid){const it=topicItems(tid);const s=it.reduce((a,w)=>a+mOf(lang,w.id),0)/it.length;return s}
const starStr=v=>'★'.repeat(Math.round(v))+'☆'.repeat(3-Math.round(v));
function pickTopic(lang,title,ids,cb,extra=[]){
 const o=overlay(`<h2>${title}</h2><p style="margin:0">Pick a topic</p><div class="tgrid">${ids.map(id=>{const t=TOPIC[id];const it=topicItems(id)[0];return `<button class="tcard" data-t="${id}">${t.e==='num'?`<span class="numpic sm"><b>123</b></span>`:pic(WORD[t.e]||{id:t.e},'tp')}<b>${t.t}</b><small>${starStr(topicStars(lang,id))}</small></button>`}).join('')}${extra.map(x=>`<button class="tcard x" data-x2="${x.id}">${uiPic(x.img,'tp')}<b>${x.t}</b><small>${x.s||''}</small></button>`).join('')}</div><button class="btn ghost small" data-x>Back</button>`,'wide');
 o.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{sfx.tap();close(o);cb(b.dataset.t)});
 o.querySelectorAll('[data-x2]').forEach(b=>b.onclick=()=>{sfx.tap();close(o);extra.find(x=>x.id===b.dataset.x2).fn()});
 o.querySelector('[data-x]').onclick=()=>close(o)}
function nudgeLearn(lang,tid,play){ // offer to learn first if the topic is new
 if(topicStars(lang,tid)>=.5)return play();
 const o=overlay(`<h2>New words!</h2><p>You haven't learned <b>${TOPIC[tid].t}</b> in ${LANGS[lang].en} yet. Want to learn the words first?</p><div class="row"><button class="btn ok l">🎒 Learn first</button><button class="btn ghost p">▶ Play anyway</button></div>`);
 narrate(`You haven't learned these words yet. Do you want to learn them first?`);
 o.querySelector('.l').onclick=()=>{close(o);go(lessonIntro,lang,tid)};o.querySelector('.p').onclick=()=>{close(o);play()}}

/* ============ WELCOME & HUB ============ */
function welcome(){setTop('Welcome!',false);playMusic('main');
 stage.innerHTML=`<div class="welcome"><div class="globe">${uiPic('globe')}</div><h1>Hello ${NAME}!</h1><p style="font-size:1.3rem">Happy 6th birthday! 🎂<br>You're going on an adventure around the world, learning French, Spanish and Irish on the way!</p><p style="font-size:1.2rem;font-weight:800">Pick a travel buddy to come with you:</p><div class="buddies">${BUDDIES.map(b=>`<button data-b="${b.id}">${imgTag(`art/buddy-${b.id}.png`,`img/${b.img}.webp`)}</button>`).join('')}</div></div>`;
 narrate(`Hello ${NAME}! Happy birthday! Pick a travel buddy to come on your adventure.`);
 stage.querySelectorAll('.buddies button').forEach(b=>b.onclick=()=>{S.buddy=b.dataset.b;save();sfx.fanfare();confetti();speak(`Hello ${NAME}! Let's go on an adventure!`,'en');go(hub)})}

const GAMES=[
 {id:'learn',t:'Learn',img:'learn',c:'#FFD54F',wide:true,sub:'New words with pictures & sounds'},
 {id:'safari',t:'Animal Safari',img:'lion',c:'#FFB74D'},
 {id:'market',t:'Rainbow Market',img:'apple',c:'#81C784'},
 {id:'bounce',t:'Bounce Park',img:'cartwheel',c:'#4FC3F7'},
 {id:'cafe',t:'Café',img:'croissant',c:'#FFAB91'},
 {id:'stage',t:'The Big Stage',img:'theatre',c:'#F06292'},
 {id:'spell',t:'Word Builder',img:'abc',c:'#9FA8DA'},
 {id:'memory',t:'Memory Match',img:'cards',c:'#80CBC4'},
 {id:'maths',t:'Maths Tests',img:'trophy',c:'#FFE082'},
 {id:'flags',t:'Flag Quiz',img:'globe',c:'#B39DDB'},
 {id:'nursery',t:"Aidan's Nursery",img:'baby-brother',c:'#F48FB1'},
 {id:'studio',t:'Drawing Studio',img:'palette',c:'#CE93D8'},
 {id:'passport',t:'My Passport',img:'passport',c:'#90CAF9'}
];
function hub(){setTop(`Hi ${NAME}!`,false);setBg('world');playMusic('main');const bd=isBirthday();
 const tick=id=>{const n=Object.keys(S.stamps).filter(k=>k.startsWith(id)).length;return n?`<span class="tick">📘 ${n}</span>`:''};
 stage.innerHTML=`${bd?`<div class="bday">🎂 Happy 6th Birthday, ${NAME}! 🎉</div>`:''}<div class="hello">${imgTag('art/caoimhe.png','','me')}<div><b>${wordsLearned()}</b> words learned · <b>${S.awards.length}</b> awards</div></div>
  <div class="tiles">${GAMES.map(g=>`<button class="tile ${g.wide?'wide':''}" data-g="${g.id}" style="background:${g.c}">${uiPic(g.img,'e')}<span class="tt"><b>${g.t}</b>${g.sub?`<small>${g.sub}</small>`:''}</span>${tick(g.id)}</button>`).join('')}</div>
  <div class="hubfoot"><button class="gear" id="gear">⚙️ Grown-ups: press and hold</button></div>`;
 const G={
  learn:()=>pickLang('Learn 🎒',l=>pickTopic(l,`${LANGS[l].flag} What shall we learn?`,TOPICS.map(t=>t.id),t=>go(lessonIntro,l,t))),
  safari:()=>pickLang('Animal Safari 🦁',l=>pickTopic(l,`${LANGS[l].flag} Which animals?`,ANIMAL_TOPICS,t=>nudgeLearn(l,t,()=>go(safari,l,t)),[{id:'sort',img:'microscope',t:'Sort it! (science)',s:'In English',fn:()=>go(sortGame)}])),
  market:()=>pickLang('Rainbow Market 🍎',l=>go(market,l)),
  bounce:()=>pickLang('Bounce Park 🤸',l=>{const o=overlay(`<h2>What shall we pop?</h2><div class="langs">${[['1-10','🔢','Numbers 1–10'],['11-20','🔟','Numbers 11–20'],['21-50','5️⃣','Numbers 21–50','tricky!'],['col','🌈','Colours']].map(([v,e,t,s])=>`<button class="lang" data-v="${v}"><span>${e}</span><b>${t}</b>${s?`<small>${s}</small>`:''}</button>`).join('')}</div>`);o.querySelectorAll('.lang').forEach(b=>b.onclick=()=>{sfx.tap();close(o);go(bounce,l,b.dataset.v)})}),
  cafe:()=>pickLang('Café ☕',l=>nudgeLearn(l,'food',()=>go(cafe,l))),
  stage:()=>pickLang('The Big Stage 🎭',l=>nudgeLearn(l,'actions',()=>go(bigStage,l))),
  spell:()=>pickLang('Word Builder 🔤',l=>pickTopic(l,`${LANGS[l].flag} Spell which words?`,TOPICS.filter(t=>!t.nums&&t.id!=='actions').map(t=>t.id),t=>go(spell,l,t))),
  memory:()=>pickLang('Memory Match 🃏',l=>pickTopic(l,`${LANGS[l].flag} Match which words?`,TOPICS.map(t=>t.id),t=>go(memory,l,t))),
  nursery:()=>pickLang("Aidan's Nursery 👶",l=>go(nursery,l)),
  maths:()=>mathsMenu(),
  flags:()=>flagMenu(),
  studio:()=>go(studio),passport:()=>go(passport)};
 stage.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{sfx.tap();G[b.dataset.g]()});
 const g=$('#gear');let ht;
 g.onpointerdown=()=>{g.classList.add('holding');ht=setTimeout(()=>{g.classList.remove('holding');grownups()},1500)};
 g.onpointerup=g.onpointerleave=g.onpointercancel=()=>{clearTimeout(ht);g.classList.remove('holding')};
 if(bd)giveAward('birthday');else showAwards()}

/* ============ RESULTS ============ */
function results({img,title,line,lang,again,extra,isNew,hints}){
 if(hints===0)give('nohint');
 setTop(title);
 stage.innerHTML=`<div class="results"><div class="bigE">${uiPic(img)}</div><h1>${title}</h1><p style="font-size:1.3rem">${line}</p>${isNew?'<div class="newstamp">📘 New passport stamp!</div>':''}<div class="row"><button class="btn again">🔁 Play again</button>${extra?`<button class="btn alt ex">${extra.label}</button>`:''}<button class="btn ghost home">🏠 Home</button></div></div>`;
 confetti();sfx.fanfare();speak(`Well done ${NAME}!`,'en').then(()=>{if(lang)later(()=>praise(lang,{queue:true}),100)});
 stage.querySelector('.again').onclick=()=>{sfx.tap();again()};
 if(extra)stage.querySelector('.ex').onclick=()=>{sfx.tap();extra.fn()};
 stage.querySelector('.home').onclick=()=>{sfx.tap();go(hub)};
 showAwards()}

/* ============ HINT LADDER ============ */
function makeHint(btn,{item,lang,buttons,correct,learnEl,extra}){
 let lvl=0;
 const run=()=>{lvl++;game.hints++;btn.classList.remove('pulse');sfx.tap();
  if(lvl===1){sayItem(item,lang,{rate:.6}).then(()=>dock(`Hint: ${item.clue||''} Listen again slowly.`))}
  else if(lvl===2){const wrong=buttons.filter(b=>b!==correct()&&!b.classList.contains('faded'));if(wrong.length){const w=rnd(wrong);w.classList.add('faded');w.disabled=true}dock('I took one away to help you!');if(extra)extra(2)}
  else{const c=correct();if(c)c.classList.add('glow');if(learnEl&&lang!=='en')learnEl.innerHTML=`It means <b>${item.en}</b>!`;dock(`It's the glowing one!`);if(extra)extra(3)}
  if(lvl>=3)btn.disabled=true};
 btn.onclick=run;
 return{offer:()=>{if(lvl<3){btn.classList.add('pulse');dock('Need a hint? Tap the light bulb 💡',{speakIt:true,ms:4000})}},get used(){return lvl}}}
let game={hints:0};
const newGame=()=>{game={hints:0}};

/* ============ QUIZ ENGINE (pick the right picture) ============ */
const RECENT=[];const seen=ids=>{ids.forEach(i=>{RECENT.push(i)});while(RECENT.length>40)RECENT.shift()};
function pickN(pool,n,lang){const p=shuffle(pool).map(w=>({w,k:mOf(lang,w.id)+Math.random()*1.6+(RECENT.includes(w.id)?2.5:0)})).sort((a,b)=>a.k-b.k).map(x=>x.w);
 const out=[];while(out.length<n){const add=p.slice(0,n-out.length).filter(w=>out[out.length-1]!==w);if(!add.length)break;out.push(...add)}seen(out.map(w=>w.id));return out}
/* a shuffled deck: never the same item twice in a row, and every item used before any repeats */
function deck(items){let d=[],last=null;return()=>{if(!d.length){d=shuffle(items);if(d[0]===last&&d.length>1)d.push(d.shift())}last=d.shift();return last}}
function quiz(o){ // {lang,pool,total,promptHtml(item),sayPrompt(item),choice(item),kind,fact:bool,onDone,learnLine}
 const {lang}=o;let q=0,first=0;const order=pickN(o.pool,o.total,lang);
 function ask(){
  if(q>=o.total)return o.onDone({first,total:o.total});
  const a=order[q],n=Math.min(o.pool.length,q<2?3:4),opts=shuffle([a,...shuffle(o.pool.filter(x=>x.id!==a.id)).slice(0,n-1)]);let miss=0,lock=false;
  stage.innerHTML=`${dots(q,o.total)}<div class="prompt"><button class="ibtn say">🔊</button><div class="pt">${o.promptHtml(a)}</div><button class="ibtn hintB" aria-label="Hint">💡</button></div><div class="choices n${n}">${opts.map((x,i)=>`<button class="choice" data-i="${i}">${o.choice(x)}<small></small></button>`).join('')}</div><div class="learn"></div><div class="factbox"></div>`;
  const sp=()=>o.sayPrompt(a);stage.querySelector('.say').onclick=sp;sp();
  if(lang!=='en'){if(o.engBefore)eng(o.engBefore(a));else eng(null)}
  const btns=[...stage.querySelectorAll('.choice')],learnEl=stage.querySelector('.learn');
  const H=makeHint(stage.querySelector('.hintB'),{item:a,lang,buttons:btns,correct:()=>btns[opts.indexOf(a)],learnEl});
  btns.forEach(b=>b.onclick=()=>{if(lock)return;const x=opts[+b.dataset.i];b.querySelector('small').textContent=x[lang];
   if(x===a){lock=true;b.classList.add('right');const clean=!miss&&!H.used;if(clean)first++;learnWord(lang,a.id,clean);addStar(lang,o.kind,b);
    learnEl.innerHTML=o.learnLine?o.learnLine(a):(lang==='en'?`<span class="word">${a.en}</span> ✔`:`<span class="word">${a[lang]}</span> = ${a.en}`);
    if(lang!=='en')eng(o.engAfter?o.engAfter(a):engPair(a[lang],a.en));
    const p=sayItem(a,lang).then(()=>praise(lang,{queue:true}));
    if(o.fact&&a.fact){const fbx=stage.querySelector('.factbox');fbx.innerHTML=`<div class="fact"><b>🧠 Did you know?</b> ${a.fact}<div class="row"><button class="btn small ghost rf">🔊 Read it</button><button class="btn small nx">Next ▶</button></div></div>`;
     fbx.querySelector('.rf').onclick=()=>speak(a.fact,'en');p.then(()=>later(()=>narrate(a.fact,{queue:true}),400));fbx.querySelector('.nx').onclick=()=>{sfx.tap();q++;ask()}}
    else later(()=>{q++;ask()},2400)}
   else{miss++;b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');sfx.oops();sayItem(x,lang);if(lang!=='en')learnEl.innerHTML=`That's <span class="word">${x[lang]}</span> (${x.en})`;if(miss===2)H.offer()}})}
 ask()}

/* ============ LEARN ============ */
function lessonIntro(lang,tid){
 const L=LANGS[lang],t=TOPIC[tid];setTop(`${L.flag} Learn`);setBg(L.bg);playMusic('learn');helpFn=null;
 const firstTime=!S.seen['lang-'+lang];
 const classInfo=ANIMAL_TOPICS.includes(tid)?[...new Set(topicItems(tid).map(w=>w.cls))].map(c=>`<li><b>${CLASSES[c].t}:</b> ${CLASSES[c].d}</li>`).join(''):'';
 stage.innerHTML=`<div class="intro"><div class="ihead">${buddyPic('ib')}<div><div class="flagbig">${L.flag}</div><h1>${t.t}</h1><p class="sub">in ${L.en}</p></div></div>
  ${firstTime||lang==='ga'?`<p class="ip">${L.intro}</p>`:''}<p class="ip">${t.intro}</p>${classInfo?`<ul class="cls">${classInfo}</ul>`:''}
  ${lang!=='en'?`<div class="langnote">💡 ${L.tip}</div>`:''}
  <div class="how"><b>How it works:</b> look at each picture, tap 🔊 to hear the word, then <b>say it out loud</b>. At the end there's a little quiz!</div>
  <div class="row"><button class="btn ghost small rd">🔊 Read this to me</button><button class="btn ok go">🎒 Start learning</button></div></div>`;
 const text=`${firstTime||lang==='ga'?L.intro+' ':''}${t.intro} Look at each picture, listen to the word, then say it out loud!`;
 const read=()=>speak(text,'en');if(S.explain)read();stage.querySelector('.rd').onclick=read;
 stage.querySelector('.go').onclick=()=>{S.seen['lang-'+lang]=1;save();sfx.tap();go(lesson,lang,tid)}}
function lesson(lang,tid){
 const L=LANGS[lang];setTop(`${L.flag} ${TOPIC[tid].t}`);setBg(L.bg);newGame();
 let items=topicItems(tid);if(items.length>6&&!TOPIC[tid].nums)items=pickN(items,6,lang);
 let i=0;
 function card(){
  const w=items[i];
  stage.innerHTML=`${dots(i,items.length)}<div class="lcard">${pic(w,'lpic')}<div class="lword">${w[lang]}</div>${lang!=='en'?`<div class="lmean">= ${w.en}</div>`:`<div class="lmean spellout">${[...w.en].map(c=>`<span>${c===' '?'&nbsp;':c}</span>`).join('')}</div>`}
   <div class="row lbtns"><button class="btn hear">🔊 Hear it</button><button class="btn ghost slow">🐢 Slowly</button>${lang==='en'?'<button class="btn ghost spl">🔤 Spell it</button>':''}${w.fact?'<button class="btn ghost fct">🧠 Fun fact</button>':''}</div>
   <div class="factbox"></div><p class="sayit">Now you say it: <b>${w[lang]}</b> 🗣️</p></div>
   <div class="row nav"><button class="btn ghost small prev" ${i?'':'disabled'}>◀ Back</button><button class="btn ok nxt">${i<items.length-1?'Next ▶':'Quiz time! ▶'}</button></div>`;
  if(lang!=='en')eng(engPair(w[lang],w.en));
  const hear=()=>sayItem(w,lang);hear().then(()=>{if(lang!=='en'&&S.explain)later(()=>speak(`That means ${w.en}.`,'en',{queue:true}),200)});
  stage.querySelector('.hear').onclick=hear;stage.querySelector('.slow').onclick=()=>sayItem(w,lang,{rate:.55});
  const spl=stage.querySelector('.spl');if(spl)spl.onclick=()=>{const sp=[...stage.querySelectorAll('.spellout span')];speak([...w.en].filter(c=>c!==' ').join(', '),'en',{rate:.8});sp.forEach((s,k)=>setTimeout(()=>s.classList.add('lit'),k*500))};
  const fct=stage.querySelector('.fct');if(fct)fct.onclick=()=>{stage.querySelector('.factbox').innerHTML=`<div class="fact"><b>🧠 Did you know?</b> ${w.fact}</div>`;speak(w.fact,'en')};
  stage.querySelector('.prev').onclick=()=>{i--;card()};
  stage.querySelector('.nxt').onclick=()=>{sfx.tap();learnWord(lang,w.id,false);if(i<items.length-1){i++;card()}else check()}}
 function check(){
  dock(`Quiz time! Listen and tap the right picture.`);
  quiz({lang,pool:items,total:Math.min(items.length,TOPIC[tid].nums?6:5),kind:TOPIC[tid].nums?'numbers':tid==='colours'?'colours':'words',
   promptHtml:a=>lang==='en'?`Find: <span class="word">${a.en}</span>`:`Find: <span class="word">${a[lang]}</span>`,
   sayPrompt:a=>sayItem(a,lang),choice:a=>pic(a),
   onDone:({first,total})=>{const isNew=stamp('learn-'+lang);give('lesson1');
    results({img:'learn',title:'Lesson complete!',line:`You learned ${items.length} ${LANGS[lang].en} words! You got ${first} of ${total} first time.`,lang,isNew,hints:game.hints,
     again:()=>go(lesson,lang,tid),extra:{label:'📚 Another topic',fn:()=>pickTopic(lang,`${L.flag} What next?`,TOPICS.map(t=>t.id),t=>go(lessonIntro,lang,t))}})}})}
 card()}

/* ============ ANIMAL SAFARI ============ */
function safari(lang,tid){
 const L=LANGS[lang];setTop(`${L.flag} ${TOPIC[tid].t}`);setBg({home:'farm',wild:'safari',birds:'sky',sea:'sea',reptiles:'jungle',bugs:'garden'}[tid]);playMusic('safari');newGame();
 howTo('safari',{title:'Animal Safari',img:'lion',lang,steps:['Listen to the animal word','Tap the right animal','Read the fun fact, then tap Next','Stuck? Tap the 💡 for a hint']},()=>{
  quiz({lang,pool:topicItems(tid),total:6,kind:'animals',fact:true,
   promptHtml:a=>lang==='en'?`Where is the <span class="word">${a.en}</span>?`:lang==='ga'?`Find: <span class="word">${a.ga}</span>`:`<span class="word">${L.where(a[lang])}</span>`,
   sayPrompt:a=>lang==='en'?speak(L.where(a.en),'en'):lang==='ga'?sayItem(a,'ga'):speak(L.where(a[lang]),lang),
   choice:a=>pic(a),
   engBefore:a=>lang==='ga'?null:engPair(L.whereT,L.whereEn),
   engAfter:a=>lang==='ga'?engPair(a.ga,a.en):`${engPair(L.where(a[lang]),`Where is the ${a.en}?`)}<br>${engPair(a[lang],a.en)}`,
   onDone:({first,total})=>{const isNew=stamp('safari-'+lang);S.safariDone[tid]=1;save();if(ANIMAL_TOPICS.every(t=>S.safariDone[t]))give('animal');
    results({img:WORD[TOPIC[tid].e].id,title:'Safari complete!',line:`You found ${total} animals${first===total?' – all first try! 🌟':'!'}`,lang,isNew,hints:game.hints,again:()=>go(safari,lang,tid),
     extra:{label:'🔬 Sort it!',fn:()=>go(sortGame)}})}})})}

/* ============ SORT IT (science, English) ============ */
function sortGame(){
 setTop('🔬 Sort it!');setBg('safari');playMusic('safari');newGame();
 howTo('sort',{title:'Sort it!',img:'microscope',steps:['Scientists sort animals into groups','Look at the animal and think: fur? feathers? scales? fins?','Tap the group it belongs to','Tap a group to hear what it means']},()=>{
  const animals=W.filter(w=>w.cls),total=8;const order=shuffle(animals).slice(0,total);let q=0,first=0;
  function ask(){if(q>=total)return done();const a=order[q];let miss=0,lock=false;
   stage.innerHTML=`${dots(q,total)}<div class="sortq">${pic(a,'spic')}<h2>Which group is the <span class="word">${a.en}</span> in?</h2></div>
    <div class="bins">${Object.entries(CLASSES).map(([k,c])=>`<button class="bin" data-c="${k}"><span>${c.e}</span><b>${c.t}</b></button>`).join('')}</div><div class="learn"></div><div class="row"><button class="btn ghost small hintB">💡 Hint</button></div>`;
   speak(`Which group is the ${a.en} in?`,'en');
   const learnEl=stage.querySelector('.learn');
   stage.querySelector('.hintB').onclick=()=>{game.hints++;const c=CLASSES[a.cls];learnEl.textContent=`Hint: ${c.d}`;speak(`Hint: ${c.d}`,'en')};
   stage.querySelectorAll('.bin').forEach(b=>b.onclick=()=>{if(lock)return;const c=CLASSES[b.dataset.c];
    if(b.dataset.c===a.cls){lock=true;b.classList.add('right');if(!miss)first++;addStar('en','science',b);learnEl.innerHTML=`Yes! The ${a.en} is in <b>${c.t}</b>. ${a.fact||''}`;speak(`Yes! The ${a.en} belongs with the ${c.t.toLowerCase()}. ${a.fact||''}`,'en');stage.querySelector('.row').innerHTML='<button class="btn nx">Next ▶</button>';stage.querySelector('.nx').onclick=()=>{q++;ask()}}
    else{miss++;b.classList.add('wrong');sfx.oops();learnEl.textContent=`Not quite! ${c.t}: ${c.d}`;speak(`Not quite. ${c.d}`,'en');setTimeout(()=>b.classList.remove('wrong'),500)}})}
  function done(){const isNew=stamp('sort');give('scientist');results({img:'microscope',title:'Super scientist!',line:`You sorted ${total} animals – ${first} first time!`,isNew,hints:game.hints,again:()=>go(sortGame)})}
  ask()})}

/* ============ RAINBOW MARKET ============ */
function market(lang){
 const L=LANGS[lang];setTop(`${L.flag} Rainbow Market`);setBg('market');playMusic('market');newGame();
 howTo('market',{title:'Rainbow Market',img:'apple',lang,steps:['Find the colour or food you hear','For apples: tap them to put the right number in the basket, then tap Done','Tap an apple in the basket to take it out','Stuck? Tap the 💡']},()=>{
  const total=9;let q=0,first=0;const cols=W.filter(w=>w.t==='colours'),food=W.filter(w=>w.t==='food');const dC=deck(cols),dF=deck(food),dN1=deck([1,2,3,4,5]),dN2=deck([3,4,5,6,7,8,9,10]);
  const qs=shuffle([...Array(3).fill('c'),...Array(3).fill('n'),...Array(3).fill('f')]);
  function next(){if(q>=total)return done();qs[q]==='n'?countQ():pickQ(qs[q]==='c'?cols:food,qs[q]==='c'?'colours':'food')}
  function pickQ(pool,kind){
   const a=(pool===cols?dC:dF)(),opts=shuffle([a,...shuffle(pool.filter(x=>x!==a)).slice(0,3)]);let lock=false,miss=0;
   stage.innerHTML=`${dots(q,total)}<div class="prompt"><button class="ibtn say">🔊</button><div>Find <span class="word">${a[lang]}</span></div><button class="ibtn hintB">💡</button></div><div class="choices n4">${opts.map((c,i)=>`<button class="choice pot" data-i="${i}">${pic(c)}<small></small></button>`).join('')}</div><div class="learn"></div>`;
   const s=()=>sayItem(a,lang);stage.querySelector('.say').onclick=s;s();
   const btns=[...stage.querySelectorAll('.choice')],learnEl=stage.querySelector('.learn');
   const H=makeHint(stage.querySelector('.hintB'),{item:a,lang,buttons:btns,correct:()=>btns[opts.indexOf(a)],learnEl});
   btns.forEach(b=>b.onclick=()=>{if(lock)return;const c=opts[+b.dataset.i];b.querySelector('small').textContent=c[lang];
    if(c===a){lock=true;b.classList.add('right');const clean=!miss&&!H.used;if(clean)first++;learnWord(lang,a.id,clean);addStar(lang,kind,b);if(lang!=='en')eng(engPair(a[lang],a.en));learnEl.innerHTML=lang==='en'?`<span class="word">${a.en}</span> ✔`:`<span class="word">${a[lang]}</span> = ${a.en}`;sayItem(a,lang).then(()=>praise(lang,{queue:true}));later(()=>{q++;next()},2300)}
    else{miss++;b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');sfx.oops();sayItem(c,lang);if(miss===2)H.offer()}})}
  function countQ(){
   const n=(q<4?dN1:dN2)(),N=numItem(n);let count=0,lock=false,hints=0;
   stage.innerHTML=`${dots(q,total)}<div class="prompt"><button class="ibtn say">🔊</button><div>Put <span class="word">${N[lang]}</span> ${uiPic('apple','ic')} in the basket</div><button class="ibtn hintB">💡</button></div>
    <div class="tree">${Array.from({length:10},(_,i)=>`<button class="apple" data-i="${i}">${uiPic('apple')}</button>`).join('')}</div>
    <div class="basket"><div class="inbasket"></div><div class="bk">🧺 <span class="cnt">0</span></div></div>
    <div class="learn"></div><div class="row" style="margin-top:6px"><button class="btn ghost reset">↺ Start again</button><button class="btn ok done">✔ Done!</button></div>`;
   const s=()=>sayItem(N,lang);stage.querySelector('.say').onclick=s;s();
   const inb=stage.querySelector('.inbasket'),cnt=stage.querySelector('.cnt'),msg=stage.querySelector('.learn');
   stage.querySelector('.hintB').onclick=()=>{hints++;game.hints++;if(hints===1){sayItem(N,lang,{rate:.6});msg.innerHTML=`Listen slowly… <span class="word">${N[lang]}</span>`}else{msg.innerHTML=`<span class="word">${N[lang]}</span> means <b>${n}</b>!`;speak(`It means ${n}`,'en')}};
   const upd=()=>{cnt.textContent=count;if(count>0)sayItem(numItem(count),lang)};
   stage.querySelectorAll('.apple').forEach(a=>a.onclick=()=>{if(lock||a.style.visibility==='hidden')return;a.style.visibility='hidden';count++;sfx.pop();
    const sp=document.createElement('span');sp.innerHTML=uiPic('apple');sp.onclick=()=>{if(lock)return;sp.remove();a.style.visibility='';count--;sfx.tap();upd()};inb.appendChild(sp);msg.textContent='';upd()});
   stage.querySelector('.reset').onclick=()=>{if(lock)return;count=0;inb.innerHTML='';stage.querySelectorAll('.apple').forEach(a=>a.style.visibility='');cnt.textContent=0;msg.textContent='';sfx.tap()};
   stage.querySelector('.done').onclick=e=>{if(lock)return;
    if(count===n){lock=true;if(!hints)first++;learnWord(lang,N.id,!hints);addStar(lang,'numbers',e.currentTarget);if(lang!=='en')eng(engPair(N[lang],`${n} (${N.en})`));msg.innerHTML=`<span class="word">${N[lang]}</span> = ${n} ✔`;sayItem(N,lang).then(()=>praise(lang,{queue:true}));later(()=>{q++;next()},2300)}
    else if(count===0){msg.textContent='Tap the apples to put them in the basket!';sfx.oops()}
    else{sfx.oops();msg.innerHTML=`You have <span class="word">${numItem(count)[lang]}</span>. We need <span class="word">${N[lang]}</span>!`;sayItem(numItem(count),lang).then(()=>sayItem(N,lang,{queue:true}))}}}
  function done(){const isNew=stamp('market-'+lang);results({img:'apple',title:'Shopping done!',line:'Your basket is full of colours, food and numbers!',lang,isNew,hints:game.hints,again:()=>go(market,lang)})}
  next()})}

/* ============ BOUNCE PARK ============ */
function bounce(lang,lvl){
 const L=LANGS[lang];setTop(`${L.flag} Bounce Park`);stage.className='full';setBg('bounce');playMusic('bounce');newGame();
 const range={'1-10':[1,10],'11-20':[11,20],'21-50':[21,50]}[lvl];
 const total=10;let correct=0,misses=0,lane=1,t=0,last=performance.now(),checked=false,target=null,balls=[],raf,busy=true,hl=0;
 let tDeck=null;const LX=['16.67%','50%','83.33%'],BALCOL=['#ef5350','#ab47bc','#42a5f5','#26a69a','#ff7043','#ec407a'];
 stage.innerHTML=`<div class="arena"><div class="lane l0"></div><div class="lane l1"></div><div class="lane l2"></div>
  <div class="prompt"><button class="ibtn say">🔊</button><div class="tw"></div><span class="score">0/${total}</span><button class="ibtn hintB">💡</button></div>
  <div class="tramp" style="left:${LX[0]}"></div><div class="tramp" style="left:${LX[1]}"></div><div class="tramp" style="left:${LX[2]}"></div>
  <div class="jumper" style="left:${LX[1]}">${buddyPic()}</div><div class="tip">Tap a trampoline to jump there!</div></div>`;
 const ar=stage.querySelector('.arena'),jm=stage.querySelector('.jumper'),tw=stage.querySelector('.tw'),sc=stage.querySelector('.score'),tramps=[...stage.querySelectorAll('.tramp')];
 const sayT=(o)=>target&&sayItem(target.item,lang,o);
 stage.querySelector('.say').onclick=e=>{e.stopPropagation();sayT()};
 stage.querySelector('.hintB').onclick=e=>{e.stopPropagation();if(!target)return;hl++;game.hints++;
  if(hl===1){sayT({rate:.6});dock(target.item.clue||'Listen carefully!',{speakIt:false})}
  else{const b=balls.find(x=>x.v===target.v);if(b)b.el.classList.add('glow');dock("It's the glowing balloon!",{speakIt:false})}};
 function newRound(){
  balls.forEach(b=>b.el.remove());balls=[];hl=0;
  const lanes=shuffle([0,1,2].filter(i=>i!==lane));const tl=lanes[0];/* the answer is never right above the buddy */
  if(range){const all=[];for(let n=range[0];n<=range[1];n++)all.push(n);if(!tDeck)tDeck=deck(all);const v=tDeck();const others=shuffle(all.filter(x=>x!==v)).slice(0,2);
   const vals=[];vals[tl]=v;[0,1,2].filter(i=>i!==tl).forEach((i,k)=>vals[i]=others[k]);target={v,item:numItem(v)};
   const cs=shuffle(BALCOL);vals.forEach((x,i)=>balls.push({v:x,bg:cs[i],label:x}))}
  else{const allc=W.filter(w=>w.t==='colours');if(!tDeck)tDeck=deck(allc);const c=tDeck();const others=shuffle(allc.filter(x=>x!==c)).slice(0,2);const cs=[];cs[tl]=c;[0,1,2].filter(i=>i!==tl).forEach((i,k)=>cs[i]=others[k]);target={v:c.id,item:c};cs.forEach(x=>balls.push({v:x.id,bg:x.hex,label:''}))}
  tw.innerHTML=`Pop <span class="word">${target.item[lang]}</span>`;
  balls.forEach((b,i)=>{const el=document.createElement('div');el.className='bal';el.style.left=LX[i];el.style.background=b.bg;el.textContent=b.label;ar.appendChild(el);b.el=el});
  sayT();busy=false}
 function hit(){if(busy)return;const b=balls[lane];if(!b||b.done)return;
  if(b.v===target.v){busy=true;b.done=true;b.el.classList.add('pop');sfx.pop();correct++;sc.textContent=`${correct}/${total}`;learnWord(lang,target.item.id,!hl);addStar(lang,range?'numbers':'colours',b.el);if(lang!=='en')eng(engPair(target.item[lang],range?`${target.v} (${target.item.en})`:target.item.en));
   sayItem(target.item,lang).then(()=>praise(lang,{queue:true}));
   if(correct>=total)later(finish,1500);else later(newRound,1600)}
  else if(!b.wrong){b.wrong=true;misses++;b.el.classList.add('no');sfx.oops();
   sayItem(range?numItem(b.v):WORD[b.v],lang);if(misses%2===0)dock('Need a hint? Tap the light bulb 💡',{speakIt:false,ms:3000})}}
 function frame(now){const dt=Math.min(now-last,60);last=now;const P=1500;const prev=t;t=(t+dt)%P;
  if(t<prev){checked=false;sfx.boing()}
  const ph=t/P,h=Math.sin(Math.PI*ph);jm.style.bottom=(12+52*h)+'%';
  tramps.forEach((tr,i)=>tr.classList.toggle('squish',i===lane&&(ph<.07||ph>.93)));
  if(ph>.47&&!checked){checked=true;hit()}
  raf=requestAnimationFrame(frame)}
 function move(i){lane=Math.max(0,Math.min(2,i));jm.style.left=LX[lane]}
 ar.addEventListener('pointerdown',e=>{if(e.target.closest('.prompt'))return;const r=ar.getBoundingClientRect();move(Math.floor((e.clientX-r.left)/(r.width/3)));stage.querySelector('.tip').style.opacity=0});
 const key=e=>{if(e.key==='ArrowLeft')move(lane-1);if(e.key==='ArrowRight')move(lane+1)};
 addEventListener('keydown',key);
 cleanups.push(()=>{cancelAnimationFrame(raf);removeEventListener('keydown',key)});
 function finish(){cancelAnimationFrame(raf);const isNew=stamp('bounce-'+lang);give('bounce');if(misses===0)give('perfect');if(lvl==='21-50')give('fifty');
  results({img:'cartwheel',title:'Bounce-tastic!',line:`You popped ${total} balloons${misses===0?' with no misses! 🎯':'!'}`,lang,isNew,hints:game.hints,again:()=>go(bounce,lang,lvl)})}
 howTo('bounce',{title:'Bounce Park',img:'cartwheel',lang,steps:['Listen to the number or colour','Tap a trampoline to move your buddy under the right balloon','Your buddy bounces up and pops it!','Stuck? Tap the 💡']},()=>{raf=requestAnimationFrame(frame);later(newRound,700)})}

/* ============ CAFÉ ============ */
function cafe(lang){
 const L=LANGS[lang];setTop(`${L.flag} Café`);setBg(lang==='fr'?'france':'market');playMusic('cafe');newGame();
 howTo('cafe',{title:'The Café',img:'croissant',lang,steps:['A hungry animal comes to the counter','Listen to what they order','Tap the food to serve it','They will say thank you – listen and copy them!']},()=>{
  const food=W.filter(w=>w.t==='food'),total=6;const order=pickN(food,total,lang),custs=shuffle(W.filter(w=>w.cls==='mammal'||w.cls==='bird'));let q=0,first=0;
  const orderText=a=>lang==='ga'?`${a.ga}, le do thoil!`:L.order(a.ord[lang]);
  const sayOrder=(a,o={})=>lang==='ga'?sayItem(a,'ga',o).then(()=>sayItem(WORD.please,'ga',{queue:true})):speak(orderText(a),lang,o);
  function ask(){if(q>=total)return done();const a=order[q],c=custs[q%custs.length],opts=shuffle([a,...shuffle(food.filter(x=>x!==a)).slice(0,3)]);let lock=false,miss=0;
   stage.innerHTML=`${dots(q,total)}<div class="counter"><div class="cust">${pic(c,'cpic')}<div class="speech"><button class="ibtn say">🔊</button><span>${orderText(a)}</span></div></div></div>
    <div class="choices n4">${opts.map((x,i)=>`<button class="choice pot" data-i="${i}">${pic(x)}<small></small></button>`).join('')}</div><div class="learn"></div><div class="row"><button class="btn ghost small hintB">💡 Hint</button></div>`;
   later(()=>sayOrder(a),300);stage.querySelector('.say').onclick=()=>sayOrder(a);if(lang!=='en')eng(engPair(L.orderT,L.orderEn));
   const btns=[...stage.querySelectorAll('.choice')],learnEl=stage.querySelector('.learn');
   const H=makeHint(stage.querySelector('.hintB'),{item:a,lang,buttons:btns,correct:()=>btns[opts.indexOf(a)],learnEl});
   btns.forEach(b=>b.onclick=()=>{if(lock)return;const x=opts[+b.dataset.i];b.querySelector('small').textContent=x[lang];
    if(x===a){lock=true;b.classList.add('right');const clean=!miss&&!H.used;if(clean)first++;learnWord(lang,a.id,clean);addStar(lang,'food',b);
     const th=L.thanks;if(lang!=='en'){eng(`${engPair(orderText(a),lang==='ga'?`${a.en}, please!`:L.orderEn.replace('___',a.ord.en))}<br>${engPair(a[lang],a.en)}`);engPraise(engPair(T(th),EN(th)))}stage.querySelector('.speech span').textContent=T(th);stage.querySelector('.cust').classList.add('happy');sfx.giggle();
     learnEl.innerHTML=lang==='en'?`They said <b>thank you</b>! 😊`:`<span class="word">${T(th)}</span> means <b>thank you</b>! Can you say it too?`;
     sayPhrase(th,lang).then(()=>{if(lang!=='en')narrate('That means thank you!',{queue:true})});learnWord(lang,'thank-you',false);later(()=>{q++;ask()},3200)}
    else{miss++;b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');sfx.oops();sayItem(x,lang);learnEl.innerHTML=lang==='en'?'Not that one – listen again!':`That's <span class="word">${x[lang]}</span> (${x.en}) – listen again!`;if(miss===2)H.offer()}})}
  function done(){const isNew=stamp('cafe-'+lang);give('cafe');results({img:'coffee',title:'Café closed!',line:`You served ${total} happy customers!`,lang,isNew,hints:game.hints,again:()=>go(cafe,lang)})}
  ask()})}

/* ============ THE BIG STAGE ============ */
function bigStage(lang){
 const L=LANGS[lang];setTop(`${L.flag} The Big Stage`);setBg('stage');stage.classList.add('showtime');playMusic('stage');newGame();
 const acts=W.filter(w=>w.t==='actions');const rounds=5;let round=0,seq=[],pos=0,mode='watch';
 stage.innerHTML=`<div class="spot">${buddyPic('star')}<div class="call"></div></div><div class="acts">${acts.map((a,i)=>`<button class="act" data-i="${i}">${pic(a)}<b>${a[lang]}</b></button>`).join('')}</div><div class="learn"></div><div class="row"><button class="btn ghost small rep">🔁 Watch again</button></div>`;
 const btns=[...stage.querySelectorAll('.act')],call=stage.querySelector('.call'),learnEl=stage.querySelector('.learn'),star=stage.querySelector('.spot img');
 const flash=(i)=>{if(lang!=='en')eng(engPair(acts[i][lang],acts[i].en));const b=btns[i];b.classList.add('lit');sfx.note(i);star.className='star do-'+acts[i].id;setTimeout(()=>{b.classList.remove('lit');star.className='star'},700)};
 async function show(){mode='watch';call.textContent='Watch me!';learnEl.textContent='';for(const i of seq){if(mode!=='watch')return;flash(i);call.textContent=acts[i][lang];await sayItem(acts[i],lang);await new Promise(r=>setTimeout(r,350))}
  mode='play';pos=0;call.textContent='Your turn!';narrate('Your turn! Copy the moves.')}
 function nextRound(){if(round>=rounds)return done();round++;seq.push(Math.floor(Math.random()*acts.length));later(show,900)}
 btns.forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(mode!=='play'){flash(i);sayItem(acts[i],lang);return}
  flash(i);if(i===seq[pos]){pos++;if(pos===seq.length){mode='wait';learnWord(lang,acts[i].id,true);addStar(lang,'stage',b);sfx.applause();call.textContent='👏 Bravo!';praise(lang);confetti(25);nextRound()}}
  else{mode='wait';game.hints++;sfx.oops();learnEl.innerHTML=`Oops! That was <span class="word">${acts[i][lang]}</span> (${acts[i].en}). Watch again!`;later(show,1400)}});
 stage.querySelector('.rep').onclick=()=>{if(mode==='play'){game.hints++;show()}};
 function done(){const isNew=stamp('stage-'+lang);give('stage');sfx.applause();results({img:'theatre',title:'What a show!',line:`You remembered a ${rounds}-move dance! Take a bow! 🙇‍♀️`,lang,isNew,hints:game.hints,again:()=>go(bigStage,lang)})}
 howTo('stage',{title:'The Big Stage',img:'theatre',lang,steps:['Watch your buddy do some moves','Listen to the action words','Copy the moves in the same order by tapping them','Each round adds one more move!']},nextRound)}

/* ============ WORD BUILDER ============ */
function spell(lang,tid){
 const L=LANGS[lang];setTop(`${L.flag} Word Builder`);setBg(L.bg);playMusic('games');newGame();
 const pool=topicItems(tid).filter(w=>{const s=strip(w[lang],lang);return !/[\s'-]/.test(s)&&s.length<=8});
 if(!pool.length){stage.innerHTML='<p class="empty">These words are too long to spell – try another topic!</p>';return}
 const total=Math.min(5,pool.length),order=pickN(pool,total,lang);let q=0,first=0;
 function ask(){if(q>=total)return done();const a=order[q],word=strip(a[lang],lang).toLowerCase(),letters=[...word];let pos=0,miss=0,hl=0;
  const tiles=shuffle(letters.map((c,i)=>({c,i})));
  stage.innerHTML=`${dots(q,total)}<div class="spellq">${pic(a,'spic')}<div class="row"><button class="btn ghost small say">🔊 Hear it</button><button class="btn ghost small hintB">💡 Hint</button></div>
   <div class="slots">${letters.map(()=>'<span class="slot"></span>').join('')}</div></div><div class="tilesrow">${tiles.map((t,k)=>`<button class="ltile" data-k="${k}">${t.c}</button>`).join('')}</div><div class="learn"></div>`;
  const s=()=>sayItem(a,lang);stage.querySelector('.say').onclick=s;s();
  const slots=[...stage.querySelectorAll('.slot')],tbtns=[...stage.querySelectorAll('.ltile')],learnEl=stage.querySelector('.learn');
  const nextBtn=()=>tbtns.find(b=>!b.disabled&&tiles[+b.dataset.k].c===letters[pos]);
  const place=b=>{b.disabled=true;b.classList.add('used');slots[pos].textContent=letters[pos];slots[pos].classList.add('fill');pos++;sfx.pop();
   if(pos===letters.length){const clean=!miss&&!hl;if(clean)first++;learnWord(lang,a.id,clean);addStar(lang,'spelling',slots[0]);if(lang!=='en')eng(engPair(a[lang],a.en));learnEl.innerHTML=lang==='en'?`<span class="word">${word}</span> ✔`:`<span class="word">${a[lang]}</span> = ${a.en}`;sayItem(a,lang).then(()=>praise(lang,{queue:true}));later(()=>{q++;ask()},2400)}};
  stage.querySelector('.hintB').onclick=()=>{hl++;game.hints++;if(hl===1){sayItem(a,lang,{rate:.55});learnEl.textContent=a.clue||''}else{const b=nextBtn();if(b){b.classList.add('glow');if(hl>2)place(b)}}};
  tbtns.forEach(b=>b.onclick=()=>{if(b.disabled||pos>=letters.length)return;
   if(tiles[+b.dataset.k].c===letters[pos])place(b);else{miss++;b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');sfx.oops();if(miss===2)dock('Need a hint? Tap 💡 Hint',{ms:3000})}})}
 function done(){const isNew=stamp('spell-'+lang);give('speller');results({img:'abc',title:'Super speller!',line:`You built ${total} words – ${first} with no mistakes!`,lang,isNew,hints:game.hints,again:()=>go(spell,lang,tid)})}
 howTo('spell',{title:'Word Builder',img:'abc',lang,steps:['Look at the picture and listen to the word','Tap the letters in the right order to spell it','Stuck? 💡 Hint makes the next letter glow']},ask)}

/* ============ MEMORY MATCH ============ */
function memory(lang,tid){
 const L=LANGS[lang];setTop(`${L.flag} Memory Match`);setBg(L.bg);playMusic('games');newGame();
 const items=pickN(topicItems(tid),Math.min(6,topicItems(tid).length),lang);
 const cards=shuffle(items.flatMap(w=>[{w,k:'p'},{w,k:'t'}]));let open=[],found=0,tries=0,lock=false;
 stage.innerHTML=`<p class="mtop">Find the picture and its word! Pairs found: <b class="pf">0</b>/${items.length}</p><div class="mgrid">${cards.map((c,i)=>`<button class="mcard" data-i="${i}"><span class="back">${uiPic('star')}</span><span class="face">${c.k==='p'?pic(c.w):`<b>${c.w[lang]}</b>`}</span></button>`).join('')}</div><div class="learn"></div>`;
 const els=[...stage.querySelectorAll('.mcard')],learnEl=stage.querySelector('.learn');
 els.forEach(el=>el.onclick=()=>{if(lock||el.classList.contains('up'))return;const c=cards[+el.dataset.i];el.classList.add('up');sfx.flip();sayItem(c.w,lang);open.push(el);
  if(open.length===2){tries++;lock=true;const [a,b]=open.map(e=>cards[+e.dataset.i]);
   if(a.w===b.w&&a.k!==b.k){later(()=>{open.forEach(e=>e.classList.add('done'));open=[];lock=false;found++;stage.querySelector('.pf').textContent=found;learnWord(lang,a.w.id,true);addStar(lang,'memory',el);if(lang!=='en')eng(engPair(a.w[lang],a.w.en));learnEl.innerHTML=lang==='en'?`<span class="word">${a.w.en}</span> ✔`:`<span class="word">${a.w[lang]}</span> = ${a.w.en}`;praise(lang,{queue:true});if(found===items.length)later(done,1500)},600)}
   else later(()=>{open.forEach(e=>e.classList.remove('up'));open=[];lock=false},1300)}});
 function done(){const isNew=stamp('memory-'+lang);give('memory');results({img:'cards',title:'Memory master!',line:`You found all ${items.length} pairs in ${tries} tries!`,lang,isNew,hints:0,again:()=>go(memory,lang,tid)})}
 howTo('memory',{title:'Memory Match',img:'cards',lang,steps:['Tap two cards to turn them over','Find a picture and the word that goes with it','Listen to each word as it flips','Find all the pairs to win!']})}

/* ============ AIDAN'S NURSERY ============ */
function nursery(lang){
 const L=LANGS[lang];setTop(`${L.flag} Aidan's Nursery`);setBg('nursery');playMusic('nursery');newGame();
 const NEEDS=[{item:'food',txt:'Aidan is hungry!',bub:'🍽️'},{item:'bottle',txt:'Aidan is thirsty!',bub:'💧'},{item:'teddy',txt:'Aidan wants to play!',bub:'🎈'},{item:'bath',txt:'Aidan is all messy!',bub:'💦'}];
 const needs=shuffle(NEEDS);let k=0,lock=false;const items=shuffle(['food','bottle','teddy','bath','sock']);
 const aid=(m)=>imgTag(`art/aidan${m?'-'+m:''}.png`,m==='sleep'?'img/sleep.webp':'img/baby-brother.webp','baby');
 stage.innerHTML=`<div class="room"><div class="aidan">${aid('')}<div class="bub"></div></div><div class="blabel">${BRO} · <span class="word">${WORD['baby-brother'][lang]}</span></div></div>
  <div class="need"></div><div class="tray">${items.map(id=>`<button class="item" data-id="${id}">${pic(WORD[id])}<small></small></button>`).join('')}</div>`;
 const aidEl=()=>stage.querySelector('.aidan'),bub=stage.querySelector('.bub'),needEl=stage.querySelector('.need'),room=stage.querySelector('.room');
 const setAid=m=>{const old=aidEl().querySelector('.baby');old.outerHTML=aid(m)};
 const wiggle=cls=>{const b=aidEl().querySelector('.baby');b.classList.remove('happy','no');void b.offsetWidth;b.classList.add(cls)};
 function hearts(){for(let i=0;i<5;i++){const h=document.createElement('div');h.className='heart';h.textContent=rnd(['💛','💖','💜','⭐']);h.style.left=(30+Math.random()*40)+'%';h.style.top=(30+Math.random()*30)+'%';h.style.animationDelay=i*.12+'s';room.appendChild(h);setTimeout(()=>h.remove(),1800)}}
 if(lang!=='en')eng(engPair(WORD['baby-brother'][lang],'baby brother'));
 function showNeed(){lock=false;const n=needs[k];bub.textContent=n.bub;setAid('');needEl.textContent=n.txt+' What does he need?';speak(n.txt+' What does he need?','en')}
 stage.querySelectorAll('.item').forEach(b=>b.onclick=()=>{if(lock)return;const id=b.dataset.id,it=WORD[id];b.querySelector('small').textContent=it[lang];
  if(id===needs[k].item){lock=true;setAid('happy');wiggle('happy');bub.textContent='😄';sfx.giggle();hearts();learnWord(lang,id,true);addStar(lang,'nursery',b);if(lang!=='en')eng(engPair(it[lang],it.en));
   needEl.innerHTML=lang==='en'?`<span class="word">${it.en}</span> ✔`:`<span class="word">${it[lang]}</span> = ${it.en}`;sayItem(it,lang).then(()=>praise(lang,{queue:true}));
   later(()=>{k++;k<needs.length?showNeed():sleepy()},2600)}
  else{wiggle('no');sfx.oops();
   needEl.innerHTML=id==='sock'?`🧦 Silly! Aidan doesn't want a sock on his head! 😂`:(lang==='en'?`Not the <span class="word">${it.en}</span>! Try again.`:`Not <span class="word">${it[lang]}</span> (${it.en})! Try again.`);
   sayItem(it,lang).then(()=>{if(id==='sock')speak("Silly! Not a sock!",'en',{queue:true})})}});
 function sleepy(){
  bub.textContent='🥱';needEl.textContent='Aidan is sleepy... Count the sheep!';speak('Aidan is sleepy. Tap the sheep to count them!','en');
  stage.querySelector('.tray').outerHTML=`<div class="sheep">${`<button class="sh">${uiPic('sheep')}</button>`.repeat(5)}</div>`;
  let c=0;stage.querySelectorAll('.sh').forEach(s=>s.onclick=()=>{if(s.classList.contains('jump'))return;s.classList.add('jump');c++;sfx.boing();const N=numItem(c);sayItem(N,lang);if(lang!=='en')eng(engPair(N[lang],`${c} (${N.en})`));
   needEl.innerHTML=`<span class="word">${N[lang]}</span> 🐑`;
   if(c===5)later(()=>{bub.textContent='';setAid('sleep');const z=document.createElement('div');z.className='zz';z.textContent='💤';aidEl().appendChild(z);
    room.classList.add('night');const shp=stage.querySelector('.sheep');if(shp)shp.classList.add('gone');needEl.innerHTML=`🌙 <span class="word">${T(L.night)}</span>`;if(lang!=='en')eng(engPair(T(L.night),EN(L.night)));
    sayPhrase(L.night,lang).then(()=>sfx.lullaby());addStar(lang,'nursery',room);
    later(()=>{S.counts.lullaby=(S.counts.lullaby||0)+1;save();const isNew=stamp('nursery');give('sister');if(S.counts.lullaby>=3)give('lullaby');
     results({img:'sleep',title:'Night night, Aidan!',line:`You're a super big sister, ${NAME}! 💛`,lang,isNew,again:()=>go(nursery,lang)})},7000)},900)})}
 howTo('nursery',{title:"Aidan's Nursery",img:'baby-brother',lang,steps:['Baby Aidan needs looking after!','Read or listen to what he needs','Tap the right thing to help him','At bedtime, count the sheep to send him to sleep']},showNeed)}

/* ============ DRAWING STUDIO ============ */
function studio(){
 setTop('🎨 Drawing Studio');stage.className='fit';playMusic('studio');let lang=S.lastLang||'fr';
 const COLS=W.filter(w=>w.t==='colours'),STAMPS=W.filter(w=>w.cls);
 stage.innerHTML=`<div class="studio"><div class="srow"><div class="flags">${LANG_ORDER.map(l=>`<button class="flag ${l===lang?'on':''}" data-l="${l}">${LANGS[l].flag}</button>`).join('')}</div><div class="cname"></div><button class="btn small idea">💡 Idea</button></div>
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
 stage.querySelectorAll('.flag').forEach(f=>f.onclick=()=>{lang=f.dataset.l;S.lastLang=lang;save();stage.querySelectorAll('.flag').forEach(x=>x.classList.toggle('on',x===f));sayPhrase(LANGS[lang].hello,lang);bubble(T(LANGS[lang].hello))});
 stage.querySelectorAll('.sw').forEach(s=>s.onclick=()=>{const c=COLS[+s.dataset.i];colour=c.hex;setMode('pen');stage.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on',x===s));cname.textContent=`${LANGS[lang].flag} ${c[lang]}${lang!=='en'?' = '+c.en:''}`;sayItem(c,lang)});
 stage.querySelectorAll('.sz').forEach(s=>s.onclick=()=>{size=+s.dataset.s;stage.querySelectorAll('.sz').forEach(x=>x.classList.toggle('on',x===s));sfx.tap()});
 stage.querySelector('.erB').onclick=()=>{setMode(mode==='eraser'?'pen':'eraser');sfx.tap()};
 stage.querySelector('.unB').onclick=()=>{const h=hist.pop();if(h){ctx.putImageData(h,0,0);sfx.tap()}};
 const clB=stage.querySelector('.clB');let armT;
 clB.onclick=()=>{if(clB.classList.contains('armed')){clearTimeout(armT);clB.classList.remove('armed');pushH();ctx.fillStyle='#fff';ctx.fillRect(0,0,Wd,Ht);tag.textContent='';sfx.pop()}else{clB.classList.add('armed');bubble('Tap again to clear');armT=setTimeout(()=>clB.classList.remove('armed'),2500)}};
 stage.querySelector('.stB').onclick=()=>{
  const o=overlay(`<h2>Pick an animal stamp</h2><div class="stampgrid">${STAMPS.map((a,i)=>`<button data-i="${i}">${uiPic(a.id)}</button>`).join('')}</div><button class="btn ghost small" data-x>Close</button>`);
  o.querySelectorAll('.stampgrid button').forEach(b=>b.onclick=()=>{const a=STAMPS[+b.dataset.i];stampImg=new Image();stampImg.src=`img/${a.id}.webp`;setMode('stamp');close(o);cname.textContent=`${a[lang]}`;sayItem(a,lang)});
  o.querySelector('[data-x]').onclick=()=>close(o)};
 stage.querySelector('.idea').onclick=()=>{const a=rnd(STAMPS);tag.innerHTML=`💡 ${uiPic(a.id,'ic')} <span class="word">${a[lang]}</span>${lang!=='en'?` = ${a.en}`:''}`;
  if(lang==='ga')sayItem(a,'ga');else speak(LANGS[lang].draw(lang==='en'?a.en:a[lang]),lang)};
 stage.querySelector('.svB').onclick=e=>{const out=document.createElement('canvas'),w=Math.min(640,cv.width);out.width=w;out.height=Math.round(cv.height*w/cv.width);
  out.getContext('2d').drawImage(cv,0,0,out.width,out.height);S.drawings.push({url:out.toDataURL('image/jpeg',.75),t:Date.now()});while(S.drawings.length>12)S.drawings.shift();save();
  stamp('studio');addStar(null,'drawings',e.currentTarget);give('artist');if((S.counts.drawings||0)>=5)give('gallery');
  bubble('Saved to your passport! 📘');speak('Beautiful! I put it in your passport.','en');showAwards()}}

/* ============ PASSPORT ============ */
const STAMP_GAMES=[['learn','learn','Learn'],['safari','lion','Safari'],['market','apple','Market'],['bounce','cartwheel','Bounce'],['cafe','croissant','Café'],['stage','theatre','Stage'],['spell','abc','Spelling'],['memory','cards','Memory'],['maths','trophy','Maths']];
function passport(tab='stamps',wl){
 setTop('📘 My Passport');wl=wl||S.lastLang||'fr';
 const nSt=Object.keys(S.stamps).length;let body='';
 if(tab==='stamps')body=`<div class="grid">${STAMP_GAMES.map(([id,img,t])=>{const any=LANG_ORDER.some(l=>S.stamps[id+'-'+l]);return `<div class="stamp ${any?'':'off'}">${uiPic(img,'se')}${t}<span class="sf">${LANG_ORDER.map(l=>`<i class="${S.stamps[id+'-'+l]?'':'dim'}">${LANGS[l].flag}</i>`).join('')}</span></div>`}).join('')}
  ${[['flags','globe','Flags'],['sort','microscope','Science'],['nursery','baby-brother','Nursery'],['studio','palette','Studio']].map(([id,img,t])=>`<div class="stamp ${S.stamps[id]?'':'off'}">${uiPic(img,'se')}${t}</div>`).join('')}</div>`;
 if(tab==='awards')body=`<div class="grid">${AWARDS.map(a=>`<div class="award ${S.awards.includes(a.id)?'':'off'}"><div class="se">${a.e}</div>${a.t}<small>${a.d}</small></div>`).join('')}</div>`;
 if(tab==='words'){const L=LANGS[wl];body=`<div class="tabs sm">${LANG_ORDER.map(l=>`<button data-wl="${l}" class="${l===wl?'on':''}">${LANGS[l].flag} ${LANGS[l].en}</button>`).join('')}</div>
  ${TOPICS.map(t=>{const it=topicItems(t.id);const n=it.filter(w=>mOf(wl,w.id)>=1).length;return `<h3 class="wbh">${t.t} <small>${n}/${it.length}</small></h3><div class="wbook">${it.map(w=>{const v=mOf(wl,w.id);return `<button class="wb ${v?'':'off'}" data-id="${w.id}">${pic(w,'wpic')}<b>${v?w[wl]:'?'}</b><small>${starStr(v)}</small></button>`}).join('')}</div>`}).join('')}`}
 if(tab==='gallery')body=S.drawings.length?`<div class="grid gal">${S.drawings.map((d,i)=>`<img src="${d.url}" data-i="${i}" alt="Drawing ${i+1}">`).join('')}</div>`:`<p class="empty">No drawings yet! Visit the 🎨 Drawing Studio and press 💾 Save.</p>`;
 stage.innerHTML=`<div class="pphead"><span class="b">${buddyPic()}</span><div><h2>${NAME}'s Passport</h2><div>⭐ ${S.stars} stars · 🏅 ${S.awards.length} awards · 📗 ${wordsLearned()} words · 📘 ${nSt} stamps</div></div></div>
  <div class="tabs">${[['stamps','📘 Stamps'],['awards','🏅 Awards'],['words','📗 Word Book'],['gallery','🖼️ Gallery']].map(([k,v])=>`<button data-t="${k}" class="${k===tab?'on':''}">${v}</button>`).join('')}</div>${body}`;
 stage.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{sfx.tap();passport(b.dataset.t,wl)});
 stage.querySelectorAll('[data-wl]').forEach(b=>b.onclick=()=>{sfx.tap();passport('words',b.dataset.wl)});
 stage.querySelectorAll('.wb').forEach(b=>b.onclick=()=>{const id=b.dataset.id;const w=WORD[id]||numItem(+id.slice(4));if(mOf(wl,id))sayItem(w,wl);else dock(`You haven't learned this one yet – try a Learn lesson!`)});
 stage.querySelectorAll('.gal img').forEach(im=>im.onclick=()=>{const i=+im.dataset.i;
  const o=overlay(`<img src="${S.drawings[i].url}" style="width:100%;border-radius:16px"><div class="row"><button class="btn ghost small del">🗑️ Delete</button><button class="btn small" data-x>Close</button></div>`);
  const del=o.querySelector('.del');del.onclick=()=>{if(del.dataset.armed){S.drawings.splice(i,1);save();close(o);passport('gallery')}else{del.dataset.armed=1;del.textContent='Tap again to delete'}};
  o.querySelector('[data-x]').onclick=()=>close(o)})}

/* ============ GROWN-UPS ============ */
function grownups(){loadVoices();
 const vr=(label,code,v,t)=>`<div class="vrow"><span>${label}: ${v?'✅ '+v.name:'⚠️ no voice found'}</span><button class="btn small" data-t="${t}">Test</button></div>`;
 const tog=(k,on)=>`<button class="tg" data-k="${k}">${on?'On':'Off'}</button>`;
 const perLang=LANG_ORDER.map(l=>`${LANGS[l].flag} ${Object.values(S.m[l]||{}).filter(v=>v>=1).length}`).join(' · ');
 const o=overlay(`<h2>Grown-ups' corner</h2>
  <div class="set"><b>Voices on this device</b>
   ${vr('🇫🇷 French','fr',voiceFor('fr'),'fr')}${vr('🇪🇸 Spanish','es',voiceFor('es'),'es')}${vr('🇬🇧 English','en',voiceFor('en'),'en')}${vr('🇮🇪 Irish (clips, else English voice)','ie',voiceFor('ie'),'ga')}
   <p class="note">No voice? Android: Settings → search “Text-to-speech” → Google → Install voice data → French / Spanish. iPhone: Settings → Accessibility → Spoken Content → Voices. Irish: drop clips into audio/ga/ (see the prompt pack) or the game reads spelled-for-sound hints.</p></div>
  <div class="set"><b>Speaking speed</b><div class="seg">${[['.7','Slow'],['.85','Steady'],['1','Normal']].map(([r,n])=>`<button data-r="${r}" class="${+r===S.rate?'on':''}">${n}</button>`).join('')}</div></div>
  <div class="set setrow"><span><b>Sound effects</b></span>${tog('sound',S.sound)}</div>
  <div class="set setrow"><span><b>Music</b><br><small>mp3s in the music/ folder</small></span>${tog('music',S.music)}</div>
  <div class="set setrow"><span><b>Read explanations aloud</b><br><small>buddy narrates instructions</small></span>${tog('explain',S.explain)}</div>
  <div class="set setrow"><span><b>Show how-to-play again</b></span><button class="tg rehelp">Reset</button></div>
  <div class="set"><b>Progress</b> ⭐ ${S.stars} · 🏅 ${S.awards.length} · Words: ${perLang}<div class="row" style="justify-content:flex-start"><button class="btn small bud">Change travel buddy</button><button class="btn small danger rst">Reset everything</button></div></div>
  <p class="credit">${CREDITS.join('<br>')}</p><button class="btn" data-x>Done</button>`);
 o.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const c=b.dataset.t;if(c==='fr')speak(`Bonjour ${NAME_SAY} ! Un, deux, trois !`,'fr');else if(c==='es')speak(`¡Hola ${NAME_SAY}! Uno, dos, tres.`,'es');else if(c==='en')speak(`Hello ${NAME}! One, two, three.`,'en');else sayItem(WORD.hello,'ga').then(()=>sayItem(numItem(1),'ga',{queue:true}))});
 o.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{S.rate=+b.dataset.r;save();o.querySelectorAll('[data-r]').forEach(x=>x.classList.toggle('on',x===b));speak('This is how fast I talk.','en')});
 o.querySelectorAll('.tg[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;S[k]=!S[k];save();b.textContent=S[k]?'On':'Off';if(k==='music'){if(S.music)startMusic();else stopMusic()}sfx.tap()});
 o.querySelector('.rehelp').onclick=e=>{S.seen={};save();e.target.textContent='Done ✔'};
 o.querySelector('.bud').onclick=()=>{close(o);S.buddy=null;save();go(welcome)};
 const rst=o.querySelector('.rst');rst.onclick=()=>{if(rst.dataset.armed){try{localStorage.removeItem(STORE)}catch(e){}S=def();save();close(o);go(welcome)}else{rst.dataset.armed=1;rst.textContent='Tap again – this wipes all progress!'}};
 o.querySelector('[data-x]').onclick=()=>close(o)}

/* ============ START SCREEN ============
   Loads every picture first (with a progress bar), then waits for one
   tap – phones only allow sound and speech after a tap. */
function preloadAll(onProgress){
 const b=buddyObj();
 const list=[...IMGS.map(i=>`img/${i}.webp`),...['art/caoimhe.png','art/caoimhe-cheer.png','art/aidan.png','art/aidan-happy.png','art/aidan-sleep.png',`art/buddy-${b.id}.png`,'art/bg-world.jpg'].filter(x=>ARTSET.has(x)||x.endsWith('.jpg'))];
 let n=0;const keep=[];
 return Promise.all(list.map(u=>new Promise(res=>{const im=new Image();keep.push(im);let t;
  const fin=()=>{clearTimeout(t);n++;onProgress(n/list.length);res()};
  im.onload=()=>{(im.decode?im.decode().catch(()=>{}):Promise.resolve()).then(fin)};im.onerror=fin;t=setTimeout(fin,15000);im.src=u})))
  .then(()=>{window._keepImgs=keep})}
function warmBackgrounds(){ /* fetch the big scenery quietly once the game is running */
 const bgs=['ireland','france','spain','england','market','nursery','safari','farm','sky','sea','jungle','garden','bounce','stage','maths'];
 let i=0;const step=()=>{if(i>=bgs.length)return;const im=new Image();im.onload=im.onerror=()=>setTimeout(step,300);im.src=`art/bg-${bgs[i++]}.jpg`};setTimeout(step,4000)}
function startScreen(){
 const sp=document.createElement('div');sp.id='splash';
 sp.innerHTML=`<div class="spin">${uiPic('passport','sp-pass')}<h1>${NAME}'s<br>Passport</h1><p class="sp-sub">Packing your suitcase…</p><div class="sp-bar"><i></i></div><button class="btn ok sp-go" hidden>▶ Tap to start</button></div>`;
 document.body.appendChild(sp);
 const bar=sp.querySelector('.sp-bar i'),go2=sp.querySelector('.sp-go'),sub=sp.querySelector('.sp-sub');
 const ready=()=>{bar.style.width='100%';sub.textContent=S.buddy?`Welcome back, ${NAME}!`:'Ready for an adventure?';go2.hidden=false;sp.querySelector('.sp-bar').classList.add('done')};
 let shown=false;const show=()=>{if(!shown){shown=true;ready()}};
 preloadAll(p=>{bar.style.width=Math.round(p*100)+'%'}).then(show);setTimeout(show,20000);
 go2.onclick=()=>{
  ac(); /* unlock sound */
  try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){} /* unlock speech */
  startMusic();sfx.fanfare();sp.classList.add('out');setTimeout(()=>sp.remove(),450);
  go(S.buddy?hub:welcome);warmBackgrounds()}}

/* ============ BOOT ============ */
(function boot(){
 const today=new Date().toISOString().slice(0,10);if(!S.days.includes(today)){S.days.push(today);if(S.days.length>60)S.days=S.days.slice(-60);save()}
 if(S.days.length>=3)give('days3');if(S.days.length>=10)give('days10');
 ['touchend','click'].forEach(ev=>document.addEventListener(ev,()=>{ac();if(S.music&&!MP.on&&$('#splash')===null)startMusic()},true));
 startScreen();
 if('serviceWorker' in navigator&&location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(()=>{})}
})();

/* ============ MATHS TESTS (UK Year 1–2) ============ */
const MATHS=[
 {id:'count',t:'Counting',e:'🍎',d:'Count the pictures (up to 20)'},
 {id:'moreless',t:'One more, one less',e:'↕️',d:'Numbers up to 20'},
 {id:'add10',t:'Adding to 10',e:'➕',d:'3 + 4 = ?'},
 {id:'sub10',t:'Taking away',e:'➖',d:'7 − 2 = ?'},
 {id:'bonds',t:'Number bonds to 10',e:'🔟',d:'6 + ? = 10'},
 {id:'add20',t:'Adding & taking away to 20',e:'🧮',d:'12 + 5, 15 − 3'},
 {id:'doubles',t:'Doubles & halves',e:'✌️',d:'Double 4, half of 8'},
 {id:'skip',t:'Counting in 2s, 5s and 10s',e:'🦘',d:'2, 4, 6, ?'},
 {id:'compare',t:'Bigger or smaller?',e:'⚖️',d:'Which number is bigger?'},
 {id:'shapes',t:'Shapes',e:'🔺',d:'Name the shape, count the sides'},
 {id:'mixed',t:'The Big Maths Test',e:'🏆',d:'A bit of everything!'}
];
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const FRUIT=['apple','banana','duck','fish','bee','ladybird','cake','teddy'];
function objs(n,id,cls=''){return `<div class="objs ${cls}">${Array.from({length:n},()=>uiPic(id)).join('')}</div>`}
function numLine(max,hi=[],from){let s='';for(let i=0;i<=max;i++)s+=`<span class="${hi.includes(i)?'hi':''}${i===from?' from':''}">${i}</span>`;return `<div class="nline">${s}</div>`}
function tenFrame(n){return `<div class="tframe">${Array.from({length:10},(_,i)=>`<i class="${i<n?'f':''}"></i>`).join('')}</div>`}
const SHAPES={circle:{s:'<circle cx="50" cy="50" r="40"/>',sides:0},square:{s:'<rect x="15" y="15" width="70" height="70"/>',sides:4},triangle:{s:'<polygon points="50,10 92,88 8,88"/>',sides:3},rectangle:{s:'<rect x="5" y="28" width="90" height="46"/>',sides:4},pentagon:{s:'<polygon points="50,8 92,40 76,90 24,90 8,40"/>',sides:5},hexagon:{s:'<polygon points="28,10 72,10 94,50 72,90 28,90 6,50"/>',sides:6},oval:{s:'<ellipse cx="50" cy="50" rx="44" ry="28"/>',sides:0},star:{s:'<polygon points="50,6 61,38 95,38 67,58 78,92 50,71 22,92 33,58 5,38 39,38"/>',sides:10}};
const shapeSvg=(k,col)=>`<svg viewBox="0 0 100 100" class="shape" style="fill:${col}">${SHAPES[k].s}</svg>`;
function numOpts(ans,lo=0,hi=50){const set=new Set([ans]);let g=0;while(set.size<4&&g++<60){const d=ri(-3,3);const v=ans+d;if(v>=lo&&v<=hi)set.add(v)}let v=ans+4;while(set.size<4)set.add(v++);return shuffle([...set])}
function makeQ(type){
 const it=rnd(FRUIT);
 switch(type){
 case 'count':{const n=ri(3,q20());return{html:`How many?`,say:'How many can you count?',vis:objs(n,it,n>10?'small':''),ans:n,opts:numOpts(n,1,20),aid:numLine(20,[n]),explain:`There are ${n}!`}}
 case 'moreless':{const more=Math.random()<.5,n=ri(1,19),ans=more?n+1:n-1;return{html:`What is one <b>${more?'more':'less'}</b> than <span class="big">${n}</span>?`,say:`What is one ${more?'more':'less'} than ${n}?`,ans,opts:numOpts(ans,0,20),aid:numLine(20,[ans],n),explain:`One ${more?'more':'less'} than ${n} is ${ans}.`}}
 case 'add10':{const a=ri(1,6),b=ri(1,10-a),ans=a+b;return{html:`<span class="big">${a} + ${b} = ?</span>`,say:`What is ${a} add ${b}?`,vis:`<div class="grp">${objs(a,it)}<b>+</b>${objs(b,it)}</div>`,ans,opts:numOpts(ans,0,10),aid:numLine(10,[ans],a),explain:`${a} add ${b} makes ${ans}.`}}
 case 'sub10':{const a=ri(3,10),b=ri(1,a-1),ans=a-b;return{html:`<span class="big">${a} − ${b} = ?</span>`,say:`What is ${a} take away ${b}?`,vis:`<div class="objs">${Array.from({length:a},(_,i)=>`<span class="${i>=a-b?'gone':''}">${uiPic(it)}</span>`).join('')}</div>`,ans,opts:numOpts(ans,0,10),aid:numLine(10,[ans],a),explain:`${a} take away ${b} leaves ${ans}.`}}
 case 'bonds':{const a=ri(1,9),ans=10-a;return{html:`<span class="big">${a} + ? = 10</span>`,say:`${a} add what makes 10?`,vis:tenFrame(a),ans,opts:numOpts(ans,0,10),aid:'<p>Count the empty spaces in the frame!</p>',explain:`${a} and ${ans} make 10!`}}
 case 'add20':{if(Math.random()<.5){const a=ri(5,15),b=ri(1,20-a),ans=a+b;return{html:`<span class="big">${a} + ${b} = ?</span>`,say:`What is ${a} add ${b}?`,ans,opts:numOpts(ans,0,20),aid:numLine(20,[ans],a),explain:`${a} add ${b} makes ${ans}.`}}const a=ri(8,20),b=ri(1,Math.min(9,a)),ans=a-b;return{html:`<span class="big">${a} − ${b} = ?</span>`,say:`What is ${a} take away ${b}?`,ans,opts:numOpts(ans,0,20),aid:numLine(20,[ans],a),explain:`${a} take away ${b} leaves ${ans}.`}}
 case 'doubles':{if(Math.random()<.5){const n=ri(1,10),ans=n*2;return{html:`What is <b>double</b> <span class="big">${n}</span>?`,say:`What is double ${n}?`,vis:`<div class="grp">${objs(n,it,'small')}<b>+</b>${objs(n,it,'small')}</div>`,ans,opts:numOpts(ans,0,20),aid:`<p>Double means add it to itself: ${n} + ${n}</p>`,explain:`Double ${n} is ${ans}.`}}const ans=ri(1,10),n=ans*2;return{html:`What is <b>half</b> of <span class="big">${n}</span>?`,say:`What is half of ${n}?`,vis:objs(n,it,'small'),ans,opts:numOpts(ans,0,20),aid:`<p>Half means share into 2 equal groups.</p>`,explain:`Half of ${n} is ${ans}.`}}
 case 'skip':{const st=rnd([2,5,10]),start=st*ri(0,3),seq=[0,1,2,3].map(i=>start+st*i),ans=start+st*4;return{html:`<span class="big">${seq.join(', ')}, ?</span>`,say:`Counting in ${st}s: ${seq.join(', ')}. What comes next?`,ans,opts:numOpts(ans,0,100),aid:`<p>We're counting in <b>${st}s</b>. Add ${st} each time!</p>`,explain:`${seq.join(', ')}, ${ans}! Counting in ${st}s.`}}
 case 'compare':{let a=ri(1,50),b=ri(1,50);while(b===a)b=ri(1,50);const big=Math.random()<.5,ans=big?Math.max(a,b):Math.min(a,b);return{html:`Which number is <b>${big?'bigger':'smaller'}</b>?`,say:`Which number is ${big?'bigger':'smaller'}? ${a} or ${b}?`,ans,opts:[a,b],aid:numLine(50,[a,b]),explain:`${ans} is ${big?'bigger':'smaller'}.`}}
 case 'shapes':{const keys=Object.keys(SHAPES),k=rnd(keys),col=rnd(['#ef5350','#42a5f5','#66bb6a','#ffca28','#ab47bc','#ff7043']);
  if(Math.random()<.5||!SHAPES[k].sides||k==='star'){const opts=shuffle([k,...shuffle(keys.filter(x=>x!==k)).slice(0,3)]);return{html:`What shape is this?`,say:'What shape is this?',vis:shapeSvg(k,col),ans:k,opts,aid:`<p>${SHAPES[k].sides?`It has ${SHAPES[k].sides} straight sides.`:'It is round, with no corners!'}</p>`,explain:`It's a ${k}!`}}
  const ans=SHAPES[k].sides;return{html:`How many <b>sides</b> does this ${k} have?`,say:`How many sides does this ${k} have?`,vis:shapeSvg(k,col),ans,opts:numOpts(ans,3,8),aid:'<p>Count each straight edge with your finger!</p>',explain:`A ${k} has ${ans} sides.`}}
 }}
function q20(){return 20}
function mathsMenu(){pickLang('Maths Tests 🧮',l=>{
 const o=overlay(`<h2>Which test?</h2><p style="margin:0">${l==='en'?'':`Answers will also be said in ${LANGS[l].en}!`}</p><div class="tgrid">${MATHS.map(m=>{const b=(S.mathsBest||{})[m.id];return `<button class="tcard" data-m="${m.id}"><span class="me">${m.e}</span><b>${m.t}</b><small>${b!=null?`Best: ${b}/10`:m.d}</small></button>`}).join('')}</div><button class="btn ghost small" data-x>Back</button>`,'wide');
 o.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{sfx.tap();close(o);go(maths,l,b.dataset.m)});o.querySelector('[data-x]').onclick=()=>close(o)},{en:true})}
function maths(lang,tid){
 const M=MATHS.find(m=>m.id===tid);setTop(`🧮 ${M.t}`);stage.style.backgroundImage='linear-gradient(rgba(255,255,255,.4),rgba(255,255,255,.4)),url(art/bg-maths.jpg),url(art/bg-england.jpg)';playMusic('maths');newGame();
 const total=10,types=MATHS.filter(m=>m.id!=='mixed').map(m=>m.id);let q=0,score=0;
 const asked=new Set();function ask(){if(q>=total)return done();let Q,tries=0;do{Q=makeQ(tid==='mixed'?rnd(types):tid);tries++}while(asked.has(Q.html+(Q.vis||'').length)&&tries<25);asked.add(Q.html+(Q.vis||'').length);let miss=0,lock=false,hl=0;
  stage.innerHTML=`${dots(q,total)}<div class="mq"><div class="mqt"><button class="ibtn say">🔊</button><div>${Q.html}</div><button class="ibtn hintB">💡</button></div>${Q.vis||''}<div class="aid"></div></div>
   <div class="choices n${Q.opts.length} mopts">${Q.opts.map((v,i)=>`<button class="choice mo" data-i="${i}">${typeof v==='number'?`<b>${v}</b>`:`<b class="sw2">${v}</b>`}<small></small></button>`).join('')}</div><div class="learn"></div>`;
  const s=()=>speak(Q.say,'en');stage.querySelector('.say').onclick=s;s();
  const btns=[...stage.querySelectorAll('.choice')],learnEl=stage.querySelector('.learn'),aid=stage.querySelector('.aid'),hb=stage.querySelector('.hintB');
  hb.onclick=()=>{hl++;game.hints++;hb.classList.remove('pulse');
   if(hl===1){aid.innerHTML=Q.aid;dock('Look at the helper!',{ms:3000})}
   else if(hl===2){const w=btns.filter(b=>Q.opts[+b.dataset.i]!==Q.ans&&!b.classList.contains('faded'));if(w.length>1){const x=rnd(w);x.classList.add('faded');x.disabled=true}}
   else{btns[Q.opts.indexOf(Q.ans)].classList.add('glow');hb.disabled=true}};
  btns.forEach(b=>b.onclick=()=>{if(lock)return;const v=Q.opts[+b.dataset.i];
   if(v===Q.ans){lock=true;b.classList.add('right');if(!miss&&!hl)score++;addStar(lang==='en'?'en':lang,'maths',b);
    let extra='';if(typeof v==='number'&&lang!=='en'&&v>=1&&v<=50)extra=` · <span class="word">${numItem(v)[lang]}</span>`;
    learnEl.innerHTML=`✔ ${Q.explain}${extra}`;
    speak(Q.explain,'en').then(()=>{if(extra)return sayItem(numItem(v),lang,{queue:true})}).then(()=>{if(!miss&&!hl)praise(lang,{queue:true})});
    later(()=>{q++;ask()},extra?3600:2800)}
   else{miss++;b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');sfx.oops();learnEl.textContent='Not quite – have another go!';if(miss===1&&!hl){aid.innerHTML=Q.aid}if(miss===2)hb.classList.add('pulse')}})}
 function done(){S.mathsBest=S.mathsBest||{};const best=Math.max(score,S.mathsBest[tid]??-1);S.mathsBest[tid]=best;save();
  const isNew=stamp('maths-'+lang);give('maths');if(score===10)give('mathsfull');if(MATHS.every(m=>(S.mathsBest[m.id]||0)>=7))give('mathsall');
  const medal=score>=9?'🥇 Gold':score>=7?'🥈 Silver':score>=4?'🥉 Bronze':'⭐ Good try';
  results({img:'trophy',title:`${score} out of 10!`,line:`${medal} – ${M.t}. ${score>=7?'Brilliant maths!':'Keep practising – you can use the 💡 helpers!'}`,lang:lang==='en'?null:lang,isNew,hints:game.hints,again:()=>go(maths,lang,tid),extra:{label:'🧮 Another test',fn:()=>mathsMenu()}})}
 howTo('maths',{title:'Maths Tests',img:'abc',steps:['Read or listen to the question','Tap the right answer','Stuck? 💡 shows a helper like a number line','You get a point for each answer right first time, with no hints!']},ask)}

/* ============ FLAG QUIZ ============ */
const flagImg=(c,cls='flg')=>`<img class="${cls}" src="flags/${c}.svg" alt="" draggable="false">`;
const FLAG_MODES=[
 {id:'easy',t:'Easy',e:'⭐',d:'Famous flags, 3 to choose from',pool:()=>COUNTRIES.filter(x=>x.t===1),n:3},
 {id:'medium',t:'Medium',e:'⭐⭐',d:'More countries, 4 to choose from',pool:()=>COUNTRIES.filter(x=>x.t<=2),n:4},
 {id:'hard',t:'Hard',e:'⭐⭐⭐',d:'Every flag – with tricky lookalikes!',pool:()=>COUNTRIES,n:4,hard:true},
 ...Object.entries(CONTINENTS).map(([k,v])=>({id:k,t:v.t,e:v.e,d:'Flags from '+v.t,pool:()=>COUNTRIES.filter(x=>x.ct===k),n:4,cont:true}))];
function flagMenu(){
 const o=overlay(`<h2>Flag Quiz 🌍</h2><p style="margin:0">Pick a level or a part of the world</p><div class="tgrid">${FLAG_MODES.map(m=>{const b=(S.flagBest||{})[m.id];return `<button class="tcard" data-f="${m.id}"><span class="me">${m.e}</span><b>${m.t}</b><small>${b!=null?`Best: ${b}/10`:m.d}</small></button>`}).join('')}</div><button class="btn ghost small" data-x>Back</button>`,'wide');
 o.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{sfx.tap();close(o);go(flagQuiz,b.dataset.f)});o.querySelector('[data-x]').onclick=()=>close(o)}
function flagDistractors(a,pool,n,hard){
 let cands=[];if(hard){LOOKALIKE.filter(g=>g.includes(a.c)).forEach(g=>g.forEach(c=>{if(c!==a.c)cands.push(COUNTRIES.find(x=>x.c===c))}))}
 cands=shuffle(cands.filter(Boolean));const rest=shuffle(pool.filter(x=>x!==a&&!cands.includes(x)));
 return [...cands,...rest].slice(0,n-1)}
function flagQuiz(mid){
 const M=FLAG_MODES.find(m=>m.id===mid);setTop(`🌍 Flags: ${M.t}`);setBg('world');playMusic('games');newGame();
 const pool=M.pool(),total=Math.min(10,pool.length);const order=shuffle(pool).slice(0,total);let q=0,score=0;
 function ask(){if(q>=total)return done();const a=order[q],opts=shuffle([a,...flagDistractors(a,pool,M.n,M.hard)]);const showFlag=q%2===1;let miss=0,lock=false,hl=0;
  stage.innerHTML=`${dots(q,total)}<div class="mq"><div class="mqt"><button class="ibtn say">🔊</button><div>${showFlag?'Which country has this flag?':`Which flag is <span class="word">${a.n}</span>?`}</div><button class="ibtn hintB">💡</button></div>${showFlag?flagImg(a.c,'flg big'):''}<div class="aid"></div></div>
   <div class="choices ${showFlag?'mopts':'flagopts'} n${opts.length}">${opts.map((x,i)=>`<button class="choice ${showFlag?'mo':'fo'}" data-i="${i}">${showFlag?`<b class="sw2">${x.n}</b>`:flagImg(x.c)}<small></small></button>`).join('')}</div><div class="learn"></div><div class="factbox"></div>`;
  const s=()=>speak(showFlag?'Which country has this flag?':`Which flag is ${a.n}?`,'en');stage.querySelector('.say').onclick=s;s();
  const btns=[...stage.querySelectorAll('.choice')],aid=stage.querySelector('.aid'),hb=stage.querySelector('.hintB'),learnEl=stage.querySelector('.learn');
  hb.onclick=()=>{hl++;game.hints++;hb.classList.remove('pulse');
   if(hl===1){const t=`It's in ${CONTINENTS[a.ct].t}. Its capital city is ${a.cap}.`;aid.innerHTML=`<p>${CONTINENTS[a.ct].e} ${t}</p>`;speak(t,'en')}
   else if(hl===2){const w=btns.filter(b=>opts[+b.dataset.i]!==a&&!b.classList.contains('faded'));if(w.length>1){const x=rnd(w);x.classList.add('faded');x.disabled=true}}
   else{btns[opts.indexOf(a)].classList.add('glow');hb.disabled=true}};
  btns.forEach(b=>b.onclick=()=>{if(lock)return;const x=opts[+b.dataset.i];
   if(x===a){lock=true;b.classList.add('right');if(!miss&&!hl)score++;addStar(null,'flags',b);
    const L=a.lang&&LANGS[a.lang];const langLine=L?` People there speak ${L.en} – ${a.lang==='en'?'like you!':'one of your languages!'}`:'';
    stage.querySelector('.factbox').innerHTML=`<div class="fact">${flagImg(a.c,'flg sm')} <b>${a.n}</b><br>Capital city: <b>${a.cap}</b> · ${CONTINENTS[a.ct].e} ${CONTINENTS[a.ct].t}${a.fact?`<br>🧠 ${a.fact}`:''}${langLine?`<br>🗣️ ${langLine}`:''}<div class="row"><button class="btn small nx">Next ▶</button></div></div>`;
    speak(`Yes! ${a.n}! The capital city is ${a.cap}.${a.fact?' '+a.fact:''}${langLine}`,'en').then(()=>{if(L&&a.lang!=='en')sayPhrase(L.hello,a.lang,{queue:true})});
    stage.querySelector('.nx').onclick=()=>{sfx.tap();q++;ask()}}
   else{miss++;b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');sfx.oops();learnEl.innerHTML=`That's <b>${x.n}</b>${showFlag?'':''}. Try again!`;speak(`That's ${x.n}. Try again!`,'en');if(miss===2)hb.classList.add('pulse')}})}
 function done(){S.flagBest=S.flagBest||{};S.flagBest[mid]=Math.max(score,S.flagBest[mid]??-1);save();
  const isNew=stamp('flags');give('flags');if(mid==='hard'&&score>=8)give('flagexpert');if(Object.keys(CONTINENTS).every(k=>(S.flagBest||{})[k]!=null))give('explorer');
  results({img:'globe',title:`${score} out of ${total}!`,line:`${score>=total-1?'🥇 Flag superstar!':score>=total*.7?'🥈 Brilliant!':'🥉 Great try – the 💡 helps with capital cities!'}`,isNew,hints:game.hints,again:()=>go(flagQuiz,mid),extra:{label:'🌍 Another quiz',fn:()=>flagMenu()}})}
 howTo('flags',{title:'Flag Quiz',img:'globe',steps:['Every country has its own flag','Find the right flag – or name the country','Stuck? 💡 tells you where it is and its capital city','Learn a fun fact about every country!']},ask)}
