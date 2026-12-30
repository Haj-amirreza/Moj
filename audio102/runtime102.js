/* Playback clock and reversible narration mastering. Original media bytes are unchanged.
   Speech EQ / DynamicsCompressor follow the standard Web Audio API. */
let resumeReel102='',mainGraph102=null,masterPending102=null,masterContext102=null,mainVolume102=1,waiting102=false,audioBuffering102=false,audioError102='',clockOwner102='',clockTime102=-1;
// WebKit can emit waiting while the decoded media clock continues advancing.
function mediaClockReady102(p,tr){
 const owner=p.id+':'+tr.key,t=audio.currentTime;
 if(owner!==clockOwner102){clockOwner102=owner;clockTime102=t;if(t>expectedSeek+.02)audioBuffering102=false}
 else if(Number.isFinite(t)&&Math.abs(t-clockTime102)>.001){clockTime102=t;audioBuffering102=false}
 return true // ready media drives the visual clock even when WebKit emits waiting
}
function voiceKey102(p){return p?.voice82?.key||p?.narration59||(p?.voicePoem?'hafez-voice':'')}
function syncWanted102(p,tr){return !!(p?.type==='reel'&&tr&&audioWanted(p)&&!muted.has(p.id)&&!disabled.has(p.id))}
function mainGain102(value){
 mainVolume102=Math.max(0,Math.min(1.122,Number(value)||0));
 if(mainGraph102){mainGraph102.gain.gain.value=mainVolume102;audio.volume=1}else audio.volume=Math.min(1,mainVolume102)
}
function configureMaster102(key){
 if(!mainGraph102)return;
 const enhanced=cfg.clarity102!==false&&!!DATA.audioMaster102?.[key]?.synth;
 mainGraph102.dry.gain.value=enhanced?0:1;mainGraph102.wet.gain.value=enhanced?1:0;
}
function ensureMaster102(gesture){
 if(!gesture||typeof(window.AudioContext||window.webkitAudioContext)!=='function')return;
 if(mainGraph102){if(masterContext102.state!=='running')masterContext102.resume().then(()=>{if(active&&audioWanted(active.post))syncAudio(true,true)}).catch(()=>{});return}
 if(masterPending102)return;
 try{
  const c=masterContext102||new (window.AudioContext||window.webkitAudioContext)();masterContext102=c;
  masterPending102=Promise.resolve(c.resume()).then(()=>{
    if(c.state!=='running'||mainGraph102)return;
    const gain=c.createGain(),dry=c.createGain(),wet=c.createGain(),hp=c.createBiquadFilter(),presence=c.createBiquadFilter(),comp=c.createDynamicsCompressor();
    hp.type='highpass';hp.frequency.value=65;hp.Q.value=.707;
    presence.type='peaking';presence.frequency.value=2600;presence.Q.value=.85;presence.gain.value=1.25;
    comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=1.8;comp.attack.value=.012;comp.release.value=.15;
    gain.gain.value=mainVolume102;dry.connect(gain);hp.connect(presence);presence.connect(comp);comp.connect(wet);wet.connect(gain);gain.connect(c.destination);
    const src=c.createMediaElementSource(audio);src.connect(dry);src.connect(hp);
    mainGraph102={gain,dry,wet,src};configureMaster102(audioKey);audio.volume=1;
    c.addEventListener('statechange',()=>{if(c.state!=='running'&&active&&syncWanted102(active.post,playbackSourceFor(active.post))){needsGesture=true;audio.pause();pauseText();refreshSoundGate()}});
  }).catch(()=>{/* unsupported audio path: untouched native player remains available */}).finally(()=>masterPending102=null)
 }catch{}
}
function soundWait102(p,tr,wait){
 if(wait!==waiting102){waiting102=wait;if(wait)pauseText();else if(active?.post===p&&st(p).playing)resumeText(st(p).ms)}
 if(active?.card){active.card.dataset.audioWait=String(wait);if(wait)refreshSoundGate()}
}
