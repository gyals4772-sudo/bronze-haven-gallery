'use strict';
/* Player-facing guide. All prices are examples; this site never writes to the game. */
(()=>{
 const {cast,festivals,ordinary,wear}=window.HAVEN;
 const byCode=new Map(cast.map(c=>[c.id,c]));
 const world=document.getElementById('worldBody');
 const rank=[
 ['일반 비전투원','일상과 생업에 익숙한 주민','aa au aw be'],
 ['민병 · 초보','기초 훈련을 받은 민병과 견습생','ai ac ae ay ba ap bf bi'],
 ['숙련병','1~2서클 마법사와 숙련된 병사','ab am ax at az bh aq'],
 ['정예','3~4서클 마법사와 정예병','al an ar'],
 ['소드 비기너','5서클 마법. 오러로 몸과 무기를 강화한다.','ad af as av bb bg'],
 ['소드 엑스퍼트','6~7서클 마법. 압축한 검기를 쏘거나 화살에 오러를 싣는다.','ag bc bd bj'],
 ['소드마스터','8~9서클 마법. 전투 중에 오러를 자유롭게 응용한다.','ah ao'],
 ['그랜드마스터','기사단장 발레리아가 이른 전설의 경지','ak'],
 ['검성 · S급 영웅','은퇴한 검성 레오나가 이른 최고 경지','aj']
 ];
 const houses=[
 [437,'폰 크레스트 변경백가','북부 방위','은빛 기사단장 발레리아는 북부 전선을 지키며 도시의 살림도 맡아요. 수도원에서 돌아온 동생 시온은 언니의 지휘 아래 성기사 수련을 이어 갑니다.','ak an'],
 [438,'로즈 백작가','광맥과 상권','오렐리아는 사교계와 상단을 잇는 후원자입니다. 북부 광산을 감독하는 사촌 엠버와는 다과회에서조차 은근히 경쟁하지요.','ap bi'],
 [439,'드 베르 자작가','검술과 학문','가문이 기울고도 두 자매는 낡은 저택을 지켜 왔습니다. 장녀 줄리아는 검을 들고, 동생 노아는 마탑 학비를 갚기 위해 길드에 나갑니다.','as ai']
 ];
 const everyday=[['빵 한 개','2'],['맥주 한 잔','3'],['국밥 한 그릇','4~5'],['마차 운임','5~10'],['여관 보통방 1박','8~12'],['독주 한 잔','10~15'],['여관 상급방 1박','25~40']];
 const wages=[['일반 일당','12~18'],['숙련 일당','25~40'],['위험 작업 일당','45~70'],['고용 계약금','150~920']];
 const estate=[[341,'북문 공동주택 108호',720,'market'],[303,'청동종 시장 공방',2400,'market'],[449,'해풍 저택',18000,'nobles']];
 const navs=[['','도시와 가문'],['money','페니와 물가'],['power','전투력'],['calendar','사계절과 축제']];
 const fmt=n=>n.toLocaleString('ko-KR');
 const names=ids=>'<div class="hb-people">'+ids.split(' ').map(id=>{
  const c=byCode.get(id);
  return '<a class="card-main hb-person" href="#'+id+'/spring/2" aria-label="'+c.name+' 인물 도감"><img alt="" src="art/spring/ch-'+id+'-2.webp" style="--tone:'+c.colour+'" loading="lazy" decoding="async"><span>'+c.name+'</span></a>'
 }).join('')+'</div>';
 const photos=(id,description)=>'<img alt="'+description+'" src="places/place-'+id+'.webp" loading="lazy" decoding="async">';
 const title=(s,body)=>'<div class="hb-heading"><h2>'+s+'</h2><p>'+body+'</p></div>';
 const panel=(heading,body,pic,alt,href,label)=>'<section class="hb-plate">'+photos(pic,alt)+'<div><h3>'+heading+'</h3><p>'+body+'</p><a href="'+href+'">'+label+' <span aria-hidden="true">→</span></a></div></section>';
 function town(){
  return '<div class="hb-history">'+
   panel('썰물에 드러나는 도시의 시작','물때가 맞으면 바닷가에서 거대한 받침돌을 볼 수 있어요. 용족과 교류하던 아르카디아 제련 길드가 마력 청동을 다루던 자리입니다. 문명이 무너진 뒤 피난민과 장인들이 그 위에 세운 항구의 이름이 브론즈 헤이븐, 곧 청동의 안식처입니다.',312,'고대 장인들이 남긴 제련소','#districts/wilds','옛 제련소로 가는 길')+
   panel('북문에서 끊이지 않는 의뢰','발렌시아 왕국의 수도는 솔라리스입니다. 이곳은 왕국 북부의 무역과 군수 보급을 맡고 있어요. 산맥 너머 회색 골짜기의 봉인이 약해질 때면 망령과 변이 마수가 내려오고, 길드에는 토벌 의뢰가, 공방에는 무기와 정화 용품 주문이 몰립니다.',324,'북문 성벽 광장','#districts/market','북문과 시장 둘러보기')+
   '</div>'+title('은빛 언덕의 세 가문','저택에 사는 여섯 사람의 이름을 누르면 인물 도감이 열려요.')+
   '<div class="hb-houses">'+houses.map(([id,n,t,b,c])=>'<article><a class="hb-art" href="#districts/nobles" aria-label="'+n+' 저택 보기">'+photos(id,n+' 저택')+'</a><div class="hb-copy"><small>'+t+'</small><h3>'+n+'</h3><p>'+b+'</p>'+names(c)+'</div></article>').join('')+
   '</div>'+title('시장의 종이 울리면','광산의 드워프 장인, 부두와 북쪽 숲의 수인, 학구의 엘프가 인간들과 같은 종소리에 하루를 시작해요.')+
   '<div class="hb-places">'+[
   ['모험가 길드','릴리에게 의뢰를 물어보세요. 길드는 초보 D급부터 정식 C급, 숙련 B급, 고위 A급, 전설 S급까지 모험가를 구분합니다.','ay af ag'],
   ['은빛 신전','새벽 별 루미나를 섬기는 신전입니다. 사제들은 빛으로 망령을 정화하며, 전선에서 돌아온 이들을 돌봅니다.','an'],
   ['물안개 학구','학회에서 베아트릭스와 라피스는 연금술과 광물을 연구합니다. 희귀한 무구를 손에 넣었다면 박물관의 제라딘을 찾아가 보세요.','ar bf at'],
   ['만물 재료상회','코코아와 피피가 번갈아 가게를 지켜요. 피피는 아침에 빵집에 허브를 배달합니다. 광산에서 막 올라온 광석이 궁금하다면 채굴반장 한나에게 물어보세요.','be aw av'],
   ['황금 상단과 두 협력자','황동 부두의 무역소는 대행수 마리카가 맡아요. 길드 소속 해체사 록시는 황금 상단과 청동종 조합의 계약을 겸해 마수 소재를 회수해요. 물안개 학구의 독립 약사 실피드는 마리카와 조합에 약재 수급을 비공식으로 조언합니다.','aq bg bh'],
   ['방을 얻으려면','학회 숙소 5실은 베아트릭스에게, 기사단 관사 4실은 데리카에게 물어보세요. 뒷골목 다락채에도 빈방이 한 곳 있어요. 채팅에서 담당자가 허락하고 여러분도 조건에 동의하면 열쇠를 받아요.','ar am']
   ].map(([n,t,c])=>'<article><h3>'+n+'</h3><p>'+t+'</p>'+names(c)+'</article>').join('')+'</div>'
 }
 function ledger(list){return '<dl class="hb-ledger">'+list.map(([label,val])=>'<div><dt>'+label+'</dt><dd>'+val+'<small>P</small></dd></div>').join('')+'</dl>'}
 function money(){
  return title('빵 한 개에 청동전 두 닢','항구의 장부는 페니(P)로 적어요. 은편 한 닢이면 빵과 맥주를 사고 국밥까지 한 그릇 먹을 수 있어요. 아래는 평소 시세예요. 실제 거래가는 채팅에서 흥정할 수 있어요.')+
   '<div class="hb-coins">'+[['청동전','1','청동전 한 닢'],['은편','10','청동전 열 닢'],['금화','100','은편 열 닢']].map(([unit,n,detail])=>'<div><i aria-hidden="true"><b>'+n+'</b></i><span><strong>'+unit+' <em>'+n+'P</em></strong><small>'+detail+'</small></span></div>').join('')+'</div>'+
   '<div class="hb-accounts"><section><h3>시장과 여관</h3>'+ledger(everyday)+'</section><section><h3>일당과 계약금</h3>'+ledger(wages)+'<p>일당은 하루의 품삯이에요. 사람을 고용할 때 내는 계약금은 별도로 정해요. 중고 가구를 팔 때는 보통 정가의 50~65%를 받아요.</p></section></div>'+
   '<section class="hb-purse"><div><small>오늘의 살림</small><h3>하루 일하고 얼마나 남을까?</h3><p>국밥과 하룻밤 숙박을 골라 보세요. 여기서 계산해도 게임 속 잔액은 바뀌지 않아요.</p></div><div class="hb-controls"><label>오늘 일당<select id="hb-wage">'+wages.slice(0,3).map(([k,v],n)=>'<option value="'+n+'">'+k+'　'+v+'P</option>').join('')+'</select></label><div><label><input type="checkbox" id="hb-rice" checked>국밥 한 그릇</label><label><input type="checkbox" id="hb-inn" checked>여관 보통방</label></div><output id="hb-net" for="hb-wage hb-inn hb-rice" aria-live="polite"></output></div></section>'+
   title('내 열쇠를 갖기까지','집이나 공방을 사고팔 때는 채팅에서 금액을 합의해요. 아래 금액은 기준가이며, 은빛 언덕 세 가문의 저택은 매물이 아니에요.')+
   '<div class="hb-houses hb-estate">'+estate.map(([id,n,p,a])=>'<a href="#districts/'+a+'">'+photos(id,n)+'<span><b>'+n+'</b><strong>'+fmt(p)+'P</strong></span></a>').join('')+'</div>'
 }
 function updatePurse(){
  const wage=document.getElementById('hb-wage');if(!wage)return;
  const [lo,hi]=wages[+wage.value][1].split('~').map(Number),rice=+document.getElementById('hb-rice').checked,inn=+document.getElementById('hb-inn').checked;
  const low=lo-5*rice-12*inn,high=hi-4*rice-8*inn;
  const net=document.getElementById('hb-net');
  net.textContent=low<0?'최대 '+(-low)+'P 부족하거나 '+high+'P까지 남아요.':low+'~'+high+'P 남아요.';
 }
 world.addEventListener('change',updatePurse);
 function power(){
  return title('검을 잡지 않는 시민부터 검성까지','전투력은 근접전과 원거리 전투, 마법, 기동력, 실전 경험을 종합한 수치예요. 신분이나 명성, 길드 등급은 따로 매겨요.')+
  '<ol class="hb-ranks">'+rank.map(([name,text,ids],i)=>'<li><span class="hb-level" aria-label="전투력 '+(i+1)+'">'+(i+1)+'</span><div><h3>'+name+'</h3><p>'+text+'</p></div>'+names(ids)+'</li>').join('')+'</ol>'+
  '<aside class="hb-post"><h3>좁은 골목에서 궁수를 만났다면</h3><p>활을 쏠 거리와 시야가 충분한지, 퇴로가 있는지부터 살펴보세요. 장비, 포션, 독, 야간 시야, 피로, 협공도 승부에 영향을 줍니다. 실력이 크게 차이 나면 무리하게 맞서기보다 퇴로를 막거나 지원을 구하는 편이 좋아요.</p><p>마법과 신성력, 연금술에는 시전 시간과 마력, 재료가 필요해요. 치료받은 뒤에도 쉬어야 합니다.</p></aside>'
 }
 function calendar(){
  return title('사계절에 예순 날','첫해 봄 1일은 월요일이에요. 한 계절은 열닷새이고 15일마다 축제가 열려요. 겨울 15일 목요일을 지나면 2년차 봄 1일 금요일이 됩니다.')+
  '<div class="hb-seasons">'+festivals.map(([n,p,b],i)=>'<a href="#festival/'+wear[i+4].id+'"><img alt="'+n+' 현장" loading="lazy" src="play/'+wear[i+4].id+'.jpg"><span><small>'+ordinary[i]+' 15일　·　'+p+'</small><h3>'+n+'</h3><p>'+b+'</p></span></a>').join('')+'</div>'+
  '<aside class="hb-post"><h3>토요일과 일요일의 거리</h3><p>휴일엔 이웃들이 삼삼오오 숲길과 시장, 주점으로 나들이를 나가요. 맑은 평일에도 점심 무렵 해변에서 잠깐 쉬는 사람을 만날 수 있어요. 겨울이나 비바람이 부는 날에는 따뜻한 실내를 둘러보세요.</p></aside>'
 }
 const chapters=[town,money,power,calendar];
 function showWorld(area){
  const i=Math.max(0,navs.findIndex(n=>n[0]===area));
  world.innerHTML='<nav class="compass hb-menu" aria-label="세계관 목차">'+navs.map(([path,n],j)=>'<a href="#world'+(path?'/'+path:'')+'"'+(j===i?' aria-current="location"':'')+'>'+n+'</a>').join('')+'</nav>'+chapters[i]()+'<div class="atlas-next"><a class="primary" href="#world'+(i<3?'/'+navs[i+1][0]:'')+'">'+navs[(i+1)%4][1]+'　→</a></div>';
  if(i===1)updatePurse()
 }
 window.HavenBook={showWorld}
})();
