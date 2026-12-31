// 설문 문항은 모두 이 파일에 있습니다. 문구나 보기를 바꾸면 설문, 그래프, CSV에 함께 반영됩니다.
// 이미 응답을 받은 뒤에는 id와 v 값을 바꾸지 마세요. 이전 응답과 이어지지 않게 됩니다.

const AI_SERVICES = [
  { v: "chatgpt", t: "ChatGPT" },
  { v: "gemini", t: "Gemini" },
  { v: "claude", t: "Claude" },
  { v: "copilot", t: "Copilot" },
  { v: "perplexity", t: "Perplexity" },
  { v: "media", t: "이미지·영상·음악 생성 AI" },
  { v: "etc", t: "기타" },
];

export const SECTIONS = [
  {
    id: "knowledge",
    title: "로봇 배경지식",
    lead: "몰라도 괜찮습니다. 수업 난이도를 맞추기 위한 질문입니다.",
    questions: [
      {
        id: "pai", no: "1", type: "single", short: "피지컬 AI 인지", title: "‘피지컬 AI’라는 말을 얼마나 알고 계신가요?",
        options: [
          { v: "new", t: "처음 듣는다" },
          { v: "heard", t: "들어 본 적은 있다" },
          { v: "rough", t: "대략 설명할 수 있다" },
          { v: "well", t: "예를 들어 설명할 수 있다" },
        ],
      },
      {
        id: "robots", no: "2", type: "multi", short: "다뤄 본 로봇", title: "직접 다뤄 본 로봇을 모두 골라 주세요.", none: "none",
        options: [
          { v: "home", t: "로봇청소기 등 생활 로봇" },
          { v: "kit", t: "아두이노 등 교육용 키트" },
          { v: "arm", t: "로봇팔" },
          { v: "mobile", t: "드론·자율주행 로봇" },
          { v: "none", t: "없다" },
        ],
      },
      {
        id: "structure", no: "3", type: "single", short: "로봇 구조", title: "센서, 모터 등 로봇의 구조를 얼마나 알고 계신가요?",
        options: [
          { v: "none", t: "전혀 모른다" },
          { v: "heard", t: "들어 봤다" },
          { v: "learned", t: "배워 봤다" },
          { v: "used", t: "직접 다뤄 봤다" },
        ],
      },
      {
        id: "coding", no: "4", type: "single", short: "코딩 경험", title: "파이썬 등 코딩 경험은 어느 정도인가요?",
        options: [
          { v: "none", t: "전혀 없다" },
          { v: "basic", t: "기초를 배워 봤다" },
          { v: "small", t: "간단한 프로그램을 만들어 봤다" },
          { v: "work", t: "업무나 프로젝트에 써 봤다" },
        ],
      },
    ],
  },
  {
    id: "interest",
    title: "로봇에 대한 관심",
    lead: "평소 생각에 가까운 답을 골라 주세요.",
    questions: [
      {
        id: "interest", no: "5", type: "single", short: "로봇 관심", title: "로봇에 얼마나 관심이 있으신가요?",
        options: [
          { v: "1", t: "전혀 없다" },
          { v: "2", t: "별로 없다" },
          { v: "3", t: "보통이다" },
          { v: "4", t: "있는 편이다" },
          { v: "5", t: "매우 많다" },
        ],
      },
      {
        id: "topic", no: "6", type: "single", short: "배우고 싶은 분야", title: "가장 배우고 싶은 분야는 무엇인가요?",
        options: [
          { v: "humanoid", t: "휴머노이드" },
          { v: "arm", t: "로봇팔·제조 자동화" },
          { v: "mobile", t: "자율주행·드론" },
          { v: "service", t: "서비스·돌봄 로봇" },
          { v: "learning", t: "로봇을 가르치는 AI" },
          { v: "unknown", t: "아직 모르겠다" },
        ],
      },
    ],
  },
  {
    id: "ai",
    title: "AI 활용",
    lead: "마지막 단계입니다.",
    questions: [
      {
        id: "ai_life", no: "7", type: "single", short: "일상 AI 활용", title: "업무와 무관하게 일상생활에서 AI를 얼마나 활용하고 계십니까?",
        options: [
          { v: "never", t: "전혀 활용하지 않는다" },
          { v: "search", t: "가끔 궁금한 것을 찾아볼 때 쓴다" },
          { v: "often", t: "여행 계획, 글쓰기, 취미 등에 자주 쓴다" },
          { v: "daily", t: "거의 매일 쓴다" },
        ],
      },
      {
        id: "ai_work", no: "8", type: "single", short: "업무 AI 활용", title: "업무에 생성형 AI를 얼마나 활용하시나요?",
        options: [
          { v: "never", t: "전혀 활용하지 않는다" },
          { v: "rare", t: "가끔 활용한다" },
          { v: "often", t: "문서나 자료를 만들 때 자주 활용한다" },
          { v: "most", t: "거의 모든 업무에 활용한다" },
        ],
      },
      {
        id: "ai_used", no: "9", type: "multi", short: "사용하는 AI", title: "사용하고 있는 AI 서비스를 모두 골라 주세요.",
        none: "none", other: "etc", options: [...AI_SERVICES, { v: "none", t: "없다" }],
      },
      {
        id: "paid", no: "10", type: "single", short: "유료 AI 사용", title: "현재 나는 유료 AI 서비스를 사용하고 있다.",
        options: [
          { v: "yes", t: "그렇다" },
          { v: "no", t: "아니다" },
        ],
      },
      {
        id: "paid_used", no: "10-1", type: "multi", short: "유료로 쓰는 AI", title: "유료로 사용하는 AI 서비스를 모두 골라 주세요.",
        when: { id: "paid", v: "yes" }, other: "etc", options: AI_SERVICES,
      },
      {
        id: "wish", no: "11", type: "text", short: "배우고 싶은 것·걱정되는 점", max: 1000,
        title: "이 교육에서 꼭 배우고 싶은 것이나 걱정되는 점이 있나요?",
        placeholder: "자유롭게 적어 주세요. 이름이나 연락처는 적지 마세요.",
      },
    ],
  },
];

export const QUESTIONS = SECTIONS.flatMap((s) => s.questions);
export const OTHER_MAX = 100;
/** ‘기타’에 직접 입력한 글을 저장하는 이름 */
export const otherKey = (id) => `${id}_other`;

export function find(id, type) {
  const q = QUESTIONS.find((x) => x.id === id && x.type === type);
  if (!q) throw new Error(`문항 ${id}을(를) 찾을 수 없습니다.`);
  return q;
}

export const isShown = (q, a) => !q.when || a[q.when.id] === q.when.v;

/** 답하지 않은 필수 문항이면 true. 마지막 자유 의견만 선택 사항입니다. */
export function isMissing(q, a) {
  const value = a[q.id];
  if (q.type === "text" || !isShown(q, a)) return false;
  if (q.type === "single") return typeof value !== "string";
  if (!Array.isArray(value) || value.length === 0) return true;
  return q.other !== undefined && value.includes(q.other) && !String(a[otherKey(q.id)] ?? "").trim();
}

/** 고른 보기를 글로 바꿉니다. 예: ChatGPT, 기타(뤼튼) */
export function answerText(q, a) {
  const value = a[q.id];
  if (q.type === "text") return String(value ?? "");
  const picked = ([]).concat(value ?? []);
  const other = q.type === "multi" ? q.other : undefined;
  return q.options.filter((o) => picked.includes(o.v))
    .map((o) => (o.v === other && a[otherKey(q.id)] ? `${o.t}(${a[otherKey(q.id)]})` : o.t)).join(", ");
}
