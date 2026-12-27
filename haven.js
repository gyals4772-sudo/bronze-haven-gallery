'use strict';
(()=>{
const {cast,extras,wear,groups,ordinary,festivals}=window.HAVEN;
const $=s=>document.querySelector(s);
const icon=(name,extra='')=>'<svg aria-hidden="true" class="'+extra+'"><use href="#'+name+'"/></svg>';
const clean=x=>String(x).normalize('NFC').toLowerCase().replace(/[\s·.!_-]/g,'');
const all=cast.concat(extras),book=new Map(all.map(c=>[c.id,c]));
const daily={
 m1:['마르타 빵집 · 시장','아침 일찍 마르타 빵집에서 식사합니다. 오전 10시부터 청동종 시장을 둘러보고 오후 4시면 빵집으로 돌아와요.'],
 m2:['북문 · 북쪽 숲 · 길드','새벽엔 북문 성벽 광장에, 아침 8시부터는 북쪽 숲에 있어요. 오후 4시쯤 모험가 길드에 들렀다가 저녁은 붉은 멧돼지 주점에서 먹습니다.'],
 m3:['물안개 학구 · 시장','학구를 돌며 책을 배달합니다. 정오에는 마르타 빵집에서 점심을 먹고, 오후 5시가 지나면 청동종 시장으로 향해요.'],
 m4:['시장 · 광산 · 부두','아침엔 청동종 시장에서 재료를 살핍니다. 오전 11시에 북부 광산으로, 오후 3시에 황동 부두로 옮겨 다니다 저녁 6시엔 주점에서 쉽니다.'],
 m5:['시내 다섯 구역','청동종 시장과 황동 부두, 은빛 언덕, 물안개 학구, 북문 성벽 광장으로 편지를 나릅니다. 날짜와 시간에 따라 배달 순서가 달라져요.'],
 m6:['크레스트 · 드 베르 저택','폰 크레스트 저택과 드 베르 구 저택에서 회색 작업복을 입고 청소와 식사 준비를 맡아요.'],
 m7:['은빛 언덕의 세 저택','폰 크레스트, 로즈, 드 베르 가문의 저택에서 손님을 안내하고 집안일을 살핍니다.'],
 m8:['로즈 백작 저택','은빛 언덕 로즈 백작 저택의 접객 담당이에요. 남색 앞치마 차림으로 응접실과 다과 자리를 준비합니다.'],
 m9:['은빛 신전','은빛 언덕의 신전에서 예배를 안내합니다. 곤란한 일을 겪은 사람을 도울 물품을 찾기도 해요.'],
 m10:['북문 성벽 광장','북문을 지키며 도시를 드나드는 사람들을 확인합니다. 성문 양쪽 초소를 살펴보세요.'],
 m11:['은빛 기사단 본부','은빛 언덕의 기사단 본부에서 당직을 섭니다. 훈련에도 끄떡없는 튼튼한 보급품을 눈여겨봐요.'],
 m12:['뒷골목 · 시장 · 북문','뒷골목 천막에서 지냅니다. 오전 10시에는 청동종 시장에서, 정오부터 오후 2시까지는 북문에서 빵과 동전을 구해요.'],
 m13:['뒷골목 · 주점','낮에는 등불방에서 쉬고 오후 3시에 붉은 멧돼지 주점에서 늦은 식사를 합니다. 오후 5시부터 새벽까지 뒷골목 등불 아래에서 손님을 기다려요.']
};
for(const c of extras)[c.place,c.bio]=daily[c.id];
const privateBook=c=>!c.poses||[1,2,3,6,8,12,13].includes(Number(c.id.slice(1)))?'<a class="lt-room" href="https://lunatalk.chat/character/detail/76611#charDescriptionHost" target="_blank" rel="noopener noreferrer">루나톡 작품 소개 · 19+ 인물 도감 ↗</a>':'';
const isTown=c=>!!c.poses;
const wardrobes=(c,x)=>isTown(c)?{id:'town',name:'주민 기본복',label:'주민',scenes:c.poses}:wear[x];
const poseFor=(c,x,n)=>isTown(c)?(n<=c.poses.length?n:1):n<=wear[x].scenes.length?n:2;
const src=(c,x,n)=>'art/'+wardrobes(c,x).id+'/ch-'+c.id+'-'+n+'.webp';
const ref=(c,x,n)=>'#'+c.id+'/'+wardrobes(c,x).id+'/'+n;
const pinsKey='bronze-haven.favourites.1';
const readPins=()=>{try{const v=JSON.parse(localStorage.getItem(pinsKey));if(Array.isArray(v))return v.filter(id=>book.has(id))}catch{}return []};
let pins=new Set(readPins()),route='cast',season=0,fest=false,chosen=2,townPose=1,group=-1,found=[],detail=null,comeBack=null,viewer=null;
const query=$('#query'),cards=$('#cards'),folio=$('#folio'),glass=$('#viewer'),form=$('#pose'),results=$('#results');
const seasonIcons=[
 '<path d="M12 9C5 1 3 12 9 13c-8 4 1 12 3 4 3 8 11 0 3-4 7-2 4-12-3-4Z"/><path d="M9 6C8 0 16 0 15 6M12 11v2"/>',
 '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 '<path d="M4 17C2 7 12 7 20 3c0 10-1 18-12 16m-5 3 12-12M8 16v-4"/>',
 '<path d="M12 2v20m-9-5L21 7M3 7l18 10M9 4l3 2 3-2M9 20l3-2 3 2M4 10l3-1V6m10 0v3l3 1M4 14l3 1v3m10 0v-3l3-1"/>'
].map((p,i)=>'<svg aria-hidden="true" viewBox="0 0 24 24" style="color:'+['#ac586a','#237163','#ab5929','#497899'][i]+'">'+p+'</svg>');
const topics={
 cast:['항구의 사람들','청동종이 울리면, 항구의 하루가 시작됩니다.<br>시장의 첫 손님부터 뒷골목의 괴도까지 만나 보세요.','인물 도감'],
 town:['거리에서 만난 이웃','매일 마주치는 열세 가지 얼굴.<br>골목과 가게, 저택을 오가는 주민들을 만나 보세요.','주민 도감'],
 festival:['축제의 밤','계절의 마지막 날, 특별한 순간을 함께한 사람들.<br>봄의 화관에서 겨울의 소원별까지, 네 번의 밤을 펼쳐 보세요.','축제 화보'],
 saved:['다시 만나고 싶은 사람','책갈피를 꽂아 둔 인물을 한곳에 모았어요.<br>이 브라우저에만 저장돼요.','내 책갈피'],
 guide:['항구에서의 첫날','가게 문을 열까요, 북문을 나서 볼까요?<br>여행자와 공방주, 두 가지 시작과 축제를 소개해요.','플레이 안내']
};
const describe=(c,i,n)=>{
 const w=wardrobes(c,i);return [c.name,w.name,w.scenes[n-1]].join(' · ')
};
const mtab=(action,id,name,sel,html='')=>'<button type="button" data-'+action+'="'+id+'" aria-pressed="'+sel+'">'+html+name+'</button>';
const pin=(c)=>'<button type="button" class="bookmark" data-mark="'+c.id+'" title="책갈피" aria-label="'+c.name+' 책갈피" aria-pressed="'+pins.has(c.id)+'">'+icon('ribbon')+'</button>';
function savePins(c){
 if(pins.has(c.id))pins.delete(c.id);else pins.add(c.id);
 try{localStorage.setItem(pinsKey,JSON.stringify([...pins]))}catch{}
 $('#count').textContent=pins.size;
 for(const b of document.querySelectorAll('[data-mark="'+c.id+'"]'))b.setAttribute('aria-pressed',pins.has(c.id));
 if(route==='saved')renderGrid()
}
const wardrobeIndex=()=>season+(fest||route==='festival'?4:0);
const poseIndex=()=>route==='festival'?25:route==='town'?townPose:chosen;
function buckets(c,x){
 const a=wardrobes(c,x).scenes;
 if(isTown(c))return [['표정',1,10],['상황',11,a.length]].filter(v=>v[2]>=v[1]);
 return x<4?[['전신',1,1],['표정',2,19],['교감',20,21],['식사',22,23],['다른 표정',24,25],['교감과 생활',26,27],['모험',28,32],['가족',33,34]]:[['전신',1,1],['표정',2,19],['교감',20,21],['축제와 식사',22,25]]
}
const optionMarkup=(c,x,n)=>buckets(c,x).map(([title,lo,hi])=>{
 const list=wardrobes(c,x).scenes.slice(lo-1,hi);
 return '<optgroup label="'+title+'">'+list.map((l,i)=>'<option value="'+(lo+i)+'"'+(n===lo+i?' selected':'')+'>'+l+'</option>').join('')+'</optgroup>'
}).join('');
function pageCover(){
 const seasonal=route==='festival',w=wear[season+4].id;
 const scene=seasonal?w:({guide:'workshop',town:'spring'})[route];
 const heroes=seasonal?[
 ['aw-2','be-2','aa-5'],['ah-2','aq-2','af-2'],['af-2','ak-2','ag-2'],['an-2','ap-2','ae-2']
 ][season].map(k=>w+'/ch-'+k):route==='town'?['town/ch-m7-1','town/ch-m10-1','town/ch-m8-1']:
 route==='guide'?['spring/ch-ab-2','spring/ch-ac-2','spring/ch-aa-2']:['spring/ch-ac-2','spring/ch-ak-2','bloom/ch-aa-5'];
 if(scene)$('#hero').style.setProperty('--back','url("port/'+scene+'.webp")');else $('#hero').style.removeProperty('--back');
 ['left','right','front'].forEach((side,j)=>{const img=$('.cast-art .'+side),path='art/'+heroes[j]+'.webp';if(img.getAttribute('src')!==path)img.src=path});
}
function writeControls(){
 const town=route==='town',album=route==='festival',mine=route==='saved',x=wardrobeIndex();
 $('#caption').textContent=topics[route][2];
 $('#collection').hidden=town||mine;
 $('#collection').innerHTML=['전체',...groups].map((l,j)=>mtab('group',j-1,l,group===j-1)).join('');
 $('#season').hidden=town;
 $('#season').innerHTML=ordinary.map((l,j)=>mtab('time',j,album?wear[j+4].label:l,season===j,seasonIcons[j])).join('');
 $('#variant').hidden=town||album;
 $('#variant').innerHTML=['일상복','축제복'].map((l,j)=>mtab('clothes',j,l,!!j===fest)).join('');
 $('.form').hidden=album||mine;
 if(!mine&&!album){
  form.innerHTML=optionMarkup(town?extras[0]:cast[0],x,poseIndex());
 }
 query.placeholder=town?'주민 이름, 활동지 검색':'이름, 직업, 장소, 선물 검색';
 query.setAttribute('aria-label',query.placeholder);
 const note=$('#festivalNote');note.innerHTML='';
 if(album){
   const [f,place,story]=festivals[season];
   note.style.setProperty('--back','url("port/'+wear[x].id+'.webp")');
   note.innerHTML='<small>'+ordinary[season]+' 15일　·　'+place+'</small><h3>'+f+'　'+wear[x].scenes[24]+'</h3><p>'+story+'</p>';
 }
}
function card(c,i,n){
 const one=isTown(c),wide=!one&&n===25&&i>3,full=!one&&n===1,srcName=describe(c,i,n);
 const sub=one?c.place:wide?wear[i].scenes[24]:c.role;
 return '<article class="card" style="--tone:'+(c.colour||'#5d8892')+'"><a class="card-main" href="'+ref(c,i,n)+'" aria-label="'+srcName+' 보기">'+
 '<span class="paint '+(wide?'cg':full?'whole':'')+'"><img loading="lazy" decoding="async" alt="'+srcName+'" src="'+src(c,i,n)+'"></span>'+
 '<span class="card-info"><b>'+c.name+'</b><small>'+sub+'</small></span></a>'+pin(c)+'</article>'
}
function renderGrid(){
 const needle=clean(query.value),town=route==='town',mine=route==='saved',x=wardrobeIndex(),pose=poseIndex();
 const source=town?extras:mine?[...pins].map(t=>book.get(t)):cast;
 found=source.filter(c=>{
  if(!mine&&!town&&group>=0&&group!==c.group)return false;
  if(town&&c.poses.length<townPose)return false;
  return !needle||[c.id,c.name,groups[c.group],c.role,c.place,c.skill,c.post,c.birth,...c.alias||[],...c.gift||[]].filter(Boolean).some(t=>clean(t).includes(needle))
 });
 results.textContent=found.length+(town?'종':'명');
 const cg=!town&&!mine&&x>=4&&pose===25;
 cards.dataset.pose=cg?'cg':!mine&&!town&&pose===1?'1':'2';
 cards.innerHTML=found.map(c=>card(c,x,mine?(isTown(c)?1:2):pose)).join('');
 if(!found.length){
  const empty=mine&&!pins.size;
  cards.innerHTML='<div class="empty"><h3>'+(empty?'첫 책갈피를 꽂아 보세요':'조건에 맞는 인물이 없어요')+'</h3><p>'+(empty?'카드 모서리에 있는 책갈피를 누르면 이곳에 모입니다.':'다른 이름이나 직업으로 찾아보세요.')+'</p>'+(empty?'<a class="primary" href="#cast">인물 도감으로</a>':'<button class="primary" data-reset>조건 지우기</button>')+'</div>';
 }
}
function filterChange(){pageCover();writeControls();renderGrid()}
function setPage(page,reset=true){
 const changed=route!==page;
 route=page;
 if(changed||reset){group=-1;query.value='';chosen=2;townPose=1;fest=false}
 const guide=page==='guide';
 document.title=topics[page][2]+' · 브론즈 헤이븐';
 for(const el of document.querySelectorAll('.bar a:not(.brand)')){if(el.hash==='#'+page)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}
 $('#heading').textContent=topics[page][0];$('#lead').innerHTML=topics[page][1];$('#count').textContent=pins.size;
 $('#hero').dataset.page=page;
 if(guide)pageCover();
 $('#facts').innerHTML=({town:'<span><b>13</b> 주민</span><i></i><span><b>151</b> 표정과 상황</span>',festival:'<span><b>36</b> 인물</span><i></i><span><b>144</b> 축제 장면</span>',guide:'<span><b>2</b> 시작</span><i></i><span><b>2</b> 전공</span><i></i><span><b>4</b> 계절</span>'})[page]||'<span><b>36</b> 주요 인물</span><i></i><span><b>8</b> 공개 의상</span><i></i><span><b>4</b> 축제</span>';
 $('#filters').hidden=cards.hidden=$('#festivalNote').hidden=guide;
 $('#guideBody').hidden=!guide;
 if(guide)showGuide();else filterChange();
}
function openPerson(c,x,n,compare=false){
 if(!c)return;
 if(!folio.open){comeBack=document.activeElement;folio.showModal();folio.scrollTop=0}
 detail={c,x,n:poseFor(c,x,n),compare:!isTown(c)&&compare};
 document.body.classList.add('locked');
 drawProfile(true)
}
function refreshLink(){
 const {c,x,n}=detail;history.replaceState(history.state,'',ref(c,x,n));
 document.title=describe(c,x,n)+' | 브론즈 헤이븐'
}
function drawProfile(first=false){
 const {c,x,n,compare}=detail,w=wardrobes(c,x),town=isTown(c),wide=!town&&x>3&&n===25;
 const deck=found.some(o=>o.id===c.id)?found:town?extras:cast;
 const item=deck.indexOf(c)+1;
 const sc=folio.scrollTop;
 const meta=town?'<p class="intro-line">'+c.bio+'</p>':
   '<p class="intro-line">'+c.bio+'</p><dl class="stats"><div><dt>활동지</dt><dd>'+c.place+'</dd></div><div><dt>생일</dt><dd>'+c.birth+'</dd></div><div><dt>특기</dt><dd>'+c.skill+' · '+c.post+'</dd></div><div><dt>선물</dt><dd>'+c.gift.join(' · ')+'</dd></div></dl>';
 const costume=town?'':'<div class="subhead"><b>의상</b><button data-compare aria-pressed="'+compare+'">'+icon(compare?'book':'grid')+(compare?'한 벌씩 보기':'8벌 한눈에')+'</button></div><div class="outfits">'+wear.map((o,j)=>mtab('wardrobe',j,j<4?o.label:o.label,j===x&&!compare)).join('')+'</div>';
 const choices='<div class="subhead"><b>표정과 상황</b><span>'+n+' / '+w.scenes.length+'</span></div><div class="scene-controls"><button data-step="-1" aria-label="이전 장면">'+icon('next','leftward')+'</button><select aria-label="장면 선택" id="scene">'+optionMarkup(c,x,n)+'</select><button data-step="1" aria-label="다음 장면">'+icon('next')+'</button></div>';
 const large='<button class="portrait '+(wide?'cinematic':'')+'" data-zoom aria-label="'+describe(c,x,n)+' 확대" style="--back:url(port/'+(town?'spring':w.id)+'.webp)"><img src="'+src(c,x,n)+'" alt="'+describe(c,x,n)+'"><span>'+w.name+'　·　'+w.scenes[n-1]+'</span><i>'+icon('expand')+'</i></button>';
 folio.className=compare?'compare':'';
 folio.innerHTML='<div class="panel-nav"><button aria-label="이전 인물" data-person="-1">'+icon('next','leftward')+'</button><span>'+(town?'주민':'인물')+' '+String(item).padStart(2,'0')+' / '+deck.length+'</span><button aria-label="다음 인물" data-person="1">'+icon('next')+'</button><button class="close" data-close aria-label="닫기">'+icon('close')+'</button></div>'+
 '<div class="layout">'+(compare?comparison(c):large)+
 '<div class="details"><div class="meta">'+(town?'거리의 주민':groups[c.group])+'　·　'+c.id.toUpperCase()+'</div>'+
 '<div class="profile-name"><h2>'+c.name+'</h2>'+pin(c)+'<button aria-label="이 장면 링크 복사" data-share title="이 장면 링크 복사">'+icon('link')+'</button></div><small aria-live="polite" class="notice"></small>'+(town?'':'<span class="position">'+c.role+'</span>')+
 '<div class="profile-details">'+meta+privateBook(c)+'</div><div class="closet">'+costume+(compare?'':choices)+'</div></div></div>';
 if(first){folio.querySelector('[data-close]').focus({preventScroll:true});folio.scrollTop=0}
 else{folio.scrollTop=sc}
 refreshLink();
}
function comparison(c){
 return '<div class="rail">'+wear.map((o,j)=>'<button data-fitting="'+j+'"><img src="'+src(c,j,1)+'" alt="'+o.name+' 전신"><span>'+o.label+'</span></button>').join('')+'</div>';
}
function shiftPerson(d){
 const {c,x,n,compare}=detail,deck=found.some(o=>o.id===c.id)?found:isTown(c)?extras:cast;
 const next=deck[(deck.indexOf(c)+d+deck.length)%deck.length];
 detail={c:next,x,n:isTown(c)===isTown(next)?poseFor(next,x,n):isTown(next)?1:2,compare:compare&&!isTown(next)};
 drawProfile()
}
function move(d){
 const {c,x,n}=detail,m=wardrobes(c,x).scenes.length;
 detail.n=(n-1+d+m)%m+1;drawProfile();if(glass.open)zoomScene();
}
function leave(){
 if(glass.open)glass.close();
 if(folio.open)folio.close();
 document.body.classList.remove('locked');detail=null;
 if(comeBack&&comeBack.isConnected)comeBack.focus({preventScroll:true});comeBack=null;
 document.title=topics[route][2]+' · 브론즈 헤이븐'
}
function back(){
 if(history.state?.popup){history.back();return}
 leave();history.replaceState(null,'','#'+route)
}
function zoomScene(){
 const {c,x,n}=detail;
 imageBox(src(c,x,n),describe(c,x,n),true)
}
function imageBox(url,title,cycle=false){
 viewer=cycle;
 glass.innerHTML='<div class="enlarge"><button class="close" aria-label="확대 닫기" data-shut>'+icon('close')+'</button><img alt="'+title+'" src="'+url+'">'+
 (cycle?'<button data-step="-1" aria-label="이전 그림">'+icon('next','leftward')+'</button><button data-step="1" aria-label="다음 그림">'+icon('next')+'</button>':'')+'<p>'+title+'</p></div>';
 if(!glass.open)glass.showModal();
 document.body.classList.add('locked')
}
function parseHash(){
 let [term='',f,ns]=location.hash.slice(1).split('/');
 let c=book.get(term);
 if(c){
  let x=Math.max(0,wear.findIndex(t=>t.id===f)),n=Number(ns)|| (isTown(c)?1:2);
  n=Number.isInteger(n)&&n>=1?poseFor(c,x,n):1;
  if(!history.state?.popup||!found.length){
    setPage(isTown(c)?'town':n===25&&x>3?'festival':'cast',true);
    season=x%4;fest=x>=4;chosen=isTown(c)?2:n;townPose=isTown(c)?n:1;filterChange();
  }
  openPerson(c,x,n);
 }else{
  if(term==='directory'&&!detail&&found.length)return;
  const closing=!!detail;leave();
  const next=Object.hasOwn(topics,term)?term:'cast';
  if(closing&&route===next)return;
  if(next==='festival'&&f){let sel=wear.findIndex(t=>t.id===f);if(sel>=4)season=sel-4}
  setPage(next);
  window.scrollTo({top:0})
 }
}
const startStories=[
 ['여행자로 첫발','기본 시작은 북문 성벽 광장입니다. 릴리에게 길을 물어보고 길드에서 일감을 찾으세요. 돈을 모아 공방을 산 뒤 전공을 정할 수도 있어요.'],
 ['공방 열기','청동종 시장의 공방 열쇠와 480P를 받고 시작합니다. 대장간은 기사단 장검, 연금술은 치유 포션이 첫 조합법입니다.']
];
const kitchen=[
 ['sweep','바닥을 쓱쓱','동거인에게 청소를 부탁하면 집안을 다니며 빗자루를 듭니다.'],
 ['cook','한 숟갈 먼저 맛볼까요?','주방에서 요리하는 동료에게 오늘의 메뉴를 물어보세요.'],
 ['dinner','식탁 맞은편의 빈 의자','함께 주방으로 와서 식탁에 자리를 잡아 보세요. 빵 한 조각을 나누며 오늘 일을 이야기할 수 있습니다.']
];
const tour=[
 ['market','청동종 시장','광장의 사람에게 말을 걸어 보세요. 함께 다니기로 한 동료는 이동할 때 따라옵니다.'],
 ['map','황동 부두에서 다음 목적지로','숲에선 약초와 버섯을, 광산에선 보석을 찾아보세요. 낚싯대와 미끼가 있다면 부두에서 물고기를 낚을 수도 있어요. 걸으면 5m마다 1분이 흐르고, 멈춰 있거나 이동 메뉴를 쓸 때는 흐르지 않아요.'],
 ['smith','모루에서 기사단 장검을','화로에서 달군 쇠를 모루로 옮기고 칼뿌리, 칼날, 칼끝을 나눠 두드리세요. 온도가 떨어지면 다시 가열하거나 담금질할 때를 가늠하세요.'],
 ['potion','가마솥에서 치유 포션을','재료를 차례로 절구에 넣어 빻고, 솥의 압력을 보며 저어 주세요. 순도를 높여 병입하면 완제품이 창고에 들어갑니다.'],
 ['sales','내 가게의 첫 손님','선반에 상품을 올리고 영업하세요. 오전 09:00~11:30, 오후 12:30~17:30에 한 번씩 문을 열 수 있어요. 채팅에서 고용한 동료는 계산·제작·진열·파견에 배치할 수 있습니다.']
];
function shotFigure([key,title,words]){
 return '<figure><button data-photo="play/'+key+'.jpg" aria-label="'+title+' 화면 확대"><img loading="lazy" src="play/'+key+'.jpg" alt="'+title+' 게임 화면">'+icon('expand')+'</button><figcaption><strong>'+title+'</strong><p>'+words+'</p></figcaption></figure>'
}
function showGuide(){
 if($('#guideBody').childElementCount)return;
 $('#guideBody').innerHTML='<h2>어디서 시작할까요?</h2><div class="beginnings">'+startStories.map(([title,line],i)=>'<article><span>0'+(i+1)+'</span><h3>'+title+'</h3><p>'+line+'</p></article>').join('')+
 '</div><h2>3D로 걷고, 대화로 이어 가요</h2><p>직접 만든 물건이나 수집한 재료는 장부에 기록됩니다. 다음 메시지를 보내면 그동안의 행동이 대화로 이어져요. 생선 한 마리를 팔 때도 누구에게 얼마에 팔지 직접 흥정할 수 있어요.</p><div class="tour">'+tour.map(shotFigure).join('')+'</div>'+
 '<h2>집으로 돌아오면</h2><p>함께 사는 동료와 청소하고, 주방에서 음식을 준비하고, 마주 앉아 식사해 보세요.</p><div class="tour chores">'+kitchen.map(shotFigure).join('')+'</div>'+
 '<h2>계절마다 15일, 마지막 날엔 축제</h2><p>수확제에는 화살 세 발로 실력을 겨루고, 별빛축제에는 심사위원으로 참가하세요. 사진을 누르면 실제 축제 현장을 크게 볼 수 있어요.</p><div class="tour festivals">'+festivals.map(([f,place,words],i)=>shotFigure([wear[i+4].id,ordinary[i]+'　·　'+f,words])).join('')+
 '</div><a class="primary" href="#festival">축제 화보 보기 '+icon('arrow')+'</a><div class="note">'+
 '<h2>얼굴과 이름이 궁금할 때</h2><p>주요 인물은 계절별 일상복 4종과 축제복 4종, 실내복 1종을 입습니다. 공개 도감에서는 일상복과 축제복 8종을 비교할 수 있어요. 바다축제 의상은 수영복입니다. 주민 13종은 각자 가진 표정과 상황에 맞춰 소개합니다.</p>'+
 '<a class="primary" href="#cast">인물 도감으로 '+icon('arrow')+'</a></div>'
}
const actionFocus=target=>{
 if(target?.dataset){
  const ks=['group','clothes','time','person','step','wardrobe','compare','fitting'];
  for(const k of ks)if(k in target.dataset){
   const item=document.querySelector((glass.open?'#viewer ':folio.open?'#folio ':'')+'[data-'+k+'="'+target.dataset[k]+'"]');
   if(item)item.focus({preventScroll:true});else if(folio.open)folio.querySelector('[data-close]').focus({preventScroll:true});
   break
  }
 }
};
document.addEventListener('click',e=>{
 const link=e.target.closest('a');
 if(link&&!e.metaKey&&!e.shiftKey&&!e.ctrlKey&&!e.altKey){
  if(link.matches('.card-main')){
   e.preventDefault();history.pushState({popup:true},'',link.hash);parseHash()
  }else if(link.hash===location.hash&&link.hash!=='#directory'){window.scrollTo({top:0})}
  return
 }
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('mark'in d){savePins(book.get(d.mark));return}
 if('photo'in d){imageBox(d.photo,b.querySelector('img').alt);return}
 if('shut'in d){glass.close();return}
 if('close'in d){back();return}
 if('share'in d){
  const line=$('.notice');
  navigator.clipboard?.writeText(location.href).then(()=>line.textContent='링크를 복사했어요.',()=>line.textContent='주소창의 링크를 복사해 주세요.');
  if(!navigator.clipboard)line.textContent='주소창의 링크를 복사해 주세요.';
  return
 }
 if('zoom'in d){zoomScene();return}
 if('group'in d){group=Number(d.group);filterChange()}
 if('time'in d){season=Number(d.time);if(route==='festival')history.replaceState(null,'','#festival/'+wear[season+4].id);filterChange()}
 if('clothes'in d){
  if(fest!==!!Number(d.clothes)&&chosen>=24)chosen=2;
  fest=!!Number(d.clothes);filterChange()
 }
 if('reset'in d){group=-1;query.value='';townPose=1;filterChange()}
 if('person'in d)shiftPerson(Number(d.person));
 if('step'in d)move(Number(d.step));
 if('compare'in d){detail.compare=!detail.compare;drawProfile()}
 if('wardrobe'in d||'fitting'in d){
   const x=Number(d.wardrobe??d.fitting);
   if('fitting'in d)detail.n=1;
   else if(detail.n>=24&&(detail.x>=4)!==(x>=4))detail.n=2;
   detail.compare=false;detail.x=x;drawProfile()
 }
 actionFocus(b)
});
$('#up').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
form.onchange=()=>{if(route==='town')townPose=Number(form.value);else chosen=Number(form.value);renderGrid()};
query.addEventListener('input',renderGrid);
folio.addEventListener('change',e=>{if(e.target.id==='scene'){detail.n=Number(e.target.value);drawProfile();$('#scene').focus({preventScroll:true})}});
folio.addEventListener('cancel',e=>{e.preventDefault();back()});
glass.addEventListener('close',()=>{viewer=null;if(!folio.open)document.body.classList.remove('locked')});
for(const dialog of [folio,glass])dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return;
 const rect=dialog.getBoundingClientRect();
 if(dialog===glass||e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom){
   if(dialog===glass)dialog.close();else back()
 }
});
window.addEventListener('keydown',e=>{
 if(!detail||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();const d=e.key==='ArrowLeft'?-1:1;
 if(glass.open||e.shiftKey){if(!detail.compare)move(d)}else shiftPerson(d);
});
let startTouch;
document.addEventListener('touchstart',e=>{
 if(!e.target.closest('.portrait,.enlarge')||e.touches.length!==1){startTouch=null;return}
 const p=e.touches[0];startTouch=[p.clientX,p.clientY];
},{passive:true});
document.addEventListener('touchend',e=>{
 if(!startTouch||!detail||e.touches.length||detail.compare)return;
 let dx=e.changedTouches[0].clientX-startTouch[0],dy=e.changedTouches[0].clientY-startTouch[1];startTouch=null;
 if(Math.abs(dx)>58&&Math.abs(dx)>1.6*Math.abs(dy))move(dx>0?-1:1)
},{passive:true});
window.addEventListener('hashchange',parseHash);
window.addEventListener('storage',e=>{if(e.key===pinsKey){pins=new Set(readPins());$('#count').textContent=pins.size;renderGrid();if(folio.open)drawProfile()}});
parseHash();
})();

