// 설문 문항. 이 파일만 고치면 설문과 관리자 화면이 함께 바뀝니다. (데이터베이스는 고치지 않아도 됩니다)
// type: one(하나 고르기) | many(여러 개 고르기) | text(직접 쓰기, max는 글자 수)
// 응답을 받기 시작한 뒤에는 id를 바꾸지 마세요. 이미 받은 응답과 이어지지 않게 됩니다.
export const QUESTIONS = [
  { id: "satisfaction", type: "one", required: true, label: "이 사이트가 피지컬 AI를 이해하는 데 도움이 되었나요?", options: ["매우 그렇다", "그렇다", "보통이다", "아니다", "전혀 아니다"] },
  { id: "interest", type: "many", label: "어떤 로봇에 관심이 있나요? 여러 개를 골라도 됩니다.", options: ["6축 로봇", "드론", "자율주행 자동차", "4족 보행로봇", "휴머노이드 로봇"] },
  { id: "comment", type: "text", label: "더 보고 싶은 내용이나 의견을 적어 주세요.", max: 1000 },
];
