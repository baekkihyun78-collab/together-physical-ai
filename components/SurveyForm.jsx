"use client";
import { useState } from "react";
import { QUESTIONS } from "@/content/survey";
import { cleanAnswers } from "@/lib/survey";
import { supabase } from "@/lib/supabase";

export default function SurveyForm() {
  const [state, setState] = useState("ready"); // ready | sending | done
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const input = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.type === "many" ? data.getAll(q.id) : data.get(q.id)]));
    const { answers, error: problem } = cleanAnswers(QUESTIONS, input);
    if (problem) return setError(problem);
    setError(""); setState("sending");
    const { error: failed } = await supabase().from("survey_responses").insert({ answers });
    if (failed) { setState("ready"); return setError("응답을 보내지 못했습니다. 잠시 뒤에 다시 보내 주세요."); }
    setState("done");
  }
  if (state === "done") return <p className="lead" role="status">응답을 잘 받았습니다. 참여해 주셔서 고맙습니다.</p>;
  return (
    <form className="survey" onSubmit={submit}>
      {QUESTIONS.map((q) => q.type === "text" ? (
        <div key={q.id}>
          <label className="q" htmlFor={q.id}>{q.label}</label>
          <textarea id={q.id} name={q.id} rows={5} maxLength={q.max} required={q.required} />
        </div>
      ) : (
        <fieldset key={q.id}>
          <legend>{q.label}{q.required && <span className="small"> (필수)</span>}</legend>
          {q.options.map((o) => <label key={o} className="check"><input type={q.type === "one" ? "radio" : "checkbox"} name={q.id} value={o} required={q.type === "one" && q.required} />{o}</label>)}
        </fieldset>
      ))}
      <p className="small">이름과 연락처는 받지 않습니다. 의견란에도 개인정보를 적지 말아 주세요.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn main" disabled={state === "sending"}>{state === "sending" ? "보내는 중" : "응답 보내기"}</button>
    </form>
  );
}
