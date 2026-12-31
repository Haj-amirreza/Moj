// A deterministic, content-aware poster system: no image download or canvas needed.
function posterTone1093(p){
 const topic=String(p.topic||''),h=hash('MOJ:poster:'+p.id);
 let choices;
 if(/علم|فضا|فناوری|کدنویسی|کامپیوتر|گوشی|هوش مصنوعی/.test(topic)) choices=['cobalt','ink','mint','paper','teal'];
 else if(/داستان|شعر|فرهنگ|تاریخ|فلسفه|کتاب|جنایی/.test(topic)) choices=['paper','ink','plum','sand','coral'];
 else if(/طنز|انیمه|انیمیشن|بازی|کمیک/.test(topic)) choices=['coral','cobalt','ink','plum','sun'];
 else if(/روان|زندگی|یادگیری|آموزش|زبان|دانستنی/.test(topic)) choices=['mint','paper','teal','sun','plum'];
 else choices=['cobalt','ink','paper','coral','mint','plum','sun','teal','sand'];
 return choices[h%choices.length];
}
function posterMeta1093(el,p){
 el.dataset.poster1093=posterTone1093(p);
 el.dataset.posterKind1093=p.moj93?'diagram':'native';
 el.dataset.posterLayout1093=['hero','headline','editorial'][hash('MOJ:layout:'+p.id)%3];
 el.dataset.posterDense1093=String(Array.from(String(p.title||'')).length>45);
}
