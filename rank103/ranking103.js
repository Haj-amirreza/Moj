/* Quality-first discovery, with structured exploration. Quality is a transparent
   production-readiness heuristic, not a human rating or a predicted satisfaction score. */
const rankSeed103=Math.floor(Math.random()*0xffffffff),qualityCache103=new WeakMap(),rankReasons103=new Map();
function qualityScore103(p){
 let cached=qualityCache103.get(p);if(cached!==undefined)return cached;
 const scenes=p.slides||[],n=scenes.length||1,voice=voiceKey102(p),a=DATA.audio[voice],measured=DATA.audioMaster102?.[voice];
 const verifiedSources=(p.sources||[]).filter(s=>!!verifiedHttps(s));
 let q=p.type==='reel'?8:2;
 if(verifiedSources.length)q+=15+Math.min(3,verifiedSources.length-1);
 if(voice&&a){q+=18;if(a.dualMono90)q+=5;if(measured){q+=3;if(measured.lra<=10)q+=2;else if(measured.lra<=15)q+=1}}
 const dedicated=scenes.filter(s=>s.visual93||s.cinema81||s.visual81||s.cine58||s.art56).length;
 q+=22*dedicated/n;
 if(p.moj93||scenes.some(s=>s.cinema81||s.cine58))q+=7;
 if(DATA.research89?.timings?.[p.id]||p.voice88)q+=4;
 const goodText=scenes.filter(s=>typeof s.h==='string'&&s.h.length>1&&s.h.length<=90&&typeof s.p==='string'&&s.p.trim().length>5&&s.p.length<=400).length;
 q+=9*goodText/n;
 if(scenes.length>=2&&scenes.length<=6)q+=5;
 const seconds=scenes.reduce((t,s)=>t+duration(s),0)/1000;if(seconds>=12&&seconds<=100)q+=4;
 if(p.type==='reel'&&!voice)q-=7;
 cached=Math.max(0,Math.min(100,Math.round(q)));qualityCache103.set(p,cached);return cached
}
function exploreCandidates103(pool,step){
 const limit=Math.min(24,pool.length),chosen=new Set();
 if(pool.length<=limit)return pool.map((x,i)=>[x,i]);
 // A bounded sample from the full unseen bucket; quality is a small tie-breaker.
 for(let k=0;chosen.size<limit&&k<limit*20;k++)chosen.add(hash(rankSeed103+':'+step+':'+k)%pool.length);
 for(let k=0;chosen.size<limit;k++)chosen.add((hash(rankSeed103+':'+step)+k)%pool.length);
 return [...chosen].map(i=>[pool[i],i])
}
function rankedPosts(){
 const byId=new Map(),all=[];
 for(const p of allPosts()){if(p.long63||byId.has(p.id)||feed82.hidden.has(p.id))continue;byId.set(p.id,p);all.push(p)}
 const now=Date.now(),H=3600000,days=24*H,aff=new Map(),buckets=[[],[],[],[],[]];
 if(cfg.forYou)for(const [set,w] of [[liked,1.3],[saved,2]])for(const id of set){const p=byId.get(id);if(p)aff.set(p.topic,Math.min(7,(aff.get(p.topic)||0)+w))}
 if(cfg.forYou){for(const [k,v] of feed82.weights)aff.set(k,Math.max(-8,Math.min(10,(aff.get(k)||0)+v*3)));if(feed82.completion)for(const p of all){const v=seen74.get(p.id);if(v?.done)aff.set(p.topic,Math.min(10,(aff.get(p.topic)||0)+Math.min(.6,v.done*.22)))}}
 for(const [i,p] of all.entries()){
  const st=seen74.get(p.id),age=st?Math.max(0,now-st.last):Infinity,tier=!st?0:age>=7*days?1:age>=days?2:age>=2*H?3:4;
  buckets[tier].push({p,i,last:st?.last||0,n:st?.n||0,done:st?.done||0,fam:family74(p),style:p.slides[0]?.cinema81||p.slides[0]?.visual81||p.slides[0]?.visual93||p.slides[0]?.visual72||p.slides[0]?.visual||'',sound:p.sound72?.key||p.directedSound||'',quality:qualityScore103(p),jitter:hash(rankSeed103+':'+p.id)/4294967296})
 }
 buckets[0].sort((a,b)=>b.quality-a.quality||a.jitter-b.jitter||a.i-b.i);
 for(let i=1;i<buckets.length;i++)buckets[i].sort((a,b)=>a.last-b.last||a.n-b.n||a.done-b.done||b.quality-a.quality||a.jitter-b.jitter);
 const out=[],tail=[];rankReasons103.clear();
 for(const pool of buckets)while(pool.length){
  // First three quality-weighted, then one exploratory pick per four. All stay in the current seen tier.
  const mixed=out.length>=3&&out.length%4===3;
  const candidates=mixed?exploreCandidates103(pool,out.length):pool.slice(0,Math.min(32,pool.length)).map((x,i)=>[x,i]);
  let best=candidates[0][1],max=-Infinity;
  for(let j=0;j<candidates.length;j++){
   const [x,index]=candidates[j],last=tail.at(-1),earlier=tail.at(-2),third=tail.at(-3);
   let score=mixed?x.quality*.045+(hash(rankSeed103+':mix:'+out.length+':'+x.p.id)/4294967296)*9:x.quality*.48-j*.38;
   score+=(aff.get(x.p.topic)||0)*.62;if(cfg.forYou)score+=(feed82.weights.get(x.p.topic)||0)*1.5;
   if(last?.p.topic===x.p.topic)score-=32;else if(earlier?.p.topic===x.p.topic)score-=7;
   if(last?.fam===x.fam)score-=22;else if(earlier?.fam===x.fam||third?.fam===x.fam)score-=7;
   if(last?.style===x.style&&x.style)score-=2.2;if(last?.sound===x.sound&&x.sound)score-=2;
   if(x.n)score-=Math.min(8,Math.max(0,x.n-1)*1.8)+Math.min(4,x.done*.5);
   if(score>max){max=score;best=index}
  }
  const x=pool.splice(best,1)[0];out.push(x.p);rankReasons103.set(x.p.id,mixed?'mix':'quality');tail.push(x);if(tail.length>3)tail.shift()
 }
 return out
}
