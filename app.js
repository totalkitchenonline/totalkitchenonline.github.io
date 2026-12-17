(function(){
var ITEM={strainer:'탈수기 걸름망',hood:'렌지 후드 판넬',both:'탈수기 걸름망 + 렌지 후드 판넬'};
var MAX=10;
var ST_S=[{t:'탈수기 스티커 사진 (제조사·모델번호)',ex:['ex-strainer']}];
var ST_H=[{t:'후드 전면 전체 (브랜드)',ex:['ex-hood-front','ex-hood-logo']},{t:'후드 안쪽 제품 스티커',ex:['ex-hood-sticker']},{t:'후드 아래 필터 전체',ex:['ex-filter-size']}];
var GUIDE_S='싱크대 하부장 문을 열고 탈수기에 붙은 스티커 사진 1장을 찍어 올려 주세요.';
var GUIDE_H='1. 후드 전면 전체 [브랜드] 사진을 1장 찍어 주세요.<br>2. 후드 필터를 탈거하시고 후드 안쪽 제품 스티커 사진을 1장 찍어 주세요.<br>3. 후드 아래 필터가 다 나오도록 1장 찍어 주세요.';
var photos=[];   // {file,url}
var $=function(s){return document.querySelector(s);};
var f=$('#f'),err=$('#err');

/* 예시 사진 크게 보기 */
var lb=document.createElement('div');lb.id='lb';lb.hidden=true;lb.innerHTML='<img alt=""><button type="button">닫기</button>';document.body.appendChild(lb);
lb.onclick=function(){lb.hidden=true;};
document.addEventListener('click',function(e){var t=e.target;if(t.classList&&t.classList.contains('ex')){lb.querySelector('img').src=t.dataset.src;lb.hidden=false;}});

/* ===== 관리자가 바꾼 예시·상품 사진 (없으면 examples 폴더의 기본 사진) ===== */
var EX={},EXKEY='tko.ex',EXOK=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
function exCache(){try{return JSON.parse(localStorage.getItem(EXKEY)||'{}')||{};}catch(e){return {};}}
function exSet(m){Object.keys(EX).forEach(function(k){delete EX[k];});Object.keys(m).forEach(function(k){if(m[k]&&EXOK.test(m[k].data||''))EX[k]=m[k].data;});}
function exSrc(n){return EX[n]||('examples/'+n+'.jpg');}
function applyEx(){
  var l=document.querySelectorAll('img[data-slot]');
  for(var i=0;i<l.length;i++){var s=exSrc(l[i].getAttribute('data-slot'));l[i].src=s;if(l[i].classList.contains('ex'))l[i].dataset.src=s;}
}
exSet(exCache());
(function(){
  var ep=((typeof SHOP_CONFIG!=='undefined'&&SHOP_CONFIG.ENDPOINT)||'').trim();if(!ep)return;
  var c=exCache(),have=Object.keys(c).map(function(k){return k+':'+c[k].v;}).join(',');
  fetch(ep+(ep.indexOf('?')<0?'?':'&')+'action=examples&have='+encodeURIComponent(have)).then(function(r){return r.json();}).then(function(j){
    if(!j||j.ok!==true||!j.ex)return;
    var n={};
    Object.keys(j.ex).forEach(function(k){var s=j.ex[k];if(s&&s.data)n[k]={v:s.v,data:s.data};else if(s&&c[k]&&String(c[k].v)===String(s.v))n[k]=c[k];});
    try{localStorage.setItem(EXKEY,JSON.stringify(n));}catch(e){}
    exSet(n);applyEx();
  }).catch(function(){});
})();
window.TKX={loadImg:null,EX:EX,exSrc:exSrc,applyEx:applyEx,exSet:exSet,EXKEY:EXKEY};

function item(){var r=f.querySelector('[name=item]:checked');return r?r.value:'';}
function steps(){var v=item();return v==='strainer'?ST_S:v==='hood'?ST_H:v==='both'?ST_S.concat(ST_H):[];}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}


/* ===== 가격 (config.js) ===== */
var CF=(typeof SHOP_CONFIG!=='undefined')?SHOP_CONFIG:{};
var PR={s:CF.PRICE_STRAINER_SET||35000,hb:CF.PRICE_HOOD_BASIC||15000,hs:CF.PRICE_HOOD_SPECIAL||25000};
function won(n){return n.toLocaleString('ko-KR')+'원';}
document.querySelector('[data-p=S]').textContent='세트 '+won(PR.s);
document.querySelector('[data-p=H]').textContent='장당 '+won(PR.hb)+'~';
$('#ship').textContent=CF.SHIPPING_NOTE||'택배비 무료 (도서산간 제외)';
var MAXQ=CF.MAX_QTY||100,CONFQ=CF.CONFIRM_QTY||10;
(CF.DISPATCH_LINES||[]).forEach(function(t){var li=document.createElement('li');li.textContent=t;$('#dispList').appendChild(li);});
if(!(CF.DISPATCH_LINES||[]).length)$('#infobox').hidden=true;
var PRODIMG={strainer:['prod-strainer'],hood:['prod-hood'],both:['prod-strainer','prod-hood']};
var PRODALT={'prod-strainer':'탈수기 걸름망 세트','prod-hood':'렌지 후드 판넬'};
function hasS(){var v=item();return v==='strainer'||v==='both';}
function hasH(){var v=item();return v==='hood'||v==='both';}
function qv(n){var el=f.elements[n];return el?Math.min(MAXQ,Math.max(0,parseInt(el.value,10)||0)):0;}
var QKEEP={qtyS:1,qtyH:1};
function qrow(name,label){
  return '<div class="qrow"><span class="ql">'+label+'</span><div class="stp"><button type="button" data-d="-1" data-n="'+name+'" aria-label="줄이기">−</button>'+
    '<input name="'+name+'" type="number" inputmode="numeric" min="1" max="'+MAXQ+'" value="'+QKEEP[name]+'" aria-label="'+label+'">'+
    '<button type="button" data-d="1" data-n="'+name+'" aria-label="늘리기">+</button></div></div>';
}
function buildQty(){
  var h='';
  if(hasS())h+=qrow('qtyS','탈수기 걸름망 세트 수량');
  if(hasH())h+=qrow('qtyH','렌지 후드 판넬 수량(장)');
  var box=$('#qtyBox');box.innerHTML=h;
  box.querySelectorAll('input').forEach(function(i){
    i.oninput=function(){var n=parseInt(i.value,10);if(n>MAXQ){i.value=MAXQ;}if(n>=1)QKEEP[i.name]=Math.min(n,MAXQ);i.classList.remove('bad');updPrice();};
    i.onblur=function(){var n=parseInt(i.value,10);if(!(n>=1))n=1;n=Math.min(n,MAXQ);i.value=n;QKEEP[i.name]=n;updPrice();};
  });
  $('#pyWrap').hidden=!hasH();
  renderSz();
  updPrice();
}
$('#qtyBox').addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('button[data-n]'):null;if(!b)return;
  var el=f.elements[b.dataset.n],n=(parseInt(el.value,10)||1)+(+b.dataset.d);
  n=Math.max(1,Math.min(MAXQ,n));el.value=n;QKEEP[b.dataset.n]=n;el.classList.remove('bad');updPrice();
});
function calc(){
  var l=[],t=0;
  if(hasS()){var a=qv('qtyS')*PR.s;t+=a;l.push(['탈수기 걸름망 세트 '+won(PR.s)+' × '+qv('qtyS'),a]);}
  if(hasH()){var b=qv('qtyH')*PR.hb;t+=b;l.push(['렌지 후드 판넬(기본 사이즈) '+won(PR.hb)+' × '+qv('qtyH')+'장',b]);}
  return {lines:l,total:t};
}
function updPrice(){
  var box=$('#pricebox');if(!item()){box.hidden=true;return;}
  var c=calc(),h='<div class="pt">예상 금액</div>';
  c.lines.forEach(function(x){h+='<div class="pl"><span>'+x[0]+'</span><b>'+won(x[1])+'</b></div>';});
  h+='<div class="pl tot"><span>합계</span><b>'+won(c.total)+'</b></div>';
  h+='<p class="pn">'+(hasH()?'특대 판넬은 장당 '+won(PR.hs)+'이며 사진 확인 후 확정돼요.<br>특대·주문 제작 판넬은 입금 확인 후 제작에 들어가므로 취소·반품이 불가합니다.<br>':'')+'<span class="shipred">'+esc(CF.SHIPPING_NOTE||'택배비 무료 (도서산간 제외)')+'</span></p>';
  box.innerHTML=h;box.hidden=false;
}

