"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QUESTIONS, answerText, find, isShown } from "@/content/survey";
import {
  GROUPS, deleteRows, fetchRows, fetchSettings, formatDate, group, phase, toCsv,
} from "@/lib/survey";
import { adminClient } from "@/lib/supabase";
import Charts from "./SurveyCharts";
import css from "./survey.module.css";

export default function AdminPanel() {
  // undefined: 확인 중, null: 로그아웃 상태
  const [user, setUser] = useState(undefined);
  const [configError, setConfigError] = useState("");

  useEffect(() => {
    try {
      const { data } = adminClient().auth.onAuthStateChange((_event, session) => {
        setUser(session ? { id: session.user.id, email: session.user.email } : null);
      });
      return () => data.subscription.unsubscribe();
    } catch (e) {
      setConfigError(e.message);
    }
  }, []);

  if (configError) return <div className={css.page}><p className={css.error}>{configError}</p></div>;
  if (user === undefined) return <div className={css.page}><p className={css.hint}>확인하는 중…</p></div>;
  // key: 계정이 바뀌면 이전 계정의 응답을 화면에 남기지 않습니다.
  return user ? <Dashboard key={user.id} email={user.email} /> : <Login />;
}

function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function login(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const { error } = await adminClient().auth.signInWithPassword({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
    });
    if (error) {
      setError(error.code === "invalid_credentials"
        ? "이메일 또는 비밀번호가 올바르지 않습니다."
        : "로그인하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      setBusy(false);
    }
  }

  return (
    <div className={css.page}>
      <h1>관리자 로그인</h1>
      <form onSubmit={login}>
        <div className={css.field}>
          <label htmlFor="email">이메일</label>
          <input id="email" name="email" type="email" autoComplete="username" required />
        </div>
        <div className={css.field}>
          <label htmlFor="password">비밀번호</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
        <p className={css.error} role="alert">{error}</p>
        <button className={css.primary} disabled={busy}>{busy ? "로그인하는 중…" : "로그인"}</button>
      </form>
    </div>
  );
}

const TABS = [["charts", "그래프"], ["list", "응답 목록"], ["settings", "접수 설정"]];
const NO_FILTER = { from: "", to: "", group: "", work: "", paid: "", text: "" };
const WISH = "wish";

