"use client";
import { useState } from "react";
import { GLOSSARY } from "@/content/glossary";
export default function Glossary() {
  const [q, setQ] = useState("");
  const k = q.trim().toLowerCase(), list = GLOSSARY.filter((g) => g.join(" ").toLowerCase().includes(k));
  return (<>
    <input className="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="용어나 뜻으로 찾기" aria-label="용어 찾기" />
    <p className="small" role="status">{list.length}개 용어</p>
    <dl className="terms">{list.map(([t, en, d]) => <div key={t}><dt>{t}<span>{en}</span></dt><dd>{d}</dd></div>)}</dl>
    {!list.length && <p>‘{q}’에 맞는 용어가 없습니다. 다른 말로 찾아 보세요.</p>}
  </>);
}