/* 품목 선택 → 안내 + 사진 영역 */
f.querySelectorAll('[name=item]').forEach(function(r){r.onchange=function(){
  var v=item();$('#pickHint').hidden=true;$('#s-photos').hidden=false;
  var g='';if(v==='strainer'||v==='both')g+='<p class="guide"><b>탈수기 걸름망</b> · '+GUIDE_S+'</p>';
  if(v==='hood'||v==='both')g+='<p class="guide"><b>렌지 후드 판넬</b><br>'+GUIDE_H+'</p>';
  $('#guideTxt').innerHTML=g;
  var pb=$('#prod');pb.innerHTML=(PRODIMG[v]||[]).map(function(n){return '<img alt="'+PRODALT[n]+'" data-slot="'+n+'" src="'+exSrc(n)+'">';}).join('');pb.hidden=!pb.innerHTML;
  $('#spNote').hidden=!hasH();
  renderPhotos();buildQty();
};});

function renderPhotos(){
  var st=steps(),n=photos.length;
  $('#steps').innerHTML=st.map(function(x,i){
    var done=n>i;
    return '<li class="'+(done?'ok':'')+'"><span class="no">'+(i+1)+'</span><div class="st"><div class="stt">'+esc(x.t)+(done?' <em>완료</em>':'')+'</div><div class="exs">'+x.ex.map(function(e){return '<img class="ex" alt="예시 사진" data-slot="'+e+'" data-src="'+exSrc(e)+'" src="'+exSrc(e)+'">';}).join('')+'</div></div></li>';
  }).join('');
  $('#cnt').textContent='첨부 '+n+'장 / 권장 '+st.length+'장 · 최대 '+MAX+'장';
  $('#thumbs').innerHTML='';
  photos.forEach(function(p,i){
    var d=document.createElement('div');d.className='th';
    d.innerHTML='<img alt="첨부 사진 '+(i+1)+'" src="'+p.url+'"><span class="lab">'+(i+1)+'</span><button type="button" class="rot" aria-label="사진 돌리기">돌리기</button><button type="button" class="del" aria-label="삭제">삭제</button>';
    d.querySelector('.del').onclick=function(){URL.revokeObjectURL(p.url);photos.splice(i,1);renderPhotos();savePhotos();};
    d.querySelector('.rot').onclick=function(){
      if(p.busy)return;p.busy=true;d.classList.add('busy');
      rotateBlob(p.file).then(function(b){URL.revokeObjectURL(p.url);p.file=b;p.url=URL.createObjectURL(b);p.busy=false;renderPhotos();savePhotos();})
        .catch(function(){p.busy=false;d.classList.remove('busy');err.hidden=false;err.textContent='사진을 돌리지 못했어요. 삭제 후 다시 찍어 주세요.';});
    };
    $('#thumbs').appendChild(d);
  });
  var full=n>=MAX;$('#btnCam').classList.toggle('off',full);$('#btnAlb').classList.toggle('off',full);$('#inCam').disabled=full;$('#inAlb').disabled=full;
  $('#s-photos').classList.remove('bad');
}
/* ===== 사진 처리: 읽기(방향 자동 보정) → 긴 변 1280px JPEG 로 축소 → 필요하면 90도 돌리기 ===== */
function loadImg(file){
  function viaImg(){return new Promise(function(res,rej){
    var img=new Image(),u=URL.createObjectURL(file);
    img.onload=function(){URL.revokeObjectURL(u);res({s:img,w:img.naturalWidth||img.width,h:img.naturalHeight||img.height});};
    img.onerror=function(){URL.revokeObjectURL(u);rej(new Error('decode'));};
    img.src=u;
  });}
  if(!window.createImageBitmap)return viaImg();
  return createImageBitmap(file,{imageOrientation:'from-image'}).catch(function(){return createImageBitmap(file);})
    .then(function(b){return {s:b,w:b.width,h:b.height,close:function(){try{b.close();}catch(e){}}};}).catch(viaImg);
}
function toJpeg(c,q){return new Promise(function(res,rej){c.toBlob(function(b){b&&b.size>0?res(b):rej(new Error('blob'));},'image/jpeg',q);});}
function shrink(file){
  return loadImg(file).then(function(im){
    if(!(im.w>0&&im.h>0)){if(im.close)im.close();throw new Error('size');}
    var m=1280,sc=Math.min(1,m/Math.max(im.w,im.h)),c=document.createElement('canvas'),x;
    c.width=Math.max(1,Math.round(im.w*sc));c.height=Math.max(1,Math.round(im.h*sc));
    x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im.s,0,0,c.width,c.height);
    if(im.close)im.close();
    return toJpeg(c,.8);
  });
}
function rotateBlob(file){
  return loadImg(file).then(function(im){
    var c=document.createElement('canvas'),x;c.width=im.h;c.height=im.w;
    x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(Math.PI/2);x.drawImage(im.s,-im.w/2,-im.h/2);
    if(im.close)im.close();
    return toJpeg(c,.85);
  });
}
function addFiles(list){
  var arr=Array.prototype.slice.call(list||[]),room=MAX-photos.length;
  if(!arr.length)return;
  var msg='';
  if(arr.length>room){msg='사진은 최대 '+MAX+'장까지 올릴 수 있어요. '+room+'장만 추가했어요.';arr=arr.slice(0,room);}
  err.hidden=true;
  Promise.all(arr.map(function(f1){return shrink(f1).then(function(b){return b;},function(){return null;});})).then(function(bs){
    var bad=0;bs.forEach(function(b){if(b)photos.push({file:b,url:URL.createObjectURL(b)});else bad++;});
    if(bad)msg=(msg?msg+' ':'')+'읽지 못한 사진 '+bad+'장이 있어요. 다른 사진으로 다시 올려 주세요.';
    if(msg){err.hidden=false;err.textContent=msg;}
    renderPhotos();savePhotos();
  });
}
window.TKX.loadImg=loadImg;
$('#inCam').onchange=function(e){addFiles(e.target.files);e.target.value='';};
$('#inAlb').onchange=function(e){addFiles(e.target.files);e.target.value='';};

