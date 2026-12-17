/* 관리자 모드: 사진 관리 + 접수항목보기
- 손님 화면에는 보이지 않습니다. ① 주소 뒤에 ?admin=1 을 붙여 한 번 열거나 ② (앱·휴대폰) 맨 위 로고를 5번 연속 누르면 '관리자' 버튼이 나타납니다.
- 비밀번호는 앱에 들어 있지 않고, 구글 스크립트(서버)에서만 확인합니다.
 */
(function(){
var EP=((typeof SHOP_CONFIG!=='undefined'&&SHOP_CONFIG.ENDPOINT)||'').trim(),X=window.TKX;
var SLOTS=[
  ['ex-strainer','걸름망 · 탈수기 스티커 예시'],
  ['ex-hood-front','후드 전면 전체(브랜드) 예시'],
  ['ex-hood-logo','후드 브랜드 로고 예시'],
  ['ex-hood-sticker','후드 안쪽 제품 스티커 예시'],
  ['ex-filter-size','후드 아래 필터 전체 예시'],
  ['prod-strainer','상품 사진 · 걸름망 세트'],
  ['prod-hood','상품 사진 · 렌지 후드 판넬']
];
var btn=document.getElementById('admBtn');if(!btn||!X)return;
var forced=/[?&]admin=1/.test(location.search)||/#admin/.test(location.hash);
try{if(forced)localStorage.setItem('tko.adm','1');}catch(e){}
function vis(){if(forced)return true;try{return !!localStorage.getItem('tko.adm');}catch(e){return false;}}
btn.hidden=!vis();
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function getPw(){try{return sessionStorage.getItem('tko.pw')||'';}catch(e){return '';}}
function setPw(p){try{if(p)sessionStorage.setItem('tko.pw',p);else sessionStorage.removeItem('tko.pw');}catch(e){}}
var ERR={
  bad_pw:'비밀번호가 맞지 않아요.',
  locked:'비밀번호를 여러 번 틀려서 잠시 막혔어요. 10분 뒤에 다시 해 주세요.',
  no_pw_set:'서버에 관리자 비밀번호가 아직 설정되지 않았어요.',
  too_big:'사진 용량이 너무 커요.',
  not_jpeg:'사진 형식을 읽지 못했어요. 다른 사진으로 해 주세요.',
  bad_slot:'사진 자리를 찾지 못했어요.'
};
function api(body){
  return fetch(EP,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});
}
function toast(t){var d=document.createElement('div');d.className='admToast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove();},2600);}
var dlg=null;
function close(){if(dlg){dlg.remove();dlg=null;}}
function open(html){close();dlg=document.createElement('div');dlg.className='mdl';dlg.innerHTML='<div class="mbox">'+html+'</div>';document.body.appendChild(dlg);return dlg.querySelector('.mbox');}

function handleAuthErr(j,fallbackMsg){
  if(j&&(j.error==='bad_pw'||j.error==='locked'||j.error==='no_pw_set')){setPw('');login(ERR[j.error]);return true;}
  if(fallbackMsg)toast(fallbackMsg);
  return false;
}

function login(msg){
  if(!EP){open('<div class="mt">관리자</div><p>시험 모드(접수 주소가 비어 있음)에서는 관리자 기능을 쓸 수 없어요.</p><div class="mbtn"><button type="button" class="primary" id="aClose">닫기</button></div>').querySelector('#aClose').onclick=close;return;}
  var b=open('<div class="mt">관리자 로그인</div>'+(msg?'<p class="admErr">'+esc(msg)+'</p>':'')+'<label>비밀번호<input type="password" id="aPw" autocomplete="current-password"></label><div class="mbtn"><button type="button" class="ghost" id="aNo">닫기</button><button type="button" class="primary" id="aGo">확인</button></div>');
  var inp=b.querySelector('#aPw');inp.focus();
  b.querySelector('#aNo').onclick=close;
  function go(){
    var p=inp.value;if(!p)return;
    var g=b.querySelector('#aGo');g.disabled=true;g.textContent='확인 중...';
    api({action:'adminCheck',pw:p}).then(function(j){
      if(j&&j.ok){setPw(p);panel('orders');}else{login(ERR[j&&j.error]||'로그인하지 못했어요.');}
    }).catch(function(){login('연결하지 못했어요. 인터넷을 확인해 주세요.');});
  }
  b.querySelector('#aGo').onclick=go;inp.onkeydown=function(e){if(e.key==='Enter')go();};
}

function shrink(file){
  var L=X.loadImg;
  if(L)return L(file).then(function(im){
    var s=Math.min(1,900/Math.max(im.w,im.h)),w=Math.max(1,Math.round(im.w*s)),h=Math.max(1,Math.round(im.h*s)),c=document.createElement('canvas'),x;
    c.width=w;c.height=h;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im.s,0,0,w,h);if(im.close)im.close();
    return c.toDataURL('image/jpeg',0.75);
  });
  return new Promise(function(res,rej){
    var img=new Image(),u=URL.createObjectURL(file);
    img.onload=function(){
      var s=Math.min(1,900/Math.max(img.width,img.height)),w=Math.max(1,Math.round(img.width*s)),h=Math.max(1,Math.round(img.height*s)),c=document.createElement('canvas');
      c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);URL.revokeObjectURL(u);
      res(c.toDataURL('image/jpeg',0.75));
    };
    img.onerror=function(){URL.revokeObjectURL(u);rej();};
    img.src=u;
  });
}
function cache(){try{return JSON.parse(localStorage.getItem(X.EXKEY)||'{}')||{};}catch(e){return {};}}
function saveCache(c){try{localStorage.setItem(X.EXKEY,JSON.stringify(c));}catch(e){}X.exSet(c);X.applyEx();}

