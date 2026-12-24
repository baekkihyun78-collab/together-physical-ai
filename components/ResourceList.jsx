"use client";
import { useState } from "react";
export default function ResourceList({ items }) {
  const [q, setQ] = useState(""), [tag, setTag] = useState(null);
  const count = {};
  items.forEach((r) => r.tags.forEach((t) => (count[t] = (count[t] || 0) + 1)));
  const tags = Object.keys(count).filter((t) => count[t] > 1).sort((a, b) => count[b] - count[a]).slice(0, 10);
  const list = items.filter((r) => (!tag || r.tags.includes(tag)) && [r.title, r.by, r.desc, ...r.tags].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  const groups = [...new Set(list.map((r) => r.group))];
  return (<>
    <input className="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="제목, 저자, 내용으로 찾기" aria-label="자료 찾기" />
    <div className="btns">{tags.map((t) => <button key={t} className="btn" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)}>{t}</button>)}</div>
    <p className="small" role="status">{list.length}개 자료</p>
    {groups.map((g) => <section key={g || "all"} className="res-group">{g && <h2>{g}</h2>}<ul className="res">{list.filter((r) => r.group === g).map((r) => <li key={r.title}><a href={r.url} target="_blank" rel="noopener">{r.title}</a><p className="by">{r.by}</p><p>{r.desc}</p></li>)}</ul></section>)}
    {!list.length && <p>조건에 맞는 자료가 없습니다. 검색어를 줄이거나 분류를 해제해 보세요.</p>}
  </>);
}