/* 검증 */
function validate(){
  var miss=[];
  if(!item())miss.push('품목 선택');
  else{var need=steps().length;if(photos.length<need){$('#s-photos').classList.add('bad');miss.push('사진 '+need+'장 이상 (현재 '+photos.length+'장)');}}
  if(hasH()){var py=f.elements.pyeong,pok=py.value.trim()!=='';py.classList.toggle('bad',!pok);if(!pok)miss.push('평수');}
  ['name','phone','address','addr2'].forEach(function(n){
    var el=f.elements[n],ok=el.value.trim()!==''&&(el.type!=='number'||+el.value>=1);
    el.classList.toggle('bad',!ok);if(!ok)miss.push({name:'이름',phone:'연락처',address:'주소',addr2:'상세 주소(동·호수)'}[n]);
  });
  [['qtyS','탈수기 걸름망 수량'],['qtyH','렌지 후드 판넬 수량']].forEach(function(q){var el=f.elements[q[0]];if(el){var ok=qv(q[0])>=1;el.classList.toggle('bad',!ok);if(!ok)miss.push(q[1]);}});
  var ph=f.elements.phone.value.replace(/\D/g,'');
  if(ph&&ph.length<9){f.elements.phone.classList.add('bad');if(miss.indexOf('연락처')<0)miss.push('연락처(숫자를 확인해 주세요)');}
  if(!$('#retOk').checked){$('#retbox').classList.add('bad');miss.push('안내 내용 확인 체크');}
  if(!$('#privOk').checked){$('#privbox').classList.add('bad');miss.push('개인정보 수집·이용 동의 체크');}
  return miss;
}

