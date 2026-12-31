// 사이트 이름과 메뉴. 메뉴를 바꾸려면 이 파일만 고치면 됩니다.
export const SITE = {
  name: "함께하는 피지컬 AI",
  description: "몸을 가진 AI, 피지컬 AI를 영상과 쉬운 설명, 직접 움직여 보는 시뮬레이션으로 만나는 사이트",
};
export const NAV = [
  { label: "피지컬 AI란", href: "/about", children: [
    { label: "오프닝 영상", href: "/about" },
    { label: "개념과 원리", href: "/about/concept" },
    { label: "발전 과정", href: "/about/history" },
    { label: "용어집", href: "/about/glossary" },
  ] },
  { label: "주요 기술", href: "/technology/robot-arm", base: "/technology", children: [
    { label: "6축 로봇", href: "/technology/robot-arm" },
    { label: "드론", href: "/technology/drone" },
    { label: "자율주행 자동차", href: "/technology/self-driving" },
    { label: "4족 보행로봇", href: "/technology/quadruped" },
    { label: "휴머노이드 로봇", href: "/technology/humanoid" },
  ] },
  { label: "활용 분야", href: "/applications" },
  { label: "시뮬레이션", href: "/simulation/robot-arm", base: "/simulation", children: [
    { label: "6축 로봇", href: "/simulation/robot-arm" },
    { label: "4족 보행로봇", href: "/simulation/quadruped" },
    { label: "휴머노이드 로봇", href: "/simulation/humanoid" },
  ] },
  { label: "다가올 미래", href: "/future/challenges", base: "/future", children: [
    { label: "기술적 난제", href: "/future/challenges" },
    { label: "로봇화의 명암", href: "/future/impact" },
    { label: "꿈꾸는 미래", href: "/future/dream" },
  ] },
  { label: "자료실", href: "/resources/books", base: "/resources", children: [
    { label: "교재, 강의", href: "/resources/books" },
    { label: "소프트웨어, 시뮬레이터", href: "/resources/software" },
    { label: "핵심 논문", href: "/resources/papers" },
  ] },
  { label: "설문 참여", href: "/survey" },
];
export const ADMIN = { label: "관리자", href: "/admin" };
