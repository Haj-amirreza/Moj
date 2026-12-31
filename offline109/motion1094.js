/* Transitions adapted from the project's explore-moj-v11 motion profiles.
   Native compositor-friendly CSS, existing slide clocks and content remain in charge. */
function motionProfile1094(p,i=0){
 const topic=String(p?.topic||''),id=String(p?.id||''),tags=(p?.tags56||[]).join(' ');
 const lane=/طنز|کمیک|میم/.test(topic+' '+tags)||/(?:^|-)meme(?:-|$)/.test(id)?'meme':
 (/trend|ترند/.test(id+' '+tags)||p?.slides?.some(s=>!!s.trend))?'trend':
 /داستان|انیمه|رادیو|شعر|فرهنگ|تاریخ/.test(topic)?'story':
 /روان|زندگی|فلسفه|خلاصه کتاب/.test(topic)?'emotion':'learn';
 const motions={meme:['meme-bounce','meme-pop','meme-wiggle'],trend:['trend-pulse','trend-sweep','trend-pop'],learn:['learn-rise','learn-slide','learn-focus'],story:['story-drift','story-zoom','story-fade'],emotion:['emotion-fade','emotion-breathe','emotion-drift']};
 const templates={meme:['typo','meme-card','poster'],trend:['bento','chart','grid'],learn:['grid','chart','quadrant'],story:['poster','calligraphy','cinematic'],emotion:['quadrant','profile','cinematic']};
 return {lane,motion:motions[lane][hash('motion:'+id+':'+i)%3],template:templates[lane][hash('template:'+id)%3]};
}
function sceneMotion1094(e,p,i){
 const d=motionProfile1094(p,i);
 e.dataset.motion1094=d.motion;e.dataset.template1094=d.template;e.dataset.lane1094=d.lane;
 e.style.setProperty('--rate1094',String(effectiveSpeed57()));
 return e;
}
function pitch1094(a){
 if(!a)return;
 try{if('preservesPitch'in a)a.preservesPitch=true;if('webkitPreservesPitch'in a)a.webkitPreservesPitch=true;}catch{}
}
function setGain1094(param,now,target){
 try{param.cancelScheduledValues(now);param.setValueAtTime(target,now)}catch{param.value=target}
}
function rampGain1094(param,now,target){
 // A 28ms de-click ramp, not a delayed start or a long fade that loses the first words.
 try{param.cancelScheduledValues(now);param.setValueAtTime(target*.18,now);param.linearRampToValueAtTime(target,now+.028)}catch{param.value=target}
}
function rampVoice1094(){
 if(mainGraph102&&masterContext102?.state==='running')rampGain1094(mainGraph102.gain.gain,masterContext102.currentTime,mainVolume102);
}
function playbackSettings1094(){
 const choices=[.75,1,1.25,1.5,1.75,2];
 return '<label class="field"><span>سرعت پخش (حفظ زیر و بمی صدا)</span><select id="rate1094">'+choices.map(v=>'<option value="'+v+'" '+(cfg.speed===v?'selected':'')+'>'+fa(v)+'×'+(v===1?' · عادی':'')+'</option>').join('')+'</select></label><label class="field"><span>موزیک و فضای پس‌زمینه زیر نریشن</span><select id="bed1094"><option value="0" '+(cfg.bed1094===0?'selected':'')+'>خاموش</option><option value="0.55" '+(cfg.bed1094===.55?'selected':'')+'>ملایم</option><option value="1" '+(cfg.bed1094===1?'selected':'')+'>عادی</option></select></label>';
}
function mountPlayback1094(){
 $('#rate1094').onchange=e=>{const n=Number(e.target.value);if([.75,1,1.25,1.5,1.75,2].includes(n)){cfg.speed=n;applyRate57();persist()}};
 $('#bed1094').onchange=e=>{const n=Number(e.target.value);if([0,.55,1].includes(n)){cfg.bed1094=n;if(n===0)layerStop72();persist()}};
}
/* Reuse the existing 58-series vector head with the 81-series rounded
   character proportions, fitting the original 93-series person bounds.
   Palette roles remain semantic and science/scale pictograms are unchanged. */
function miniCharacter1094(x,y,color,fg,bg,variant){
 const d=variant?1:-1,skin=variant?'#dca77d':'#f2c8a4',head=svgHead58(variant,'story').replace(/#bbdce3|#efeff1/g,skin);
 const path=(v,fill,stroke,w)=>'<path d="'+v+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const leg=path('M-6 23 L-12 44 L-19 48 M6 23 L12 44 L19 48','none',fg,7);
 const arms=path('M-11 -8 Q-19 0 -22 14 M11 -8 Q20 0 22 14','none',color,7)+'<circle cx="-22" cy="14" r="3.4" fill="'+skin+'"/><circle cx="22" cy="14" r="3.4" fill="'+skin+'"/>';
 const body=path('M-10 -12 Q0 -17 10 -12 L13 17 Q0 28 -13 17 Z',color,bg,1.5)+path('M0 -10 L0 18','none',bg,1.25);
 const hair=path(d===1?'M-10 -30 Q-10 -41 1 -40 Q9 -39 11 -30 L4 -34 L-4 -31 Z':'M-11 -29 Q-13 -39 -4 -40 Q10 -43 12 -29 L2 -34 L-5 -32 Z','#273039','#273039',.6);
 return '<g transform="translate('+x+' '+y+')">'+leg+arms+body+'<g transform="translate(0 -27) scale(.43) translate(0 108)">'+head+'</g>'+hair+'</g>';
}
