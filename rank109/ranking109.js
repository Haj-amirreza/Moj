/* Balanced discovery: only local editorial metadata, no new tracking or network.
   Meme/entertainment quotas are inventory-aware and never repeat a post. */
const memeIds108=new Set(['moj70-sidequest','moj58-cat-office','moj54-style-reaction','moj49-piccolo-aura','moj56-038-brain','moj56-040-quiet','moj54-style-comic']);
const leisureTopics108=new Set(['داستان','داستان و انیمیشن','انیمه','کمیک','شعر','رادیو']);
function feedKind108(p){
 const id=String(p.id),topic=p.topic;
 if(topic==='طنز'||/(?:^|-)meme(?:-|$)/i.test(id)||memeIds108.has(id))return 'meme';
 if(leisureTopics108.has(topic))return 'leisure';
 if(topic==='بازی'&&!/^(moj9[3-9]-bank-|moj102-|moj99-fresh-reserve-)|امولاتور|پچ؛ نه نسخه|فیزیک بازی/.test(id+' '+p.title))return 'leisure';
 if(topic==='انیمیشن'&&/^(moj63-(grogu|optimus)|moj93-fresh-f08)$/.test(id))return 'leisure';
 return 'learn';
}
// Reserve a small early sampler, then distribute the remaining finite inventory
// across the rest of the tier. If a preference cannot fit, use evenly spaced slots.
function spreadSlots108(slots,kind,count,early){
 const n=slots.length;
 const free=()=>slots.map((x,i)=>x===null?i:-1).filter(i=>i>=0);
 if(!count)return;
 if(n>=48&&count>=early.length+2){
  for(const i of early){if(count&&slots[i]===null){slots[i]=kind;count--}}
 }
 let candidates=free();
 // Separate fun categories when feasible, without suppressing any post.
 if(kind==='leisure'){
  const apart=candidates.filter(i=>slots[i-1]!=='meme'&&slots[i+1]!=='meme');
  if(apart.length>=count)candidates=apart;
 }
 const tail=candidates.filter(i=>i>=24);
 if(n>=48&&tail.length>=count)candidates=tail;
 for(let j=0;j<count;j++){
  const pos=candidates[Math.floor((j+.5)*candidates.length/count)];
  slots[pos]=kind;
 }
}
function scheduleTier108(pool){
 const groups={learn:[],leisure:[],meme:[]};
 for(const x of pool)groups[x.kind].push(x);
 const slots=Array(pool.length).fill(null);
 spreadSlots108(slots,'meme',groups.meme.length,[3,11,21]);
 spreadSlots108(slots,'leisure',groups.leisure.length,[1,6,9,15,18,24]);
 return {groups,slots:slots.map(x=>x||'learn')}
}
const feedKinds108=new Map();
function rankedPosts(){
 const byId=new Map(),all=[];
 for(const p of allPosts()){if(p.long63||byId.has(p.id)||feed82.hidden.has(p.id))continue;byId.set(p.id,p);all.push(p)}
 const now=Date.now(),H=3600000,days=24*H,aff=new Map(),buckets=[[],[],[],[],[]],profile=profile109(all);
 if(cfg.forYou)for(const [set,w] of [[liked,1.3],[saved,2]])for(const id of set){const p=byId.get(id);if(p)aff.set(p.topic,Math.min(7,(aff.get(p.topic)||0)+w))}
 if(cfg.forYou){for(const [k,v] of feed82.weights)aff.set(k,Math.max(-8,Math.min(10,(aff.get(k)||0)+v*3)));if(feed82.completion)for(const p of all){const v=seen74.get(p.id);if(v?.done)aff.set(p.topic,Math.min(10,(aff.get(p.topic)||0)+Math.min(.6,v.done*.22)))}}
 for(const [i,p] of all.entries()){
  const st=seen74.get(p.id),age=st?Math.max(0,now-st.last):Infinity,tier=!st?0:age>=7*days?1:age>=days?2:age>=2*H?3:4;
  buckets[tier].push({p,i,last:st?.last||0,n:st?.n||0,done:st?.done||0,kind:feedKind108(p),fam:family74(p),style:p.slides?.[0]?.cinema81||p.slides?.[0]?.visual81||p.slides?.[0]?.visual93||p.slides?.[0]?.visual72||p.slides?.[0]?.visual||'',sound:p.sound72?.key||p.directedSound||'',quality:qualityScore103(p),personal:preferenceScore109(p,profile),jitter:hash(rankSeed103+':'+p.id)/4294967296})
 }
 buckets[0].sort((a,b)=>(b.quality+b.personal*.55)-(a.quality+a.personal*.55)||a.jitter-b.jitter||a.i-b.i);
 for(let i=1;i<buckets.length;i++)buckets[i].sort((a,b)=>a.last-b.last||a.n-b.n||a.done-b.done||b.quality-a.quality||a.jitter-b.jitter);
 const out=[],tail=[];rankReasons103.clear();feedKinds108.clear();preferenceReasons109.clear();
 for(const pool of buckets){
  const {groups,slots}=scheduleTier108(pool);
  for(const requested of slots){
   const kind=groups[requested].length?requested:['learn','leisure','meme'].find(k=>groups[k].length);
   if(!kind)break;
   const lane=groups[kind],mixed=out.length>=3&&out.length%4===3;
   const candidates=mixed?exploreCandidates103(lane,out.length):lane.slice(0,Math.min(32,lane.length)).map((x,i)=>[x,i]);
   let best=candidates[0][1],max=-Infinity;
   for(let j=0;j<candidates.length;j++){
    const [x,index]=candidates[j],last=tail.at(-1),earlier=tail.at(-2),third=tail.at(-3);
    let score=mixed?x.quality*.22+(hash(rankSeed103+':mix108:'+out.length+':'+x.p.id)/4294967296)*9:x.quality*.48-j*.38;
    score+=(aff.get(x.p.topic)||0)*.35;score+=x.personal*(mixed?.24:.8);
    if(last?.p.topic===x.p.topic)score-=32;else if(earlier?.p.topic===x.p.topic)score-=9;
    if(last?.fam===x.fam)score-=26;else if(earlier?.fam===x.fam||third?.fam===x.fam)score-=9;
    if(last?.style===x.style&&x.style)score-=2.2;if(last?.sound===x.sound&&x.sound)score-=2;
    if(x.n)score-=Math.min(8,Math.max(0,x.n-1)*1.8)+Math.min(4,x.done*.5);
    if(score>max){max=score;best=index}
   }
   const x=lane.splice(best,1)[0];out.push(x.p);rankReasons103.set(x.p.id,mixed?'mix':'quality');feedKinds108.set(x.p.id,kind);preferenceReasons109.set(x.p.id,x.personal);tail.push(x);if(tail.length>3)tail.shift()
  }
 }
 return out
}
