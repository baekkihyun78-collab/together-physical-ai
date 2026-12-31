import { OTHER_MAX, QUESTIONS, answerText, find, isShown, otherKey } from "../content/survey.js";

const TABLE = "presurvey_responses";
const PAGE = 1000; // Supabase가 한 번에 돌려주는 기본 최대 행 수

export async function fetchSettings(client) {
  const { data, error } = await client
    .from("survey_settings").select("is_open, opens_at, closes_at").eq("id", 1).single();
  if (error) throw error;
  return data;
}

export function phase(s, now = Date.now()) {
  if (!s.is_open) return "closed";
  if (s.opens_at && now < Date.parse(s.opens_at)) return "before";
  if (s.closes_at && now >= Date.parse(s.closes_at)) return "closed";
  return "open";
}

/** 최신순으로 모든 응답을 가져옵니다. */
export async function fetchRows(client) {
  const all = [];
  for (;;) {
    let query = client.from(TABLE).select("id, submitted_at, answers").order("id", { ascending: false }).limit(PAGE);
    if (all.length) query = query.lt("id", all[all.length - 1].id);
    const { data, error } = await query;
    if (error) throw error;
    all.push(...(data).map((r) => ({ ...r, answers: clean(r.answers) })));
    if (data.length < PAGE) return all;
  }
}

/** 실제로 지워진 번호를 돌려줍니다. */
export async function deleteRows(client, ids) {
  const done = [];
  for (let i = 0; i < ids.length; i += 100) {
    const { data, error } = await client.from(TABLE).delete().in("id", ids.slice(i, i + 100)).select("id");
    if (error) throw error;
    done.push(...data.map((r) => r.id));
  }
  return done;
}

/** 문항에 없는 값과 보이지 않는 문항의 답은 버립니다. 제출할 때와 읽을 때 모두 씁니다. */
export function clean(raw) {
  const a = (raw && typeof raw === "object" ? raw : {});
  const out = {};
  for (const q of QUESTIONS) {
    const v = a[q.id];
    if (!isShown(q, out)) continue;
    if (q.type === "single" && q.options.some((o) => o.v === v)) out[q.id] = v;
    if (q.type === "text" && typeof v === "string" && v.trim()) out[q.id] = v.trim().slice(0, q.max);
    if (q.type === "multi" && Array.isArray(v)) {
      out[q.id] = q.options.map((o) => o.v).filter((o) => v.includes(o));
      const other = a[otherKey(q.id)];
      if (q.other && v.includes(q.other) && typeof other === "string" && other.trim())
        out[otherKey(q.id)] = other.trim().slice(0, OTHER_MAX);
    }
  }
  return out;
}

export const mean = (list) => (list.length ? list.reduce((x, y) => x + y, 0) / list.length : null);
/** 고른 보기가 몇 번째인지(1부터). 답이 없으면 null */
export const stepOf = (a, id) => find(id, "single").options.findIndex((o) => o.v === a[id]) + 1 || null;

// 수준은 1번(피지컬 AI), 3번(로봇 구조), 4번(코딩) 답의 평균(1~4점)으로 나눕니다.
export const GROUPS = [
  { v: "beginner", t: "입문", rule: "평균 2점 미만" },
  { v: "basic", t: "기초", rule: "2점 이상 3점 미만" },
  { v: "mid", t: "중급 이상", rule: "3점 이상" },
];
export function group(a) {
  const m = mean(["pai", "structure", "coding"].map((id) => stepOf(a, id)).filter((n) => n !== null));
  return m === null ? null : m < 2 ? "beginner" : m < 3 ? "basic" : "mid";
}

const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", dateStyle: "short", timeStyle: "medium" });
/** 한국 시간, 예: 2026-12-30 17:25:44 */
export const formatDate = (iso) => dateFormat.format(new Date(iso));

function csvCell(value) {
  let text = String(value ?? "");
  // 방문자가 쓴 글이 엑셀에서 수식으로 실행되지 않도록 막습니다.
  if (typeof value === "string" && /^\s*[=+\-@]|^[\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(rows) {
  const head = ["번호", "제출 시각(한국)", "수준", ...QUESTIONS.map((q) => `${q.no}. ${q.short}`)];
  const body = rows.map(({ id, submitted_at, answers: a }) => [
    id, formatDate(submitted_at), GROUPS.find((g) => g.v === group(a))?.t, ...QUESTIONS.map((q) => answerText(q, a)),
  ]);
  // 맨 앞의 BOM은 엑셀에서 한글이 깨지지 않게 합니다.
  return "\uFEFF" + [head, ...body].map((l) => l.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
