// 명령 문장을 로봇 동작 계획으로 바꿉니다. LLM을 쓸 때도, 안 쓸 때도 결과 형식은 같습니다.
// 계획: { say: "로봇의 대답", steps: [{ action, object, place }] }
export const OBJECTS = { red: "빨간 블록", yellow: "노란 블록", green: "초록 블록", ball: "파란 공" };
export const PLACES = { left: "왼쪽 접시", right: "오른쪽 접시", center: "가운데", on_red: "빨간 블록 위", on_yellow: "노란 블록 위", on_green: "초록 블록 위" };
export const ACTIONS = ["pick_place", "wave", "reset"];
export const MAX_COMMAND = 200;

export const PLAN_SCHEMA = {
  type: "object",
  properties: {
    say: { type: "string" },
    steps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          action: { type: "string", enum: ACTIONS },
          object: { type: "string", enum: [...Object.keys(OBJECTS), "none"] },
          place: { type: "string", enum: [...Object.keys(PLACES), "none"] },
        },
        required: ["action", "object", "place"],
        additionalProperties: false,
      },
    },
  },
  required: ["say", "steps"],
  additionalProperties: false,
};

// LLM이나 외부에서 온 계획은 믿지 않고 아는 동작만 통과시킵니다.
export function cleanPlan(p) {
  const steps = (Array.isArray(p?.steps) ? p.steps : []).filter((s) => {
    if (!s || !ACTIONS.includes(s.action)) return false;
    return s.action !== "pick_place" || (s.object in OBJECTS && s.place in PLACES && s.place !== `on_${s.object}`);
  });
  return { say: String(p?.say || "").slice(0, 200), steps: steps.slice(0, 8).map(({ action, object, place }) => ({ action, object, place })) };
}

const OBJ_RE = { red: /빨간|빨강|빨간색|레드/g, yellow: /노란|노랑|옐로/g, green: /초록|녹색|그린/g, ball: /파란|파랑|블루|공(?=[을를은는이가도과와\s,]|$)/g };
const find = (text) => Object.keys(OBJ_RE).filter((k) => text.search(OBJ_RE[k]) >= 0);
const josa = (w) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? "을" : "를");

export function parseCommand(input) {
  const text = String(input).slice(0, MAX_COMMAND);
  if (/처음|원래|초기화|정리|제자리/.test(text)) return { say: "물건을 처음 자리로 돌려놓을게요.", steps: [{ action: "reset", object: "none", place: "none" }] };
  const steps = [];
  let pending = [], problem = "";
  const chunks = text.split(/그리고|그다음에?|그 다음에?|다음에|나서|,|\.|(?<=[놓옮두쌓올])고\s|(?<=[놓옮두쌓올]리)고\s|(?<=[놓옮두쌓올]기)고\s/);
  for (const c of chunks) {
    if (/흔들|인사|안녕/.test(c)) steps.push({ action: "wave", object: "none", place: "none" });
    let rest = c, place = null;
    const on = c.match(/(빨간|빨강|노란|노랑|초록|녹색|파란|파랑|공)[^위,]{0,8}위/);
    if (on) {
      const base = find(on[0] + " ")[0];
      if (base === "ball") problem = "공 위에는 물건을 쌓을 수 없어요. 블록 위에 올려 보라고 해 주세요.";
      else place = `on_${base}`;
      rest = c.replace(on[0], "");
    } else if (/왼/.test(c)) place = "left";
    else if (/오른/.test(c)) place = "right";
    else if (/가운데|중앙|중간/.test(c)) place = "center";
    let objs = find(rest);
    if (/모두|전부|다 |모든|다$/.test(rest) && !objs.length) objs = /블록/.test(rest) ? ["red", "yellow", "green"] : Object.keys(OBJECTS);
    objs = [...pending, ...objs];
    if (place) { objs.filter((o) => place !== `on_${o}`).forEach((object) => steps.push({ action: "pick_place", object, place })); pending = []; }
    else pending = objs;
  }
  if (problem && !steps.length) return { say: problem, steps: [] };
  if (!steps.length) return { say: pending.length ? `${OBJECTS[pending[0]]}${josa(OBJECTS[pending[0]])} 어디에 놓을까요? 왼쪽 접시, 오른쪽 접시, 가운데 중에서 알려 주세요.` : "무엇을 어디로 옮길지 알려 주세요. 예를 들어 ‘빨간 블록을 오른쪽 접시에 놓아 줘’라고 말하면 됩니다.", steps: [] };
  const names = steps.filter((s) => s.action === "pick_place");
  const say = names.length === 0 ? "안녕하세요! 만나서 반가워요." : names.length === 1 ? `네, ${OBJECTS[names[0].object]}${josa(OBJECTS[names[0].object])} ${PLACES[names[0].place]}에 놓을게요.` : `네, ${names.length}개를 차례로 옮길게요.`;
  return cleanPlan({ say, steps });
}
