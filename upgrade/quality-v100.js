/* MOJ 10 — local search, UI preferences, and reusable editorial templates.
   Fuse.js 7.1.0 (Apache-2.0) is distributed separately with full license. */
(function(){
"use strict";
const normalize=s=>String(s??'').normalize('NFKC').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[۰-۹٠-٩]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.includes(d)?'۰۱۲۳۴۵۶۷۸۹'.indexOf(d):'٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[\u0640\u064b-\u065f\u0670\u200e\u200f]/g,'').replace(/[\u200c\u200d]/g,' ').replace(/\s+/g,' ').toLowerCase().trim();
const compact=s=>s.replace(/\s/g,'');
const cache=new WeakMap();
function docs(p,body){if(!cache.has(p)){let title=normalize(p.title),subtitle=normalize(p.subtitle),text=normalize(body(p));cache.set(p,{p,title,subtitle,text,flat:compact(text),flatTitle:compact(title),topic:normalize(p.topic)})}return cache.get(p)}
function search(posts,q,body){
 q=normalize(q);if(!q)return {items:posts,fuzzy:false};
 const words=q.split(' '),flat=compact(q),entries=posts.map(p=>docs(p,body));
 let exact=entries.map((d,i)=>({d,i,score:d.title===q?100:d.title.includes(q)||d.flatTitle.includes(flat)?80:words.every(w=>d.title.includes(w))?65:d.subtitle.includes(q)?50:d.text.includes(q)||d.flat.includes(flat)?35:words.every(w=>d.text.includes(w))?20:0})).filter(x=>x.score).sort((a,b)=>b.score-a.score||a.i-b.i).map(x=>x.d.p);
 if(exact.length||q.length<4||typeof window.Fuse!=='function')return {items:exact,fuzzy:false};
 const fuse=new window.Fuse(entries,{keys:[{name:'title',weight:0.65},{name:'subtitle',weight:0.25},{name:'topic',weight:0.1}],threshold:0.29,ignoreLocation:true,minMatchCharLength:3});
 return {items:fuse.search(q,{limit:24}).map(x=>x.item.p),fuzzy:true};
}
const templates=[
 {id:'explainer',label:'آموزشی',hint:'پرسش · توضیح · کاربرد',title:'',slides:'پرسش اصلی | \nتوضیح ساده | \nکاربرد عملی | ',visuals:['orbital','grid','signal'],topic:'یادگیری',theme:'cyan'},
 {id:'story',label:'داستان',hint:'آغاز · گره · نتیجه',title:'',slides:'آغاز داستان | \nگره داستان | \nپایان و نتیجه | ',visuals:['ribbon','wave','orbital'],topic:'داستان',theme:'violet'},
 {id:'comparison',label:'مقایسه',hint:'گزینه اول · دوم · انتخاب',title:'',slides:'گزینه اول | \nگزینه دوم | \nجمع‌بندی | ',visuals:['grid','stack','signal'],topic:'تکنیک کاربردی',theme:'lime'},
 {id:'news',label:'خبر مستند',hint:'چه شد · شواهد · اهمیت',title:'',slides:'چه اتفاقی افتاد؟ | \nشواهد و منبع | \nچرا مهم است؟ | ',visuals:['grid','orbital','wave'],topic:'فناوری',theme:'coral'},
 {id:'steps',label:'راهنمای عملی',hint:'شروع · اجرا · بررسی',title:'',slides:'پیش‌نیاز | \nگام‌های اجرا | \nبررسی نتیجه | ',visuals:['blueprint','signal','orbital'],topic:'تکنیک کاربردی',theme:'cyan'}
];
function getTheme(){try{return localStorage.getItem('moj-chrome-theme-v100')==='light'?'light':'dark'}catch{return 'dark'}}
function setTheme(theme){document.documentElement.dataset.mojTheme=theme;try{localStorage.setItem('moj-chrome-theme-v100',theme)}catch{}let b=document.querySelector('#theme100');if(b){b.setAttribute('aria-pressed',String(theme==='light'));b.setAttribute('aria-label',theme==='light'?'پوسته تاریک':'پوسته روشن');b.title=b.getAttribute('aria-label');b.innerHTML=theme==='light'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'}}
document.addEventListener('DOMContentLoaded',()=>{const b=document.querySelector('#theme100');setTheme(getTheme());b?.addEventListener('click',()=>setTheme(getTheme()==='light'?'dark':'light'));});
window.MojQuality100={normalize,search,templates};
})();
