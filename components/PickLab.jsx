"use client";
import { useEffect, useRef, useState } from "react";
import useSim, { NoWebGL } from "./useSim";
import { OBJECTS, PLACES, MAX_COMMAND, parseCommand, cleanPlan } from "@/lib/plan";

const EXAMPLES = ["빨간 블록을 오른쪽 접시에 놓아 줘", "노란 블록 위에 초록 블록을 쌓아 줘", "파란 공을 왼쪽으로 옮기고 손 흔들어 줘", "모두 오른쪽 접시로 옮겨 줘", "처음 자리로 돌려놔 줘"];
const label = (s) => (s.action === "wave" ? "손 흔들기" : s.action === "reset" ? "처음 자리로" : `${OBJECTS[s.object]}, ${PLACES[s.place]}로`);
export default function PickLab() {
  const [chat, setChat] = useState([{ who: "bot", text: "안녕하세요. 탁자 위의 물건을 옮겨 드릴게요. 무엇을 할까요?" }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [llm, setLlm] = useState(false);
  const list = useRef(null);
  const say = (m) => setChat((c) => [...c, m]);
  const { box, api, failed } = useSim(() => import("@/lib/sim/pickScene").then((m) => m.createPicker), {
    onStep: ({ error }) => error && say({ who: "bot", text: error }),
    onIdle: ({ failed: f }) => { setBusy(false); if (!f) say({ who: "bot", text: "다 했어요." }); },
  });
  useEffect(() => { fetch("/api/plan").then((r) => r.json()).then((j) => setLlm(!!j.llm)).catch(() => {}); }, []);
  useEffect(() => { list.current?.scrollTo({ top: 1e6 }); }, [chat]);
  async function send(t) {
    t = t.trim();
    if (!t || busy || !api.current) return;
    setText(""); setBusy(true); say({ who: "me", text: t });
    let plan;
    if (llm) {
      try {
        const r = await fetch("/api/plan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ command: t, state: api.current.state() }) });
        if (!r.ok) throw new Error(r.status);
        plan = cleanPlan(await r.json());
      } catch { plan = parseCommand(t); }
    } else plan = parseCommand(t);
    say({ who: "bot", text: plan.say, steps: plan.steps });
    if (!plan.steps.length || !api.current) return setBusy(false);
    api.current.run(plan.steps);
  }
  return (
    <div className="lab">
      <div className="view" ref={box}>{failed && <NoWebGL />}<p className="badge" role="status">{busy ? "움직이는 중" : "명령을 기다리는 중"}</p></div>
      <div className="controls chat">
        <div className="log" ref={list} role="log" aria-live="polite">
          {chat.map((m, i) => <div key={i} className={m.who}><p>{m.text}</p>{m.steps?.length > 0 && <ol>{m.steps.map((s, k) => <li key={k}>{label(s)}</li>)}</ol>}</div>)}
        </div>
        <div className="btns ex">{EXAMPLES.map((e) => <button key={e} className="btn" disabled={busy} onClick={() => send(e)}>{e}</button>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
          <input value={text} maxLength={MAX_COMMAND} onChange={(e) => setText(e.target.value)} placeholder="로봇에게 할 일을 적어 주세요" aria-label="로봇에게 보낼 명령" />
          <button className="btn main" disabled={busy || !text.trim()}>보내기</button>
        </form>
        <p className="small">{llm ? "거대언어모델(LLM)이 문장을 해석하고 있습니다." : "지금은 정해진 규칙으로 문장을 해석합니다. LLM을 연결하면 더 자유로운 표현도 알아듣습니다."}</p>
      </div>
    </div>
  );
}