/* ===== 아파트 찾기 (공공데이터 K-apt 기반, 시도별 파일을 필요할 때만 불러옴) ===== */
var APT={idx:null,cache:{},sel:null,sido:-1};
var P_RATE=0.75; // 전용률 어림값: 공급면적 ≈ 전용면적 / 0.75
function toPy(a){return Math.round(a/P_RATE/3.3058);}
function opt(v,t){var o=document.createElement('option');o.value=v;o.textContent=t;return o;}
function getJson(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json();});}
getJson('data/apt/idx.json').then(function(ix){
  APT.idx=ix;var sel=$('#aSido');ix.forEach(function(r,i){sel.appendChild(opt(i,r[0]));});
}).catch(function(){$('#apt').hidden=true;});  /* 불러오기 실패 시 직접 입력만 사용 */
$('#aSido').onchange=function(){
  var i=this.value,gu=$('#aGu'),q=$('#aQ');clearPick();$('#aList').hidden=true;q.value='';
  gu.innerHTML='';gu.appendChild(opt('','전체'));
  if(i===''){gu.disabled=true;q.disabled=true;APT.sido=-1;return;}
  APT.sido=+i;APT.idx[i][2].forEach(function(g){if(g)gu.appendChild(opt(g,g));});
  gu.disabled=false;q.disabled=true;q.placeholder='불러오는 중...';
  load(+i).then(function(){q.disabled=false;q.placeholder='예) 래미안, 푸르지오';showList();}).catch(function(){q.placeholder='불러오지 못했어요. 주소에 직접 적어 주세요';});
};
function load(i){return APT.cache[i]?Promise.resolve(APT.cache[i]):getJson('data/apt/'+i+'.json').then(function(d){APT.cache[i]=d;return d;});}
$('#aGu').onchange=function(){clearPick();showList();};
$('#aQ').oninput=function(){showList();};
function showList(){
  var ul=$('#aList'),d=APT.cache[APT.sido];if(!d){return;}
  var gu=$('#aGu').value,q=$('#aQ').value.trim().replace(/\s+/g,'').toLowerCase();
  if(!gu&&!q){ul.hidden=true;return;}
  var r=[];for(var k=0;k<d.length&&r.length<40;k++){var t=d[k];
    if(gu&&t[0]!==gu)continue;if(q&&t[1].replace(/\s+/g,'').toLowerCase().indexOf(q)<0)continue;r.push(t);}
  ul.innerHTML='';
  if(!r.length){ul.innerHTML='<li class="none">검색 결과가 없어요. 아래 주소에 직접 적어 주세요.</li>';ul.hidden=false;return;}
  r.forEach(function(t){var li=document.createElement('li');li.textContent=t[1]+' · '+(t[0]?t[0]+' ':'')+t[2];li.onclick=function(){pickApt(t);};ul.appendChild(li);});
  ul.hidden=false;
}
function pickApt(t){
  APT.sel=t;$('#aList').hidden=true;
  var sido=APT.idx[APT.sido][0],addr=[sido,t[0],t[2],t[1]].filter(Boolean).join(' ');
  var pk=$('#aPick');pk.hidden=false;pk.innerHTML='<b></b><button type="button" class="mini">다시 찾기</button>';
  pk.querySelector('b').textContent=addr;pk.querySelector('button').onclick=function(){clearPick();$('#aQ').value='';showList();};
  f.elements.address.value=addr;f.elements.address.classList.remove('bad');
  renderSz();
  f.elements.addr2.focus();
}
/* 평형(전용면적) 선택: 후드 판넬을 주문할 때만 보여 주고, 누르면 평수 칸에 자동 입력 */
function renderSz(){
  var z=$('#aSz'),box=$('#aSzBtns');
  if(!APT||!APT.sel||!hasH()){z.hidden=true;box.innerHTML='';return;}
  box.innerHTML='';
  APT.sel[3].filter(function(a){return a[1]>0;}).forEach(function(a){
    var b=document.createElement('button');b.type='button';b.className='chip'+(APT.area===a[0]?' on':'');b.textContent='전용 '+a[0]+'㎡ · 약 '+toPy(a[0])+'평';
    b.onclick=function(){box.querySelectorAll('.chip').forEach(function(c){c.classList.remove('on');});b.classList.add('on');f.elements.pyeong.value=toPy(a[0])+'평';f.elements.pyeong.classList.remove('bad');APT.area=a[0];};
    box.appendChild(b);});
  z.hidden=!box.children.length;
}
function clearPick(){APT.sel=null;APT.area=null;$('#aPick').hidden=true;$('#aSz').hidden=true;$('#aSzBtns').innerHTML='';}


