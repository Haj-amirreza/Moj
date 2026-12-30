/* Local bounded preference model. No telemetry, identifiers beyond catalog IDs,
   network, collaborative-profile inference, or engagement-maximization target. */
const preferenceKey109='moj-preferences-v109',preference109=new Map(),preferenceReasons109=new Map(),day109=86400000;
let watch109=null,dirty109=0,rankedHome109=false,tailJob109=0;
const clamp109=(n,a,b)=>Math.max(a,Math.min(b,n));
try{const raw=JSON.parse(localStorage.getItem(preferenceKey109)||'[]');
 if(Array.isArray(raw))for(const item of raw.slice(0,350)){
  if(!Array.isArray(item)||item.length!==2)continue;const [id,v]=item;
  if(typeof id==='string'&&id.length<100&&v&&Number.isFinite(v.at)&&v.at<=Date.now()+60000&&Date.now()-v.at<30*day109&&Number.isFinite(v.w)&&Number.isFinite(v.s))preference109.set(id,{at:v.at,w:clamp109(v.w,-1,1),s:clamp109(v.s,0,1)});
 }
}catch{}
function savePreference109(){
 const now=Date.now();for(const [id,v] of preference109)if(now-v.at>=30*day109)preference109.delete(id);
 while(preference109.size>350)preference109.delete(preference109.keys().next().value);
 try{localStorage.setItem(preferenceKey109,JSON.stringify([...preference109]))}catch{}
}
function recordPreference109(p,watch,share=false){
 if(!cfg.forYou||!p||!p.id)return;
 const old=preference109.get(p.id),dt=old?Math.exp(-Math.max(0,Date.now()-old.at)/(7*day109)):0;
 const w=watch==null?(old?.w||0)*dt:clamp109((old?.w||0)*dt*.25+watch*.75,-1,1);
 preference109.delete(p.id);preference109.set(p.id,{w,s:share?1:(old?.s||0)*dt,at:Date.now()});savePreference109();markPreference109();if(share){dirty109=Math.max(2,dirty109);queueTail109()}
}
function markPreference109(){dirty109++}
function watchFrame109(p,dt){
 if(!cfg.forYou||!feed82.completion||p.type!=='reel'||cfg.reduce||!Number.isFinite(dt)||dt<=0||audioBuffering102)return;
 if(watch109?.id!==p.id)watch109={id:p.id,ms:0,coverage:0,duration:Math.max(1000,total(p))};
 watch109.ms+=Math.min(100,dt);watch109.coverage=Math.min(watch109.duration,watch109.coverage+Math.min(100,dt)*effectiveSpeed57());
}
function finishWatch109(swiped=false){
 const v=watch109;watch109=null;
 if(!v||!cfg.forYou||!feed82.completion||!active||active.post.id!==v.id)return;
 const ratio=v.coverage/v.duration;
 // A barely rendered frame or blocked audio does not count as a skip.
 let signal=null;
 if(ratio>=.85&&v.ms>=1500)signal=.9;
 else if(ratio>=.55&&v.ms>=1800)signal=.55;
 else if(ratio>=.25&&v.ms>=2000)signal=.22;
 else if(swiped&&v.ms>=180&&v.ms<1250&&ratio<.12)signal=-.65;
 if(signal!==null)recordPreference109(active.post,signal);
}
function profile109(posts){
 const topic=new Map(),fam=new Map(),explicit=new Map();
 if(!cfg.forYou)return {topic,fam,explicit,active:false};
 const now=Date.now(),byId=new Map(posts.map(p=>[p.id,p]));
 const inc=(m,k,v)=>{if(k)m.set(k,clamp109((m.get(k)||0)+v,-10,10))};
 for(const [id,v] of preference109){
  const p=byId.get(id);if(!p)continue;
  const decay=Math.exp(-Math.max(0,now-v.at)/(7*day109));
  const score=((feed82.completion?v.w*2.7:0)+v.s*3.2)*decay;
  inc(topic,p.topic,score);inc(fam,family74(p),score*.7);
 }
 for(const [ids,weight] of [[liked,3.2],[saved,4.2]])for(const id of ids){const p=byId.get(id);if(!p)continue;inc(topic,p.topic,weight);inc(fam,family74(p),weight*.7)}
 for(const [topic,w] of feed82.weights)explicit.set(topic,clamp109(w*5,-10,10));
 return {topic,fam,explicit,active:topic.size>0||fam.size>0||explicit.size>0};
}
function preferenceScore109(p,profile){
 if(!profile.active)return 0;
 return clamp109((profile.topic.get(p.topic)||0)*.9+(profile.fam.get(family74(p))||0)*.6+(profile.explicit.get(p.topic)||0)*1.1,-25,25);
}
function resetPreferences109(){preference109.clear();preferenceReasons109.clear();watch109=null;dirty109=0;try{localStorage.removeItem(preferenceKey109)}catch{}}
function tier109(p){return !seen74.has(p.id)?0:1}
function adaptTail109(){
 if(!rankedHome109||!cfg.forYou||dirty109<2||!active||view!=='home'||scrollBusy67||dialog.open||document.hidden||pendingActivate101)return;
 if(Math.abs(feed.scrollTop-active.index*feed.clientHeight)>8)return;
 const profile=profile109(allPosts());dirty109=0;if(!profile.active)return;
 const start=active.index+4,limit=Math.min(playlist.length,start+18),horizon=Math.min(playlist.length,start+85);
 // Keep mounted/current/previous positions and the exact planned meme/leisure lanes.
 // Rank only the next unmounted window, within the same viewed tier, and retain every ID.
 for(let i=start;i<limit;i++){
  if(mountedSlots.has(i)||i===placeholder67||!feed.children[i]||feed.children[i].childElementCount)continue;
  const x=playlist[i],kind=feedKind108(x),tier=tier109(x),prior=playlist[i-1],prevFamily=family74(prior);
  // Every fourth slot deliberately remains discovery; preserve it.
  if(i%4===3)continue;
  const score=p=>qualityScore103(p)*.4+preferenceScore109(p,profile)-(p.topic===prior.topic?16:0)-(family74(p)===prevFamily?12:0);
  let best=i,max=score(x);
  for(let j=i+1;j<horizon;j++){
   if(j%4===3||mountedSlots.has(j)||j===placeholder67||feed.children[j]?.childElementCount)continue;
   const candidate=playlist[j];if(feedKind108(candidate)!==kind||tier109(candidate)!==tier)continue;
   // At least the original quality minus a small margin.
   if(qualityScore103(candidate)<qualityScore103(x)-12)continue;
   const n=score(candidate)-(j-i)*.015;if(n>max+1){best=j;max=n}
  }
  if(best!==i){
   const y=playlist[best];playlist[i]=y;playlist[best]=x;
   feed.children[i].setAttribute('aria-label',y.title);feed.children[best].setAttribute('aria-label',x.title);
   rankReasons103.set(y.id,'quality');feedKinds108.set(y.id,kind);preferenceReasons109.set(y.id,preferenceScore109(y,profile));
  }
 }
}
function queueTail109(){
 if(tailJob109||dirty109<2||!rankedHome109||!cfg.forYou)return;
 const epoch=activeEpoch;
 tailJob109=setTimeout(()=>{tailJob109=0;if(activeEpoch===epoch)adaptTail109()},180);
}