function tabBarHtml(active){
  return '<div class="admTabs" style="display:flex;gap:8px;margin:10px 0 12px;">'+
    '<button type="button" class="'+(active==='orders'?'primary':'ghost')+'" id="tabOrders">접수항목보기</button>'+
    '<button type="button" class="'+(active==='photos'?'primary':'ghost')+'" id="tabPhotos">사진변경</button>'+
    '</div>';
}

function bindCommonFooter(b){
  b.querySelector('#aClose').onclick=close;
  b.querySelector('#aOut').onclick=function(){setPw('');close();toast('로그아웃했어요.');};
  b.querySelector('#aHide').onclick=function(){setPw('');try{localStorage.removeItem('tko.adm');}catch(e){}btn.hidden=true;close();forced=false;toast('관리자 버튼을 숨겼어요. 다시 보려면 맨 위 로고를 5번 누르세요.');};
  b.querySelector('#tabOrders').onclick=function(){panel('orders');};
  b.querySelector('#tabPhotos').onclick=function(){panel('photos');};
}

function renderOrderItem(o){
  if(typeof o==='string')return '<div class="admRow"><div class="admT">'+esc(o)+'</div></div>';
  var title=o.name||o.주문자||o.이름||o.customerName||'접수 건';
  var phone=o.phone||o.연락처||o.전화번호||'';
  var item=o.item||o.품목||o.product||'';
  var addr=[o.address||o.주소||'',o.addr2||o.상세주소||o.동호수||''].filter(Boolean).join(' ');
  var time=o.time||o.createdAt||o.일시||o.접수일시||o.timestamp||'';
  var extra=Object.keys(o||{}).filter(function(k){
    return ['name','주문자','이름','customerName','phone','연락처','전화번호','item','품목','product','address','주소','addr2','상세주소','동호수','time','createdAt','일시','접수일시','timestamp'].indexOf(k)===-1;
  });
  var detailLines=extra.map(function(k){
    var v=o[k];
    if(v==null||v==='')return '';
    if(typeof v==='object')v=JSON.stringify(v);
    if(/^https?:\/\//.test(String(v)))return '<div><small>'+esc(k)+': <a href="'+esc(v)+'" target="_blank" rel="noopener">열기</a></small></div>';
    return '<div><small>'+esc(k)+': '+esc(v)+'</small></div>';
  }).filter(Boolean).join('');
  return '<div class="admRow"><div class="admT">'+
    '<b>'+esc(title)+'</b>'+(phone?' · <a class="tel" href="tel:'+esc(String(phone).replace(/[^\d+]/g,''))+'">'+esc(phone)+'</a>':'')+
    (time?'<div><small>'+esc(time)+'</small></div>':'')+
    (item?'<div><small>품목: '+esc(item)+'</small></div>':'')+
    (addr?'<div><small>주소: '+esc(addr)+'</small></div>':'')+
    detailLines+
    '</div></div>';
}

function loadOrders(box){
  box.innerHTML='<p class="admHint">접수 내역을 불러오는 중이에요...</p>';
  api({action:'listOrders',pw:getPw()}).then(function(j){
    if(!j||!j.ok){
      if(handleAuthErr(j))return;
      box.innerHTML='<p class="admErr">접수 내역을 불러오지 못했어요. ('+esc((j&&j.error)||'서버에 listOrders 조회 기능이 아직 없거나 응답 형식이 다릅니다')+')</p>';
      return;
    }
    var list=Array.isArray(j.orders)?j.orders:(Array.isArray(j.rows)?j.rows:(Array.isArray(j.data)?j.data:[]));
    if(!list.length){
      box.innerHTML='<p class="admHint">아직 접수된 항목이 없어요.</p>';
      return;
    }
    box.innerHTML=list.map(renderOrderItem).join('');
  }).catch(function(){
    box.innerHTML='<p class="admErr">접수 내역을 불러오지 못했어요. 구글 스크립트에 <code>listOrders</code> 처리가 되어 있는지 확인해 주세요.</p>';
  });
}

function panel(mode){
  mode=(mode==='photos')?'photos':'orders';
  if(mode==='orders'){
    var b=open('<div class="mt">관리자 · 접수항목보기</div>'+tabBarHtml('orders')+
      '<div class="admList" id="ordList"></div>'+
      '<div class="mbtn"><button type="button" class="ghost" id="aRefresh">새로고침</button><button type="button" class="ghost" id="aOut">로그아웃</button><button type="button" class="primary" id="aClose">닫기</button></div>'+
      '<p class="admFoot"><button type="button" class="lnk" id="aHide">이 기기에서 관리자 버튼 숨기기</button></p>');
    bindCommonFooter(b);
    var ordList=b.querySelector('#ordList');
    b.querySelector('#aRefresh').onclick=function(){loadOrders(ordList);};
    loadOrders(ordList);
    return;
  }

  var rows=SLOTS.map(function(s){
    var custom=!!X.EX[s[0]];
    return '<div class="admRow" data-s="'+s[0]+'"><img alt="" src="'+X.exSrc(s[0])+'"><div class="admT"><b>'+esc(s[1])+'</b><small>'+(custom?'바꾼 사진 사용 중':'기본 사진')+'</small>'+
      '<div class="admB"><label class="ghost admPick">사진 바꾸기<input type="file" accept="image/*" class="fin"></label>'+(custom?'<button type="button" class="ghost admDel">기본으로</button>':'')+'</div></div></div>';
  }).join('');
  var b=open('<div class="mt">관리자 · 사진 관리</div>'+tabBarHtml('photos')+
    '<p class="admHint">사진을 고르면 바로 올라가고, 손님 화면에 반영돼요. 큰 사진은 자동으로 줄여서 올려요.</p><div class="admList">'+rows+'</div>'+
    '<div class="mbtn"><button type="button" class="ghost" id="aOut">로그아웃</button><button type="button" class="primary" id="aClose">닫기</button></div>'+
    '<p class="admFoot"><button type="button" class="lnk" id="aHide">이 기기에서 관리자 버튼 숨기기</button></p>');
  bindCommonFooter(b);
  Array.prototype.forEach.call(b.querySelectorAll('.admRow'),function(row){
    var slot=row.getAttribute('data-s'),inp=row.querySelector('input[type=file]'),del=row.querySelector('.admDel');
    inp.onchange=function(){
      var f=inp.files&&inp.files[0];if(!f)return;
      row.classList.add('busy');
      shrink(f).then(function(url){
        return api({action:'setExample',pw:getPw(),slot:slot,data:url.split(',')[1]}).then(function(j){
          if(j&&j.ok){var c=cache();c[slot]={v:j.v,data:url};saveCache(c);toast('사진을 바꿨어요.');panel('photos');}
          else if(!handleAuthErr(j,ERR[j&&j.error]||'올리지 못했어요.')){row.classList.remove('busy');}
        });
      }).catch(function(){row.classList.remove('busy');toast('사진을 올리지 못했어요. 다시 해 주세요.');});
    };
    if(del)del.onclick=function(){
      row.classList.add('busy');
      api({action:'deleteExample',pw:getPw(),slot:slot}).then(function(j){
        if(j&&j.ok){var c=cache();delete c[slot];saveCache(c);toast('기본 사진으로 되돌렸어요.');panel('photos');}
        else if(!handleAuthErr(j,ERR[j&&j.error]||'되돌리지 못했어요.')){row.classList.remove('busy');}
      }).catch(function(){row.classList.remove('busy');toast('연결하지 못했어요.');});
    };
  });
}
/* 휴대폰 앱(홈 화면 아이콘)에서는 주소 뒤에 ?admin=1 을 붙이기 어려우므로, 맨 위 로고를 5번 연속 누르면 관리자 버튼이 나타납니다 */
(function(){
  var n=0,t=0,h=document.querySelector('header');if(!h)return;
  h.addEventListener('click',function(){
    var now=Date.now();if(now-t>2500)n=0;t=now;n++;
    if(n>=5){n=0;forced=true;try{localStorage.setItem('tko.adm','1');}catch(e){}btn.hidden=false;toast('관리자 버튼이 나타났어요. 화면 맨 아래에 있어요.');try{btn.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}}
  });
})();
btn.onclick=function(){if(getPw())panel('orders');else login();};
})();