/* ===== 우편번호·주소 검색 (카카오 우편번호 서비스, 무료·키 불필요) ===== */
var PC_SRC='https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
function loadPostcode(){
  return new Promise(function(res,rej){
    if(window.daum&&window.daum.Postcode)return res();
    var s=document.createElement('script');s.src=PC_SRC;var tm=setTimeout(function(){rej();},12000);s.onload=function(){clearTimeout(tm);res();};s.onerror=function(){clearTimeout(tm);rej();};document.head.appendChild(s);
  });
}
function sizePc(){
  var bar=document.querySelector('.pcBar'),hh=window.innerHeight||document.documentElement.clientHeight||600;
  $('#pcBox').style.height=Math.max(300,hh-(bar?bar.offsetHeight:48))+'px';
}
window.addEventListener('resize',function(){if(!$('#pcLayer').hidden)sizePc();});
function openPc(){
  var layer=$('#pcLayer'),box=$('#pcBox');
  loadPostcode().then(function(){
    box.innerHTML='';layer.hidden=false;
    sizePc();
    new daum.Postcode({
      width:'100%',height:'100%',
      oncomplete:function(d){
        var base=(d.userSelectedType==='J')?d.jibunAddress:d.roadAddress;
        var extra=(d.buildingName&&d.apartment==='Y')?' ('+d.buildingName+')':'';
        f.elements.zip.value=d.zonecode||'';
        f.elements.address.value=base+extra;f.elements.address.classList.remove('bad');
        layer.hidden=true;f.elements.addr2.focus();
      }
    }).embed(box);
  }).catch(function(){
    err.hidden=false;err.textContent='주소 검색을 불러오지 못했어요. 인터넷 연결을 확인하시거나 아래 주소 칸에 직접 입력해 주세요.';
  });
}
$('#btnZip').onclick=openPc;
$('#btnZip2').onclick=openPc;
$('#pcClose').onclick=function(){$('#pcLayer').hidden=true;};

