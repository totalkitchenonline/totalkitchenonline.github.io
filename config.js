/* 가게 정보·가격 - 여기만 고치세요. 비워 두면 해당 문의 버튼은 화면에 나오지 않습니다. */
var SHOP_CONFIG={
  ENDPOINT:'https://script.google.com/macros/s/AKfycbyUXxqfpQolRjRpgy8ucQVknlXaYKWgzoxR3VRqf_-L6ebtMgbnYQccn7yGBJlfkffC2w/exec',     // 접수 받는 주소(구글 시트 웹 앱 URL). 비워 두면 시험 모드입니다. server 폴더의 설치방법 참고
  PHONE:'010-9398-8563',        // 예) '010-1234-5678'  (문의 전화번호)
  HOURS:'평일 9시~18시',        // 예) '평일 09:00~18:00'  (선택, 비워도 됨)
  PRICE_STRAINER_SET:35000,   // 걸름망 세트
  PRICE_HOOD_BASIC:15000,     // 후드필터 4중 판넬 기본 사이즈 1장
  PRICE_HOOD_SPECIAL:25000,   // 특대 판넬 1장
  RETURN_LINES:[   // 주문 전 빨간 안내 박스 (줄마다 하나씩, 고치거나 추가 가능)
    '사용한 제품은 반품이 불가합니다.',
    '주문 제작 제품(특대 판넬)은 제작이 시작된 후 단순 변심으로 인한 취소·반품이 불가합니다.',
    '제품 불량·오배송은 수령 후 3일 이내에 문의 주시면 처리해 드리겠습니다.'
  ],
  SHIPPING_NOTE:'택배비 무료 (도서산간 제외)'
};
