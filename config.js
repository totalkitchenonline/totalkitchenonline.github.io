/* 가게 정보·가격 - 여기만 고치세요. 비워 두면 해당 문의 버튼은 화면에 나오지 않습니다. */
var SHOP_CONFIG={
  ENDPOINT:'https://script.google.com/macros/s/AKfycbyUXxqfpQolRjRpgy8ucQVknlXaYKWgzoxR3VRqf_-L6ebtMgbnYQccn7yGBJlfkffC2w/exec',     // 접수 받는 주소(구글 시트 웹 앱 URL). 비워 두면 시험 모드입니다.
  PHONE:'010-9398-8563',        // 문의 전화번호
  HOURS:'평일 9시~18시',        // 상담 시간(선택, 비워도 됨)
  PRICE_STRAINER_SET:35000,   // 탈수기 걸름망 세트
  PRICE_HOOD_BASIC:15000,     // 렌지 후드 판넬 기본 사이즈 1장
  PRICE_HOOD_SPECIAL:25000,   // 특대 판넬 1장
  MAX_QTY:100,                // 수량 최대
  CONFIRM_QTY:10,             // 이 수량 이상이면 접수 전에 한 번 더 확인
  RETURN_LINES:[   // 주문 전 빨간 안내 박스 (줄마다 하나씩)
    '사용한 제품은 반품이 불가합니다.',
    '특대·주문 제작 판넬은 입금 확인 후 제작에 들어가므로 취소·반품이 불가합니다.',
    '제품 불량·오배송은 수령 후 3일 이내에 문의해 주시면 처리해 드리겠습니다.'
  ],
  DISPATCH_LINES:[   // 발송 안내 박스
    '입금 확인 후 발송됩니다.',
    '평일 오후 2시까지 접수된 주문은 입금 확인 후 당일 발송, 이후 접수된 주문은 다음 영업일에 발송합니다.',
    '토·일·공휴일은 휴무이며 접수는 가능합니다. 발송은 다음 영업일부터 순차적으로 진행됩니다.'
  ],
  SHIPPING_NOTE:'택배비 무료 (도서산간 제외)'
};
