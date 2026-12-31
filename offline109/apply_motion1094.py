"""Add the tested incremental playback and motion layer; keep the published Explore UX."""
def apply_motion1094(engine, here):
    def one(a,b):
        nonlocal engine
        assert engine.count(a)==1,(a,engine.count(a))
        engine=engine.replace(a,b,1)
    one('function hydrateTile67(el,p){',(here/'motion1094.js').read_text()+'\nfunction hydrateTile67(el,p){')
    one("const person=(x,y,color=accent)=>C(x,y-27,12,color)+P(", "const person=(x,y,color=accent)=>(/داستان|فرهنگ|روان|زندگی|زبان|یادگیری/.test(p.topic)||['dialog','quote','subtitle','saytell','roles','needsplit','messagefit','structuredhire','oralhistory'].includes(kind))?miniCharacter1094(x,y,color,fg,bg,color===fg?1:0):C(x,y-27,12,color)+P(")
    one("speed:[.75,1,1.25,1.5,2].includes(old.prefs?.speed)?old.prefs.speed:1",
        "speed:[.75,1,1.25,1.5,1.75,2].includes(old.prefs?.speed)?old.prefs.speed:1,bed1094:[0,.55,1].includes(old.prefs?.bed1094)?old.prefs.bed1094:1")
    one("audio.preload='metadata';audio.loop=false;let audioOwner","audio.preload='metadata';audio.loop=false;pitch1094(audio);let audioOwner")
    one("mainGraph102.gain.gain.value=mainVolume102;audio.volume=1","setGain1094(mainGraph102.gain.gain,masterContext102.currentTime,mainVolume102);audio.volume=1")
    one("audio.addEventListener('playing',()=>{if(active&&audioOwner===active.post.id){unlocked=true;",
        "audio.addEventListener('playing',()=>{if(active&&audioOwner===active.post.id){rampVoice1094();unlocked=true;")
    one("function gainBed88(p,key){let base=mixBed87(p,key);","function gainBed88(p,key){let base=mixBed87(p,key)*cfg.bed1094;")
    one("if(!p||!entry||audioKey===key||!audioWanted(p)||audio.paused","if(!p||!entry||cfg.bed1094===0||audioKey===key||!audioWanted(p)||audio.paused")
    one("layer72.preload='metadata';layer72.loop=true;","layer72.preload='metadata';layer72.loop=true;pitch1094(layer72);")
    one("if(animate)landscape87(e,p,i,st(p).ms);return e}function renderScene72Base","if(animate)landscape87(e,p,i,st(p).ms);return sceneMotion1094(e,p,i)}function renderScene72Base")
    one("function applyRate57(){audio.playbackRate=effectiveSpeed57();for(const x of textAnims)x.anim.playbackRate=effectiveSpeed57()}",
        "function applyRate57(){const r=effectiveSpeed57();audio.playbackRate=r;pitch1094(audio);if(layer72){layer72.playbackRate=r;pitch1094(layer72)}for(const x of textAnims)x.anim.playbackRate=r;active?.card?._mojFrame?.scene?.style.setProperty('--rate1094',String(r))}")
    one("function cycleSpeed(){let a=[.75,1,1.25,1.5,2];cfg.speed=a[(a.indexOf(cfg.speed)+1)%a.length];persist();audio.playbackRate=effectiveSpeed57();if(active){for(const x of textAnims)x.anim.playbackRate=effectiveSpeed57();updateUI(active.card,active.post)}}",
        "function cycleSpeed(){let a=[.75,1,1.25,1.5,1.75,2];cfg.speed=a[(a.indexOf(cfg.speed)+1)%a.length];persist();applyRate57();if(active)updateUI(active.card,active.post)}")
    one('مناسب هدست</p><label class="field"><span>وضوح گفتار','مناسب هدست</p>\'+playbackSettings1094()+\'<label class="field"><span>وضوح گفتار')
    one("mountOffline109();$('#quality87')","mountOffline109();mountPlayback1094();$('#quality87')")
    # Give currently loading narration a head start over speculative visual downloads.
    # After six checks, resume the existing scheduler; a blocked autoplay never deadlocks.
    one("filter(j=>j>=0&&j<playlist.length);let attempts=0;\n function valid75()","filter(j=>j>=0&&j<playlist.length);let attempts=0,audioWaitAttempts1094=0;\n function valid75()")
    one("async function step(deadline){if(!valid75())return;if(deadline&&deadline.timeRemaining()<8",
        "async function step(deadline){if(!valid75())return;if(audio.networkState===2&&audio.readyState<3&&audioWanted(active.post)&&audioWaitAttempts1094++<6){setTimeout(schedule,220);return}if(deadline&&deadline.timeRemaining()<8")
    one("n.style.opacity=String(.34+.66*ease);","n.style.opacity=String(.65+.35*ease);")
    one("layer72.volume=Math.max(0,Math.min(.36,gain));layer72.muted=audio.muted;","if(switched||force)layer72.volume=Math.max(0,Math.min(.36,gain));layer72.muted=audio.muted;")
    one("layer72.volume=Math.max(0,Math.min(.36,layer72.volume+(wanted-layer72.volume)*.38))",
        "layer72.volume=Math.max(0,Math.min(.36,layer72.volume+(wanted-layer72.volume)*(wanted<layer72.volume ? .58 : .16)))")
    # WebKit regression: an old result may be clicked during the debounce and a
    # focused search control can change the viewport on feed entry. Local query
    # results are rebuilt atomically before the next input/click event.
    one("$('#searchBox').oninput=e=>{query=e.target.value;clearTimeout(gridTimer);gridTimer=setTimeout(()=>{if(view==='explore')buildGrid()},85)}",
        "$('#searchBox').oninput=e=>{query=e.target.value;clearTimeout(gridTimer);if(view==='explore'){exploreScroll=0;explore.scrollTop=0;buildGrid()}}")
    one("exploreScroll=explore.scrollTop;backExplore=true;const a=[...gridPosts67.values()];setView('home',a.findIndex(p=>p.id===b.dataset.goto),a)",
        "const a=[...gridPosts67.values()],selected=a.findIndex(p=>p.id===b.dataset.goto);if(selected<0)return;exploreScroll=explore.scrollTop;backExplore=true;if(explore.contains(document.activeElement))document.activeElement.blur();setView('home',selected,a)")
    return engine
