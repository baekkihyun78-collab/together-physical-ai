"use client";

import { useEffect, useRef, useState } from "react";
import { OTHER_MAX, SECTIONS, isMissing, isShown, otherKey } from "@/content/survey";
import { clean, fetchSettings, formatDate, phase } from "@/lib/survey";
import { visitorClient } from "@/lib/supabase";
import Robot from "./SurveyRobot";
import css from "./survey.module.css";

const DRAFT = "robot-presurvey-draft-2";

export default function SurveyForm() {
  const [state, setState] = useState("loading");
  const [settings, setSettings] = useState(null);
  const [step, setStep] = useState(-1); // -1: 소개 화면
  const [answers, setAnswers] = useState({});
  const [missing, setMissing] = useState([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef(null);

  async function check() {
    setState("loading");
    try {
      const latest = await fetchSettings(visitorClient());
      setSettings(latest);
      setState(phase(latest));
    } catch (e) {
      console.error(e);
      setState("error");
    }
  }

  useEffect(() => {
    // 실수로 새로고침해도 이 탭에서는 쓰던 답이 남아 있습니다.
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
      if (saved && typeof saved === "object") setAnswers(saved);
    } catch {}
    check();
  }, []);

  useEffect(() => {
    if (step < 0 && state !== "done") return;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step, state]);

  function answer(id, value) {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    setMissing((list) => list.filter((m) => isMissing(SECTIONS[step].questions.find((q) => q.id === m), next)));
    try { sessionStorage.setItem(DRAFT, JSON.stringify(next)); } catch {}
  }

  async function next(event) {
    event.preventDefault();
    if (sending) return;
    const empty = SECTIONS[step].questions.filter((q) => isMissing(q, answers)).map((q) => q.id);
    setMissing(empty);
    if (empty.length) {
      document.getElementById(`q-${empty[0]}`)?.scrollIntoView({ block: "start" });
      document.querySelector(`#q-${empty[0]} input`)?.focus({ preventScroll: true });
      return;
    }
    if (step < SECTIONS.length - 1) return setStep(step + 1);

    setSending(true);
    setError("");
    try {
      // 방문자는 조회 권한이 없으므로 .select()를 붙이지 않습니다.
      const { error } = await visitorClient().from("presurvey_responses").insert({ answers: clean(answers) });
      if (error) throw error;
      try { sessionStorage.removeItem(DRAFT); } catch {}
      setState("done");
    } catch (e) {
      console.error(e);
      // 작성하는 동안 마감됐는지 다시 확인합니다.
      const latest = await fetchSettings(visitorClient()).catch(() => null);
      if (latest && phase(latest) !== "open") {
        setSettings(latest);
        setState(phase(latest));
      } else setError("제출하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요. 쓰신 답은 그대로 있습니다.");
    } finally {
      setSending(false);
    }
  }

  if (state === "done")
    return (
      <div className={css.notice}>
        <Robot wave />
        <h1 ref={heading} tabIndex={-1}>고맙습니다!</h1>
        <p>답변을 참고해 수업을 준비하겠습니다. 교육에서 만나요.</p>
      </div>
    );
  if (state === "before" || state === "closed" || state === "error")
    return (
      <div className={css.notice}>
        <Robot />
        <h1>{state === "before" ? "아직 시작 전입니다" : state === "closed" ? "설문이 마감되었습니다" : "설문을 불러오지 못했습니다"}</h1>
        <p>
          {state === "before" && settings?.opens_at
            ? `${formatDate(settings.opens_at).slice(0, 16)}부터 참여할 수 있습니다.`
            : state === "closed" ? "관심 가져 주셔서 고맙습니다." : "인터넷 연결을 확인해 주세요."}
        </p>
        {state === "error" && <button className={css.primary} onClick={check}>다시 시도</button>}
      </div>
    );

  if (step < 0)
    return (
      <div className={css.intro}>
        <div className={css.hero}><Robot /></div>
        <div className={css.introText}>
          <h1>로봇 교육<br />사전 설문</h1>
          <p>로봇과 AI를 얼마나 접해 보셨는지 알려 주세요. 답변에 맞춰 수업 난이도와 예시를 준비합니다.</p>
          <ul className={css.facts}>
            <li><b>약 3분</b>11문항, 3단계</li>
            <li><b>익명</b>이름을 묻지 않아요</li>
            <li><b>평가 아님</b>몰라도 괜찮아요</li>
          </ul>
          <button className={css.primary} disabled={state === "loading"} onClick={() => setStep(0)}>
            {state === "loading" ? "불러오는 중…" : "시작하기"}
          </button>
          <div className={css.qr}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/survey-qr.svg" alt="설문조사 페이지로 연결되는 QR코드" width="192" height="192" />
            <p><b>휴대폰으로 참여하기</b>카메라로 QR코드를 비추면 설문조사 페이지가 열립니다.</p>
          </div>
        </div>
      </div>
    );

  const section = SECTIONS[step];
  const last = step === SECTIONS.length - 1;
  return (
    <div className={css.page}>
      <div className={css.progress} role="progressbar" aria-label="설문 진행" aria-valuemin={1} aria-valuemax={SECTIONS.length} aria-valuenow={step + 1}>
        {SECTIONS.map((s, i) => <span key={s.id} className={i <= step ? css.on : undefined} />)}
      </div>
      <p className={css.hint}>{SECTIONS.length}단계 중 {step + 1}단계</p>
      <h1 ref={heading} tabIndex={-1}>{section.title}</h1>
      <p className={css.lead}>{section.lead}</p>
      <form onSubmit={next} noValidate>
        {section.questions.filter((q) => isShown(q, answers)).map((q) => (
          <Field key={q.id} q={q} value={answers[q.id]} other={String(answers[otherKey(q.id)] ?? "")} missing={missing.includes(q.id)}
            onChange={(v) => answer(q.id, v)} onOther={(v) => answer(otherKey(q.id), v)} />
        ))}
        <p className={css.error} role="alert">{missing.length ? `아직 답하지 않은 질문이 ${missing.length}개 있습니다.` : error}</p>
        <div className={css.nav}>
          <button type="button" onClick={() => { setMissing([]); setStep(step - 1); }}>이전</button>
          <button className={css.primary} disabled={sending}>{sending ? "제출하는 중…" : last ? "제출하기" : "다음"}</button>
        </div>
      </form>
    </div>
  );
}

function Field({ q, value, other, missing, onChange, onOther }) {
  if (q.type === "text") {
    const text = typeof value === "string" ? value : "";
    return (
      <div className={css.field} id={`q-${q.id}`}>
        <label htmlFor={q.id}>{q.no}. {q.title} <span className={css.optional}>선택</span></label>
        <textarea id={q.id} rows={5} maxLength={q.max} placeholder={q.placeholder} value={text} onChange={(e) => onChange(e.target.value)} />
        <p className={`${css.hint} ${css.count}`}>{text.length.toLocaleString("ko-KR")} / {q.max.toLocaleString("ko-KR")}자</p>
      </div>
    );
  }

  const multi = q.type === "multi";
  const picked = multi && Array.isArray(value) ? value : [];
  const writing = q.type === "multi" && q.other !== undefined && picked.includes(q.other);
  function toggle(v) {
    if (q.type !== "multi") return onChange(v);
    if (picked.includes(v)) return onChange(picked.filter((x) => x !== v));
    if (v === q.none) return onChange([v]);
    onChange([...picked.filter((x) => x !== q.none), v]);
  }
  return (
    <fieldset className={css.field} id={`q-${q.id}`}>
      <legend>{q.no}. {q.title}</legend>
      {missing && <p className={css.error}>{writing ? "기타 내용을 적어 주세요." : "답을 골라 주세요."}</p>}
      <div className={css.options}>
        {q.options.map((o) => {
          const on = multi ? picked.includes(o.v) : value === o.v;
          return (
            <label key={o.v}>
              <input type={multi ? "checkbox" : "radio"} name={q.id} checked={on} onChange={() => toggle(o.v)} />
              <span>{o.t}</span>
            </label>
          );
        })}
      </div>
      {writing && (
        <input className={css.other} aria-label={`${q.no}번 기타 내용`} placeholder="서비스 이름을 적어 주세요" maxLength={OTHER_MAX}
          value={other} onChange={(e) => onOther(e.target.value)} />
      )}
    </fieldset>
  );
}
