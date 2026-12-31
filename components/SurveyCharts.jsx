import css from "./survey.module.css";

import { QUESTIONS, find, otherKey } from "@/content/survey";
import { GROUPS, formatDate, group, mean, stepOf } from "@/lib/survey";

const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);
const fixed = (n) => (n === null ? "–" : n.toFixed(1));

function Card({ title, note, wide, children }) {
  return (
    <section className={wide ? `${css.card} ${css.wide}` : css.card}>
      <h2>{title}</h2>
      {note && <p className={css.hint}>{note}</p>}
      {children}
    </section>
  );
}

/** 가로 막대. total은 비율을 계산할 때의 응답자 수입니다. */
function Bars({ data, total }) {
  return (
    <ul className={css.bars}>
      {data.map((d) => (
        <li key={d.t}>
          <span className={css.name}>{d.t}{d.sub && <small>{d.sub}</small>}</span>
          <span className={css.track}><i style={{ width: `${pct(d.n, total)}%` }} /></span>
          <span className={css.value}><b>{pct(d.n, total)}%</b> {d.n}명</span>
        </li>
      ))}
    </ul>
  );
}

function Choice({ rows, id, type, sort }) {
  const answered = rows.filter((r) => (type === "multi" ? (r.answers[id])?.length : r.answers[id]));
  const data = find(id, type).options.map((o) => ({
    t: o.t,
    n: answered.filter((r) => ([]).concat(r.answers[id]).includes(o.v)).length,
  }));
  if (sort) data.sort((a, b) => b.n - a.n);
  return <Bars data={data} total={answered.length} />;
}

/** ‘기타’에 적은 이름을 많이 나온 순서로 보여 줍니다. */
function Others({ rows, id }) {
  const count = new Map ();
  for (const r of rows) {
    const text = r.answers[otherKey(id)];
    if (text) count.set(text, (count.get(text) ?? 0) + 1);
  }
  if (!count.size) return null;
  const list = [...count].sort((a, b) => b[1] - a[1]).slice(0, 10);
  return <p className={`${css.hint} ${css.others}`}>기타 내용: {list.map(([t, n]) => (n > 1 ? `${t} ${n}명` : t)).join(", ")}</p>;
}

function Daily({ rows }) {
  const count = new Map ();
  for (const r of rows) {
    const day = formatDate(r.submitted_at).slice(0, 10);
    count.set(day, (count.get(day) ?? 0) + 1);
  }
  const end = formatDate(rows[0].submitted_at).slice(0, 10);
  const days = Array.from({ length: 14 }, (_, i) =>
    new Date(Date.parse(`${end}T00:00:00Z`) - (13 - i) * 86400000).toISOString().slice(0, 10));
  const max = Math.max(...days.map((d) => count.get(d) ?? 0), 1);
  return (
    <div className={css.daily}>
      {days.map((d) => {
        const n = count.get(d) ?? 0;
        return (
          <div key={d} title={`${d}: ${n}명`}>
            <b>{n || ""}</b>
            <i style={{ height: `${(n / max) * 100}px` }} />
            <span>{Number(d.slice(5, 7))}/{Number(d.slice(8))}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function Charts({ rows }) {
  const answers = rows.map((r) => r.answers);
  const groups = answers.map(group);
  const interest = mean(answers.map((a) => stepOf(a, "interest")).filter((n) => n !== null));
  // 응답 가운데 조건에 맞는 사람의 비율. 답하지 않은 사람은 뺍니다.
  const share = (id, values) =>
    pct(answers.filter((a) => values.includes(a[id])).length, answers.filter((a) => a[id]).length);

  return (
    <>
      <dl className={css.stats}>
        <div><dt>응답</dt><dd>{rows.length.toLocaleString("ko-KR")}<small>명</small></dd></div>
        <div><dt>로봇 관심</dt><dd>{fixed(interest)}<small> / 5</small></dd></div>
        <div><dt>일상에서 AI 자주 사용</dt><dd>{share("ai_life", ["often", "daily"])}<small>%</small></dd></div>
        <div><dt>업무에 AI 자주 활용</dt><dd>{share("ai_work", ["often", "most"])}<small>%</small></dd></div>
        <div><dt>유료 AI 사용</dt><dd>{share("paid", ["yes"])}<small>%</small></dd></div>
      </dl>
      <div className={css.cards}>
        <Card wide title="수강생 수준" note="1번(피지컬 AI), 3번(로봇 구조), 4번(코딩) 답을 1~4점으로 바꿔 평균을 낸 결과입니다.">
          <Bars total={groups.filter(Boolean).length}
            data={GROUPS.map((g) => ({ t: g.t, sub: g.rule, n: groups.filter((x) => x === g.v).length }))} />
        </Card>
        {QUESTIONS.map((q) => q.type !== "text" && (
          <Card key={q.id} title={`${q.no}. ${q.short}`}
            note={[q.type === "multi" && "여러 개 선택", q.when && "유료 AI를 쓰는 사람만 답변"].filter(Boolean).join(", ")}>
            <Choice rows={rows} id={q.id} type={q.type} sort={q.type === "multi" || q.id === "topic"} />
            {q.type === "multi" && q.other && <Others rows={rows} id={q.id} />}
          </Card>
        ))}
        <Card wide title="날짜별 응답" note="마지막 응답일까지 14일"><Daily rows={rows} /></Card>
      </div>
    </>
  );
}
