// 문장 명령을 동작 계획으로 바꾸는 서버 API.
// ANTHROPIC_API_KEY 환경변수가 있으면 LLM을 쓰고, 없으면 규칙 기반으로 해석합니다. 키는 브라우저로 나가지 않습니다.
import { PLAN_SCHEMA, OBJECTS, PLACES, MAX_COMMAND, cleanPlan, parseCommand } from "@/lib/plan";
export const dynamic = "force-dynamic";

const LIMIT = 10, WINDOW = 60_000, hits = new Map();
// 서버 한 대 안에서만 세는 간단한 제한입니다. 공개 배포 때는 Supabase 등에 횟수를 저장하는 방식으로 바꾸세요.
function limited(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, [...list, now]);
  return list.length >= LIMIT;
}
const SYSTEM = `당신은 탁자 앞에 있는 양팔 로봇의 동작 계획을 세웁니다. 사용자의 한국어 명령을 순서 있는 동작으로 바꾸세요.
물건: ${JSON.stringify(OBJECTS)}
놓을 곳: ${JSON.stringify(PLACES)}. 왼쪽과 오른쪽은 화면에서 보는 방향입니다.
동작: pick_place(물건을 옮김), wave(손 흔들기, object와 place는 none), reset(모든 물건을 처음 자리로, object와 place는 none).
위에 다른 물건이 있는 블록은 바로 집을 수 없으니 위의 것부터 옮기세요. 공 위에는 쌓을 수 없습니다. 동작은 8개까지입니다.
할 수 없는 일이나 로봇과 상관없는 말이면 steps를 비우고 say에서 할 수 있는 일을 짧게 알려 주세요. say는 존댓말 한두 문장입니다.`;

export function GET() {
  return Response.json({ llm: !!process.env.ANTHROPIC_API_KEY });
}
export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "잘못된 요청" }, { status: 400 }); }
  const command = typeof body?.command === "string" ? body.command.trim() : "";
  if (!command || command.length > MAX_COMMAND) return Response.json({ error: "명령은 1자 이상 200자 이하로 적어 주세요." }, { status: 400 });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json(parseCommand(command));
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0] || "local")) return Response.json({ say: "잠시 뒤에 다시 말해 주세요. 1분에 10번까지 들을 수 있어요.", steps: [] });
  const state = Object.fromEntries(Object.keys(OBJECTS).map((k) => [k, body?.state?.[k] in PLACES ? body.state[k] : "center"]));
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: AbortSignal.timeout(15_000),
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": process.env.ANTHROPIC_VERSION || "2026-10-21" },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
        max_tokens: 1024,
        system: SYSTEM,
        messages: [{ role: "user", content: `현재 물건 위치: ${JSON.stringify(state)}\n명령: ${command}` }],
        output_config: { format: { type: "json_schema", schema: PLAN_SCHEMA } },
      }),
    });
    if (!r.ok) throw new Error(`LLM ${r.status}`);
    const data = await r.json();
    return Response.json(cleanPlan(JSON.parse(data.content.find((b) => b.type === "text").text)));
  } catch (e) {
    console.error("LLM 연결 실패, 규칙 기반으로 해석합니다:", e.message);
    return Response.json(parseCommand(command));
  }
}