(CF.RETURN_LINES||[]).forEach(function(t){var li=document.createElement('li');li.textContent=t;$('#retList').appendChild(li);});
$('#retOk').onchange=function(){$('#retbox').classList.remove('bad');};
$('#privOk').onchange=function(){$('#privbox').classList.remove('bad');};
$('#privView').onclick=function(){$('#privDlg').hidden=false;};
$('#privClose').onclick=function(){$('#privDlg').hidden=true;};
$('#privDlg').onclick=function(e){if(e.target===this)this.hidden=true;};

/* 접수 */
f.onsubmit=function(e){
  e.preventDefault();var miss=validate();
  if(miss.length){err.hidden=false;err.innerHTML='아래 항목을 확인해 주세요.<br>· '+miss.map(esc).join('<br>· ');
    var b=f.querySelector('.bad')||document.querySelector('.retbox.bad,.privbox.bad');if(b)b.scrollIntoView({behavior:'smooth',block:'center'});return;}
  err.hidden=true;
  var big=[];
  if(hasS()&&qv('qtyS')>=CONFQ)big.push(ITEM.strainer+' 세트 '+qv('qtyS')+'개');
  if(hasH()&&qv('qtyH')>=CONFQ)big.push('렌지 후드 판넬 '+qv('qtyH')+'장');
  if(big.length){
    var all=[];if(hasS())all.push('탈수기 걸름망 세트 '+qv('qtyS')+'개');if(hasH())all.push('렌지 후드 판넬 '+qv('qtyH')+'장');
    $('#qtyDlgT').innerHTML='주문 수량이 많아요.<br><b>'+esc(all.join(', '))+'</b><br>수량이 맞는지 확인해 주세요.';
    $('#qtyDlg').hidden=false;return;
  }
  doSubmit();
};
$('#qtyNo').onclick=function(){$('#qtyDlg').hidden=true;var q=f.querySelector('.stp input');if(q)q.scrollIntoView({behavior:'smooth',block:'center'});};
$('#qtyYes').onclick=function(){$('#qtyDlg').hidden=true;doSubmit();};
function doSubmit(){
  var v=item(),el=f.elements,fields={name:el.name.value.trim(),zip:el.zip.value,phone:el.phone.value.trim(),address:(el.address.value.trim()+' '+el.addr2.value.trim()).trim(),pyeong:hasH()?el.pyeong.value.trim():'',qtyStrainer:hasS()?String(qv('qtyS')):'',qtyHood:hasH()?String(qv('qtyH')):'',estimatedTotal:String(calc().total),estimateNote:'렌지 후드 판넬은 기본 사이즈 기준 · 특대는 사진 확인 후 확정',item:v,itemLabel:ITEM[v],aptCode:APT.sel?APT.sel[4]:'',aptExclusiveM2:APT.area||''};
  var st=steps(),ph=photos.map(function(p,i){return {key:'photo_'+(i+1),label:(st[i]?st[i].t:'추가 사진'),file:p.file,url:p.url};});
  var go=$('#go');go.disabled=true;go.textContent='접수 중...';
  submitOrder({fields:fields,photos:ph}).then(function(r){
    showDone(fields,ph,r);
  }).catch(function(e){
    if(e&&e.queued){showDone(fields,ph,{queued:true,id:e.id});}
    else{err.hidden=false;err.textContent='전송에 실패했어요. 인터넷 연결을 확인하고 다시 눌러 주세요. 입력한 내용은 그대로 남아 있어요.';}
  }).then(function(){go.disabled=false;go.textContent='접수하기';});
}
function showDone(fd,photos,r){
  clearDraft();
  var h='';
  [['이름',fd.name],['연락처',fd.phone],['주소',(fd.zip?'('+fd.zip+') ':'')+fd.address]].concat(fd.pyeong?[['평수',fd.pyeong]]:[]).concat([['품목',fd.itemLabel]]).concat(fd.qtyStrainer?[['탈수기 걸름망 수량',fd.qtyStrainer+'세트']]:[]).concat(fd.qtyHood?[['렌지 후드 판넬 수량',fd.qtyHood+'장']]:[]).concat([['예상 금액',won(+fd.estimatedTotal)+' (기본 사이즈 기준)']]).forEach(function(x){h+='<dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd>';});
  h+='<dt>사진</dt><dd>'+photos.map(function(p){return '<img alt="" src="'+p.url+'">';}).join('')+'</dd>';
  $('#sum').innerHTML=h;
  var q=!!(r&&r.queued);
  $('#doneT').textContent=q?'아직 전달되지 않았어요':'접수가 완료되었어요';
  $('#doneId').style.color=q?'#c62828':'';
  $('#doneId').textContent=q?'접수 내용은 이 폰에 저장되어 있어요. 인터넷이 연결되면 자동으로 다시 보내요. 전달될 때까지 "다시 보내기"를 눌러 주세요. (임시 번호 '+r.id+')':(r&&r.demo?'(시험 모드: 실제 전송되지 않았어요) ':'')+(r&&(r.no||r.id)?'접수번호 '+(r.no||r.id):'');
  $('#spNote2').hidden=!fd.qtyHood;
  $('#retry').hidden=!q;
  err.hidden=true;f.hidden=true;$('#done').hidden=false;window.scrollTo(0,0);
}
$('#again').onclick=function(){
  clearDraft();draftOff=false;
  photos.forEach(function(p){URL.revokeObjectURL(p.url);});photos=[];
  f.reset();QKEEP={qtyS:1,qtyH:1};$('#retOk').checked=false;$('#privOk').checked=false;$('#prod').hidden=true;$('#spNote').hidden=true;$('#pyWrap').hidden=true;$('#s-photos').hidden=true;$('#pickHint').hidden=false;renderPhotos();buildQty();clearPick();$('#aSido').value='';$('#aSido').onchange();
  err.hidden=true;$('#done').hidden=true;f.hidden=false;window.scrollTo(0,0);
};
/* ===== 못 보낸 접수 자동 재전송 ===== */
window.onQueueChange=function(n){
  var b=$('#pend');if(!b)return;
  if(n>0){$('#pendT').textContent='전송하지 못한 접수 '+n+'건이 있어요.';b.hidden=false;}else{b.hidden=true;}
  if(n===0&&!$('#done').hidden&&$('#retry')&&!$('#retry').hidden){$('#doneT').textContent='접수가 완료되었어요';$('#doneId').style.color='';$('#doneId').textContent='전달이 완료되었어요.';$('#retry').hidden=true;}
};
function tryFlush(){flushQueue();}
$('#pendBtn').onclick=function(){this.textContent='보내는 중...';var b=this;flushQueue().then(function(n){b.textContent='다시 보내기';if(n>0){err.hidden=false;err.textContent='아직 전송이 안 됐어요. 인터넷 연결을 확인하고 잠시 후 다시 눌러 주세요.';}});};
$('#retry').onclick=function(){var b=this;b.textContent='보내는 중...';flushQueue().then(function(){b.textContent='다시 보내기';});};
window.addEventListener('online',tryFlush);
document.addEventListener('visibilitychange',function(){if(!document.hidden)tryFlush();});
tryFlush();pendingCount().then(function(n){window.onQueueChange(n);});


