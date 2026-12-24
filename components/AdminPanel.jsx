"use client";
import { useEffect, useState } from "react";
import { QUESTIONS } from "@/content/survey";
import { countAnswers, toCsv } from "@/lib/survey";
import { supabase } from "@/lib/supabase";

const PAGE = 1000; // Supabase가 한 번에 돌려주는 최대 줄 수
async function loadAll() {
  const { data: me, error } = await supabase().from("admins").select("user_id");
  if (error) throw error;
  if (!me.length) return null; // 로그인은 했지만 관리자 명단에 없음
  const rows = [];
  for (;;) {
    const { data, error: e } = await supabase().from("survey_responses").select("id, created_at, answers").order("created_at", { ascending: false }).order("id").range(rows.length, rows.length + PAGE - 1);
    if (e) throw e;
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}
const when = (t) => new Date(t).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" });

export default function AdminPanel() {
  const [user, setUser] = useState(undefined); // undefined: 확인 중, null: 로그인 전
  useEffect(() => {
    const { data } = supabase().auth.onAuthStateChange((_, session) => setUser(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  if (user === undefined) return <p role="status">로그인 상태를 확인하고 있습니다.</p>;
  return user ? <Results key={user} /> : <Login />;
}

function Login() {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  async function login(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    const { error: failed } = await supabase().auth.signInWithPassword({ email: f.get("email"), password: f.get("password") });
    setBusy(false);
    if (failed) setError(failed.code === "invalid_credentials" ? "이메일이나 비밀번호가 맞지 않습니다." : "로그인하지 못했습니다. 잠시 뒤에 다시 시도해 주세요.");
  }
  return (
    <form className="survey login" onSubmit={login}>
      <div><label className="q" htmlFor="email">이메일</label><input id="email" name="email" type="email" autoComplete="username" required /></div>
      <div><label className="q" htmlFor="password">비밀번호</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn main" disabled={busy}>{busy ? "확인하는 중" : "로그인"}</button>
    </form>
  );
}

function Results() {
  const [rows, setRows] = useState(undefined), [error, setError] = useState(false);
  const load = () => { setError(false); loadAll().then(setRows).catch(() => setError(true)); };
  useEffect(load, []);
  function download() {
    const url = URL.createObjectURL(new Blob([toCsv(QUESTIONS, rows)], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "survey.csv" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (<>
    <div className="btns">
      <button className="btn" onClick={load}>새로고침</button>
      {rows?.length > 0 && <button className="btn" onClick={download}>CSV 내려받기</button>}
      <button className="btn" onClick={() => supabase().auth.signOut({ scope: "local" })}>로그아웃</button>
    </div>
    {error && <p className="error" role="alert">결과를 불러오지 못했습니다. 새로고침을 눌러 주세요.</p>}
    {rows === undefined && !error && <p role="status">결과를 불러오고 있습니다.</p>}
    {rows === null && <p className="error" role="alert">이 계정은 관리자 명단에 없습니다.</p>}
    {rows && <div className="results">
      <p className="lead" role="status">응답 {rows.length}개</p>
      {QUESTIONS.map((q) => <section key={q.id}><h2>{q.label}</h2>
        {q.type === "text"
          ? <ul className="points">{rows.filter((r) => r.answers[q.id]).map((r) => <li key={r.id}><p className="said">{r.answers[q.id]}</p><p className="small">{when(r.created_at)}</p></li>)}</ul>
          : <dl className="stats">{countAnswers(q, rows).map(({ option, count }) => <div key={option}><dt>{option}</dt><dd>{count}</dd></div>)}</dl>}
      </section>)}
    </div>}
  </>);
}
