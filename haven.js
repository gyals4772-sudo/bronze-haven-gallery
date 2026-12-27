'use strict';
(()=>{
const {cast,extras,wear,groups,ordinary,festivals}=window.HAVEN;
const $=s=>document.querySelector(s);
const icon=(name,extra='')=>'<svg aria-hidden="true" class="'+extra+'"><use href="#'+name+'"/></svg>';
const clean=x=>String(x).normalize('NFC').toLowerCase().replace(/[\s·.!_-]/g,'');
const all=cast.concat(extras),book=new Map(all.map(c=>[c.id,c]));
const isTown=c=>!!c.poses;
const hasInner=c=>!isTown(c)||!!c.inner;
const wardrobes=(c,x)=>isTown(c)?(x===8&&c.inner?{id:'inner',name:'주민 실내복 · 속옷',label:'속옷',scenes:c.poses}:{id:'town',name:'주민 기본복',label:'주민',scenes:c.poses}):(wear[x]||wear[0]);
const poseFor=(c,x,n)=>{const m=wardrobes(c,x).scenes.length;return n>=1&&n<=m?n:(isTown(c)||x===8?1:2)};
const src=(c,x,n)=>'art/'+wardrobes(c,x).id+'/ch-'+c.id+'-'+poseFor(c,x,n)+'.webp';
const sameExpression=(c,old,n,x)=>{const label=wardrobes(c,old).scenes[n-1],match=wardrobes(c,x).scenes.indexOf(label);return match<0?(isTown(c)||x===8?1:2):match+1};
const ref=(c,x,n)=>'#'+c.id+'/'+wardrobes(c,x).id+'/'+poseFor(c,x,n);
const pinsKey='bronze-haven.favourites.1';
const readPins=()=>{try{const v=JSON.parse(localStorage.getItem(pinsKey));if(Array.isArray(v))return v.filter(id=>book.has(id))}catch{}return []};
let pins=new Set(readPins()),route='cast',season=0,fest=false,inside=false,chosen=2,townPose=1,innerPose=1,group=-1,found=[],detail=null,comeBack=null,viewer=null;
const query=$('#query'),cards=$('#cards'),folio=$('#folio'),glass=$('#viewer'),form=$('#pose'),results=$('#results');
const seasonIcons=[
 '<path d="M12 9C5 1 3 12 9 13c-8 4 1 12 3 4 3 8 11 0 3-4 7-2 4-12-3-4Z"/><path d="M9 6C8 0 16 0 15 6M12 11v2"/>',
 '<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 '<path d="M4 17C2 7 12 7 20 3c0 10-1 18-12 16m-5 3 12-12M8 16v-4"/>',
 '<path d="M12 2v20m-9-5L21 7M3 7l18 10M9 4l3 2 3-2M9 20l3-2 3 2M4 10l3-1V6m10 0v3l3 1M4 14l3 1v3m10 0v-3l3-1"/>'
].map((p,i)=>'<svg aria-hidden="true" viewBox="0 0 24 24" style="color:'+['#ac586a','#237163','#ab5929','#497899'][i]+'">'+p+'</svg>');
const districts=[
 {
  "name": "북문에서 시장까지",
  "key": "market",
  "short": "북문과 시장",
  "cover": 303,
  "about": "성벽 광장을 지나 종탑 아래로 내려오면 마르타가 빵을 굽고 있어요. 만물 재료상회에서 장을 본 뒤 길드 의뢰를 고르거나, 공동주택에 들러 빈방을 알아보세요.",
  "cards": [
   [
    324,
    "북문 성벽 광장",
    "문을 지키는 경비병에게 길을 물어보세요. 가을에는 활쏘기 대회가, 겨울에는 별빛 콘테스트가 열립니다."
   ],
   [
    341,
    "북문 공동주택",
    "구직자와 장인들이 이웃인 주택입니다. 정착할 곳을 찾는다면 108호의 집값부터 물어보세요."
   ],
   [
    303,
    "청동종 시장",
    "첫 종이 울리면 빵집의 아침 장사와 공방의 하루가 시작돼요. 봄에는 광장에서 직접 딴 꽃을 출품할 수 있어요."
   ],
   [
    318,
    "모험가 길드",
    "릴리가 받는 의뢰를 살펴보세요. 숲에서 모은 버섯이나 광산에서 캔 보석을 기다리는 사람도 있습니다."
   ],
   [
    316,
    "마르타 빵집",
    "갓 구운 빵을 사러 왔다가 맞은편 손님과 아침을 함께 먹을 수 있어요. 수확제에는 호박 파이가 나옵니다."
   ],
   [
    317,
    "만물 재료상회",
    "코코아와 피피가 번갈아 가게를 지킵니다. 첫 제작에 모자란 재료와 선반 값을 물어보세요."
   ]
  ]
 },
 {
  "name": "남쪽 항구와 골목",
  "key": "port",
  "short": "부두와 골목",
  "cover": 304,
  "about": "선창에서 낚싯줄을 드리우고 해변까지 걸어 보세요. 저녁엔 붉은 멧돼지 주점에서 끼니를 해결할 수 있어요. 골목의 밀수 상점도 그때 문을 엽니다.",
  "cards": [
   [
    304,
    "황동 부두",
    "상선이 짐을 내리는 선창입니다. 미끼와 낚싯대를 챙겼다면 물가에서 낚시할 자리를 찾아보세요."
   ],
   [
    319,
    "황금 상단 무역소",
    "마리카가 맡은 무역소입니다. 멀리서 건너온 물건의 값과 필요한 수량을 직접 흥정해 보세요."
   ],
   [
    330,
    "황동 해변",
    "파라솔 아래서 쉬거나 해변을 산책하세요. 여름 바다축제에는 평소에 잡아 둔 물고기도 출품할 수 있어요."
   ],
   [
    331,
    "해변의 얕은 물가",
    "모래사장에서 바다로 몇 걸음만 더 가면 발목을 적시는 물가입니다. 함께 온 동료와 물장구를 쳐 보세요."
   ],
   [
    305,
    "붉은 멧돼지 주점",
    "저녁이면 광부와 모험가가 한 식탁에 모입니다. 오스카에게 하룻밤 묵을 방을 물어보세요."
   ],
   [
    326,
    "주점 2층 여관",
    "계단 위 201호가 여행자용 객실입니다. 숙박을 합의하면 이곳 침대에서 다음 아침을 맞을 수 있어요."
   ],
   [
    306,
    "뒷골목",
    "천막이 늘어선 빈민가와 등불이 켜지는 길이 이어집니다. 광장에서는 듣기 힘든 이야기가 오갑니다."
   ],
   [
    320,
    "까마귀단 밀수 상점",
    "낮에는 문을 걸어 잠급니다. 오후 6시가 지나면 희귀한 물건의 행방과 값을 물어볼 수 있어요."
   ]
  ]
 },
 {
  "name": "은빛 언덕과 물안개 학구",
  "key": "hill",
  "short": "언덕과 학구",
  "cover": 307,
  "about": "기사단과 두 예배 공간을 지나 돌다리를 건너면 물안개 학구입니다. 학회에선 들고 온 광물을 감정받고, 서고에서 새 도면의 단서를 찾을 수 있어요.",
  "cards": [
   [
    307,
    "은빛 언덕",
    "흰 돌계단 위에 신전과 기사단, 세 가문의 저택이 모여 있습니다. 봄에는 꽃길을 따라 걸어 보세요."
   ],
   [
    321,
    "은빛 기사단 본부",
    "기사단이 보급을 준비하고 치안대가 수배판을 관리합니다. 붙잡은 도둑을 인계할 곳도 여기예요."
   ],
   [
    308,
    "은빛 신전",
    "푸른 유리창으로 빛이 드는 새벽 별의 제단입니다. 사제의 안내를 받아 예배를 보거나 시온의 소식을 물어보세요."
   ],
   [
    313,
    "혼례 예배당",
    "오래 함께한 두 사람이 혼인 서약을 나누는 곳입니다. 은빛 신전 옆에 별도 입구가 있어요."
   ],
   [
    309,
    "물안개 학구",
    "강에 놓인 돌다리 너머로 연구자들이 오갑니다. 라피스에게 광석의 정체를, 베아트릭스에게 연금술을 물어보세요."
   ],
   [
    322,
    "학회 대도서관",
    "도면을 찾는다면 서고부터 살펴보세요. 아직 배우지 못한 조합법을 누구에게 배울 수 있는지 알아볼 수 있습니다."
   ]
  ]
 },
 {
  "name": "초대장과 집 열쇠",
  "key": "nobles",
  "short": "네 저택",
  "cover": 438,
  "about": "은빛 언덕에는 폰 크레스트, 로즈, 드 베르 가문의 저택이 있어요. 직접 살 집을 찾는다면 손님방과 발코니가 있는 해풍 저택을 알아보세요.",
  "cards": [
   [
    437,
    "폰 크레스트 저택",
    "발레리아와 시온 자매가 지내는 변경백가의 관저입니다. 집사에게 용건을 밝히고 연무장을 둘러보세요."
   ],
   [
    438,
    "로즈 백작 저택",
    "장미 정원과 응접실이 있는 사교의 중심지입니다. 오렐리아와 사촌 엠버가 다과 자리에서 자주 맞섭니다."
   ],
   [
    439,
    "드 베르 구 저택",
    "줄리아와 노아가 지키는 오래된 집입니다. 낡은 서고와 빈 진열장에 한때의 명성이 남아 있어요."
   ],
   [
    449,
    "해풍 저택",
    "세 귀족의 저택과 별개로 직접 살 수 있는 집입니다. 계약을 맺고 사용인을 고용하거나 객실에 손님을 맞으세요."
   ]
  ]
 },
 {
  "name": "성문 밖 탐사로",
  "key": "wilds",
  "short": "성문 밖",
  "cover": 323,
  "about": "약초와 산열매를 찾는 날은 북쪽 숲으로, 철광석과 보석을 찾는 날은 3번 갱도로 가세요. 정글과 광산에서 북쪽으로 난 길은 옛 제련소 앞에서 만나요.",
  "cards": [
   [
    325,
    "북문 바깥 가로수길",
    "성벽을 등지고 나서면 숲과 광산으로 갈 길을 고르게 됩니다. 돌아오기 전에 동행과 장비를 확인하세요."
   ],
   [
    323,
    "북쪽 숲",
    "발밑에는 약초와 버섯, 나무에는 산열매가 있습니다. 봄에 꽃을 딴 뒤에는 등급도 살펴보세요."
   ],
   [
    311,
    "에메랄드 정글",
    "북쪽 숲 깊은 곳의 습지입니다. 희귀한 독초와 마수의 흔적을 찾으려면 카린에게 길을 물어보세요."
   ],
   [
    310,
    "북부 광산 3번 갱도",
    "채굴반장 한나가 지키는 광산입니다. 철광석부터 은과 금, 빛나는 보석까지 광맥마다 다른 광물이 나옵니다."
   ],
   [
    312,
    "고대 유적 · 옛 제련소",
    "광산과 정글의 북쪽 길이 만나는 곳입니다. 봉인문에서 탐사 조건을 확인하고 잔해 속 마나결정과 고대핵을 찾아보세요."
   ]
  ]
 }
];
const topics={
 world:['청동의 안식처','두 물길이 바다와 만나는 발렌시아의 북쪽 항구.<br>도시의 역사와 물가, 전투의 기준을 살펴보세요.','세계관'],
 districts:['브론즈 헤이븐의 길','시장의 종탑을 지나 바다로, 북문을 넘어 숲으로.<br>발길 닿는 곳의 풍경과 할 일을 살펴보세요.','구역 안내'],
 cast:['항구의 사람들','청동종이 울리면, 항구의 하루가 시작됩니다.<br>시장의 첫 손님부터 뒷골목의 괴도까지 만나 보세요.','인물 도감'],
 town:['거리에서 만난 이웃','매일 마주치는 열세 가지 얼굴.<br>골목과 가게, 저택을 오가는 주민들을 만나 보세요.','주민 도감'],
 festival:['축제의 밤','계절의 마지막 날, 특별한 순간을 함께한 사람들.<br>봄의 화관에서 겨울의 소원별까지, 네 번의 밤을 펼쳐 보세요.','축제 화보'],
 saved:['다시 만나고 싶은 사람','책갈피를 꽂아 둔 인물을 한곳에 모았어요.<br>이 브라우저에만 저장돼요.','내 책갈피'],
 guide:['항구에서의 첫날','가게 문을 열까요, 북문을 나서 볼까요?<br>여행자와 공방주, 두 가지 시작과 축제를 소개해요.','플레이 안내']
};
const describe=(c,i,n)=>{
 const w=wardrobes(c,i),p=poseFor(c,i,n);return [c.name,w.name,w.scenes[p-1]].join(' · ')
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
const wardrobeIndex=()=>inside?8:season+(fest||route==='festival'?4:0);
const poseIndex=()=>route==='festival'?25:inside?innerPose:route==='town'?townPose:chosen;
function buckets(c,x){
 const a=wardrobes(c,x).scenes;
 if(isTown(c))return [['표정',1,10],['교감',11,a.length]].filter(v=>v[2]>=v[1]);
 if(x===8)return [['표정',1,16],['교감과 반응',17,a.length]];
 return x<4?[['전신',1,1],['표정',2,19],['교감',20,21],['식사',22,23],['다른 표정',24,25],['교감과 생활',26,27],['모험',28,32],['가족',33,34]]:[['전신',1,1],['표정',2,19],['교감',20,21],['축제와 식사',22,25]]
}
const optionMarkup=(c,x,n)=>buckets(c,x).map(([title,lo,hi])=>{
 const list=wardrobes(c,x).scenes.slice(lo-1,hi);
 return '<optgroup label="'+title+'">'+list.map((l,i)=>'<option value="'+(lo+i)+'"'+(n===lo+i?' selected':'')+'>'+l+'</option>').join('')+'</optgroup>'
}).join('');
function pageCover(){
 const seasonal=route==='festival',w=wear[season+4].id;
 const scene=seasonal?w:({guide:'workshop',districts:'gate',town:'spring',world:'gate'})[route];
 const heroes=seasonal?[
 ['aw-2','be-2','aa-5'],['ah-2','aq-2','af-2'],['af-2','ak-2','ag-2'],['an-2','ap-2','ae-2']
 ][season].map(k=>w+'/ch-'+k):route==='town'?['town/ch-m7-1','town/ch-m10-1','town/ch-m8-1']:
 route==='world'?['spring/ch-an-2','spring/ch-as-2','spring/ch-ak-2']:
 route==='districts'?['spring/ch-aw-2','spring/ch-aq-2','spring/ch-ay-2']:route==='guide'?['spring/ch-ab-2','spring/ch-ac-2','spring/ch-aa-2']:['spring/ch-ac-2','spring/ch-ak-2','bloom/ch-aa-5'];
 if(scene)$('#hero').style.setProperty('--back','url("port/'+scene+'.webp")');else $('#hero').style.removeProperty('--back');
 ['left','right','front'].forEach((side,j)=>{const img=$('.cast-art .'+side),path='art/'+heroes[j]+'.webp';if(img.getAttribute('src')!==path)img.src=path});
}
function writeControls(){
 const town=route==='town',album=route==='festival',inner=inside,mine=route==='saved',x=wardrobeIndex();
 $('#caption').textContent=topics[route][2];
 $('#collection').hidden=town||mine;
 const tabs=inner?['전체',...groups,'주민(7명)']:['전체',...groups];
 $('#collection').innerHTML=tabs.map((l,j)=>mtab('group',j-1,l,group===j-1)).join('');
 $('#season').hidden=town||inner;
 $('#season').innerHTML=ordinary.map((l,j)=>mtab('time',j,album?wear[j+4].label:l,season===j,seasonIcons[j])).join('');
 $('#variant').hidden=album;
 $('#display').classList.toggle('no-season',town||inner);
 const outfits=town?[[0,'기본복']]:[[0,'일상복'],[1,'축제복']];
 if(!mine)outfits.push([2,'속옷']);
 $('#variant').innerHTML=outfits.map(([j,l])=>mtab('clothes',j,l,j===(inside?2:Number(fest)))).join('');
 $('.form').hidden=album||mine;
 if(!mine&&!album){
  const sample=town||(inner&&group===groups.length)?extras[0]:cast[0];
  form.innerHTML=optionMarkup(sample,x,poseFor(sample,x,poseIndex()));
 }
 query.placeholder=town?'주민 이름 검색':'이름, 직업, 장소, 선물 검색';
 query.setAttribute('aria-label',query.placeholder);
 const note=$('#festivalNote');note.innerHTML='';
 if(album){
   const [f,place,story]=festivals[season];
   note.style.setProperty('--back','url("port/'+wear[x].id+'.webp")');
   note.innerHTML='<small>'+ordinary[season]+' 15일　·　'+place+'</small><h3>'+f+'　'+wear[x].scenes[24]+'</h3><p>'+story+'</p>';
 }
}
function card(c,i,n){
 const one=isTown(c),p=poseFor(c,i,n),wide=!one&&p===25&&i>3&&i<8,full=!one&&p===1&&i<8,srcName=describe(c,i,p);
 const sub=one?'':wide?wear[i].scenes[24]:c.role;
 return '<article class="card" style="--tone:'+(c.colour||'#5d8892')+'"><a class="card-main" href="'+ref(c,i,p)+'" aria-label="'+srcName+' 보기">'+
 '<span class="paint '+(wide?'cg':full?'whole':'')+'"><img loading="lazy" decoding="async" alt="'+srcName+'" src="'+src(c,i,p)+'"></span>'+
 '<span class="card-info"><b>'+c.name+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span></a>'+pin(c)+'</article>'
}
const neighbourPose={1:2,2:3,3:10,4:9,6:1,10:6,11:11,12:4,13:7,17:12,18:13};
const innerScene=(c,n)=>isTown(c)&&route!=='town'&&group!==groups.length?neighbourPose[n]||0:n;
function renderGrid(){
 const needle=clean(query.value),town=route==='town',inner=inside,mine=route==='saved',x=wardrobeIndex(),pose=poseIndex();
 const innerTown=extras.filter(e=>e.inner);
 const source=town?(inner?innerTown:extras):inner?(group===groups.length?innerTown:group>=0?cast:cast.concat(innerTown)):mine?[...pins].map(t=>book.get(t)):cast;
 found=source.filter(c=>{
  if(!mine&&!town&&group>=0&&group<groups.length&&group!==c.group)return false;
  if(inner&&!innerScene(c,pose))return false;
  if(town&&c.poses.length<pose)return false;
  return !needle||[c.id,c.name,groups[c.group],c.role,c.place,c.skill,c.post,c.birth,...c.alias||[],...c.gift||[]].filter(Boolean).some(t=>clean(t).includes(needle))
 });
 results.textContent=found.length+(town?'종':'명');
 const cg=!town&&!mine&&!inner&&x>=4&&x<8&&pose===25;
 cards.dataset.pose=cg?'cg':!mine&&!town&&!inner&&pose===1?'1':'2';
 cards.innerHTML=found.map(c=>card(c,x,mine?(isTown(c)?1:2):inner?innerScene(c,pose):pose)).join('');
 if(!found.length){
  const empty=mine&&!pins.size;
  cards.innerHTML='<div class="empty"><h3>'+(empty?'첫 책갈피를 꽂아 보세요':'조건에 맞는 인물이 없어요')+'</h3><p>'+(empty?'카드 모서리에 있는 책갈피를 누르면 이곳에 모입니다.':'다른 이름이나 직업으로 찾아보세요.')+'</p>'+(empty?'<a class="primary" href="#cast">인물 도감으로</a>':'<button class="primary" data-reset>조건 지우기</button>')+'</div>';
 }
}
function filterChange(){pageCover();writeControls();renderGrid()}
function setPage(page,reset=true,area){
 const changed=route!==page;
 route=page;inside=(page==='cast'||page==='town')&&area==='inner';
 if(changed||reset){group=-1;query.value='';chosen=2;townPose=1;innerPose=1;fest=false}
 const guide=page==='guide',atlas=page==='districts',world=page==='world',reading=guide||atlas||world;
 document.title=topics[page][2]+' · 브론즈 헤이븐';
 for(const el of document.querySelectorAll('.bar a:not(.brand)')){if(el.hash==='#'+page)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}
 $('#heading').textContent=topics[page][0];$('#lead').innerHTML=topics[page][1];$('#count').textContent=pins.size;
 $('#hero').dataset.page=page;
 if(reading)pageCover();
 $('#facts').innerHTML=({districts:'<span><b>5</b> 구역</span><i></i><span><b>29</b> 장소</span>',town:'<span><b>13</b> 주민</span><i></i><span><b>151</b> 표정과 상황</span>',festival:'<span><b>36</b> 인물</span><i></i><span><b>144</b> 축제 장면</span>',world:'<span><b>3</b> 귀족 가문</span><i></i><span><b>4</b> 계절</span><i></i><span><b>9</b> 전투 단계</span>',guide:'<span><b>2</b> 시작</span><i></i><span><b>2</b> 전공</span><i></i><span><b>4</b> 계절</span>'})[page]||'<span><b>36</b> 주요 인물</span><i></i><span><b>9</b> 공개 의상</span><i></i><span><b>4</b> 축제</span>';
 $('#filters').hidden=cards.hidden=$('#festivalNote').hidden=reading;
 $('#atlasBody').hidden=!atlas;
 $('#guideBody').hidden=!guide;
 $('#worldBody').hidden=!world;
 if(world){found=cast.slice();window.HavenBook.showWorld(area);return}
 if(atlas)showAtlas(area);else if(guide)showGuide();else filterChange();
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
 const {c,x,n,compare}=detail,w=wardrobes(c,x),town=isTown(c),wide=!town&&x>3&&x<8&&n===25;
 const deck=found.some(o=>o.id===c.id)?found:town?extras:cast;
 const item=deck.indexOf(c)+1;
 const sc=folio.scrollTop;
 const meta=town?'':
   '<p class="intro-line">'+c.bio+'</p><dl class="stats"><div><dt>활동지</dt><dd>'+c.place+'</dd></div><div><dt>생일</dt><dd>'+c.birth+'</dd></div><div><dt>특기</dt><dd>'+c.skill+' · '+c.post+'</dd></div><div><dt>선물</dt><dd>'+c.gift.join(' · ')+'</dd></div></dl>';
 const costume=town?(c.inner?'<div class="subhead"><b>복장</b></div><div class="outfits">'+mtab('wardrobe',0,'기본복',x!==8)+mtab('wardrobe',8,'속옷',x===8)+'</div>':''):'<div class="subhead"><b>의상</b><button data-compare aria-pressed="'+compare+'">'+icon(compare?'book':'grid')+(compare?'한 벌씩 보기':'9벌 한눈에')+'</button></div><div class="outfits">'+wear.map((o,j)=>mtab('wardrobe',j,o.label,j===x&&!compare)).join('')+'</div>';
 const choices='<div class="subhead"><b>표정과 상황</b><span>'+n+' / '+w.scenes.length+'</span></div><div class="scene-controls"><button data-step="-1" aria-label="이전 장면">'+icon('next','leftward')+'</button><select aria-label="장면 선택" id="scene">'+optionMarkup(c,x,n)+'</select><button data-step="1" aria-label="다음 장면">'+icon('next')+'</button></div>';
 const large='<button class="portrait '+(wide?'cinematic':'')+'" data-zoom aria-label="'+describe(c,x,n)+' 확대" style="--back:url(port/'+(town||w.id==='inner'?'spring':w.id)+'.webp)"><img src="'+src(c,x,n)+'" alt="'+describe(c,x,n)+'"><span>'+w.name+'　·　'+w.scenes[n-1]+'</span><i>'+icon('expand')+'</i></button>';
 folio.className=compare?'compare':'';
 folio.innerHTML='<div class="panel-nav"><button aria-label="이전 인물" data-person="-1">'+icon('next','leftward')+'</button><span>'+(town?'주민':'인물')+' '+String(item).padStart(2,'0')+' / '+deck.length+'</span><button aria-label="다음 인물" data-person="1">'+icon('next')+'</button><button class="close" data-close aria-label="닫기">'+icon('close')+'</button></div>'+
 '<div class="layout">'+(compare?comparison(c):large)+
 '<div class="details">'+(town?'':'<div class="meta">'+groups[c.group]+'　·　'+c.id.toUpperCase()+'</div>')+
 '<div class="profile-name"><h2>'+c.name+'</h2>'+pin(c)+'<button aria-label="이 장면 링크 복사" data-share title="이 장면 링크 복사">'+icon('link')+'</button></div><small aria-live="polite" class="notice"></small>'+(town?'':'<span class="position">'+c.role+'</span>')+
 (town?'':'<div class="profile-details">'+meta+'</div>')+'<div class="closet">'+costume+(compare?'':choices)+
 '</div></div></div>';
 if(first){folio.querySelector('[data-close]').focus({preventScroll:true});folio.scrollTop=0}
 else{folio.scrollTop=sc}
 refreshLink();
}
function comparison(c){
 return '<div class="rail">'+wear.map((o,j)=>'<button data-fitting="'+j+'"><img src="'+src(c,j,1)+'" alt="'+o.name+(o.id==='inner'?' 대표 표정':' 전신')+'"><span>'+o.label+'</span></button>').join('')+'</div>';
}
function shiftPerson(d){
 const {c,x,n,compare}=detail,deck=found.some(o=>o.id===c.id)?found:isTown(c)?extras:cast;
 const next=deck[(deck.indexOf(c)+d+deck.length)%deck.length];
 const nx=isTown(next)&&x===8&&!next.inner?0:x;
 detail={c:next,x:nx,n:poseFor(next,nx,isTown(c)===isTown(next)?n:1),compare:compare&&!isTown(next)};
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
 leave();history.replaceState(null,'','#'+route+(inside?'/inner':''))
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
 if(term==='inner'){term='cast';f='inner';history.replaceState(null,'','#cast/inner')}
 let c=book.get(term);
 if(c){
  let x=f==='inner'?(hasInner(c)?8:0):Math.max(0,wear.findIndex(t=>t.id===f)),n=Number(ns)||(isTown(c)||x===8?1:2);
  n=Number.isInteger(n)&&n>=1?poseFor(c,x,n):1;
  if(!history.state?.popup||!found.length){
    setPage(isTown(c)?'town':n===25&&x>3&&x<8?'festival':'cast',true,x===8?'inner':'');
    if(x<8){season=x%4;fest=x>=4}
    chosen=isTown(c)||x===8?2:n;townPose=isTown(c)&&x!==8?n:1;innerPose=x===8?n:1;filterChange();
  }
  openPerson(c,x,n);
 }else{
  if(term==='directory'&&!detail&&found.length)return;
  const closing=!!detail;leave();
  const next=Object.hasOwn(topics,term)?term:'cast';
  if(closing&&route===next)return;
  if(next==='festival'&&f){let sel=wear.findIndex(t=>t.id===f);if(sel>=4&&sel<8)season=sel-4}
  setPage(next,true,f);
  window.scrollTo({top:0})
 }
}
const startStories=[
 ['여행자로 첫발','여비 100P를 들고 북문 성벽 광장에 도착합니다. 릴리에게 길을 물어보고 길드에서 일감을 찾으세요. 돈을 모아 공방을 산 뒤 전공을 정할 수도 있어요.'],
 ['공방 열기','청동종 시장의 공방 열쇠와 480P를 받고 시작합니다. 대장간은 기사단 장검, 연금술은 치유 포션이 첫 조합법입니다.']
];
const kitchen=[
 ['sweep','바닥을 쓱쓱','동거인에게 청소를 부탁하면 집안을 다니며 빗자루를 듭니다.'],
 ['cook','한 숟갈 먼저 맛볼까요?','주방에서 요리하는 동료에게 오늘의 메뉴를 물어보세요.'],
 ['dinner','식탁 맞은편의 빈 의자','함께 주방으로 와서 식탁에 자리를 잡아 보세요. 빵 한 조각을 나누며 오늘 일을 이야기할 수 있습니다.']
];
const tour=[
 ['market','청동종 시장','광장의 사람에게 말을 걸어 보세요. 함께 다니기로 한 동료는 이동할 때 따라옵니다.'],
 ['map','황동 부두에서 다음 목적지로','다음 목적지를 지도에서 고르거나 길을 따라 걸으세요. 걸으면 5m마다 1분이 흐르고, 멈춰 있거나 이동 메뉴를 쓸 때는 흐르지 않아요.'],
 ['smith','모루에서 기사단 장검을','화로에서 달군 쇠를 모루로 옮기고 칼뿌리, 칼날, 칼끝을 나눠 두드리세요. 온도가 떨어지면 다시 가열하거나 담금질할 때를 가늠하세요.'],
 ['potion','가마솥에서 치유 포션을','재료를 차례로 절구에 넣어 빻고, 솥의 압력을 보며 저어 주세요. 순도를 높여 병입하면 완제품이 창고에 들어갑니다.'],
 ['sales','내 가게의 첫 손님','선반에 상품을 올리고 영업하세요. 오전 09:00~11:30, 오후 12:30~17:30에 한 번씩 문을 열 수 있어요. 채팅에서 고용한 동료는 계산·제작·진열·파견에 배치할 수 있습니다.']
];
function shotFigure([key,title,words]){
 return '<figure><button data-photo="play/'+key+'.jpg" aria-label="'+title+' 화면 확대"><img loading="lazy" src="play/'+key+'.jpg" alt="'+title+' 게임 화면">'+icon('expand')+'</button><figcaption><strong>'+title+'</strong><p>'+words+'</p></figcaption></figure>'
}
const townView=i=>'places/place-'+i+'.webp';
const spotCard=([id,title,words])=>{
 const img=townView(id);
 return '<figure><button type="button" data-photo="'+img+'" aria-label="'+title+' 풍경 확대"><img src="'+img+'" alt="'+title+'" loading="lazy" decoding="async">'+icon('expand')+'</button><figcaption><h4>'+title+'</h4><p>'+words+'</p></figcaption></figure>'
};
function showAtlas(key){
 const chosen=districts.find(z=>z.key===key),link=(label,url,on)=>'<a href="#districts'+url+'"'+(on?' aria-current="location"':'')+'>'+label+'</a>';
 const nav='<nav class="compass" aria-label="구역 선택">'+link('전체','',!chosen)+districts.map(z=>link(z.short,'/'+z.key,z===chosen)).join('')+'</nav>';
 $('#atlasBody').innerHTML=nav+(chosen?[chosen]:districts).map(z=>'<section class="atlas-chapter" id="place-'+z.key+'"><h2>'+z.name+'</h2><p>'+z.about+'</p><div class="scenery">'+z.cards.map(spotCard).join('')+'</div></section>').join('')+
 '<div class="atlas-next"><a class="primary" href="'+(chosen?'#districts':'#guide')+'">'+(chosen?'다른 구역 둘러보기':'플레이 안내 보기')+icon('arrow')+'</a></div>'
}
function glimpse(){
 return '<h2>도시와 성문 밖의 다섯 구역</h2><div class="district-links">'+districts.map(z=>'<a href="#districts/'+z.key+'"><img loading="lazy" alt="'+z.cards.find(r=>r[0]===z.cover)[1]+'" src="'+townView(z.cover)+'"><div><h3>'+z.name+icon('arrow')+'</h3><p>'+z.about+'</p></div></a>').join('')+'</div><a href="#districts" class="primary">장소 29곳 모두 보기 '+icon('arrow')+'</a>'
}
function showGuide(){
 if($('#guideBody').childElementCount)return;
 $('#guideBody').innerHTML='<h2>어디서 시작할까요?</h2><div class="beginnings">'+startStories.map(([title,line],i)=>'<article><span>0'+(i+1)+'</span><h3>'+title+'</h3><p>'+line+'</p></article>').join('')+
 '</div><nav class="compass hb-menu" aria-label="세계관 바로가기"><a href="#world">도시와 가문</a><a href="#world/money">페니와 물가</a><a href="#world/power">전투력</a><a href="#world/calendar">사계절과 축제</a></nav>'+glimpse()+'<h2>3D로 걷고, 대화로 이어 가요</h2><p>직접 만든 물건이나 수집한 재료는 장부에 기록됩니다. 다음 메시지를 보내면 그동안의 행동이 대화로 이어져요. 생선 한 마리를 팔 때도 누구에게 얼마에 팔지 직접 흥정할 수 있어요.</p><div class="tour">'+tour.map(shotFigure).join('')+'</div>'+
 '<h2>숲과 광산에서 버는 첫 페니</h2><p>가까이 다가가 직접 누르세요. 모은 재료의 종류와 등급은 가방에서 확인할 수 있어요. 필요한 사람과 가격을 흥정하거나 길드 의뢰에 납품해 보세요.</p>'+
 '<div class="beginnings"><article><span>01</span><h3>숲과 정글에서 채집</h3><p>북쪽 숲 나무 밑에 숨은 약초와 버섯, 가지 사이의 산열매를 찾아보세요. 에메랄드 정글에서는 열대 과일과 이끼도 얻을 수 있어요.</p></article><article><span>02</span><h3>북부 광산에서 채광</h3><p>3번 갱도의 금속 광맥을 누르면 철·은·금광석이나 미스릴을 캘 수 있어요. 자수정, 루비, 다이아몬드를 찾는다면 보석층을 살펴보세요.</p></article></div>'+
 '<h2>물가에서 낚시하기</h2><p>낚싯대와 미끼를 챙겨 부두, 해변, 숲이나 정글의 낚시 지점을 누르세요. 한 번 던질 때마다 미끼 1개를 쓰고 10분이 흐릅니다. 찌가 푹 잠기면 낚아채세요. 평소 잡아 둔 물고기도 여름 바다축제에 출품할 수 있어요.</p>'+
 '<h2>집으로 돌아오면</h2><p>함께 사는 동료와 청소하고, 주방에서 음식을 준비하고, 마주 앉아 식사해 보세요.</p><div class="tour chores">'+kitchen.map(shotFigure).join('')+'</div>'+
 '<h2>계절마다 15일, 마지막 날엔 축제</h2><p>수확제에는 화살 세 발로 실력을 겨루고, 별빛축제에는 심사위원으로 참가하세요. 사진을 누르면 실제 축제 현장을 크게 볼 수 있어요.</p><div class="tour festivals">'+festivals.map(([f,place,words],i)=>shotFigure([wear[i+4].id,ordinary[i]+'　·　'+f,words])).join('')+
 '</div><a class="primary" href="#festival">축제 화보 보기 '+icon('arrow')+'</a><div class="note">'+
 '<h2>얼굴과 이름이 궁금할 때</h2><p>주요 인물은 계절별 일상복 4종과 축제복 4종, 실내복 1종을 입습니다. 아홉 벌을 한 화면에서 비교할 수 있어요. 인물 도감에서 속옷을 선택하면 주요 인물 36명과 주민 7명의 표정과 교감 장면 811장을 볼 수 있어요. 바다축제 의상은 수영복입니다.</p>'+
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
 if('group'in d){if(inside&&(group===groups.length)!==(Number(d.group)===groups.length))innerPose=1;group=Number(d.group);filterChange()}
 if('time'in d){season=Number(d.time);if(route==='festival')history.replaceState(null,'','#festival/'+wear[season+4].id);filterChange()}
 if('clothes'in d){
  const v=Number(d.clothes),prev=inside,town=route==='town',old=wardrobeIndex(),n=poseIndex();
  inside=v===2;fest=v===1;
  if(prev!==inside){
   const residents=group===groups.length;
   if(!inside&&residents)group=-1;
   if(town){if(inside)innerPose=townPose;else townPose=innerPose}
   else if(inside)innerPose=sameExpression(cast[0],old,n,8);
   else chosen=residents?2:sameExpression(cast[0],old,n,wardrobeIndex());
   history.replaceState(null,'','#'+route+(inside?'/inner':''))
  }else if(old!==wardrobeIndex()&&chosen>=24)chosen=2;
  filterChange()
 }
 if('reset'in d){group=-1;query.value='';innerPose=townPose=1;filterChange()}
 if('person'in d)shiftPerson(Number(d.person));
 if('step'in d)move(Number(d.step));
 if('compare'in d){detail.compare=!detail.compare;drawProfile()}
 if('wardrobe'in d||'fitting'in d){
   const x=Number(d.wardrobe??d.fitting);
   if('fitting'in d)detail.n=1;
   else if(x===8||detail.x===8)detail.n=sameExpression(detail.c,detail.x,detail.n,x);
   else if(detail.n>=24&&(detail.x>=4)!==(x>=4))detail.n=2;
   detail.compare=false;detail.x=x;drawProfile()
 }
 actionFocus(b)
});
$('#up').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
form.onchange=()=>{if(inside)innerPose=Number(form.value);else if(route==='town')townPose=Number(form.value);else chosen=Number(form.value);renderGrid()};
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
window.addEventListener('storage',e=>{if(e.key===pinsKey){pins=new Set(readPins());$('#count').textContent=pins.size;if(!cards.hidden)renderGrid();if(folio.open)drawProfile()}});
parseHash();
})();
