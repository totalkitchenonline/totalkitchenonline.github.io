/* 관리자 모드: 예시·상품 사진 바꾸기
 * - 손님 화면에는 보이지 않습니다. 관리자 주소(주소 뒤에 ?admin=1)로 한 번 열면 이 폰·PC에서만 '관리자' 버튼이 나타납니다.
 * - 비밀번호는 앱에 들어 있지 않고, 구글 스크립트(서버)에서만 확인합니다.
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
try{if(/[?&]admin=1/.test(location.search))localStorage.setItem('tko.adm','1');}catch(e){}
function vis(){try{return !!localStorage.getItem('tko.adm');}catch(e){return /[?&]admin=1/.test(location.search);}}
btn.hidden=!vis();
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function getPw(){try{return sessionStorage.getItem('tko.pw')||'';}catch(e){return '';}}
function setPw(p){try{if(p)sessionStorage.setItem('tko.pw',p);else sessionStorage.removeItem('tko.pw');}catch(e){}}
var ERR={bad_pw:'비밀번호가 맞지 않아요.',locked:'비밀번호를 여러 번 틀려서 잠시 막혔어요. 10분 뒤에 다시 해 주세요.',no_pw_set:'서버에 관리자 비밀번호가 아직 설정되지 않았어요.',too_big:'사진 용량이 너무 커요.',not_jpeg:'사진 형식을 읽지 못했어요. 다른 사진으로 해 주세요.',bad_slot:'사진 자리를 찾지 못했어요.'};
function api(body){
  return fetch(EP,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});
}
function toast(t){var d=document.createElement('div');d.className='admToast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove();},2600);}
var dlg=null;
function close(){if(dlg){dlg.remove();dlg=null;}}
function open(html){close();dlg=document.createElement('div');dlg.className='mdl';dlg.innerHTML='<div class="mbox">'+html+'</div>';document.body.appendChild(dlg);return dlg.querySelector('.mbox');}

function login(msg){
  if(!EP){open('<div class="mt">관리자</div><p>시험 모드(접수 주소가 비어 있음)에서는 관리자 기능을 쓸 수 없어요.</p><div class="mbtn"><button type="button" class="primary" id="aClose">닫기</button></div>').querySelector('#aClose').onclick=close;return;}
  var b=open('<div class="mt">관리자 로그인</div>'+(msg?'<p class="admErr">'+esc(msg)+'</p>':'')+'<label>비밀번호<input type="password" id="aPw" autocomplete="current-password"></label><div class="mbtn"><button type="button" class="ghost" id="aNo">닫기</button><button type="button" class="primary" id="aGo">확인</button></div>');
  var inp=b.querySelector('#aPw');inp.focus();
  b.querySelector('#aNo').onclick=close;
  function go(){
    var p=inp.value;if(!p)return;
    var g=b.querySelector('#aGo');g.disabled=true;g.textContent='확인 중...';
    api({action:'adminCheck',pw:p}).then(function(j){
      if(j&&j.ok){setPw(p);panel();}else{login(ERR[j&&j.error]||'로그인하지 못했어요.');}
    }).catch(function(){login('연결하지 못했어요. 인터넷을 확인해 주세요.');});
  }
  b.querySelector('#aGo').onclick=go;inp.onkeydown=function(e){if(e.key==='Enter')go();};
}
function shrink(file){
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
function panel(){
  var rows=SLOTS.map(function(s){
    var custom=!!X.EX[s[0]];
    return '<div class="admRow" data-s="'+s[0]+'"><img alt="" src="'+X.exSrc(s[0])+'"><div class="admT"><b>'+esc(s[1])+'</b><small>'+(custom?'바꾼 사진 사용 중':'기본 사진')+'</small>'+
      '<div class="admB"><label class="ghost admPick">사진 바꾸기<input type="file" accept="image/*" hidden></label>'+(custom?'<button type="button" class="ghost admDel">기본으로</button>':'')+'</div></div></div>';
  }).join('');
  var b=open('<div class="mt">관리자 · 사진 관리</div><p class="admHint">사진을 고르면 바로 올라가고, 손님 화면에 반영돼요. 큰 사진은 자동으로 줄여서 올려요.</p><div class="admList">'+rows+'</div>'+
    '<div class="mbtn"><button type="button" class="ghost" id="aOut">로그아웃</button><button type="button" class="primary" id="aClose">닫기</button></div>'+
    '<p class="admFoot"><button type="button" class="lnk" id="aHide">이 기기에서 관리자 버튼 숨기기</button></p>');
  b.querySelector('#aClose').onclick=close;
  b.querySelector('#aOut').onclick=function(){setPw('');close();toast('로그아웃했어요.');};
  b.querySelector('#aHide').onclick=function(){setPw('');try{localStorage.removeItem('tko.adm');}catch(e){}btn.hidden=true;close();toast('관리자 버튼을 숨겼어요. 다시 보려면 주소 뒤에 ?admin=1 을 붙여 여세요.');};
  Array.prototype.forEach.call(b.querySelectorAll('.admRow'),function(row){
    var slot=row.getAttribute('data-s'),inp=row.querySelector('input[type=file]'),del=row.querySelector('.admDel');
    inp.onchange=function(){
      var f=inp.files&&inp.files[0];if(!f)return;
      row.classList.add('busy');
      shrink(f).then(function(url){
        return api({action:'setExample',pw:getPw(),slot:slot,data:url.split(',')[1]}).then(function(j){
          if(j&&j.ok){var c=cache();c[slot]={v:j.v,data:url};saveCache(c);toast('사진을 바꿨어요.');panel();}
          else if(j&&(j.error==='bad_pw'||j.error==='locked'||j.error==='no_pw_set')){setPw('');login(ERR[j.error]);}
          else{row.classList.remove('busy');toast(ERR[j&&j.error]||'올리지 못했어요.');}
        });
      }).catch(function(){row.classList.remove('busy');toast('사진을 올리지 못했어요. 다시 해 주세요.');});
    };
    if(del)del.onclick=function(){
      row.classList.add('busy');
      api({action:'deleteExample',pw:getPw(),slot:slot}).then(function(j){
        if(j&&j.ok){var c=cache();delete c[slot];saveCache(c);toast('기본 사진으로 되돌렸어요.');panel();}
        else{row.classList.remove('busy');toast(ERR[j&&j.error]||'되돌리지 못했어요.');}
      }).catch(function(){row.classList.remove('busy');toast('연결하지 못했어요.');});
    };
  });
}
btn.onclick=function(){if(getPw())panel();else login();};
})();
