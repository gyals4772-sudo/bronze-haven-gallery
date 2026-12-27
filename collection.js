'use strict';
/* Browser-only reader. Neither the file name nor the selected scene enters the page URL or storage. */
(()=>{
const sha=async value=>{
 const buf=await crypto.subtle.digest('SHA-256',value);
 return Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('')
};
const release={header:'ce5be3075d0dc901b55bcfa233b7dea46846b835776b94178ad20f29eb491d05',length:30035,size:169830451};
async function readIndex(file){
 if(!file||file.size!==release.size)throw Error('size');
 const prefix=await file.slice(0,12).arrayBuffer(),decode=new TextDecoder('utf-8',{fatal:true});
 const length=new DataView(prefix).getUint32(8,true);
 if(decode.decode(prefix.slice(0,8))!=='BHGAL001'||length!==release.length)throw Error('format');
 const raw=await file.slice(12,12+length).arrayBuffer();
 if(await sha(raw)!==release.header)throw Error('index');
 return {file,base:12+length,...JSON.parse(decode.decode(raw))}
}
async function readSheet(album,entry){
 const start=album.base+entry.start;
 const bytes=await album.file.slice(start,start+entry.size).arrayBuffer();
 if(bytes.byteLength!==entry.size||await sha(bytes)!==entry.sha)throw Error('sheet');
 const image=new Image(),url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
 try{
  image.src=url;
  await image.decode();
  if(image.naturalWidth!==entry.cols*512||image.naturalHeight!==entry.lines*512)throw Error('shape');
  return image
 }catch(error){URL.revokeObjectURL(url);throw error}
}
function releaseSheet(image){if(image){URL.revokeObjectURL(image.src);image.removeAttribute('src')}}
const box=document.getElementById('owned-album'),$=s=>box.querySelector(s);
const choose=$('#collection-choose'),input=$('#collection-file'),scene=$('#collection-scene');
const pick=$('.shelf-pick'),view=$('.shelf-view'),step=$('.shelf-bottom span'),frame=$('.shelf-frame');
const canvas=$('canvas'),ctx=canvas.getContext('2d'),status=$('#collection-status');
const tabs=Array.from(box.querySelectorAll('[data-set]')),kinds=['나체 표정','성관계 CG'];
let album=null,person=null,sheet=null,kind=0,at=0,load=0,session=0,touch=null,queue=Promise.resolve(),picking=-1;
function controls(town){
 return '<div class="shelf-links" role="group" aria-label="소장 장면">'+
 '<span><b class="edition">19+</b> 소장팩</span>'+
 '<button data-collection="0" aria-haspopup="dialog">나체 표정 <small>'+(town?13:17)+'</small></button>'+
 '<button data-collection="1" aria-haspopup="dialog">성관계 CG <small>35</small></button></div>'
}
function scale(large){
 box.classList.toggle('is-large',large);
 frame.scrollLeft=large?Math.max(0,(frame.scrollWidth-frame.clientWidth)/2):0;
 frame.setAttribute('aria-pressed',String(large));
 frame.setAttribute('aria-label',large?'장면 축소':'장면 확대');
 $('.shelf-frame span').textContent=large?'축소':'확대'
}
function clear(){
 ++load;touch=null;releaseSheet(sheet);sheet=null;
 ctx.clearRect(0,0,512,512);canvas.removeAttribute('aria-label');
 step.textContent='';status.textContent='';scene.replaceChildren();
 view.hidden=true;pick.hidden=true;scale(false)
}
function draw(index){
 if(!sheet||!person||!album||!box.open)return;
 const {frames,cols}=album.people[person.id][kind];
 at=(index+frames.length)%frames.length;
 const [cell,title]=frames[at];
 ctx.clearRect(0,0,512,512);
 ctx.drawImage(sheet,cell%cols*512,Math.floor(cell/cols)*512,512,512,0,0,512,512);
 const label=album.names[title];
 canvas.setAttribute('aria-label',person.name+' · '+kinds[kind]+' · '+label);
 scene.selectedIndex=at;
 step.textContent=(at+1)+' / '+frames.length+'　'+label
}
async function show(which){
 clear();kind=which;at=0;
 tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(which===i)));
 if(!album){pick.hidden=false;return}
 const ticket=load,entry=album.people[person.id]?.[kind];
 status.textContent='장면을 불러오고 있어요.';
 try{
  const task=queue.then(()=>box.open&&load===ticket?readSheet(album,entry):null);
  queue=task.then(()=>{},()=>{});
  const image=await task;
  if(!image||!box.open||load!==ticket){releaseSheet(image);return}
  sheet=image;
  scene.replaceChildren(...entry.frames.map(([,title],i)=>new Option(String(i+1).padStart(2,'0')+'　'+album.names[title],i)));
  status.textContent='';view.hidden=false;draw(0);
  if(!box.contains(document.activeElement)||document.activeElement===box)scene.focus({preventScroll:true})
 }catch{
  if(load!==ticket||!box.open)return;
  disconnect('이 장면을 읽을 수 없어요. 원본 소장팩을 다시 선택해 주세요.')
 }
}
function disconnect(message=''){
 ++session;album=null;clear();choose.disabled=false;input.value='';pick.hidden=false;
 status.textContent=message;
 if(box.open)choose.focus({preventScroll:true})
}
function close(){
 ++session;clear();person=null;input.value='';choose.disabled=false;
 if(box.open)box.close()
}
function open(c,n){
 if(!c||![0,1].includes(n)||c.poses&&!c.inner)return;
 ++session;person=c;choose.disabled=false;
 $('#collection-person').textContent=c.name+' · 소장 장면';
 if(!box.open)box.showModal();
 box.scrollTop=0;show(n)
}
choose.onclick=()=>{picking=session;input.value='';input.click()};
input.onchange=async()=>{
 const file=input.files[0];input.value='';if(!file||!box.open||picking!==session)return;
 const token=++session;choose.disabled=true;status.textContent='소장팩을 확인하고 있어요.';
 try{
  const result=await readIndex(file);
  if(!box.open||token!==session)return;
  album=result;choose.disabled=false;await show(kind)
 }catch{
  if(token!==session||!box.open)return;
  disconnect('브론즈 헤이븐 소장팩을 열 수 없어요. 파일 이름과 버전을 확인해 주세요.')
 }
};
tabs.forEach((tab,i)=>tab.onclick=()=>{if(kind!==i)show(i)});
for(const b of box.querySelectorAll('[data-delta]'))b.onclick=()=>draw(at+Number(b.dataset.delta));
scene.onchange=()=>draw(scene.selectedIndex);
frame.onclick=()=>scale(!box.classList.contains('is-large'));
$('#collection-close').onclick=close;
$('#collection-remove').onclick=()=>disconnect('소장팩을 닫았어요.');
box.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(e.target===scene||e.ctrlKey||e.metaKey||e.altKey||!sheet)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();draw(at+(e.key==='ArrowLeft'?-1:1))}
});
box.addEventListener('cancel',e=>{e.preventDefault();if(box.classList.contains('is-large'))scale(false);else close()});
box.addEventListener('click',e=>{
 if(e.target!==box)return;
 const r=box.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()
});
frame.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
frame.addEventListener('touchcancel',()=>{touch=null},{passive:true});
frame.addEventListener('touchend',e=>{
 const a=touch,b=e.changedTouches[0];touch=null;
 if(!a||!b||e.touches.length||box.classList.contains('is-large')||frame.scrollWidth>frame.clientWidth+2)return;
 const dx=b.clientX-a.clientX,dy=b.clientY-a.clientY;
 if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.6){if(e.cancelable)e.preventDefault();draw(at+(dx>0?-1:1))}
},{passive:false});
window.addEventListener('hashchange',close);
window.addEventListener('pagehide',()=>{close();album=null});
window.HavenCollection={open,controls,close,active:()=>box.open}
})();