/* ===== 작성 중인 내용 임시 저장 (카메라를 켜다가 화면이 새로 고쳐져도 입력·사진이 남도록) ===== */
var DKEY='tko.draft',DFIELDS=['name','phone','zip','address','addr2','pyeong'],dT=null,draftOff=false;
function dOpen(){return new Promise(function(res,rej){if(!window.indexedDB)return rej();var r=indexedDB.open('tk-draft',1);r.onupgradeneeded=function(){r.result.createObjectStore('ph');};r.onsuccess=function(){res(r.result);};r.onerror=function(){rej();};});}
function savePhotos(){dOpen().then(function(db){var t=db.transaction('ph','readwrite'),st=t.objectStore('ph');st.clear();photos.forEach(function(p,i){st.put(p.file,i);});}).catch(function(){});}
function loadPhotos(){return dOpen().then(function(db){return new Promise(function(res){var r=db.transaction('ph').objectStore('ph').getAll();r.onsuccess=function(){res(r.result||[]);};r.onerror=function(){res([]);};});}).catch(function(){return [];});}
function saveDraft(){
  if(draftOff)return;
  try{
    var v={},any=false;DFIELDS.forEach(function(n){var el=f.elements[n];if(el&&el.value){v[n]=el.value;any=true;}});
    var it=item();if(!it&&!any){localStorage.removeItem(DKEY);return;}
    localStorage.setItem(DKEY,JSON.stringify({t:Date.now(),item:it,v:v,q:{qtyS:QKEEP.qtyS,qtyH:QKEEP.qtyH}}));
  }catch(e){}
}
function clearDraft(){clearTimeout(dT);draftOff=true;try{localStorage.removeItem(DKEY);}catch(e){}dOpen().then(function(db){db.transaction('ph','readwrite').objectStore('ph').clear();}).catch(function(){});}
function schedDraft(){clearTimeout(dT);dT=setTimeout(saveDraft,400);}
f.addEventListener('input',schedDraft);f.addEventListener('change',schedDraft);
document.addEventListener('visibilitychange',function(){if(document.hidden)saveDraft();});
window.addEventListener('pagehide',saveDraft);
(function(){
  var d=null;try{d=JSON.parse(localStorage.getItem(DKEY)||'null');}catch(e){}
  if(!d||!d.t||Date.now()-d.t>12*3600*1000)return;
  var back=false;
  if(d.q){QKEEP.qtyS=Math.max(1,+d.q.qtyS||1);QKEEP.qtyH=Math.max(1,+d.q.qtyH||1);}
  if(d.item){var r=f.querySelector('[name=item][value="'+d.item+'"]');if(r){r.checked=true;r.onchange();back=true;}}
  DFIELDS.forEach(function(n){var el=f.elements[n];if(el&&d.v&&d.v[n]){el.value=d.v[n];back=true;}});
  loadPhotos().then(function(l){if(!l.length)return;l.forEach(function(b){photos.push({file:b,url:URL.createObjectURL(b)});});renderPhotos();noteBack();});
  function noteBack(){var n=document.createElement('p');n.className='hint';n.style.cssText='margin:0 0 10px;color:#2e7d4f;font-weight:700';n.textContent='작성하던 내용을 불러왔어요.';f.insertBefore(n,f.firstChild);setTimeout(function(){n.remove();},6000);}
  if(back)noteBack();
})();

