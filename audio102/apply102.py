from pathlib import Path
import json,re,sys
site=Path(sys.argv[1]);here=Path(__file__).parent
def one(s,a,b):
 assert s.count(a)==1,(a[:120],s.count(a))
 return s.replace(a,b,1)
engine=(site/'engine-v101.js').read_text()
engine=one(engine,"const DATA=window.MOJ_WEB_DATA;delete window.MOJ_WEB_DATA;","const DATA=window.MOJ_WEB_DATA;delete window.MOJ_WEB_DATA;\n"+(here/'runtime102.js').read_text())
engine=one(engine,"function isVoice63(p){return !!(p&&(p.voicePoem||p.narration59))}","function isVoice63(p){return !!voiceKey102(p)}")
engine=one(engine,"'پروژه‌ها','فرهنگ','علم','فناوری','یادگیری','زندگی'];","'پروژه‌ها','فرهنگ','تاریخ','علم','فناوری','یادگیری','زندگی'];")
# Ordinary navigation restarts a reel at the first frame; explicit watch-history resume keeps its position.
engine=one(engine,"const slot=feed.children[i],p=playlist[i];if(!slot.querySelector('.player'))","const slot=feed.children[i],p=playlist[i];if(p.type==='reel'&&resumeReel102!==p.id){const state=st(p);state.i=0;state.ms=0;state.done=false;state.playing=!cfg.reduce;state.carouselMs=0;}resumeReel102='';if(!slot.querySelector('.player'))")
engine=one(engine,"s.done=false;s.playing=false;dialog.close();backExplore=false;setView('home',a.indexOf(p),a)","s.done=false;s.playing=false;resumeReel102=p.id;dialog.close();backExplore=false;setView('home',a.indexOf(p),a)")
# The sound gate follows all audible reels. Never override an explicit mute/sound choice.
start=engine.index('function voiceGate63(p){')
end=engine.index('function prettyLong63',start)
engine=engine[:start]+"""function voiceGate63(p){
 return !!(p&&view!=='explore'&&!dialog.open&&syncWanted102(p,playbackSourceFor(p))&&(voiceBlocked65===p.id||needsGesture&&!unlocked||audioError102===p.id||mainGraph102&&masterContext102?.state!=='running'))
}
function voiceStart63(){
 if(!active||dialog.open)return;const p=active.post,s=st(p);
 if(audioError102===p.id){audioError102='';audioKey='';}
 if(s.done){s.i=0;s.ms=0;s.done=false;renderScene(active.card,p,true)}
 if(p.type==='reel')s.playing=true;updateUI(active.card,p);
 start(true,true)
}
"""+engine[end:]
engine=one(engine,"const txt='برای شروع صدا، یک بار صفحه را لمس کن';","const txt=audioError102===p?.id?'صدا آماده نشد؛ تلاش مجدد':'برای پخش ریلز با صدا، یک‌بار لمس کن';")
engine=one(engine,"function stop(){layerStop72();","function stop(){waiting102=false;audioBuffering102=false;layerStop72();")
engine=one(engine,"function syncAudio(seek=true,gesture=false){if(!active","function syncAudio(seek=true,gesture=false){if(gesture)ensureMaster102(true);if(!active")
engine=one(engine,"audioKey=tr.key;audio.src=voiceURL63(tr);","audioKey=tr.key;audioError102='';audio.preload=fasterConnection101()?'auto':'metadata';audio.src=voiceURL63(tr);")
engine=one(engine,"if(isVoice63(p)&&tr.exact){audioFadeAt=0;audio.volume=audioFadeTarget}else if(switched&&p.id!==RETRO_ID){audioFadeAt=performance.now();audio.volume=0}else if(!audioFadeAt)audio.volume=audioFadeTarget;","configureMaster102(tr.key);audioFadeAt=0;mainGain102(audioFadeTarget);")
engine=one(engine,"seekGuardUntil=performance.now()+145;expectedSeek=","seekGuardUntil=performance.now()+(tr.exact?0:35);expectedSeek=")
# On locked media contexts don't let clock run silently.
engine=one(engine,"if((audio.readyState<1&&!gesture)||!audio.paused||playPending&&!gesture){","if(mainGraph102&&masterContext102.state!=='running'){needsGesture=true;refreshSoundGate();return}if((audio.readyState<1&&!gesture)||!audio.paused||playPending&&!gesture){")
engine=one(engine,"if(isVoice63(p))voiceBlocked65=p.id;","voiceBlocked65=p.id;")
engine=one(engine,"unlocked=true;needsGesture=false;voiceBlocked65='';refreshSoundGate()}});","unlocked=true;needsGesture=false;voiceBlocked65='';audioError102='';audioBuffering102=false;soundWait102(active.post,playbackSourceFor(active.post),false);refreshSoundGate()}});")
engine=one(engine,"else{needsGesture=true;refreshSoundGate();notify('پخش این صدا ممکن نشد؛ فضای صوتی دیگری انتخاب کن.')}","else{audioError102=p.id;needsGesture=true;voiceBlocked65=p.id;refreshSoundGate();notify('صدا آماده نشد؛ برای تلاش مجدد دکمهٔ پخش را بزن.')}") 
engine=one(engine,"if(next?.key!==audioKey)syncAudio(true);else{needsGesture=true;refreshSoundGate()}","if(next?.key!==audioKey)syncAudio(true);else{audioError102=p.id;needsGesture=true;voiceBlocked65=p.id;refreshSoundGate()}")
# Pause text motion with media buffering, and use actual audio playback clock from t=0 rather than wall clock.
engine=one(engine,"if(p.type==='reel'&&s.playing){if(isVoice63(p)&&tr?.exact&&!muted.has(p.id)&&!disabled.has(p.id)&&(!live&&(!Number.isFinite(audio.currentTime)||audio.currentTime*1000<tr.end-160))){refreshSoundGate();raf=requestAnimationFrame(frame);return}","if(p.type==='reel'&&s.playing){const atEnd=audioOwner===p.id&&audioKey===tr?.key&&audio.readyState>=1&&(audio.ended||!tr?.loop&&Number.isFinite(tr?.end)&&audio.currentTime*1000>=tr.end-160);const wait=syncWanted102(p,tr)&&!live&&!atEnd;if(wait){soundWait102(p,tr,true);raf=requestAnimationFrame(frame);return}soundWait102(p,tr,syncWanted102(p,tr)&&audioBuffering102);")
engine=one(engine,"&&audio.readyState>=2&&now>=seekGuardUntil&&tr;","&&audio.readyState>=2&&tr&&mediaClockReady102(p,tr)&&now>=seekGuardUntil&&(!mainGraph102||masterContext102?.state==='running')&&tr;")
engine=one(engine,"resumeText(active.post.type==='carousel'?(st(active.post).carouselMs||0):st(active.post).ms);raf=requestAnimationFrame(frame)","if(syncWanted102(active.post,playbackSourceFor(active.post))&&audio.paused)soundWait102(active.post,playbackSourceFor(active.post),true);else resumeText(active.post.type==='carousel'?(st(active.post).carouselMs||0):st(active.post).ms);raf=requestAnimationFrame(frame)")
# Existing volume fades and sliders use one volume path; source media is never rewritten.
engine=engine.replace("audio.volume=audioFadeTarget*v","mainGain102(audioFadeTarget*v)").replace("audio.volume=audioFadeTarget*f","mainGain102(audioFadeTarget*f)").replace("audio.volume=audioFadeTarget*a","mainGain102(audioFadeTarget*a)").replace("audio.volume=audioFadeTarget;","mainGain102(audioFadeTarget);")
engine=one(engine,"function safeGain87(key,value){const q=DATA.quality87?.audio?.[key];return Math.max(0,Math.min(q?.max??1,Number(value)||0))}","function safeGain87(key,value){const q=DATA.quality87?.audio?.[key],m=DATA.audioMaster102?.[key];return Math.max(0,Math.min(m?.max??q?.max??1,Number(value)||0))}")
engine=one(engine,"function autoVoice87(p,key,def){const q=DATA.quality87?.audio?.[key];","function autoVoice87(p,key,def){const measured=DATA.audioMaster102?.[key];if(measured&&voiceKey102(p)===key)return safeGain87(key,measured.gain);const q=DATA.quality87?.audio?.[key];")
# stronger yet smooth bed ducking under narration; source mix stays available
engine=one(engine,"if(a===null)return base;const level=Math.max(a,b*.95,c*.84);return Math.max(0,Math.min(.29,base*(1.19-.53*level)))","if(a===null)return base*.72;const level=Math.max(a,b*.95,c*.84);return Math.max(0,Math.min(.21,base*(1.02-.62*level)))")
engine=one(engine,"gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(v,t+Math.min(.012,len/4));gain.gain.setValueAtTime(v,t+Math.max(len-.035,len/3));","const underSpeech=voiceKey102(active?.post)===audioKey?.toString()?.trim(),vol=underSpeech?v*.70:v;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+Math.min(.012,len/4));gain.gain.setValueAtTime(vol,t+Math.max(len-.035,len/3));")
# Existing UI gesture is recognized without forcing the user to double tap.
engine=one(engine,"if(isVoice63(p)&&e.target.closest?.('.stage')&&voiceGate63(p))gestureAudio65=performance.now();syncAudio(false,true)","if(e.target.closest?.('.stage')&&voiceGate63(p))gestureAudio65=performance.now();ensureMaster102(true);syncAudio(true,true)")
engine=one(engine,"if(needsGesture||!unlocked||voiceBlocked65===p.id){","ensureMaster102(true);if(needsGesture||!unlocked||voiceBlocked65===p.id||audioError102===p.id){")
# expose clarity option in settings, but defaults on when supported.
engine=one(engine,"let cfg={quality87:","let cfg={clarity102:old.prefs?.clarity102!==false,quality87:")
# simple UI option within existing settings; event attached immediately after settings opens.
engine=one(engine,"<p class=\"audio90-note\">صدا: مونو روی هر دو کانال چپ و راست (Dual Mono) · مناسب هدست</p>","<p class=\"audio90-note\">صدا: شروع همگام، تراز حجم نریشن و وضوح گفتار · مناسب هدست</p><label class=\"field\"><span>وضوح گفتار (پردازش ملایم صدا)</span><input id=\"clarity102\" type=\"checkbox\" '+(cfg.clarity102?'checked':'')+'></label>")
# attach delegated event to dialog rather than altering the original settings initializer
engine += "\naudio.addEventListener('waiting',()=>{if(active&&audioOwner===active.post.id&&syncWanted102(active.post,playbackSourceFor(active.post))){audioBuffering102=true;soundWait102(active.post,playbackSourceFor(active.post),true)}});\n// MOJ 102 clarity toggle; existing settings persistence retained.\ndocument.addEventListener('change',e=>{if(e.target?.id==='clarity102'){cfg.clarity102=e.target.checked;configureMaster102(audioKey);persist()}});\n"
# engine is top-level script; appended listener needs access to top-level lexical scope; see build syntax check.
(site/'engine-v102.js').write_text(engine)
html=(site/'index.html').read_text()
html=one(html,'content="10.1-web.1"','content="10.2-web.1"')
html=one(html,'<script defer src="./engine-v101.js"></script>','<script defer src="./engine-v102.js"></script>')
html=one(html,'</head>','<style>#soundGate{max-width:min(90vw,360px);white-space:normal;line-height:1.55}.player[data-audio-wait=true] .story-progress{opacity:.9}</style></head>')
(site/'index.html').write_text(html)
m=json.loads((site/'bank-release.json').read_text());m['version']='10.2-web.1';m['audioUpgrade']={'measurement':json.loads((site/'audio-quality-v102.json').read_text()) if (site/'audio-quality-v102.json').exists() else None,'clock':'first-frame audio sync for every audible reel','normalization':'measured EBU R128 per narration','clarity':'optional speech-only EQ and gentle compression','originalMediaPreserved':True};(site/'bank-release.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
am=json.loads((site/'asset-manifest.json').read_text());am['version']='10.2-web.1';am['entry_bytes']=(site/'index.html').stat().st_size;(site/'asset-manifest.json').write_text(json.dumps(am,ensure_ascii=False,separators=(',',':')))