function Dashboard({ email }) {
  const [rows, setRows] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("charts");
  const [filter, setFilter] = useState(NO_FILTER);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [r, s] = await Promise.all([fetchRows(adminClient()), fetchSettings(adminClient())]);
      setRows(r);
      setSettings(s);
    } catch (e) {
      console.error(e);
      setError("응답을 불러오지 못했습니다. 새로고침을 눌러 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => (rows ?? []).filter((r) => {
    const day = formatDate(r.submitted_at).slice(0, 10);
    const word = filter.text.trim().toLowerCase();
    return (!filter.from || day >= filter.from) && (!filter.to || day <= filter.to)
      && (!filter.group || group(r.answers) === filter.group)
      && (!filter.work || r.answers.ai_work === filter.work)
      && (!filter.paid || r.answers.paid === filter.paid)
      && (!word || String(r.answers[WISH] ?? "").toLowerCase().includes(word));
  }), [rows, filter]);
  const filtered = Object.values(filter).some(Boolean);
  const now = settings && phase(settings);

  function download() {
    const url = URL.createObjectURL(new Blob([toCsv(shown)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `robot-presurvey_${formatDate(Date.now()).slice(0, 10)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const set = (key) => (e) => setFilter({ ...filter, [key]: e.target.value });

  return (
    <div className={`${css.page} ${css.widePage}`}>
      <header className={css.bar}>
        <div>
          <h1>로봇 교육 사전 설문</h1>
          <p className={css.hint}>{email}</p>
        </div>
        <div className={css.barSide}>
          {now && <span className={`${css.badge} ${now === "open" ? css.open : ""}`}>{now === "open" ? "접수 중" : now === "before" ? "시작 전" : "마감"}</span>}
          <button onClick={() => adminClient().auth.signOut({ scope: "local" })}>로그아웃</button>
        </div>
      </header>

      <div className={css.tabs}>
        {TABS.map(([id, name]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{name}</button>)}
      </div>
      <p className={css.error} role="alert">{error}</p>

      {tab === "settings" ? settings && <SettingsForm value={settings} onSaved={setSettings} /> : (
        <>
          <div className={css.filters}>
            <label>시작일<input type="date" value={filter.from} max={filter.to || undefined} onChange={set("from")} /></label>
            <label>종료일<input type="date" value={filter.to} min={filter.from || undefined} onChange={set("to")} /></label>
            <Select name="수준" value={filter.group} onChange={set("group")} options={GROUPS} />
            <Select name="업무 AI 활용" value={filter.work} onChange={set("work")} options={find("ai_work", "single").options} />
            <Select name="유료 AI 사용" value={filter.paid} onChange={set("paid")} options={find("paid", "single").options} />
            <label>11번 의견 검색<input type="search" value={filter.text} placeholder="예: 시뮬레이션" onChange={set("text")} /></label>
          </div>
          <div className={css.actions}>
            <p><b>{shown.length.toLocaleString("ko-KR")}명</b>{filtered && ` / 전체 ${(rows?.length ?? 0).toLocaleString("ko-KR")}명`}</p>
            {filtered && <button onClick={() => setFilter(NO_FILTER)}>필터 지우기</button>}
            <button onClick={load} disabled={loading}>{loading ? "불러오는 중…" : "새로고침"}</button>
            <button onClick={download} disabled={!shown.length}>CSV 내려받기</button>
          </div>
          {rows && !shown.length && (
            <p className={css.empty}>{rows.length ? "조건에 맞는 응답이 없습니다." : "아직 응답이 없습니다. 응답이 있는데도 보이지 않으면 관리자로 등록된 계정인지 확인해 주세요."}</p>
          )}
          {shown.length > 0 && (tab === "charts"
            ? <Charts rows={shown} />
            : <List rows={shown} onDeleted={(ids) => setRows((all) => all .filter((r) => !ids.includes(r.id)))} />)}
        </>
      )}
    </div>
  );
}

function Select({ name, value, onChange, options }) {
  return (
    <label>{name}
      <select value={value} onChange={onChange}>
        <option value="">전체</option>
        {options.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}
      </select>
    </label>
  );
}

const STEP = 50;

function List({ rows, onDeleted }) {
  const [limit, setLimit] = useState(STEP);
  const [checked, setChecked] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef(null);
  // 필터로 화면에서 사라진 응답은 선택했더라도 지우지 않습니다.
  const visible = rows.slice(0, limit);
  const picked = visible.filter((r) => checked.includes(r.id)).map((r) => r.id);

  async function remove() {
    setBusy(true);
    setError("");
    try {
      const done = await deleteRows(adminClient(), picked);
      if (done.length < picked.length) setError("일부 응답을 삭제하지 못했습니다. 새로고침한 뒤 확인해 주세요.");
      setChecked([]);
      onDeleted(done);
    } catch (e) {
      console.error(e);
      setError("삭제하지 못했습니다. 새로고침한 뒤 다시 시도해 주세요.");
    } finally {
      setBusy(false);
      dialog.current?.close();
    }
  }

  return (
    <>
      <div className={css.selectBar}>
        <label>
          <input type="checkbox" checked={picked.length === visible.length} onChange={(e) => setChecked(e.target.checked ? visible.map((r) => r.id) : [])} />
          보이는 {visible.length}건 모두 선택
        </label>
        <button className={css.danger} disabled={!picked.length} onClick={() => dialog.current?.showModal()}>선택 삭제{picked.length > 0 && ` (${picked.length})`}</button>
      </div>
      <p className={css.error} role="alert">{error}</p>
      <ul className={css.responses}>
        {visible.map((r) => (
          <li key={r.id}>
            <input type="checkbox" aria-label={`${r.id}번 응답 선택`} checked={checked.includes(r.id)}
              onChange={(e) => setChecked(e.target.checked ? [...checked, r.id] : checked.filter((x) => x !== r.id))} />
            <details>
              <summary>
                <b>{GROUPS.find((g) => g.v === group(r.answers))?.t ?? "수준 미상"}</b>
                <span>로봇 관심: {answerText(find("interest", "single"), r.answers) || "–"}</span>
                <span>유료 AI: {answerText(find("paid", "single"), r.answers) || "–"}</span>
                <time dateTime={r.submitted_at}>{formatDate(r.submitted_at).slice(0, 16)}</time>
                {r.answers[WISH] ? <em>{String(r.answers[WISH])}</em> : null}
              </summary>
              <Detail row={r} />
            </details>
          </li>
        ))}
      </ul>
      {rows.length > limit && <button className={css.more} onClick={() => setLimit(limit + STEP)}>더 보기 ({(rows.length - limit).toLocaleString("ko-KR")}건 남음)</button>}

      <dialog ref={dialog} aria-labelledby="del-title">
        <h2 id="del-title">응답 {picked.length}건을 삭제할까요?</h2>
        <p>삭제한 응답은 되돌릴 수 없습니다. 필요하면 먼저 CSV로 내려받으세요.</p>
        <div className={css.nav}>
          <button autoFocus onClick={() => dialog.current?.close()} disabled={busy}>취소</button>
          <button className={css.danger} onClick={remove} disabled={busy}>{busy ? "삭제하는 중…" : "삭제"}</button>
        </div>
      </dialog>
    </>
  );
}

function Detail({ row: { answers: a } }) {
  return (
    <dl className={css.detail}>
      {QUESTIONS.filter((q) => isShown(q, a)).map((q) => (
        <div key={q.id}><dt>{q.no}. {q.short}</dt><dd>{answerText(q, a) || "–"}</dd></div>
      ))}
    </dl>
  );
}

// 화면에는 한국 시간으로 보여 주고, 저장할 때도 한국 시간으로 해석합니다.
const toInput = (iso) => (iso ? formatDate(iso).slice(0, 16).replace(" ", "T") : "");
const toIso = (value) => (value ? new Date(`${value}:00+09:00`).toISOString() : null);

function SettingsForm({ value, onSaved }) {
  const [open, setOpen] = useState(value.is_open);
  const [from, setFrom] = useState(toInput(value.opens_at));
  const [to, setTo] = useState(toInput(value.closes_at));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function save(event) {
    event.preventDefault();
    if (from && to && from >= to) return setMessage({ ok: false, text: "마감 시각은 시작 시각보다 뒤여야 합니다." });
    setBusy(true);
    setMessage(null);
    const next = { is_open: open, opens_at: toIso(from), closes_at: toIso(to) };
    const { data, error } = await adminClient().from("survey_settings").update(next).eq("id", 1).select("is_open, opens_at, closes_at");
    setBusy(false);
    if (error || !data.length) return setMessage({ ok: false, text: "저장하지 못했습니다. 관리자로 등록된 계정인지 확인해 주세요." });
    onSaved(data[0]);
    const now = phase(data[0]);
    setMessage({ ok: true, text: `저장했습니다. 지금 설문은 ${now === "open" ? "접수 중" : now === "before" ? "시작 전" : "마감"} 상태입니다.` });
  }

  return (
    <form className={css.settings} onSubmit={save}>
      <label className={css.switch}>
        <input type="checkbox" role="switch" checked={open} onChange={(e) => setOpen(e.target.checked)} />
        <span><b>설문 받기</b><small>끄면 기간과 상관없이 바로 마감됩니다.</small></span>
      </label>
      <div className={css.field}><label htmlFor="from">시작 시각 <span className={css.optional}>선택, 한국 시간</span></label>
        <input id="from" type="datetime-local" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
      <div className={css.field}><label htmlFor="to">마감 시각 <span className={css.optional}>선택, 한국 시간</span></label>
        <input id="to" type="datetime-local" value={to} onChange={(e) => setTo(e.target.value)} /></div>
      <p className={css.hint}>비워 두면 시작·마감 시각 없이 계속 받습니다.</p>
      <p className={message?.ok ? css.success : css.error} role="status">{message?.text}</p>
      <button className={css.primary} disabled={busy}>{busy ? "저장하는 중…" : "저장"}</button>
    </form>
  );
}