/* 문의 전화 버튼 (config.js 에 번호가 있을 때만 표시) */
(function(){
  var ph=(typeof SHOP_CONFIG!=='undefined'&&SHOP_CONFIG.PHONE||'').trim();if(!ph)return;
  var hrs=(SHOP_CONFIG.HOURS||'').trim();
  ['call','call2'].forEach(function(id){var a=$('#'+id);
    a.href='tel:'+ph.replace(/[^\d+]/g,'');a.textContent='문의 전화 '+ph+(hrs?'  ('+hrs+')':'');a.hidden=false;});
  [].forEach.call(document.querySelectorAll('.calltip'),function(t){t.hidden=false;});
})();
if('serviceWorker' in navigator){
  var hadSW=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(reg){
    function upd(){try{reg.update();}catch(e){}}upd();
    document.addEventListener('visibilitychange',function(){if(!document.hidden)upd();});
  }).catch(function(){});
  /* 새 버전이 적용되면, 아직 아무것도 입력하지 않았을 때만 자동으로 새로 고침합니다 */
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    if(!hadSW||window.__rl)return;
    if(!item()&&f.elements.name.value===''&&$('#done').hidden){window.__rl=1;location.reload();}
  });
}
})();

/* 홈 화면 추가 · 주소 공유 */
(function(){
  var dp=null,msg=document.getElementById('shareMsg');
  var bi=document.getElementById('btnInstall'),bs=document.getElementById('btnShare');
  if(!bi||!bs)return;
  function say(t){msg.textContent=t;msg.hidden=false;}
  var standalone=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone;
  if(standalone){bi.hidden=true;}
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;});
  window.addEventListener('appinstalled',function(){bi.hidden=true;say('홈 화면에 추가되었어요.');});
  bi.addEventListener('click',function(){
    if(dp){dp.prompt();dp.userChoice.then(function(){dp=null;});return;}
    var ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
    var hw=document.getElementById('howto');if(hw)hw.open=true;
    say(ios?'아이폰은 Safari 아래 공유 버튼(□↑) → "홈 화면에 추가"를 눌러 주세요.'
            :'Chrome 오른쪽 위 ⋮ 메뉴 → "홈 화면에 추가" 또는 "앱 설치"를 눌러 주세요.');
  });
  function copy(u){
    if(navigator.clipboard&&navigator.clipboard.writeText){return navigator.clipboard.writeText(u);}
    return new Promise(function(ok,no){try{var t=document.createElement('textarea');t.value=u;document.body.appendChild(t);t.select();var r=document.execCommand('copy');document.body.removeChild(t);r?ok():no();}catch(x){no(x);}});
  }
  bs.addEventListener('click',function(){
    var u=location.origin+location.pathname.replace(/index\.html$/,'');
    var txt='[토탈키친 온라인 TOTAL KITCHEN] 싱크대 탈수기 걸름망 / 주방 렌지 후드 판넬\n치수 잴 필요 없이 사진만 찍어 올리면, 사진 확인 후 맞는 제품으로 보내드립니다.\n주문하기 👉 '+u;
    if(navigator.share){navigator.share({title:'토탈키친 온라인',text:txt}).catch(function(){});return;}
    copy(txt).then(function(){say('주문 링크와 안내 문구가 복사되었습니다. 카톡이나 문자에 붙여넣기 해 주세요.');},function(){say('복사하지 못했어요. 주소: '+u);});
  });
})();
